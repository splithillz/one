const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ext = path.resolve(process.argv[2]);
const { BASE } = require('./pages');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const urls = new Set();
  for (const light of [ false, true ]) {
    await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
    await sleep(800);
    if ((await page.evaluate(() => document.documentElement.dataset.focusScheme) === 'light') !== light) {
      const sel = '[data-focus-toggle-theme]:not(.focus-editor-panel)';
      const n = await page.locator(sel).count();
      for (let i = 0; i < n; i++) { const l = page.locator(sel).nth(i); if (await l.isVisible()) { await Promise.all([ page.waitForLoadState('load').catch(() => {}), l.click() ]); break; } }
      await sleep(1500);
    }
    for (const p of [ '/', '/index.php?/topic/47-%D0%BB%D0%BE%D0%B3-%D0%BE%D0%B1%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B9/', '/index.php?/profile/92-nor7hwes7/' ]) {
      await page.goto(BASE + p, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
      (await page.evaluate(() => Array.from(document.querySelectorAll('link[rel=stylesheet]')).map((l) => l.href).filter((h) => /css_built/.test(h)))).forEach((u) => urls.add(u));
    }
  }
  const forumCss = [];
  for (const u of urls) forumCss.push([ u.replace(/^.*\/css_built_(\d+)\/[0-9a-f]+_([\w-]+\.css).*$/, '$1/$2'), await page.evaluate((u) => fetch(u).then((r) => r.text()), u) ]);
  const skinCss = fs.readFileSync(path.join(ext, 'skin.css'), 'utf8');
  await page.goto('about:blank');
  const report = await page.evaluate(([ forumCss, skinCss ]) => {
    const parse = (text) => { const s = document.createElement('style'); s.textContent = text; document.head.appendChild(s); const rules = []; const walk = (list) => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText) rules.push(r); } }; walk(s.sheet.cssRules); s.remove(); return rules; };
    const split = (sel) => sel.split(/,(?![^()]*\))/).map((x) => x.trim()).filter(Boolean);
    const subject = (sel) => { const last = sel.replace(/\([^()]*\)/g, '').trim().split(/\s*[ >+~]\s*/).pop(); return (last.match(/\.[\w-]+/g) || []).map((c) => c.slice(1)); };
    const sideProps = [ 'border-left', 'border-right', 'border-top', 'border-bottom', 'border-inline-start', 'border-inline-end', 'border-block-start', 'border-block-end' ];
    const visible = (st, side) => { const w = st.getPropertyValue(side + '-width'), s = st.getPropertyValue(side + '-style'), c = st.getPropertyValue(side + '-color'); if (/^(0|0px)$/.test(w) || s === 'none' || c === 'transparent') return false; return !!(w || s || c); };
    const sides = [];
    for (const [ file, text ] of forumCss) for (const r of parse(text)) {
      const st = r.style;
      if (st.getPropertyValue('border-width') || st.getPropertyValue('border-style')) continue;
      const on = sideProps.filter((p) => visible(st, p));
      const physical = on.filter((p) => /^border-(left|right|top|bottom)$/.test(p)).length;
      if (!on.length || physical === 4) continue;
      for (const sel of split(r.selectorText)) { if (/::?(before|after|placeholder|marker|selection)\b/.test(sel.split(/\s*[ >+~]\s*/).pop())) continue; const sub = subject(sel); if (sub.length) sides.push({ file, sel, sub, on: on.join('+'), list: on }); }
    }
    const out = [];
    for (const r of parse(skinCss)) {
      const st = r.style;
      const rad = [ 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius' ].map((p) => st.getPropertyValue(p)).find((v) => v && !/^(0|0px)$/.test(v));
      if (!rad) continue;
      const off = (side) => /^(0|0px)$/.test(st.getPropertyValue(side + '-width')) || st.getPropertyValue(side + '-style') === 'none' || /^(0|0px|none)\b/.test(st.getPropertyValue(side)) || /^(0|0px|none)\b/.test(st.getPropertyValue('border'));
      for (const sel of split(r.selectorText)) {
        const sub = subject(sel);
        const hit = sides.filter((s) => s.sub.every((c) => sub.includes(c)) && !s.list.every((side) => off(side)));
        if (hit.length) out.push({ skin: sel, radius: rad, forum: hit.slice(0, 3).map((h) => h.file + ': ' + h.sel + ' { ' + h.on + ' }') });
      }
    }
    return out;
  }, [ forumCss, skinCss ]);
  for (const r of report) { console.log('CHECK ' + r.skin + '  radius ' + r.radius); for (const f of r.forum) console.log('      forum ' + f); }
  console.log('skin-vs-forum: ' + urls.size + ' forum stylesheets, ' + report.length + ' rounded skin rules over one-sided forum borders');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(2); });
