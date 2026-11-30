const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { chromium, devices } = require('playwright');
const HERE = process.env.KADR_TESTS || __dirname;
const { login, logout, guardReport, GUARD, BASE } = require(path.join(HERE, 'auth-login'));
const ext = path.resolve(process.argv[2]);
const KINDS = ((process.argv.find((a) => a.startsWith('--kinds=')) || '--kinds=phone,desktop').slice(8)).split(',');
const TOPIC = '/index.php?/topic/47-%D0%BB%D0%BE%D0%B3-%D0%BE%D0%B1%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B9/';
const idOf = (e) => crypto.createHash('sha256').update(e).digest('hex').slice(0, 32).split('').map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let checks = 0, fails = 0;
function ok(name, cond, info) {
  checks++;
  if (!cond) fails++;
  console.log((cond ? 'OK   ' : 'FAIL ') + name + (info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 300)));
}
function sent(from) { return GUARD.blocked.slice(from).filter((b) => /do=react/i.test(b)).map((b) => { const c = /comment=(\d+)/.exec(b), r = /reaction=(\d+)/.exec(b); return (c ? c[1] : '?') + ':' + (r ? r[1] : 'none') + (/do=unreact/i.test(b) ? ':un' : ''); }); }

async function boxes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-role="reactionInteraction"]')).map((box, i) => {
    const btn = box.querySelector(':scope > [data-action="reactLaunch"]'), head = btn && btn.querySelector(':scope > [data-role="reaction"]');
    const href = head ? head.getAttribute('href') : '';
    return { i, reacted: !!btn && btn.classList.contains('ipsReact_reacted'), head: (/[?&]reaction=(\d+)/.exec(href) || [])[1] || '', comment: (/[?&]comment=(\d+)/.exec(href) || [])[1] || '', defInList: !!box.querySelector('[data-role="reactTypes"] [data-defaultreaction]'), n: box.querySelectorAll('[data-role="reaction"]').length };
  }));
}
async function pickerState(page, i) {
  return page.evaluate((i) => {
    const box = document.querySelectorAll('[data-role="reactionInteraction"]')[i], ul = box.querySelector('[data-role="reactTypes"]'), cs = getComputedStyle(ul);
    return { active: box.classList.contains('ipsReact_types_active'), shown: cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05, cls: ul.className };
  }, i);
}
async function watchFlash(page, i) {
  await page.evaluate((i) => {
    const box = document.querySelectorAll('[data-role="reactionInteraction"]')[i], ul = box.querySelector('[data-role="reactTypes"]'), t0 = performance.now();
    window.__kadrFlash = 0;
    (function f() {
      const cs = getComputedStyle(ul);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05) window.__kadrFlash++;
      if (performance.now() - t0 < 1500) requestAnimationFrame(f);
    })();
  }, i);
}
async function dismiss(page) {
  await page.evaluate(() => {
    document.querySelectorAll('.ipsAlert button, .ipsAlert [data-action]').forEach((b) => { if (b.getClientRects().length) b.click(); });
  }).catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(500);
}
async function headLoc(page, i) { return page.locator('[data-role="reactionInteraction"]').nth(i).locator(':scope > [data-action="reactLaunch"] > [data-role="reaction"]'); }
async function neutralTap(page) {
  const b = await page.locator('h1.ipsType_pageTitle, .ipsPageHeader h1').first().boundingBox();
  if (b) await page.touchscreen.tap(b.x + 4, b.y + b.height / 2);
}
async function longPress(page, cdp, i) {
  const h = await headLoc(page, i);
  await h.scrollIntoViewIfNeeded();
  await sleep(300);
  const b = await h.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [ { x, y } ] });
  await sleep(750);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(700);
}

