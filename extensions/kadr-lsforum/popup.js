(function () {
  'use strict';
  var K = window.KADR;
  var store = chrome.storage.local;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };

  var SHEET = /^#sheet/.test(location.hash);

  var UI = {
    external: 'M8 16 16 8M9.5 8H16v6.5',
    close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
    check: 'M5.5 12.5l4 4 9-9.5',
    chev: 'M7 10l5 5 5-5'
  };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function ui(name) {
    var s = document.createElementNS(SVGNS, 'svg'), p = document.createElementNS(SVGNS, 'path');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.9');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    p.setAttribute('d', UI[name]);
    s.appendChild(p);
    return s;
  }

  $('openSite').appendChild(ui('external'));
  $('closeSheet').appendChild(ui('close'));
  [].forEach.call(document.querySelectorAll('.chev'), function (c) { c.appendChild(ui('chev')); });

  function closeSheet() { try { parent.postMessage('kadr:close', '*'); } catch (e) {} }
  $('closeSheet').addEventListener('click', closeSheet);
  if (SHEET) document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  if (SHEET) (function () {
    var st = null;
    function say(m) { try { parent.postMessage(m, '*'); } catch (e) {} }
    document.addEventListener('touchstart', function (e) {
      st = null;
      if (e.touches.length !== 1 || (e.target.closest && e.target.closest('input[type="range"]'))) return;
      var t = e.touches[0], sc = document.scrollingElement;
      st = { x: t.screenX, y: t.screenY, at: e.timeStamp, top: !sc || sc.scrollTop <= 0, end: !sc || sc.scrollTop >= sc.scrollHeight - sc.clientHeight - 1, on: false, block: false, dy: 0 };
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!st) return;
      var t = e.touches[0], dy = t.screenY - st.y, dx = t.screenX - st.x;
      if (st.block) { if (e.cancelable) e.preventDefault(); return; }
      if (!st.on) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { st = null; return; }
        if (dy <= -8) {
          if (!st.end) { st = null; return; }
          st.block = true;
          if (e.cancelable) e.preventDefault();
          return;
        }
        if (dy < 10) return;
        if (!st.top) { st = null; return; }
        st.on = true;
      }
      if (e.cancelable) e.preventDefault();
      st.dy = Math.max(0, dy);
      say({ kadr: 'drag', dy: st.dy });
    }, { passive: false });
    function end(e) {
      var s0 = st;
      st = null;
      if (s0 && s0.on) say({ kadr: 'drop', dy: s0.dy, v: s0.dy / Math.max(1, e.timeStamp - s0.at) });
    }
    document.addEventListener('touchend', end);
    document.addEventListener('touchcancel', end);
  })();

  var cur = { theme: K.OFF, seed: null };
  var box = $('themes');
  var themeColor = document.createElement('meta');
  themeColor.name = 'theme-color';
  document.head.appendChild(themeColor);

  function themeVars(node, t) {
    node.style.setProperty('--t-bg', t.bg);
    node.style.setProperty('--t-s2', t.s2);
    node.style.setProperty('--t-s3', t.s3);
    node.style.setProperty('--t-acc', t.acc);
    node.style.setProperty('--t-ink', t.ink);
  }
  function check() { var c = el('span', 'th-ck'); c.appendChild(ui('check')); return c; }
  function tile(t) {
    var b = el('button', 'th');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.id = t.id;
    if (t.short) { b.title = t.name; b.setAttribute('aria-label', t.name); }
    var sw = el('span', 'th-sw');
    sw.appendChild(el('i'));
    b.append(sw, el('span', 'th-nm', t.short || t.name), check());
    themeVars(b, t.tile || t);
    b.addEventListener('click', function () { setTheme(t.id); });
    return b;
  }
  [K.NATIVE].concat(K.THEMES.filter(function (t) { return !t.group; })).forEach(function (t) { box.appendChild(tile(t)); });

  var seed = '#5ec8ff';
  var custom = el('button', 'th custom');
  custom.type = 'button';
  custom.setAttribute('role', 'radio');
  custom.dataset.id = 'custom';
  var cSw = el('span', 'th-sw');
  cSw.appendChild(el('i'));
  custom.append(cSw, el('span', 'th-nm', 'Свой'), check());
  box.appendChild(custom);
  var groups = {};
  K.THEMES.forEach(function (t) { if (t.group) (groups[t.group] = groups[t.group] || []).push(t); });
  Object.keys(groups).forEach(function (g) {
    box.appendChild(el('span', 'th-group', g));
    groups[g].forEach(function (t) { box.appendChild(tile(t)); });
  });
  var tune = $('tune'), tH = $('tuneH'), tS = $('tuneS'), tL = $('tuneL');

  function paintCustom() {
    themeVars(custom, K.fromAccent(seed));
    custom.title = seed.toUpperCase();
    var h = +tH.value, s = +tS.value, l = +tL.value;
    tS.style.setProperty('--track', 'linear-gradient(90deg, hsl(' + h + ' 15% ' + l + '%), hsl(' + h + ' 100% ' + l + '%))');
    tL.style.setProperty('--track', 'linear-gradient(90deg, hsl(' + h + ' ' + s + '% 30%), hsl(' + h + ' ' + s + '% 55%), hsl(' + h + ' ' + s + '% 85%))');
    tune.style.setProperty('--knob', seed);
  }
  function slidersFromSeed() {
    var hsl = K.toHsl(K.rgb(seed));
    tH.value = Math.round(hsl[0]);
    tS.value = Math.max(20, Math.round(hsl[1] * 100));
    tL.value = Math.min(80, Math.max(35, Math.round(hsl[2] * 100)));
  }
  var tuneTimer = 0;
  function onTune() {
    seed = K.hex(K.fromHsl(+tH.value, +tS.value / 100, +tL.value / 100));
    paintCustom();
    if (!tuneTimer) tuneTimer = setTimeout(function () { tuneTimer = 0; setTheme('custom', seed); }, 90);
  }
  [tH, tS, tL].forEach(function (r) {
    r.addEventListener('input', onTune);
    r.addEventListener('change', function () { clearTimeout(tuneTimer); tuneTimer = 0; setTheme('custom', seed); });
  });
  custom.addEventListener('click', function () {
    if (cur.theme === 'custom') tune.hidden = !tune.hidden;
    else { tune.hidden = false; setTheme('custom', seed); }
  });

  function radios() { return [].slice.call(box.querySelectorAll('[role="radio"]')); }
  box.addEventListener('keydown', function (e) {
    var k = e.key;
    var step = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 0;
    var list = radios(), i = list.indexOf(document.activeElement);
    if (!step || i < 0) return;
    e.preventDefault();
    var next = list[(i + step + list.length) % list.length];
    next.focus();
    next.click();
  });

  function setTheme(id, s) {
    cur.theme = id;
    if (id === 'custom') {
      cur.seed = s;
      store.set({ theme: 'custom', seed: s });
    } else {
      tune.hidden = true;
      store.set({ theme: id });
    }
    render();
  }
  function render() {
    var list = radios(), on = null;
    list.forEach(function (b) {
      var sel = b.dataset.id === cur.theme;
      b.setAttribute('aria-checked', String(sel));
      if (sel) on = b;
    });
    list.forEach(function (b) { b.tabIndex = b === (on || list[0]) ? 0 : -1; });
    var v = K.uiVars(cur);
    for (var k in v) root.style.setProperty(k, v[k]);
    themeColor.content = 'rgb(' + v['--bg'].split(' ').join(',') + ')';
  }

  var prefs = { skin: true, menuEntry: true, ckeTint: true, shadows: true, fx: 'plain', icons: 'native', postSize: 'm', quickReact: '', snow: 'fall', snowSize: 'm', snowCaps: true };
  var SNOW = { off: 'Без снега', soft: 'Мягкий', fall: 'Снег', storm: 'Метель' }, SNOW_SIZE = { s: 'мелкие', m: 'средние', l: 'крупные' };
  function renderOpts() {
    $('skinSwitch').setAttribute('aria-checked', String(prefs.skin));
    $('menuSwitch').setAttribute('aria-checked', String(prefs.menuEntry));
    $('ckeSwitch').setAttribute('aria-checked', String(prefs.ckeTint));
    $('shadowSwitch').setAttribute('aria-checked', String(prefs.shadows));
    [].forEach.call($('fxSeg').querySelectorAll('[data-fx]'), function (b) {
      var on = b.dataset.fx === prefs.fx;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    [].forEach.call($('icSeg').querySelectorAll('[data-ic]'), function (b) {
      var on = b.dataset.ic === prefs.icons;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    [].forEach.call($('fsSeg').querySelectorAll('[data-fs]'), function (b) {
      var on = b.dataset.fs === prefs.postSize;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    [].forEach.call(document.querySelectorAll('.dep'), function (o) { o.setAttribute('aria-disabled', String(!prefs.skin)); });
    $('capsSwitch').setAttribute('aria-checked', String(prefs.snowCaps));
    [].forEach.call($('snowSeg').querySelectorAll('[data-snow]'), function (b) {
      var on = b.dataset.snow === prefs.snow;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    [].forEach.call($('snowSizeSeg').querySelectorAll('[data-snowsize]'), function (b) {
      var on = b.dataset.snowsize === prefs.snowSize;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $('snowSizeSeg').parentNode.setAttribute('aria-disabled', String(prefs.snow === 'off'));
    var sub = prefs.snow === 'off' ? SNOW.off : SNOW[prefs.snow] + ', ' + SNOW_SIZE[prefs.snowSize];
    $('snowSub').textContent = sub + (prefs.snowCaps ? ' · сугробы' : '');
  }
  function toggle(id, key) {
    $(id).addEventListener('click', function () {
      prefs[key] = !prefs[key];
      var d = {}; d[key] = prefs[key];
      store.set(d);
      renderOpts();
      render();
    });
  }
  toggle('skinSwitch', 'skin');
  toggle('menuSwitch', 'menuEntry');
  toggle('ckeSwitch', 'ckeTint');
  toggle('shadowSwitch', 'shadows');
  toggle('capsSwitch', 'snowCaps');
  $('snowSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-snow]');
    if (!b) return;
    prefs.snow = b.dataset.snow;
    store.set({ snow: prefs.snow });
    renderOpts();
  });
  $('snowSizeSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-snowsize]');
    if (!b) return;
    prefs.snowSize = b.dataset.snowsize;
    store.set({ snowSize: prefs.snowSize });
    renderOpts();
  });
  $('fxSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fx]');
    if (!b) return;
    prefs.fx = b.dataset.fx;
    store.set({ fx: prefs.fx });
    renderOpts();
  });
  function segKeys(id, attr) {
    $(id).addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      var list = [].slice.call($(id).querySelectorAll('[' + attr + ']')), i = list.indexOf(document.activeElement);
      var next = list[(Math.max(0, i) + step + list.length) % list.length];
      next.focus();
      next.click();
    });
  }
  segKeys('fxSeg', 'data-fx');
  segKeys('icSeg', 'data-ic');
  segKeys('fsSeg', 'data-fs');
  segKeys('snowSeg', 'data-snow');
  segKeys('snowSizeSeg', 'data-snowsize');
  segKeys('qrGrid', 'data-qr');

  function group(id, key) {
    var g = $(id), head = g.querySelector('.grp-h'), body = g.querySelector('.grp-b');
    function set(open, save) {
      g.toggleAttribute('data-open', open);
      head.setAttribute('aria-expanded', String(open));
      body.inert = !open;
      if (save) { var d = {}; d[key] = open; store.set(d); }
    }
    head.addEventListener('click', function () { set(!g.hasAttribute('data-open'), true); });
    set(false, false);
    return set;
  }
  var openQr = group('qrGrp', 'qrOpen'), openTweaks = group('tweaksGrp', 'tweaksOpen'), openSnow = group('snowGrp', 'snowOpen');

  var RBASE = 'https://forum.ls-project.com/uploads/reactions/';
  var REACTS = [
    ['1', 'Like', 'heart.png', 1], ['13', 'Trophy', 'trophy.png'], ['14', 'Fire', 'fire.png'], ['8', 'Cool', 'sunglass.png'],
    ['12', 'Smile', 'smile.png'], ['3', 'Haha', 'react_haha.png'], ['4', 'Confused', 'react_confused.png'], ['5', 'Sad', 'react_sad.png'],
    ['17', 'Stupid', 'dumb.png'], ['11', 'Emot', 'emot.png'], ['10', 'Boss', 'boss.png'], ['6', 'LSP', '51501774_favca(1)(1).png'],
    ['7', 'Shit', 'cartoon.png'], ['16', 'Fart', 'fart.png'], ['18', 'Снежок', 'snooow.png'], ['19', 'Айсберг!', 'asberg.png'],
    ['21', 'AK47', 'AK47.png'], ['24', 'Спишь, бэйб?', '664233628_.gif']
  ].map(function (r) { return { id: r[0], name: r[1], img: RBASE + r[2], def: !!r[3] }; });
  var reacts = REACTS, qrSig = '';
  function qrId(v) { return /^\d{1,6}$/.test(String(v || '')) ? String(v) : ''; }
  function okReacts(list) {
    if (!Array.isArray(list)) return null;
    var out = list.filter(function (r) { return r && qrId(r.id) === r.id && typeof r.name === 'string' && /^https:\/\/forum\.ls-project\.com\//.test(r.img || ''); });
    return out.filter(function (r) { return !r.def; }).length ? out : null;
  }
  function qrPic(r) {
    var img = el('img');
    img.alt = '';
    img.decoding = 'async';
    img.addEventListener('error', function () { img.replaceWith(el('b', null, r.name.slice(0, 2))); });
    img.src = r.img;
    return img;
  }
  function renderQr() {
    var list = reacts.filter(function (r) { return !r.def; }), sig = JSON.stringify(list), grid = $('qrGrid'), cur = null;
    if (sig !== qrSig) {
      qrSig = sig;
      grid.textContent = '';
      var off = el('button', 'qr-it off', 'Выкл');
      off.type = 'button';
      off.setAttribute('role', 'radio');
      off.dataset.qr = '';
      off.title = 'Как на форуме: выбор реакции каждый раз';
      grid.appendChild(off);
      list.forEach(function (r) {
        var b = el('button', 'qr-it');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.dataset.qr = r.id;
        b.title = r.name;
        b.setAttribute('aria-label', r.name);
        b.appendChild(qrPic(r));
        grid.appendChild(b);
      });
    }
    list.forEach(function (r) { if (r.id === prefs.quickReact) cur = r; });
    var any = false;
    [].forEach.call(grid.querySelectorAll('[data-qr]'), function (b) {
      var on = b.dataset.qr === (cur ? cur.id : '');
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      any = any || on;
    });
    if (!any && grid.firstChild) grid.firstChild.tabIndex = 0;
    $('qrSub').textContent = cur ? cur.name : 'Выкл';
    var c = $('qrCur');
    c.textContent = '';
    if (cur) c.appendChild(qrPic(cur));
  }
  $('qrGrid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-qr]');
    if (!b) return;
    prefs.quickReact = b.dataset.qr;
    store.set({ quickReact: prefs.quickReact });
    renderQr();
  });
  $('fsSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fs]');
    if (!b) return;
    prefs.postSize = b.dataset.fs;
    store.set({ postSize: prefs.postSize });
    renderOpts();
  });

  var VER = chrome.runtime.getManifest().version;
  var CREDITS = [{ name: 'born to win', url: 'https://forum.ls-project.com/index.php?/profile/1751-born-to-win/' }];
  function verNum(v) { var p = String(v || '').split('.'); return (+p[0] || 0) * 1e6 + (+p[1] || 0) * 1e3 + (+p[2] || 0); }
  function showUpd(v) {
    var on = !!v && verNum(v) > verNum(VER);
    $('upd').hidden = !on;
    if (on) $('updTitle').textContent = 'Вышла версия ' + v;
  }
  $('ver').textContent = 'diseup ' + VER;
  if (CREDITS.length) {
    CREDITS.forEach(function (c, i) {
      if (i) $('creditNames').appendChild(document.createTextNode(', '));
      var a = el(c.url ? 'a' : 'span', null, c.name);
      if (c.url) { a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; }
      $('creditNames').appendChild(a);
    });
    $('credits').hidden = false;
  }
  if (SHEET) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://forum.ls-project.com/"]');
    if (!a) return;
    e.preventDefault();
    try { parent.postMessage({ kadr: 'go', url: a.href }, '*'); } catch (x) {}
  });
  chrome.storage.onChanged.addListener(function (ch, area) {
    if (area !== 'local') return;
    if (ch.updLatest) showUpd(ch.updLatest.newValue);
    if (ch.reactList) reacts = okReacts(ch.reactList.newValue) || REACTS;
    if (ch.quickReact) prefs.quickReact = qrId(ch.quickReact.newValue);
    if (ch.reactList || ch.quickReact) renderQr();
  });
  function setIcons(name) {
    prefs.icons = name;
    renderOpts();
    if (name === 'native') { store.set({ icons: 'native', iconCss: '', iconVer: VER }); return; }
    fetch('iconsets/' + name + '.css').then(function (r) { return r.text(); }).then(function (css) {
      if (prefs.icons === name) store.set({ icons: name, iconCss: css, iconVer: VER });
    }).catch(function () {});
  }
  $('icSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ic]');
    if (b) setIcons(b.dataset.ic);
  });

  function checkPerm() {
    if (!chrome.permissions || !chrome.permissions.contains) return;
    chrome.permissions.contains({ origins: K.HOSTS }, function (ok) { $('perm').hidden = !!ok; });
  }
  $('permBtn').addEventListener('click', function () {
    chrome.permissions.request({ origins: K.HOSTS }, function (ok) { if (ok) $('perm').hidden = true; });
  });

  store.get(['theme', 'seed', 'skin', 'menuEntry', 'ckeTint', 'shadows', 'fx', 'icons', 'postSize', 'updLatest', 'quickReact', 'reactList', 'qrOpen', 'tweaksOpen', 'snow', 'snowSize', 'snowCaps', 'snowOpen'], function (d) {
    d = d || {};
    cur = { theme: d.theme || K.OFF, seed: d.seed || null };
    if (/^#[0-9a-f]{6}$/i.test(d.seed || '')) seed = d.seed.toLowerCase();
    prefs.skin = d.skin !== false;
    prefs.menuEntry = d.menuEntry !== false;
    prefs.ckeTint = d.ckeTint !== false;
    prefs.shadows = d.shadows !== false;
    prefs.fx = d.fx === 'glass' || d.fx === 'material' ? d.fx : 'plain';
    prefs.icons = d.icons === 'solar' || d.icons === 'remix' ? d.icons : 'native';
    prefs.postSize = d.postSize === 'l' || d.postSize === 'xl' ? d.postSize : 'm';
    prefs.quickReact = qrId(d.quickReact);
    prefs.snow = SNOW[d.snow] ? d.snow : 'fall';
    prefs.snowSize = SNOW_SIZE[d.snowSize] ? d.snowSize : 'm';
    prefs.snowCaps = d.snowCaps !== false;
    reacts = okReacts(d.reactList) || REACTS;
    openQr(d.qrOpen === true, false);
    openTweaks(d.tweaksOpen === true, false);
    openSnow(d.snowOpen === true, false);
    showUpd(d.updLatest);
    slidersFromSeed();
    paintCustom();
    render();
    renderOpts();
    renderQr();
    checkPerm();
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });
  });
})();
