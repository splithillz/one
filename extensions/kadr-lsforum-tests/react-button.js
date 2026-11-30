const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { chromium, devices } = require('playwright');
const argv = process.argv.slice(2);
const ext = path.resolve(argv[0]);
const AUTH = argv.includes('--auth');
const { login, logout } = require('./auth-login');
const { BASE, PAGES } = require('./pages');
const addReactionButtons = require('./reaction-fixture');
const id = crypto.createHash('sha256').update(ext).digest('hex').slice(0, 32).split('').map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TOPIC = PAGES.find(([ n ]) => n === 'topic')[1];
const STATES = [ { theme: 'rose', skin: true }, { theme: 'grape', skin: true, fx: 'glass' }, { theme: 'monet-white', skin: true, fx: 'material' }, { theme: 'monet-black', skin: true, icons: 'solar' } ];
let checks = 0, fails = 0;
const ok = (c, label, x) => { checks++; if (!c) fails++; console.log((c ? 'OK   ' : 'FAIL ') + label + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); };

function measure() {
  const rows = [];
  for (const t of document.querySelectorAll('.ipsReact_types')) {
    const blurb = t.previousElementSibling, btn = t.querySelector('.ipsReact_button');
    if (!btn || !blurb || !blurb.classList.contains('ipsReact_blurb')) continue;
    const shown = !blurb.classList.contains('ipsHide');
    const cnt = shown ? blurb.querySelector('.ipsReact_reactCount:last-child') : null;
    const pill = cnt && cnt.firstElementChild;
    const tc = getComputedStyle(t), bc = getComputedStyle(btn), pc = pill && getComputedStyle(pill);
    const br = btn.getBoundingClientRect(), cr = pill && pill.getBoundingClientRect(), lr = cnt && cnt.getBoundingClientRect();
    if (!br.width) continue;
    rows.push({
      shown,
      divider: [ tc.borderLeftWidth, tc.borderRightWidth ].some((w) => parseFloat(w) > 0),
      size: Math.round(br.width) + 'x' + Math.round(br.height),
      dy: cr ? Math.round(br.top - cr.top) : 0,
      gap: lr ? Math.round(document.documentElement.dir === 'rtl' ? lr.left - br.right : br.left - lr.right) : null,
      border: bc.borderTopWidth + ' ' + bc.borderTopColor, pillBorder: pc ? pc.borderTopWidth + ' ' + pc.borderTopColor : null,
      fill: bc.backgroundColor, pillFill: pc ? pc.backgroundColor : null,
      icon: (() => { const i = btn.querySelector('img'); const r = i && i.getBoundingClientRect(); return r ? Math.round(r.width) + 'x' + Math.round(r.height) : null; })(),
    });
  }
  return rows;
}

(async () => {
  for (const kind of [ 'phone', 'desktop' ]) {
    for (const light of [ false, true ]) {
      const dev = kind === 'phone' ? { ...devices['Pixel 7'] } : { viewport: { width: 1366, height: 900 } };
      const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'kadr-rb-')), { channel: 'chromium', headless: true, locale: 'ru-RU', ...dev, args: [ '--disable-extensions-except=' + ext, '--load-extension=' + ext ] });
      const ctl = await ctx.newPage();
      await ctl.goto('chrome-extension://' + id + '/popup.html');
      const setState = (s) => ctl.evaluate((s) => new Promise((r) => chrome.storage.local.clear(() => chrome.storage.local.set(s, r))), s);
      if (AUTH) await login(ctx);
      const page = await ctx.newPage();
      await setState({ theme: 'off', skin: false });
      await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
      await sleep(1000);
      if ((await page.evaluate(() => document.documentElement.dataset.focusScheme) === 'light') !== light) {
        const sel = '[data-focus-toggle-theme]:not(.focus-editor-panel)';
        const n = await page.locator(sel).count();
        for (let i = 0; i < n; i++) { const l = page.locator(sel).nth(i); if (await l.isVisible()) { await Promise.all([ page.waitForLoadState('load').catch(() => {}), l.click() ]); break; } }
        await sleep(2000);
      }
      for (const st of STATES) {
        await setState(st);
        await page.goto(TOPIC, { waitUntil: 'load', timeout: 60000 });
        await sleep(1500);
        if (!AUTH) await page.evaluate(addReactionButtons);
        await sleep(300);
        const rows = await page.evaluate(measure);
        const tag = kind + (AUTH ? ' auth' : '') + (light ? ' light' : ' dark') + '/' + st.theme + (st.fx ? '+' + st.fx : '');
        const withCounts = rows.filter((r) => r.shown);
        ok(rows.length > 0, tag + ': reaction buttons on the topic', rows.length);
        ok(rows.every((r) => !r.divider), tag + ': no divider before the button', rows.filter((r) => r.divider).length);
        ok(rows.every((r) => r.size === '34x34' && r.icon === '20x20'), tag + ': button 34x34 with a 20x20 icon', [ ...new Set(rows.map((r) => r.size + '/' + r.icon)) ]);
        ok(withCounts.every((r) => r.dy === 0 && r.gap === 7), tag + ': on the line of the counts, 7 px after the last one', [ ...new Set(withCounts.map((r) => 'dy' + r.dy + ' gap' + r.gap)) ]);
        ok(withCounts.every((r) => r.border === r.pillBorder && r.fill === r.pillFill), tag + ': border and fill of a count', withCounts.slice(0, 1).map((r) => [ r.border, r.pillBorder, r.fill, r.pillFill ]));
      }
      await ctx.close();
    }
  }
  console.log('react-button: ' + checks + ' checks, ' + fails + ' failures');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
