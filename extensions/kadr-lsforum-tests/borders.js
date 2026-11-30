const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { chromium, devices } = require('playwright');
const argv = process.argv.slice(2);
const ext = path.resolve(argv[0]);
const AUTH = argv.includes('--auth');
const LIGHT = argv.includes('--light');
const KIND = (argv.find((a) => a.startsWith('--kind=')) || '--kind=phone').slice(7);
const { login, logout } = require('./auth-login');
const { authPages } = require('./live-pages');
const { PAGES, BASE } = require('./pages');
const addReactionButtons = require('./reaction-fixture');
const addContentBlocks = require('./content-fixture');
const id = crypto.createHash('sha256').update(ext).digest('hex').slice(0, 32).split('').map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STATES = [
  { theme: 'rose', skin: true },
  { theme: 'grape', skin: true, fx: 'glass' },
  { theme: 'cobalt', skin: true, fx: 'material' },
  { theme: 'monet-white', skin: true, icons: 'remix' },
  { theme: 'monet-black', skin: true, icons: 'solar' },
];

function scan() {
  const out = [];
  const alpha = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 1; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const pathOf = (el) => { const p = []; for (let e = el; e && e !== document.body && p.length < 4; e = e.parentElement) p.unshift(e.localName + (e.id && !/\d{2,}/.test(e.id) ? '#' + e.id : '') + Array.from(e.classList).slice(0, 3).map((c) => '.' + c).join('')); return p.join(' > '); };
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const R = { TL: parseFloat(cs.borderTopLeftRadius), TR: parseFloat(cs.borderTopRightRadius), BR: parseFloat(cs.borderBottomRightRadius), BL: parseFloat(cs.borderBottomLeftRadius) };
    if (!(Math.max(R.TL, R.TR, R.BR, R.BL) >= 1)) continue;
    const on = { T: 'Top', R: 'Right', B: 'Bottom', L: 'Left' };
    const vis = Object.fromEntries(Object.entries(on).map(([ k, s ]) => [ k, parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && alpha(cs['border' + s + 'Color']) > 0.02 ]));
    const count = Object.values(vis).filter(Boolean).length;
    if (count === 0 || count === 4) continue;
    const ends = { T: [ 'TL', 'TR' ], R: [ 'TR', 'BR' ], B: [ 'BL', 'BR' ], L: [ 'TL', 'BL' ] };
    const bent = Object.keys(vis).filter((k) => vis[k] && ends[k].some((c) => R[c] >= 1));
    if (bent.length) out.push({ el: pathOf(el), sides: bent.join(''), rad: Math.round(Math.max(...bent.flatMap((k) => ends[k].map((c) => R[c])))), size: Math.round(r.width) + 'x' + Math.round(r.height) });
  }
  return out;
}

(async () => {
  const dev = KIND === 'phone' ? { ...devices['Pixel 7'] } : KIND === 'tablet' ? { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 900 } };
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'kadr-bd-')), { channel: 'chromium', headless: true, locale: 'ru-RU', ...dev, args: [ '--disable-extensions-except=' + ext, '--load-extension=' + ext ] });
  const ctl = await ctx.newPage();
  await ctl.goto('chrome-extension://' + id + '/popup.html');
  const setState = (s) => ctl.evaluate((s) => new Promise((r) => chrome.storage.local.clear(() => chrome.storage.local.set(s, r))), s);
  let pages = PAGES.filter(([ n ]) => ![ 'login', 'register' ].includes(n));
  if (AUTH) { await login(ctx); pages = (await authPages(ctx)).filter(([ , u ]) => u); }
  const page = await ctx.newPage();
  await setState({ theme: 'off', skin: false });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  await sleep(1000);
  const scheme = await page.evaluate(() => document.documentElement.dataset.focusScheme);
  if ((scheme === 'light') !== LIGHT) {
    const sel = '[data-focus-toggle-theme]:not(.focus-editor-panel)';
    const n = await page.locator(sel).count();
    for (let i = 0; i < n; i++) { const l = page.locator(sel).nth(i); if (await l.isVisible()) { await Promise.all([ page.waitForLoadState('load').catch(() => {}), l.click() ]); break; } }
    await sleep(2000);
  }
  const tag = KIND + (AUTH ? ' auth' : '') + (LIGHT ? ' light' : '');
  let checked = 0, bad = 0, buttons = 0, blocks = 0;
  for (const st of STATES) {
    await setState(st);
    const sn = st.theme + (st.fx ? '+' + st.fx : '');
    for (const [ pn, url ] of pages) {
      try { await page.goto(url, { waitUntil: 'load', timeout: 60000 }); } catch (e) { console.log('SKIP ' + tag + ' ' + sn + ' ' + pn + ' :: ' + String(e).slice(0, 80)); continue; }
      await sleep(1300);
      if (!AUTH) buttons += await page.evaluate(addReactionButtons);
      else buttons += await page.evaluate(() => document.querySelectorAll('.ipsReact_button').length);
      blocks += await page.evaluate(addContentBlocks);
      await sleep(200);
      const found = await page.evaluate(scan).catch(() => []);
      checked++;
      for (const f of found) { bad++; console.log('FAIL ' + tag + '/' + sn + ' ' + pn + ' :: ' + f.el + ' [' + f.sides + '] r=' + f.rad + ' ' + f.size); }
    }
  }
  if (AUTH) await logout(ctx);
  await ctx.close();
  console.log('borders: ' + tag + ', ' + checked + ' pages, ' + buttons + ' reaction buttons, ' + blocks + ' quote/spoiler/code blocks, ' + bad + ' bent');
})().catch((e) => { console.error(e); process.exit(2); });
