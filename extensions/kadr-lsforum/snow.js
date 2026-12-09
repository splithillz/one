(function () {
  'use strict';
  if (window.__kdrSnow) return;
  window.__kdrSnow = true;

  var store = chrome.storage.local;
  var root = document.documentElement;
  var TAU = Math.PI * 2;
  var MODES = {
    soft: { density: 42, speed: .75, wind: 14, gust: 0 },
    fall: { density: 95, speed: 1, wind: 26, gust: 18 },
    storm: { density: 190, speed: 1.55, wind: 70, gust: 95 }
  };
  var SIZES = { s: .72, m: 1, l: 1.45 };
  var CAP_SEL = [
    '.ipsButton_primary', '.ipsButton_important', '.ipsButton_alternate', '.ipsButton_normal', '.ipsButton_light',
    '#elRegisterButton', '#elUserNav', '#elSearch', '.lsp-server-widget', '.cForumList .ipsDataList', '.ipsWidget',
    '.focus-social a', '.ipsPagination'
  ].join(',');
  var SKIP = 'kadr-sheet, .ipsMenu, .ipsModal, .ipsHovercard, .ipsDialog, kdr-caps';

  var cfg = { snow: 'fall', snowSize: 'm', snowCaps: true };
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var canvas = null, ctx = null, W = 0, H = 0, DPR = 1;
  var flakes = [], grains = [], caps = [], capOf = new WeakMap();
  var sprites = null, light = false, raf = 0, last = 0, tick = 0, clock = 0, running = false;
  var mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 }, scrollY0 = 0, scrollAt = -1, sticky = null, scanTimer = 0, gustV = 0, gustT = 0;
  var gov = { acc: 0, n: 0, level: 0, slow: 0, prev: 0, probing: false, probeAt: 0 }, shownAt = 0, lastScan = -9;
  var docLayer = null, stickyLayer = null, layoutQueued = false;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function now() { return performance.now() / 1000; }

  function dot(r, soft, halo) {
    var s = Math.ceil(r * 2 + 6), c = document.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d'), m = s / 2;
    if (halo) {
      var h = g.createRadialGradient(m, m, r * .4, m, m, r + 2.5);
      h.addColorStop(0, 'rgba(40,55,80,.32)');
      h.addColorStop(1, 'rgba(40,55,80,0)');
      g.fillStyle = h;
      g.fillRect(0, 0, s, s);
    }
    var gr = g.createRadialGradient(m - r * .25, m - r * .25, 0, m, m, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(soft ? .25 : .55, 'rgba(250,252,255,' + (soft ? .7 : .95) + ')');
    gr.addColorStop(1, 'rgba(235,243,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(m, m, r, 0, TAU);
    g.fill();
    return c;
  }

  function crystal(r, halo) {
    var s = Math.ceil(r * 2 + 10), c = document.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d'), m = s / 2;
    g.translate(m, m);
    g.lineCap = 'round';
    var pass = halo ? [ [ 'rgba(40,55,80,.38)', 2.6, 0 ], [ '#fff', 1.15, 4 ] ] : [ [ '#fff', 1.15, 5 ] ];
    pass.forEach(function (p) {
      g.strokeStyle = p[0];
      g.lineWidth = Math.max(.8, r / 7) * p[1];
      g.shadowColor = 'rgba(210,230,255,.9)';
      g.shadowBlur = p[2];
      for (var i = 0; i < 6; i++) {
        g.save();
        g.rotate(i * TAU / 6);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -r);
        g.moveTo(0, -r * .5);
        g.lineTo(-r * .26, -r * .74);
        g.moveTo(0, -r * .5);
        g.lineTo(r * .26, -r * .74);
        g.moveTo(0, -r * .78);
        g.lineTo(-r * .14, -r * .92);
        g.moveTo(0, -r * .78);
        g.lineTo(r * .14, -r * .92);
        g.stroke();
        g.restore();
      }
    });
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, 0, Math.max(1, r / 6), 0, TAU);
    g.fill();
    return c;
  }

  function buildSprites() {
    var k = SIZES[cfg.snowSize] || 1, i, out = { dots: [], soft: [], crys: [] };
    for (i = 0; i < 12; i++) out.dots.push(dot((.7 + i * .38) * k * DPR, false, light));
    for (i = 0; i < 4; i++) out.soft.push(dot((7 + i * 3.2) * k * DPR, true, false));
    for (i = 0; i < 4; i++) out.crys.push(crystal((5.5 + i * 1.9) * k * DPR, light));
    sprites = out;
  }

  function spawn(f, top) {
    var z = Math.pow(Math.random(), 1.6);
    f.z = z;
    f.x = rand(-40, W + 40);
    f.y = top ? rand(-60, -8) : rand(-20, H);
    f.py = f.y;
    f.vx = 0;
    f.vy = (16 + 74 * z) * (.82 + Math.random() * .36);
    f.sway = rand(6, 22) * (.4 + z);
    f.freq = rand(.35, 1.2);
    f.ph = rand(0, TAU);
    f.rot = rand(0, TAU);
    f.vr = rand(-1.4, 1.4);
    if (z > .955 && Math.random() < .55) { f.kind = 2; f.s = (Math.random() * 4) | 0; f.a = rand(.18, .34); f.vy *= .7; }
    else if (z > .78 && Math.random() < .22) { f.kind = 1; f.s = (Math.random() * 4) | 0; f.a = rand(.75, .95); }
    else { f.kind = 0; f.s = clamp(Math.round(z * 11 + rand(-1, 1)), 0, 11); f.a = .38 + z * .55; }
    return f;
  }

  function falling() { return !!MODES[cfg.snow] && !reduce; }

  function want() {
    if (!falling()) return 0;
    return clamp(Math.round(MODES[cfg.snow].density * W * H / 1e6), 12, 460);
  }

  function fill() {
    var n = want();
    while (flakes.length < n) flakes.push(spawn({}, false));
    if (flakes.length > n) flakes.length = n;
  }

  function alpha(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return c && c !== 'transparent' ? 1 : 0;
    var p = m[1].split(/[\s,\/]+/).filter(Boolean);
    return p.length > 3 ? parseFloat(p[3]) : 1;
  }

  function solid(cs) {
    return alpha(cs.backgroundColor) > .04 || cs.backgroundImage !== 'none' || (cs.boxShadow && cs.boxShadow !== 'none') ||
      (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && alpha(cs.borderTopColor) > .04);
  }

  function findSticky() {
    var c = document.querySelectorAll('#ipsLayout_header, #ipsLayout_header > header, .focus-sticky-header, #ipsLayout_header .ipsNavBar_primary');
    for (var i = 0; i < c.length; i++) {
      var p = getComputedStyle(c[i]).position;
      if (p === 'sticky' || p === 'fixed') return c[i];
    }
    return null;
  }

  function layerEl(z) {
    var l = document.createElement('kdr-caps');
    l.setAttribute('aria-hidden', 'true');
    l.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:visible;pointer-events:none;display:block;z-index:' + z;
    return l;
  }

  function ensureLayers() {
    if (!docLayer) docLayer = layerEl(300);
    if (docLayer.parentNode !== document.body) document.body.appendChild(docLayer);
    if (sticky) {
      if (!stickyLayer) stickyLayer = layerEl(5);
      if (stickyLayer.parentNode !== sticky) sticky.appendChild(stickyLayer);
    } else if (stickyLayer && stickyLayer.parentNode) stickyLayer.remove();
  }

  function newCap(el, r, cs) {
    var box = el.matches('.ipsDataList, .ipsWidget, .lsp-server-widget, .ipsPagination'), half = Math.min(r.width, r.height) / 2;
    var rL = Math.min(half, parseFloat(cs.borderTopLeftRadius) || 0), rR = Math.min(half, parseFloat(cs.borderTopRightRadius) || 0);
    var max = box ? 11 : clamp(r.height * .3, 5, 9), cw = 3, n = Math.max(4, Math.ceil(r.width / cw) + 1);
    var cap = { el: el, n: n, cw: cw, max: max, h: new Float32Array(n), base: new Float32Array(n), dr: new Float32Array(n), drMax: Math.max(rL, rR), sp: [], cool: -9, w: r.width, inSticky: false, node: null, dirty: true, paintAt: -9, rl: 0, rt: 0, l: 0, t: 0, vis: false, pad: 7, lift: 0 };
    var a = rand(0, 9), b = rand(0, 9);
    for (var i = 0; i < n; i++) {
      var u = i / (n - 1), x = u * r.width;
      cap.dr[i] = x < rL ? rL - Math.sqrt(Math.max(0, rL * rL - (rL - x) * (rL - x))) : x > r.width - rR ? rR - Math.sqrt(Math.max(0, rR * rR - (x - r.width + rR) * (x - r.width + rR))) : 0;
      var dl = rL ? x / (rL * 1.15 + 3) : x / 5, dR = rR ? (r.width - x) / (rR * 1.15 + 3) : (r.width - x) / 5;
      var edge = Math.min(1, dl, dR);
      var noise = .5 + .28 * Math.sin(u * 9.7 + a) + .17 * Math.sin(u * 23.1 + b) + .08 * Math.sin(u * 51 + a * 2);
      cap.base[i] = edge * edge * (3 - 2 * edge);
      cap.h[i] = max * clamp(noise, .2, 1) * cap.base[i] * rand(.55, .8);
    }
    for (var j = 0; j < Math.max(1, Math.round(r.width / 90)); j++) cap.sp.push({ u: rand(.08, .92), d: rand(2.2, 4.8), o: rand(0, 5) });
    return cap;
  }

  function paintCap(cap) {
    var pad = 7, lift = cap.max * 1.1, w = cap.w + pad * 2, h = lift + pad * 2 + 6 + cap.drMax, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!cap.node) {
      cap.node = document.createElement('div');
      cap.node.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
      cap.cv = document.createElement('canvas');
      cap.cv.style.cssText = 'position:absolute;left:0;top:0;display:block';
      cap.node.appendChild(cap.cv);
    }
    cap.pad = pad;
    cap.lift = lift;
    cap.cv.width = Math.ceil(w * dpr);
    cap.cv.height = Math.ceil(h * dpr);
    cap.cv.style.width = w + 'px';
    cap.cv.style.height = h + 'px';
    cap.dirty = false;
    cap.paintAt = clock;
    var g = cap.cv.getContext('2d'), l = pad, top = pad + lift, n = cap.n, cw = cap.cw, i, x, y, peak = 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    for (i = 0; i < n; i++) if (cap.h[i] > peak) peak = cap.h[i];
    cap.node.style.visibility = peak < .4 ? 'hidden' : '';
    if (peak >= .4) {
      var X = function (k) { return Math.min(l + k * cw, l + cap.w); };
      g.beginPath();
      var px = X(0), py = top + cap.dr[0] - cap.h[0];
      g.moveTo(px, py);
      for (i = 1; i < n; i++) {
        x = X(i);
        y = top + cap.dr[i] - cap.h[i];
        g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x; py = y;
      }
      g.lineTo(px, py);
      for (i = n - 1; i >= 0; i--) {
        var b = cap.base[i], fill = cap.h[i] / cap.max;
        y = top + cap.dr[i] + b * (1.3 + fill * fill * (1.4 + 1.3 * Math.sin(i * 1.7 + cap.n)));
        g.lineTo(X(i), y);
      }
      g.closePath();
      var gr = g.createLinearGradient(0, top - cap.max, 0, top + 3);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(.55, '#f4f8fd');
      gr.addColorStop(1, light ? '#cfdbe9' : '#dce7f4');
      g.save();
      g.shadowColor = light ? 'rgba(40,60,90,.35)' : 'rgba(0,0,0,.55)';
      g.shadowBlur = 5 * dpr;
      g.shadowOffsetY = 1.5 * dpr;
      g.fillStyle = gr;
      g.fill();
      g.restore();
      if (light) {
        g.strokeStyle = 'rgba(80,100,130,.35)';
        g.lineWidth = .8;
        g.stroke();
      }
    }
    var sparks = cap.node.querySelectorAll('i');
    for (i = 0; i < cap.sp.length; i++) {
      var s = cap.sp[i], ci = Math.round(s.u * (n - 1)), el = sparks[i];
      if (!el) {
        el = document.createElement('i');
        el.className = 'kdr-spark';
        el.style.animationDuration = s.d.toFixed(2) + 's';
        el.style.animationDelay = (-s.o).toFixed(2) + 's';
        cap.node.appendChild(el);
      }
      el.style.display = cap.h[ci] < 2.2 || light ? 'none' : '';
      el.style.left = (l + ci * cw - 3.5) + 'px';
      el.style.top = (top + cap.dr[ci] - cap.h[ci] * .55 - 3.5) + 'px';
    }
  }

  function layoutAll() {
    var dO = docLayer && docLayer.parentNode ? docLayer.getBoundingClientRect() : null;
    var sO = stickyLayer && stickyLayer.parentNode ? stickyLayer.getBoundingClientRect() : null, i, c, o, r;
    for (i = 0; i < caps.length; i++) {
      c = caps[i];
      o = c.inSticky ? sO : dO;
      if (!o) { c.skip = true; continue; }
      r = c.el.getBoundingClientRect();
      c.skip = false;
      c.rl = r.left - o.left;
      c.rt = r.top - o.top;
    }
    for (i = 0; i < caps.length; i++) {
      c = caps[i];
      if (c.skip) continue;
      if (!c.node || c.dirty) paintCap(c);
      var layer = c.inSticky ? stickyLayer : docLayer;
      if (c.node.parentNode !== layer) layer.appendChild(c.node);
      c.node.style.transform = 'translate(' + (c.rl - c.pad).toFixed(1) + 'px,' + (c.rt - c.lift - c.pad).toFixed(1) + 'px)';
    }
  }

  function dropCaps() {
    caps.forEach(function (c) { if (c.node) c.node.remove(); });
    caps = [];
    if (docLayer) docLayer.remove();
    if (stickyLayer) stickyLayer.remove();
  }

  function scan() {
    lastScan = now();
    if (canvas) canvas.setAttribute('data-kdr-state', [ flakes.length, caps.length, grains.length, cfg.snow, cfg.snowSize, cfg.snowCaps ? 1 : 0, gov.level ].join(' '));
    root.setAttribute('data-kdr-caps', String(caps.length));
    if (!document.body) return;
    sticky = findSticky();
    var lightNow = root.getAttribute('data-focus-scheme') === 'light';
    if (lightNow !== light) {
      light = lightNow;
      if (running) buildSprites();
      caps.forEach(function (c) { c.dirty = true; });
    }
    if (!cfg.snowCaps) { dropCaps(); return; }
    var vh = window.innerHeight, list = document.querySelectorAll(CAP_SEL), near = [], out = [], i, el, r;
    for (i = 0; i < list.length; i++) {
      r = list[i].getBoundingClientRect();
      if (r.width >= 28 && r.height >= 14 && r.bottom > -vh && r.top < vh * 2) near.push([ list[i], r ]);
    }
    for (i = 0; i < near.length && out.length < 48; i++) {
      el = near[i][0];
      r = near[i][1];
      if (el.closest(SKIP) || (el.parentElement && el.parentElement.closest(CAP_SEL))) continue;
      var cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || +cs.opacity < .2 || !solid(cs)) continue;
      var cap = capOf.get(el);
      if (cap && Math.abs(cap.w - r.width) > 6) {
        if (cap.node) cap.node.remove();
        cap = null;
      }
      if (!cap) {
        cap = newCap(el, r, cs);
        capOf.set(el, cap);
      }
      cap.inSticky = !!(sticky && sticky.contains(el));
      out.push(cap);
    }
    ensureLayers();
    caps.forEach(function (c) { if (out.indexOf(c) < 0 && c.node && c.node.parentNode) c.node.remove(); });
    caps = out;
    layoutAll();
  }

  function queueLayout() {
    if (layoutQueued) return;
    layoutQueued = true;
    setTimeout(function () { requestAnimationFrame(function () { layoutQueued = false; if (cfg.snowCaps) layoutAll(); }); }, 250);
  }

  function land(cap, x) {
    var c = (x - cap.l) / cap.cw, w = 3.2, amt = rand(.35, .8);
    for (var i = Math.max(0, Math.floor(c - w * 2)); i <= Math.min(cap.n - 1, Math.ceil(c + w * 2)); i++) {
      var d = (i - c) / w, add = amt * Math.exp(-d * d);
      cap.h[i] = Math.min(cap.max * (.25 + .75 * cap.base[i]) * 1.08, cap.h[i] + add * cap.base[i]);
    }
    cap.dirty = true;
  }

  function shake(cap) {
    var t = now();
    if (t - cap.cool < 1.2) return;
    var total = 0, i;
    for (i = 0; i < cap.n; i++) total += cap.h[i];
    if (total < cap.n * .8) return;
    cap.cool = t;
    var r = cap.el.getBoundingClientRect();
    for (i = 0; i < cap.n; i++) {
      var hh = cap.h[i];
      if (hh < 1) continue;
      var k = Math.min(3, Math.ceil(hh / 3.5));
      for (var j = 0; j < k && grains.length < 900; j++) {
        grains.push({ x: r.left + i * cap.cw + rand(-1, 1), y: r.top + cap.dr[i] - hh * Math.random(), vx: rand(-45, 45) + mouse.vx * .05, vy: rand(-70, 10), r: rand(.7, 1.9), life: rand(.9, 1.6) });
      }
      cap.h[i] = hh * .06;
    }
    paintCap(cap);
    root.setAttribute('data-kdr-shaken', String((+root.getAttribute('data-kdr-shaken') || 0) + 1));
    start();
  }

  function onPointer(e) {
    var t = now(), dt = Math.max(.016, t - mouse.t);
    mouse.vx = clamp((e.clientX - mouse.x) / dt, -5000, 5000);
    mouse.vy = clamp((e.clientY - mouse.y) / dt, -5000, 5000);
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.t = t;
  }

  function onOver(e) {
    if (!cfg.snowCaps || !e.target || !e.target.closest) return;
    var el = e.target.closest(CAP_SEL);
    while (el) {
      var cap = capOf.get(el);
      if (cap && caps.indexOf(cap) > -1) { shake(cap); return; }
      el = el.parentElement && el.parentElement.closest(CAP_SEL);
    }
  }

  function resize() {
    if (!canvas) return;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    buildSprites();
    fill();
  }

  function frame(t) {
    raf = 0;
    if (!running) return;
    t /= 1000;
    if (tick) {
      var iv = t - tick, busy = t - scrollAt < .5 || t - shownAt < 1;
      if (!busy && iv < .25) { gov.acc += iv; gov.n++; }
      if (gov.n >= 40) {
        var avg = gov.acc / gov.n;
        gov.acc = 0;
        gov.n = 0;
        if (gov.probing) {
          gov.probing = false;
          if (avg > .022) { gov.level = gov.prev; gov.probeAt = t + 20; }
          else gov.probeAt = t + 8;
        } else if (avg > .022) {
          if (++gov.slow >= 2 && gov.level < 2) { gov.level++; gov.slow = 0; gov.probeAt = t + 8; }
        } else gov.slow = 0;
        if (!gov.probing && gov.level > 0 && t > gov.probeAt) { gov.prev = gov.level; gov.level--; gov.probing = true; }
      }
    }
    tick = t;
    var gap = gov.level === 2 ? 1 / 12 : gov.level === 1 ? 1 / 20 : 0;
    if (last && gap && t - last < gap) { raf = requestAnimationFrame(frame); return; }
    var dt = last ? Math.min(gov.level ? .12 : .05, t - last) : .016;
    last = t;
    clock += dt;
    var m = falling() ? MODES[cfg.snow] : null, i, f, c;
    var sy = window.scrollY || 0, dsy = sy - scrollY0;
    scrollY0 = sy;
    if (Math.abs(dsy) > H) dsy = 0;
    var hb = -1e9;
    if (sticky) {
      var sr = sticky.getBoundingClientRect();
      if (sr.top <= 1 && sr.bottom > 0) hb = sr.bottom;
    }
    if (caps.length && m) {
      var dO = docLayer && docLayer.parentNode ? docLayer.getBoundingClientRect() : null;
      var sO = stickyLayer && stickyLayer.parentNode ? stickyLayer.getBoundingClientRect() : null;
      for (i = 0; i < caps.length; i++) {
        c = caps[i];
        var o = c.inSticky ? sO : dO;
        if (!o || c.skip) { c.vis = false; continue; }
        c.l = o.left + c.rl;
        c.t = o.top + c.rt;
        c.vis = c.t > -20 && c.t < H + 20 && (c.inSticky || c.t > hb + 2);
        if (c.dirty && clock - c.paintAt > .25) paintCap(c);
      }
    }
    if (m) {
      gustT -= dt;
      if (gustT <= 0) { gustT = rand(2.5, 7); gustV = m.gust * rand(-1, 1); }
      var wind = m.wind * (.62 * Math.sin(clock * .11) + .38 * Math.sin(clock * .29 + 2)) + gustV * Math.max(0, Math.sin(clock * .8));
      var mv = Math.min(1, Math.hypot(mouse.vx, mouse.vy) / 900);
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        f.py = f.y;
        var depth = .35 + .65 * f.z;
        var dx = f.x - mouse.x, dyy = f.y - mouse.y, d2 = dx * dx + dyy * dyy, R = 95 + 60 * f.z;
        if (d2 < R * R && d2 > 1) {
          var d = Math.sqrt(d2), push = (1 - d / R) * (220 + 380 * mv) * dt;
          f.vx += dx / d * push;
          f.y += dyy / d * push * dt * 8;
        }
        f.vx *= Math.pow(.25, dt);
        f.x += (f.vx + wind * depth + Math.sin(clock * f.freq + f.ph) * f.sway) * dt;
        f.y += f.vy * m.speed * dt - dsy * (.18 + .62 * f.z);
        f.rot += f.vr * dt;
        if (cfg.snowCaps && f.z > .28 && f.kind !== 2) {
          for (var j = 0; j < caps.length; j++) {
            c = caps[j];
            if (!c.vis || f.x < c.l || f.x > c.l + c.w) continue;
            var ci = clamp(Math.round((f.x - c.l) / c.cw), 0, c.n - 1), sfc = c.t + c.dr[ci] - c.h[ci];
            if (f.py < sfc && f.y >= sfc - 1 && Math.random() < .72) { land(c, f.x); spawn(f, true); break; }
          }
        }
        if (f.y > H + 30) spawn(f, true);
        else if (f.y < -80) f.y = H + 20;
        if (f.x > W + 50) f.x = -45;
        else if (f.x < -50) f.x = W + 45;
      }
    }
    for (i = grains.length - 1; i >= 0; i--) {
      var g = grains[i];
      g.vy += 900 * dt;
      g.vx *= Math.pow(.4, dt);
      g.x += g.vx * dt;
      g.y += g.vy * dt - dsy;
      g.life -= dt;
      if (g.life <= 0 || g.y > H + 20) grains.splice(i, 1);
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (grains.length) {
      ctx.fillStyle = light ? '#f4f8fd' : '#fff';
      for (i = 0; i < grains.length; i++) {
        var gg = grains[i];
        ctx.globalAlpha = Math.min(1, gg.life * 1.3);
        ctx.beginPath();
        ctx.arc(gg.x, gg.y, gg.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (m && sprites) {
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        var sp = f.kind === 2 ? sprites.soft[f.s] : f.kind === 1 ? sprites.crys[f.s] : sprites.dots[f.s];
        if (!sp) continue;
        var w = sp.width / DPR;
        ctx.globalAlpha = f.a;
        if (f.kind === 1) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(sp, -w / 2, -w / 2, w, w);
          ctx.restore();
        } else ctx.drawImage(sp, f.x - w / 2, f.y - w / 2, w, w);
      }
      ctx.globalAlpha = 1;
    }
    if (!m && !grains.length) { stop(); return; }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!document.body || document.hidden || (!falling() && !grains.length)) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('data-kdr-snow', '');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:400;contain:strict';
      ctx = canvas.getContext('2d');
    }
    if (!canvas.isConnected) root.appendChild(canvas);
    if (!running) {
      resize();
      scrollY0 = window.scrollY || 0;
      running = true;
      last = 0;
      tick = 0;
      shownAt = now();
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (canvas && canvas.isConnected) canvas.remove();
    flakes = [];
    grains = [];
  }

  function apply() {
    root.classList.add('kdr-snow-own');
    if (!document.body) return;
    stop();
    scan();
    start();
    clearInterval(scanTimer);
    scanTimer = setInterval(function () { var t = now(); if (!document.hidden && (t - scrollAt > .3 || t - lastScan > 2)) scan(); }, 700);
  }

  function read(d) {
    d = d || {};
    cfg.snow = MODES[d.snow] || d.snow === 'off' ? d.snow : 'fall';
    cfg.snowSize = SIZES[d.snowSize] ? d.snowSize : 'm';
    cfg.snowCaps = d.snowCaps !== false;
  }

  root.classList.add('kdr-snow-own');
  store.get([ 'snow', 'snowSize', 'snowCaps' ], function (d) {
    read(d);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply, { once: true });
    else apply();
  });
  chrome.storage.onChanged.addListener(function (ch, area) {
    if (area !== 'local' || !(ch.snow || ch.snowSize || ch.snowCaps)) return;
    store.get([ 'snow', 'snowSize', 'snowCaps' ], function (d) { read(d); apply(); });
  });
  window.addEventListener('resize', function () { if (running) resize(); queueLayout(); }, { passive: true });
  window.addEventListener('scroll', function () { scrollAt = now(); }, { passive: true });
  window.addEventListener('load', queueLayout);
  if (window.ResizeObserver) new ResizeObserver(queueLayout).observe(root);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    else start();
  });
  document.addEventListener('pointermove', onPointer, { passive: true, capture: true });
  document.addEventListener('pointerover', onOver, { passive: true, capture: true });
  document.addEventListener('pointerdown', onOver, { passive: true, capture: true });
})();