async function run(kind) {
  const phone = kind === 'phone';
  const dev = Object.assign({}, devices['Pixel 7']);
  delete dev.defaultBrowserType;
  const opts = Object.assign({ channel: 'chromium', headless: true, locale: 'ru-RU', args: [ '--disable-extensions-except=' + ext, '--load-extension=' + ext ] }, phone ? dev : { viewport: { width: 1366, height: 900 } });
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'kadr-qr-')), opts);
  await login(ctx);
  const ctl = await ctx.newPage();
  await ctl.goto('chrome-extension://' + idOf(ext) + '/popup.html');
  const setState = (s) => ctl.evaluate((s) => new Promise((r) => chrome.storage.local.clear(() => chrome.storage.local.set(s, r))), s);
  const getState = (k) => ctl.evaluate((k) => new Promise((r) => chrome.storage.local.get(k, r)), k);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
  await setState({ theme: 'rose', skin: true, quickReact: '14' });
  await page.goto(BASE + TOPIC, { waitUntil: 'load', timeout: 90000 });
  await sleep(2000);
  let list = await boxes(page);
  const free = list.filter((b) => !b.reacted);
  ok(kind + ': reaction buttons on the topic', free.length >= 4, list.length + ' boxes, ' + free.length + ' without my reaction');
  ok(kind + ': the button shows the chosen reaction', free.length > 0 && free.every((b) => b.head === '14' && b.defInList), free.slice(0, 3));
  ok(kind + ': nothing lost from the picker', free.every((b) => b.n === list[0].n), [ ...new Set(list.map((b) => b.n)) ]);
  ok(kind + ': html.kadr-qr is set', await page.evaluate(() => document.documentElement.classList.contains('kadr-qr')));
  const rl = (await getState('reactList')).reactList;
  ok(kind + ': reaction list saved for the settings', Array.isArray(rl) && rl.length >= 2 && rl.filter((r) => r.def).length === 1 && rl.some((r) => r.id === '14') && rl.every((r) => /^https:\/\/forum\.ls-project\.com\//.test(r.img)), (rl || []).map((r) => r.id + (r.def ? '*' : '')).join(','));

  const a = free[0], from1 = GUARD.blocked.length;
  await watchFlash(page, a.i);
  const h1 = await headLoc(page, a.i);
  await h1.scrollIntoViewIfNeeded();
  if (phone) await h1.tap(); else await h1.click();
  await sleep(1600);
  const s1 = sent(from1);
  ok(kind + ': one tap sends the chosen reaction', s1.length === 1 && s1[0] === a.comment + ':14', s1);
  if (phone) ok(kind + ': the picker does not flash on the tap', (await page.evaluate(() => window.__kadrFlash)) === 0, await page.evaluate(() => window.__kadrFlash));
  await dismiss(page);

  if (phone) {
    const cdp = await ctx.newCDPSession(page);
    const b = free[1], from2 = GUARD.blocked.length;
    await longPress(page, cdp, b.i);
    const p2 = await pickerState(page, b.i);
    ok(kind + ': long press opens the picker', p2.active && p2.shown, p2);
    ok(kind + ': long press sends nothing', sent(from2).length === 0, sent(from2));
    await neutralTap(page);
    await sleep(1200);
    const p3 = await pickerState(page, b.i);
    ok(kind + ': a tap elsewhere closes it', !p3.active && !p3.shown, p3);
    ok(kind + ': still nothing sent', sent(from2).length === 0, sent(from2));
    const c = free[2], from3 = GUARD.blocked.length;
    await longPress(page, cdp, c.i);
    const haha = page.locator('[data-role="reactionInteraction"]').nth(c.i).locator('[data-role="reactTypes"] a[data-role="reaction"][href*="reaction=3&"]');
    await haha.tap();
    await sleep(1600);
    const s3 = sent(from3);
    ok(kind + ': another reaction from the long-press picker', s3.length === 1 && s3[0] === c.comment + ':3', s3);
    await dismiss(page);
  } else {
    const b = free[1], from2 = GUARD.blocked.length;
    const box = page.locator('[data-role="reactionInteraction"]').nth(b.i);
    await box.scrollIntoViewIfNeeded();
    await (await headLoc(page, b.i)).hover();
    await sleep(700);
    const p2 = await pickerState(page, b.i);
    ok(kind + ': hover opens the picker', p2.shown, p2);
    await box.locator('[data-role="reactTypes"] a[data-role="reaction"][data-defaultreaction]').click();
    await sleep(1600);
    const s2 = sent(from2);
    ok(kind + ': Like from the picker still works', s2.length === 1 && s2[0] === b.comment + ':1', s2);
    await dismiss(page);
    await page.mouse.move(5, 5);
  }

  await page.reload({ waitUntil: 'load' });
  await sleep(1800);
  await setState({ theme: 'rose', skin: true, quickReact: '' });
  await sleep(900);
  list = await boxes(page);
  const free2 = list.filter((b) => !b.reacted);
  ok(kind + ': off brings Like back without a reload', free2.length > 0 && free2.every((b) => b.head === '1' && !b.defInList), free2.slice(0, 3));
  ok(kind + ': off clears html.kadr-qr', !(await page.evaluate(() => document.documentElement.classList.contains('kadr-qr'))));
  const d = free2[3] || free2[0], from4 = GUARD.blocked.length;
  const h4 = await headLoc(page, d.i);
  await h4.scrollIntoViewIfNeeded();
  if (phone) {
    await h4.tap();
    await sleep(900);
    const p4 = await pickerState(page, d.i);
    ok(kind + ': off: a tap opens the forum picker as before', p4.active && p4.shown && sent(from4).length === 0, { p4, sent: sent(from4) });
    await neutralTap(page);
    await sleep(900);
  } else {
    await h4.click();
    await sleep(1600);
    const s4 = sent(from4);
    ok(kind + ': off: a click sends Like as before', s4.length === 1 && s4[0] === d.comment + ':1', s4);
    await dismiss(page);
  }

  await setState({ theme: 'rose', skin: true, quickReact: '7' });
  await sleep(900);
  list = await boxes(page);
  ok(kind + ': switching the reaction updates open pages', list.filter((b) => !b.reacted).every((b) => b.head === '7'), list.slice(0, 3).map((b) => b.head));
  await setState({ theme: 'off', skin: false, quickReact: '7' });
  await page.reload({ waitUntil: 'load' });
  await sleep(1800);
  list = await boxes(page);
  ok(kind + ': works with the design switched off', list.filter((b) => !b.reacted).every((b) => b.head === '7'), list.slice(0, 3).map((b) => b.head));
  ok(kind + ': no page errors', errs.length === 0, errs);
  await page.close();
  await ctl.close();
  console.log(kind + ' logout: ' + JSON.stringify(await logout(ctx)));
  await ctx.close();
}

(async () => {
  if (!process.env.KADR_CRED) { console.log('quick-react: needs an account, set KADR_CRED'); process.exit(0); }
  for (const k of KINDS) await run(k);
  console.log('blocked: ' + JSON.stringify(guardReport()));
  const real = GUARD.blocked.filter((b) => !/cdn-cgi/.test(b) && !/do=react/i.test(b));
  ok('nothing else tried to write', real.length === 0, real);
  console.log('quick-react: ' + checks + ' checks, ' + fails + ' failures');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
