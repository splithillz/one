const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { chromium, devices } = require('playwright');
const ext = path.resolve(process.argv[2]);
const id = crypto.createHash('sha256').update(ext).digest('hex').slice(0, 32).split('').map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
const VER = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8')).version;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, n = 0;
const check = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '\n       got  ' + JSON.stringify(got) + '\n       want ' + JSON.stringify(want))); };

const STATE = () => {
  const g = (id) => { const e = document.getElementById(id), b = e.querySelector('.grp-b'); return { open: e.hasAttribute('data-open'), expanded: e.querySelector('.grp-h').getAttribute('aria-expanded'), inert: b.inert, h: Math.round(b.getBoundingClientRect().height) }; };
  return { qr: g('qrGrp'), tweaks: g('tweaksGrp') };
};

async function run(kind) {
  const phone = kind === 'sheet';
  const dev = Object.assign({}, devices['Pixel 7']);
  delete dev.defaultBrowserType;
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'kadr-pg-')), Object.assign({ channel: 'chromium', headless: true, locale: 'ru-RU', args: [ `--disable-extensions-except=${ext}`, `--load-extension=${ext}` ] }, phone ? Object.assign(dev, { viewport: { width: 320, height: 700 } }) : { viewport: { width: 380, height: 900 } }));
  const url = `chrome-extension://${id}/popup.html` + (phone ? '#sheet' : '');
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`chrome-extension://${id}/popup.html`);
  const set = (s) => page.evaluate((s) => new Promise((r) => chrome.storage.local.clear(() => chrome.storage.local.set(s, r))), s);
  const get = (k) => page.evaluate((k) => new Promise((r) => chrome.storage.local.get(k, (d) => r(d[k]))), k);
  const open = async () => { await page.goto('about:blank'); await page.goto(url); await sleep(700); };
  const tap = (sel) => phone ? page.locator(sel).tap() : page.locator(sel).click();
  const k = kind + ': ';

  await set({ theme: 'rose', skin: true });
  await open();
  check(k + 'название слева внизу', await page.evaluate(() => document.getElementById('ver').textContent), 'diseup ' + VER);
  check(k + 'название в шапке', await page.evaluate(() => document.querySelector('.brand').firstChild.textContent.trim()), 'diseup');
  check(k + 'логотип: белая D на чёрном', await page.evaluate(() => [getComputedStyle(document.querySelector('.logo .logo-bg')).fill, getComputedStyle(document.querySelector('.logo .logo-d')).fill]), ['rgb(0, 0, 0)', 'rgb(255, 255, 255)']);
  check(k + 'обе группы свёрнуты, содержимое недоступно', await page.evaluate(STATE), { qr: { open: false, expanded: 'false', inert: true, h: 0 }, tweaks: { open: false, expanded: 'false', inert: true, h: 0 } });
  check(k + 'в «Мелких настройках» ровно 4 настройки', await page.evaluate(() => document.querySelectorAll('#tweaksBody .sub').length), 4);
  check(k + 'а снаружи их больше нет', await page.evaluate(() => ['ckeSwitch', 'shadowSwitch', 'fsSeg', 'icSeg'].map((i) => !!document.getElementById(i).closest('#tweaksBody'))), [true, true, true, true]);

  await tap('#tweaksBtn');
  await sleep(700);
  const st1 = await page.evaluate(STATE);
  check(k + 'тап раскрывает «Мелкие настройки»', [st1.tweaks.open, st1.tweaks.expanded, st1.tweaks.inert, st1.tweaks.h > 150], [true, 'true', false, true]);
  check(k + 'раскрытие запомнено', await get('tweaksOpen'), true);
  await tap('#shadowSwitch');
  await sleep(200);
  check(k + 'переключатель внутри работает', await get('shadows'), false);
  await tap('#icSeg [data-ic="remix"]');
  await sleep(400);
  check(k + 'выбор иконок внутри работает', await get('icons'), 'remix');
  await open();
  check(k + 'после повторного открытия группа раскрыта', (await page.evaluate(STATE)).tweaks.open, true);
  await tap('#tweaksBtn');
  await sleep(700);
  check(k + 'второй тап сворачивает', [(await page.evaluate(STATE)).tweaks.h, await get('tweaksOpen')], [0, false]);

  await tap('#qrBtn');
  await sleep(700);
  const items = await page.evaluate(() => Array.from(document.querySelectorAll('#qrGrid [data-qr]')).map((b) => b.dataset.qr));
  check(k + 'выбор реакции: «Выкл» и 17 реакций форума', [items.length, items[0], items.includes('1')], [18, '', false]);
  check(k + 'по умолчанию «Выкл»', await page.evaluate(() => [document.getElementById('qrSub').textContent, document.querySelector('#qrGrid [aria-checked="true"]').dataset.qr, document.getElementById('qrCur').childElementCount]), ['Выкл', '', 0]);
  await tap('#qrGrid [data-qr="14"]');
  await sleep(300);
  check(k + 'тап по реакции сохраняет её', await get('quickReact'), '14');
  check(k + 'в заголовке — выбранная реакция', await page.evaluate(() => [document.getElementById('qrSub').textContent, (document.querySelector('#qrCur img') || {}).src || '']), ['Fire', 'https://forum.ls-project.com/uploads/reactions/fire.png']);
  await page.focus('#qrGrid [data-qr="14"]');
  await page.keyboard.press('ArrowRight');
  await sleep(200);
  check(k + 'стрелка вправо выбирает следующую', await get('quickReact'), '8');
  await tap('#qrGrid [data-qr=""]');
  await sleep(200);
  check(k + '«Выкл» выключает', await get('quickReact'), '');

  await set({ theme: 'rose', skin: true, qrOpen: true, reactList: [ { id: '1', name: 'Like', img: 'https://forum.ls-project.com/uploads/reactions/heart.png', def: true }, { id: '30', name: 'Новая', img: 'https://forum.ls-project.com/uploads/reactions/new.png', def: false }, { id: '14', name: 'Fire', img: 'https://forum.ls-project.com/uploads/reactions/fire.png', def: false } ] });
  await open();
  check(k + 'список реакций берётся с форума', await page.evaluate(() => Array.from(document.querySelectorAll('#qrGrid [data-qr]')).map((b) => b.dataset.qr)), ['', '30', '14']);
  await sleep(1500);
  check(k + 'не загрузилась картинка — подпись вместо пустоты', await page.evaluate(() => (document.querySelector('#qrGrid [data-qr="30"] b') || {}).textContent || ''), 'Но');
  await set({ theme: 'rose', skin: true, qrOpen: true, reactList: [ { id: '1', name: 'x', img: 'javascript:alert(1)', def: false }, { id: 'zz', name: 'y', img: 'https://evil.example/a.png' } ] });
  await open();
  check(k + 'чужие адреса в списке не принимаются', await page.evaluate(() => document.querySelectorAll('#qrGrid [data-qr]').length), 18);

  await set({ theme: 'rose', skin: false, tweaksOpen: true });
  await open();
  check(k + 'без нового дизайна мелкие настройки неактивны', await page.evaluate(() => Array.from(document.querySelectorAll('#tweaksBody .sub')).map((s) => s.getAttribute('aria-disabled'))), ['true', 'true', 'true', 'true']);
  check(k + 'а быстрая реакция активна', await page.evaluate(() => document.getElementById('qrGrp').getAttribute('aria-disabled')), null);
  check(k + 'без горизонтальной прокрутки', await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  check(k + 'без ошибок', errs, []);
  await ctx.close();
}

(async () => {
  await run('popup');
  await run('sheet');
  console.log(`popup-groups: ${n} checks, ${fails} failures`);
})().catch((e) => { console.error(e); process.exit(2); });
