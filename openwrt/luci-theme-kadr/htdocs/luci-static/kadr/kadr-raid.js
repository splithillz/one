(function (g) {
	'use strict';

	if (g.KadrRaid)
		return;

	var D = g.document;
	var TAU = Math.PI * 2;
	var HOUR = 36e5, COOL = 12 * HOUR;
	var SELF = D.currentScript && D.currentScript.src ? D.currentScript.src : '';
	var DIR = SELF.replace(/kadr-raid\.js[^/]*$/, 'raid/'), VQ = (SELF.match(/\?v=[^&#]+/) || [ '' ])[0];
	var KEY = 'kadr-luci-raid', FKEY = 'kadr-luci-fight';
	var ART = {"heroes":{"ilkin":{"w":496,"h":440,"pivot":[292.9,188.1],"head":[242.7,91.3,100.5,98.1],"neck":[292.9,188.1],"eyes":[[291.1,133.6,3.7,6.7]],"mouth":[297.8,163.6,17.2,8.0],"lid":"#c4bebc"},"timur":{"w":397,"h":440,"pivot":[199.5,431.6],"eyes":[[298.9,105.3,27.4,23.2],[147.4,115.3,15.3,22.1]],"pupils":[[286.8,111.6,6.3],[151.3,116.6,5.0]],"whites":["#e4d0db","#decfba"],"brows":[[284.7,39.5,50.0,19.5],[157.4,48.4,19.5,26.3]],"prop":[0.0,21.1,160.0,147.4],"propPivot":[146.8,121.1],"white":"#e4d0db"},"wolf":{"w":424,"h":440,"pivot":[211.3,437.8],"eyes":[[175.3,88.0,10.1,9.7],[238.4,88.0,10.1,9.7]],"mouth":[213.1,140.3,50.5,22.4],"lid":"#5f4e47"},"artem":{"w":412,"h":440,"pivot":[215.8,228.9],"head":[96.2,-19.6,239.2,265.3],"neck":[215.8,228.9],"eyes":[],"mouth":[220.5,159.7,85.9,14.0],"glasses":[117.7,70.1,168.2,59.8]},"fox":{"atlas":{"body":[2,2,283,272],"h0":[287,2,135,150],"h1":[424,2,140,152],"h2":[566,2,132,150],"h3":[700,2,140,147],"h4":[842,2,141,156],"h5":[985,2,141,147]},"chin":[110,152],"headw":142}},"bosses":{"anus":{"front":[2,2,301,230],"left":[305,2,286,235],"right":[593,2,272,233],"side":[867,2,262,230],"back":[1131,2,312,229],"attack":[1445,2,323,263],"rage":[1770,2,222,221],"dead":[1994,2,180,98]},"rkn":{"front":[2,2,265,213],"point":[269,2,271,263],"shield":[542,2,321,254],"rage":[865,2,284,352],"intro":[1151,2,260,328],"side":[1413,2,339,240],"back":[1754,2,299,250]},"minion":{"m0":[2,2,68,64],"m1":[72,2,63,64],"m2":[137,2,63,64],"mf":[202,2,73,64]}}};
	ART.bosses.spider = {"front":[2,2,217,300],"right":[221,2,252,300],"attack":[475,2,226,300],"ult":[703,2,205,300],"cast":[910,2,176,292],"dead":[1088,2,202,150],"webshot":[1292,2,141,120],"dome":[1435,2,258,220],"splash":[1695,2,120,160]};
	var FR = { 'boss-anus': ART.bosses.anus, 'boss-rkn': ART.bosses.rkn, 'boss-spider': ART.bosses.spider, 'boss-minion': ART.bosses.minion, 'hero-fox': ART.heroes.fox.atlas };
	var BOSS = { anus: 'Анус', kumys: 'Кумысник', rkn: 'Командир РКН', spider: 'Паучиха' };
	var WHO = { fox: [ 'Лис', '1' ], wolf: [ 'Волк', '2' ], timur: [ 'Тимурчик', '3' ], ilkin: [ 'Илькин', '4' ], artem: [ 'Артём', '' ] };
	var WAVES = [ 6, 8, 10, 12, 14, 16, 18, 20 ];
	var MAXDMG = 12, MAXREGEN = 5;
	var DROP_STEP = 5, PRESTIGE_LVL = 14, MAXPRESTIGE = 99;
	var SHOP = {
		tower: { title: 'Башни', items: [ [ 'brick', 'Кирпич', 0 ], [ 'concrete', 'Бетон с неоном', 14 ], [ 'gold', 'Золото Буффало', 30 ] ] },
		gun: { title: 'Стволы', items: [ [ 'steel', 'Сталь', 0 ], [ 'plasma', 'Плазма', 12 ], [ 'rocket', 'Ракетница', 22 ] ] },
		shot: { title: 'Снаряды', items: [ [ 'bolt', 'Болт', 0 ], [ 'noodle', 'Лапша Ролтон', 8 ], [ 'plasma', 'Плазма-шар', 14 ], [ 'rocket', 'Ракеты', 18 ] ] },
		router: { title: 'Ролтон', items: [ [ 'brick', 'Кирпич с антеннами', 0 ], [ 'rollton', 'Ролтон', 15 ] ] }
	};
	var POSES = {
		ilkin: [ { tilt: 0, lean: 0, mouth: [ 1, 1 ], eyes: 'open' }, { tilt: -7, lean: -2, mouth: [ 1.18, 1.25 ], eyes: 'wide', bounce: 1 }, { tilt: 6, lean: 2, mouth: [ 1.06, 1 ], eyes: 'squint' }, { tilt: -3, lean: 1, mouth: [ 1.22, 1.4 ], eyes: 'open', bounce: 1 }, { tilt: 4, lean: -1, mouth: [ 1.1, 1 ], eyes: 'wink' } ],
		timur: [ { lean: 0, look: [ 0, 0 ], brows: 0 }, { lean: -4, look: [ -.7, .1 ], brows: 1, bounce: 1 }, { lean: 3, look: [ .7, -.3 ], brows: -1 }, { lean: -2, look: [ 0, .5 ], brows: .6 }, { lean: 4, look: [ -.4, -.5 ], brows: 1, bounce: 1 } ],
		wolf: [ { lean: 0, mouth: [ 1, 1 ], eyes: 'open' }, { lean: -3, mouth: [ 1.08, 1.22 ], eyes: 'wide', bounce: 1 }, { lean: 3, mouth: [ 1.04, 1 ], eyes: 'squint' }, { lean: -1, mouth: [ 1.12, 1.32 ], eyes: 'open' }, { lean: 2, mouth: [ 1, 1 ], eyes: 'wink' } ],
		artem: [ { tilt: 0, lean: 0, mouth: [ 1, 1 ], glint: 1 }, { tilt: -6, lean: -2, mouth: [ 1.08, 1.5 ] }, { tilt: 5, lean: 2, mouth: [ 1.14, 1.2 ], glint: 1 }, { tilt: -2, lean: 1, mouth: [ 1.04, 1.7 ], bounce: 1 } ],
		fox: [ { tilt: 0, expr: 0 }, { tilt: -8, expr: 2, bounce: 1 }, { tilt: 6, expr: 3 }, { tilt: -4, expr: 1 }, { tilt: 5, expr: 4 }, { tilt: 0, expr: 5, bounce: 1 } ]
	};

	function E(tag, cls, kids, attrs) {
		var el = D.createElement(tag);
		if (cls)
			el.className = cls;
		Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
		(kids || []).forEach(function (k) {
			if (k !== null && k !== undefined && k !== '')
				el.appendChild(typeof k === 'string' ? D.createTextNode(k) : k);
		});
		return el;
	}

	function rand(a, b) {
		return a + Math.random() * (b - a);
	}

	function clamp(v, a, b) {
		return Math.max(a, Math.min(b, v));
	}

	function now() {
		return Date.now();
	}

	function fresh() {
		return {
			v: 1, heads: 0, dmg: 0, regen: 0, sw: false,
			skin: { tower: 'brick', gun: 'steel', shot: 'bolt', router: 'brick' },
			own: [ 'tower:brick', 'gun:steel', 'shot:bolt', 'router:brick' ],
			hp: { t0: 100, t1: 100, r: 100 }, off: { t0: false, t1: false },
			at: now(), next: 0, wins: 0, losses: 0, lvlOff: 0, dropAt: 0, prestige: 0, buff: 0, kol: 0, bd: 0, ins: 0, bet: SLOT.bet, seen: {}, net: null, fight: null, last: null
		};
	}

	function clean(r) {
		var f = fresh(), o = { v: 1 };
		if (!r || typeof r !== 'object')
			return f;
		o.heads = Math.max(0, Math.floor(+r.heads || 0));
		o.dmg = clamp(Math.floor(+r.dmg || 0), 0, MAXDMG);
		o.regen = clamp(Math.floor(+r.regen || 0), 0, MAXREGEN);
		o.sw = !!r.sw;
		o.own = Array.isArray(r.own) ? r.own.filter(function (s) { return typeof s === 'string' && /^[a-z]+:[a-z]+$/.test(s); }) : [];
		f.own.forEach(function (s) {
			if (o.own.indexOf(s) < 0)
				o.own.push(s);
		});
		o.skin = {};
		Object.keys(SHOP).forEach(function (k) {
			var v = r.skin && r.skin[k];
			o.skin[k] = typeof v === 'string' && o.own.indexOf(k + ':' + v) > -1 ? v : f.skin[k];
		});
		o.hp = {};
		[ 't0', 't1', 'r' ].forEach(function (k) {
			var v = r.hp ? +r.hp[k] : NaN;
			o.hp[k] = isFinite(v) ? clamp(v, 0, 100) : 100;
		});
		o.off = { t0: !!(r.off && r.off.t0), t1: !!(r.off && r.off.t1) };
		o.at = +r.at || now();
		o.next = +r.next || 0;
		o.wins = Math.max(0, Math.floor(+r.wins || 0));
		o.losses = Math.max(0, Math.floor(+r.losses || 0));
		var rawLvl = Math.max(0, o.wins - Math.floor(o.losses / 2));
		o.lvlOff = clamp(Math.floor(+r.lvlOff || 0), 0, rawLvl);
		o.dropAt = Math.max(0, +r.dropAt || 0);
		o.prestige = clamp(Math.floor(+r.prestige || 0), 0, MAXPRESTIGE);
		o.buff = clamp(Math.floor(+r.buff || 0), 0, 1);
		o.kol = clamp(Math.floor(+r.kol || 0), 0, 1);
		o.bd = clamp(Math.floor(+r.bd || 0), 0, 1);
		o.bet = SLOT.bets.indexOf(+r.bet) > -1 ? +r.bet : SLOT.bet;
		o.ins = clamp(Math.floor(+r.ins || 0), 0, 1);
		o.seen = {};
		Object.keys(r.seen && typeof r.seen === 'object' ? r.seen : {}).forEach(function (k) { o.seen[k] = !!r.seen[k]; });
		o.net = cleanNet(r.net);
		o.fight = r.fight && +r.fight.at ? { at: +r.fight.at, id: String(r.fight.id || '') } : null;
		o.last = r.last && typeof r.last === 'object' ? { boss: String(r.last.boss || ''), win: !!r.last.win, heads: +r.last.heads || 0, at: +r.last.at || 0 } : null;
		return o;
	}

	function cleanNet(n) {
		if (!n || typeof n !== 'object')
			return null;
		var o = { nick: typeof n.nick === 'string' ? n.nick.slice(0, 32) : '', cmd: Math.max(0, Math.floor(+n.cmd || 0)) };
		if (typeof n.id === 'string' && /^[a-z0-9]{12}$/.test(n.id) && typeof n.tok === 'string' && /^[a-z0-9]{32}$/.test(n.tok)) {
			o.id = n.id;
			o.tok = n.tok;
			o.tt = Math.max(0, Math.floor(+n.tt || 0));
		}
		else if (n.pend)
			o.pend = 1;
		if (n.taken && !o.id)
			o.taken = 1;
		if (n.gone)
			o.gone = 1;
		[ [ 'ban', 200 ], [ 'badge', 20 ], [ 'old', 32 ] ].forEach(function (f) {
			if (typeof n[f[0]] === 'string' && n[f[0]])
				o[f[0]] = n[f[0]].slice(0, f[1]);
		});
		return o.nick || o.id || o.gone ? o : null;
	}

	function load() {
		try {
			return clean(JSON.parse(g.localStorage.getItem(KEY)));
		}
		catch (e) {
			return fresh();
		}
	}

	var BUFF = { freeze: 5, nl: 8, shield: 25, kolPrice: 40, vpnPrice: 200, drop: .08, bd: 1.5 }, SLOT = { bets: [ 1, 2, 5, 10, 25, 50 ], bet: 2, mult: { jack: 10, triple: 4, pair: 1.5, miss: 0 }, sym: [ '7', '☠', '₽', '★' ] };

	var raid = load(), settings = {}, F = null, fid = Math.random().toString(36).slice(2, 10);

	function freshTok() {
		var n = raid.net, c;
		try {
			c = JSON.parse(g.localStorage.getItem(KEY));
			c = c && c.net;
		}
		catch (e) {
			c = null;
		}
		if (!n || !n.id || !c || c.id !== n.id || typeof c.tok !== 'string' || !/^[a-z0-9]{32}$/.test(c.tok) || c.tok === n.tok || (+c.tt || 0) <= (n.tt || 0))
			return false;
		n.tok = c.tok;
		n.tt = +c.tt;
		return true;
	}

	function save(push) {
		freshTok();
		try {
			g.localStorage.setItem(KEY, JSON.stringify(raid));
		}
		catch (e) {}
		if (push && g.KadrSync && g.KadrSync.raidChanged)
			g.KadrSync.raidChanged();
	}

	function regen() {
		var t = now(), h = (t - raid.at) / HOUR;
		if (F || h <= 0) {
			raid.at = t;
			return;
		}
		[ 't0', 't1', 'r' ].forEach(function (k) { raid.hp[k] = Math.min(100, raid.hp[k] + h * BAL.regen()); });
		raid.at = t;
	}

	var BAL = {
		rawLvl: function () { return Math.max(0, raid.wins - Math.floor(raid.losses / 2)); },
		lvl: function () { return Math.max(0, BAL.rawLvl() - raid.lvlOff); },
		dropStep: function () { return Math.min(DROP_STEP, BAL.lvl()); },
		vet: function () { return Math.min(1, (raid.wins + raid.losses) / 40); },
		threat: function (l) { return Math.max(0, l - 2 * raid.dmg); },
		hp: function (type, l) { return Math.round((240 + 45 * l) * (type === 'kumys' ? .85 : type === 'rkn' ? .8 : type === 'spider' ? .9 : 1)); },
		turret: function () { return (1 + .35 * raid.dmg) * (1 + .2 * raid.prestige); },
		regen: function () { return 3 + raid.regen; },
		regenCost: function (n) { return [ 5, 8, 12, 18, 26 ][n]; },
		tentacle: function (g) { return Math.min(26, 6 + g); },
		ram: function (g) { return Math.min(34, 10 + 1.2 * g); },
		bite: function (g) { return Math.min(4, 1 + .15 * g); },
		gnaw: function (g) { return Math.min(3, 1 + .1 * g); },
		spit: function (g) { return Math.min(22, 5 + .9 * g); },
		web: function (g) { return Math.min(5, 1 + .2 * g); },
		webTaps: function () { return 5 + Math.floor(Math.random() * 3); },
		spare: function (l) { return Math.round((2 + Math.floor(l / 3)) * (1 + .15 * raid.prestige)); },
		reward: function (type, l, intact) { return Math.round((2 + Math.floor(l / 3) + (intact ? 1 : 0) + (type === 'rkn' ? 1 : 0)) * (1 + .15 * raid.prestige)); },
		penalty: function (l) { return raid.heads > 0 ? Math.max(1, Math.round(raid.heads * Math.min(.35, .2 + l * .01))) : 0; },
		dmgCost: function (n) { return Math.round(3 * Math.pow(1.45, n)); },
		repairCost: function () { return Math.ceil((300 - raid.hp.t0 - raid.hp.t1 - raid.hp.r) / 60); },
		switchCost: 6,
		bdCost: function (l) { return 3 + Math.floor(l / 4); },
		insCost: function () { return Math.max(3, Math.ceil(raid.heads * .1)); },
		bare: .5,
		harm: [ 2, 1.5, 1 ]
	};

	function working() {
		if (!F || F.lost)
			return 0;
		return (F.s.t0 > 0 && !raid.off.t0 ? 1 : 0) + (F.s.t1 > 0 && !raid.off.t1 ? 1 : 0);
	}

	function bare() {
		return !!F && !working();
	}

	var IMG = {}, WAIT = {};

	function img(name) {
		if (IMG[name])
			return IMG[name];
		if (!WAIT[name])
			WAIT[name] = fetch(DIR + name + '.webp' + VQ, { credentials: 'same-origin' }).then(function (r) {
				if (!r.ok)
					throw new Error(String(r.status));
				return r.blob();
			}).then(function (b) {
				return new Promise(function (res, rej) {
					var im = new Image();
					im.onload = function () {
						IMG[name] = im;
						res(im);
					};
					im.onerror = rej;
					im.src = URL.createObjectURL(new Blob([ b ], { type: 'image/webp' }));
				});
			}).catch(function () {
				g.setTimeout(function () { delete WAIT[name]; }, 15000);
				return null;
			});
		return null;
	}

	function need(names) {
		names.forEach(img);
		return Promise.all(names.map(function (n) { return WAIT[n]; }));
	}

	function accent() {
		var v = g.getComputedStyle(D.documentElement).getPropertyValue('--k-acc').trim().split(/\s+/).map(Number);
		return v.length === 3 && v.every(function (n) { return n >= 0; }) ? v : [ 63, 224, 161 ];
	}

	var TINT = {};

	function sprite(name, key, variant) {
		var im = IMG[name] || img(name), r = FR[name] && FR[name][key];
		if (!im || !r)
			return null;
		if (!variant)
			return { src: im, x: r[0], y: r[1], w: r[2], h: r[3] };
		var a = variant === 'mono' ? accent() : null, id = name + ':' + key + ':' + variant + (a ? a.join(',') : '');
		if (TINT[id])
			return TINT[id];
		if (Object.keys(TINT).length > 60)
			TINT = {};
		var cv = D.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
		cv.width = r[2];
		cv.height = r[3];
		if (variant === 'red' && SHIELD[name + ':' + key]) {
			c.beginPath();
			SHIELD[name + ':' + key].forEach(function (q, n) { c[n ? 'lineTo' : 'moveTo'](q[0], q[1]); });
			c.closePath();
			c.clip();
		}
		c.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
		var d = c.getImageData(0, 0, r[2], r[3]), p = d.data, i, l;
		for (i = 0; i < p.length; i += 4) {
			if (!p[i + 3])
				continue;
			l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255;
			if (variant === 'mono') {
				var lo = a.map(function (v) { return v * .22; }), hi = a.map(function (v) { return v + (255 - v) * .55; });
				p[i] = lo[0] + (hi[0] - lo[0]) * l;
				p[i + 1] = lo[1] + (hi[1] - lo[1]) * l;
				p[i + 2] = lo[2] + (hi[2] - lo[2]) * l;
			}
			else if (variant === 'kumys') {
				if (l > .45) {
					p[i] = Math.min(255, p[i] * .78 + 66);
					p[i + 1] = Math.min(255, p[i + 1] * .74 + 58);
					p[i + 2] = Math.min(255, p[i + 2] * .55 + 28);
				}
				else {
					p[i] = p[i] * .9 + 22;
					p[i + 1] = p[i + 1] * .8 + 8;
					p[i + 2] = p[i + 2] * .5;
				}
			}
			else if (variant === 'hit') {
				p[i] = p[i] + (255 - p[i]) * .65;
				p[i + 1] = p[i + 1] + (255 - p[i + 1]) * .65;
				p[i + 2] = p[i + 2] + (255 - p[i + 2]) * .65;
			}
			else if (variant === 'red') {
				p[i] = 150 + 95 * l;
				p[i + 1] = 8 + 22 * l;
				p[i + 2] = 6 + 16 * l;
			}
		}
		c.putImageData(d, 0, 0);
		return (TINT[id] = { src: cv, x: 0, y: 0, w: r[2], h: r[3] });
	}

	var SHIELD = { 'boss-rkn:shield': [ [ 142, 98 ], [ 175, 77 ], [ 204, 60 ], [ 232, 76 ], [ 259, 96 ], [ 263, 130 ], [ 263, 176 ], [ 257, 201 ], [ 243, 223 ], [ 221, 240 ], [ 190, 222 ], [ 165, 200 ], [ 152, 178 ], [ 145, 140 ] ] };

	function blit(c, s, x, y, h, flip, alpha) {
		if (!s)
			return;
		var w = s.w * h / s.h;
		c.save();
		if (alpha !== undefined)
			c.globalAlpha *= alpha;
		c.translate(x, y);
		if (flip)
			c.scale(-1, 1);
		c.drawImage(s.src, s.x, s.y, s.w, s.h, -w / 2, -h, w, h);
		c.restore();
	}

	var RIG = {};

	function rig(id) {
		if (RIG[id])
			return RIG[id];
		var im = IMG['hero-' + id], m = ART.heroes[id];
		if (!im || !m)
			return null;
		var o = { m: m, im: im, w: m.w, h: m.h, body: im, head: null };
		if (m.head) {
			var hb = m.head, body = D.createElement('canvas'), bc = body.getContext('2d'), head = D.createElement('canvas'), hc = head.getContext('2d');
			body.width = head.width = m.w;
			body.height = head.height = m.h;
			bc.drawImage(im, 0, 0);
			bc.save();
			bc.globalCompositeOperation = 'destination-out';
			bc.beginPath();
			bc.ellipse(hb[0] + hb[2] / 2, hb[1] + hb[3] * .46, hb[2] * .4, hb[3] * .4, 0, 0, TAU);
			bc.fill();
			bc.restore();
			hc.save();
			hc.beginPath();
			hc.ellipse(hb[0] + hb[2] / 2, hb[1] + hb[3] / 2, hb[2] * .56, hb[3] * .56, 0, 0, TAU);
			hc.clip();
			hc.drawImage(im, 0, 0);
			hc.restore();
			o.body = body;
			o.head = head;
		}
		if (m.brows) {
			var t = D.createElement('canvas').getContext('2d', { willReadFrequently: true });
			t.canvas.width = m.w;
			t.canvas.height = m.h;
			t.drawImage(im, 0, 0);
			o.skin = m.brows.map(function (b) {
				var d = t.getImageData(Math.round(b[0] + b[2] / 2), Math.round(b[1] + b[3] + 6), 1, 1).data;
				return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')';
			});
		}
		return (RIG[id] = o);
	}

	function lerp(a, b, k) {
		return a + (b - a) * k;
	}

	function mixPose(a, b, k) {
		var o = {};
		[ 'tilt', 'lean', 'bounce', 'brows', 'glint' ].forEach(function (n) { o[n] = lerp(a[n] || 0, b[n] || 0, k); });
		o.mouth = [ lerp((a.mouth || [ 1, 1 ])[0], (b.mouth || [ 1, 1 ])[0], k), lerp((a.mouth || [ 1, 1 ])[1], (b.mouth || [ 1, 1 ])[1], k) ];
		o.look = [ lerp((a.look || [ 0, 0 ])[0], (b.look || [ 0, 0 ])[0], k), lerp((a.look || [ 0, 0 ])[1], (b.look || [ 0, 0 ])[1], k) ];
		o.eyes = k < .5 ? a.eyes : b.eyes;
		o.expr = k < .5 ? a.expr : b.expr;
		return o;
	}

	function lids(c, m, pose, blink) {
		var mode = blink ? 'blink' : pose.eyes;
		if (!m.eyes || !m.lid || !mode || mode === 'open')
			return;
		m.eyes.forEach(function (e, i) {
			var cover = mode === 'blink' ? 1 : mode === 'squint' ? .55 : mode === 'wink' ? (i === m.eyes.length - 1 ? 1 : 0) : 0;
			if (mode === 'wide') {
				c.drawImage(c.__src, e[0] - e[2] * 1.4, e[1] - e[3] * 1.4, e[2] * 2.8, e[3] * 2.8, e[0] - e[2] * 1.75, e[1] - e[3] * 1.75, e[2] * 3.5, e[3] * 3.5);
				return;
			}
			if (!cover)
				return;
			c.save();
			c.beginPath();
			c.ellipse(e[0], e[1], e[2] * 1.35, e[3] * 1.35, 0, 0, TAU);
			c.clip();
			c.fillStyle = m.lid;
			c.fillRect(e[0] - e[2] * 1.5, e[1] - e[3] * 1.5, e[2] * 3, e[3] * 2.7 * cover + e[3] * .05);
			c.strokeStyle = 'rgba(20,14,12,.85)';
			c.lineWidth = Math.max(1, e[3] * .22);
			c.beginPath();
			c.moveTo(e[0] - e[2] * 1.3, e[1] - e[3] * 1.4 + e[3] * 2.7 * cover);
			c.quadraticCurveTo(e[0], e[1] - e[3] * 1.15 + e[3] * 2.7 * cover, e[0] + e[2] * 1.3, e[1] - e[3] * 1.4 + e[3] * 2.7 * cover);
			c.stroke();
			c.restore();
		});
	}

	function face(c, o, pose, t, talk, blink) {
		var m = o.m;
		c.__src = o.im;
		if (m.mouth) {
			var mo = m.mouth, sx = pose.mouth[0], sy = pose.mouth[1] + (talk ? .32 * Math.abs(Math.sin(t * 15)) : 0);
			if (sx > 1.005 || sy > 1.005) {
				var w = mo[2] * 2.3, h = mo[3] * 3.2;
				c.drawImage(o.im, mo[0] - w / 2, mo[1] - h / 2, w, h, mo[0] - w * sx / 2, mo[1] - h * .45 * sy, w * sx, h * sy);
			}
		}
		lids(c, m, pose, blink);
		if (m.pupils)
			m.pupils.forEach(function (p, i) {
				var e = m.eyes[i] || m.eyes[0], dx = pose.look[0] * e[2] * .45, dy = pose.look[1] * e[3] * .4;
				c.fillStyle = m.whites && m.whites[i] || m.white;
				c.beginPath();
				c.arc(p[0], p[1], p[2] * 1.25, 0, TAU);
				c.fill();
				c.fillStyle = '#141414';
				c.beginPath();
				c.arc(p[0] + dx, p[1] + dy, p[2], 0, TAU);
				c.fill();
				c.fillStyle = 'rgba(255,255,255,.9)';
				c.beginPath();
				c.arc(p[0] + dx - p[2] * .35, p[1] + dy - p[2] * .35, p[2] * .3, 0, TAU);
				c.fill();
				if (blink) {
					c.fillStyle = o.skin ? o.skin[0] : '#7fc63c';
					c.beginPath();
					c.ellipse(e[0], e[1], e[2] * 1.05, e[3] * 1.05, 0, 0, TAU);
					c.fill();
				}
			});
		if (m.brows && o.skin) {
			var lift = (pose.brows || 0) * 5, rot = pose.brows < 0 ? pose.brows * .22 : 0;
			m.brows.forEach(function (b, i) {
				c.fillStyle = o.skin[i];
				c.beginPath();
				c.ellipse(b[0] + b[2] / 2, b[1] + b[3] / 2, b[2] * .62, b[3] * .75, 0, 0, TAU);
				c.fill();
				c.save();
				c.translate(b[0] + b[2] / 2, b[1] + b[3] / 2 - lift);
				c.rotate(i ? -rot : rot);
				c.drawImage(o.im, b[0], b[1], b[2], b[3], -b[2] / 2, -b[3] / 2, b[2], b[3]);
				c.restore();
			});
		}
		if (m.glasses && pose.glint > .2) {
			var gl = m.glasses, k = (t * .7) % 1.8;
			c.save();
			c.beginPath();
			c.rect(gl[0], gl[1], gl[2], gl[3]);
			c.clip();
			var x = gl[0] - gl[2] * .3 + k * gl[2], gr = c.createLinearGradient(x - 18, gl[1], x + 18, gl[1] + gl[3]);
			gr.addColorStop(0, 'rgba(255,255,255,0)');
			gr.addColorStop(.5, 'rgba(255,255,255,' + (.55 * pose.glint) + ')');
			gr.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = gr;
			c.fillRect(gl[0], gl[1], gl[2], gl[3]);
			c.restore();
		}
	}

	function drawHero(c, id, cw, ch, pose, t, talk, blink) {
		if (id === 'fox') {
			var fox = IMG['hero-fox'];
			if (!fox)
				return;
			var A = ART.heroes.fox, b = A.atlas.body, hd = A.atlas['h' + (pose.expr || 0)], sc = Math.min(cw / 300, ch / 300) * .98;
			c.save();
			c.translate(cw / 2, ch - 4 - (pose.bounce || 0) * 4 * Math.abs(Math.sin(t * 6)));
			c.scale(sc, sc);
			c.rotate((pose.lean || 0) * Math.PI / 180);
			c.drawImage(fox, b[0], b[1], b[2], b[3], -b[2] / 2, -b[3], b[2], b[3]);
			c.translate(A.chin[0] - b[2] / 2, A.chin[1] - b[3]);
			c.rotate((pose.tilt || 0) * Math.PI / 180 + Math.sin(t * 1.7) * .02);
			c.drawImage(fox, hd[0], hd[1], hd[2], hd[3], -hd[2] / 2, -hd[3] + 8, hd[2], hd[3]);
			c.restore();
			return;
		}
		var o = rig(id);
		if (!o)
			return;
		var m = o.m, k = Math.min(cw / o.w, ch / o.h) * .98, bob = Math.sin(t * 2.2) * 1.2 + (pose.bounce || 0) * 5 * Math.abs(Math.sin(t * 5.5));
		c.save();
		c.translate(cw / 2, ch - 2);
		c.scale(k, k);
		c.translate(0, -bob);
		c.rotate(((pose.lean || 0) + (o.head ? 0 : (pose.tilt || 0))) * Math.PI / 180);
		c.translate(-o.w / 2, -o.h);
		c.drawImage(o.body, 0, 0);
		if (o.head) {
			c.save();
			c.translate(m.neck[0], m.neck[1]);
			c.rotate((pose.tilt || 0) * Math.PI / 180 + Math.sin(t * 1.6) * .015);
			c.translate(-m.neck[0], -m.neck[1]);
			c.drawImage(o.head, 0, 0);
			face(c, { m: m, im: o.head, skin: o.skin }, pose, t, talk, blink);
			c.restore();
		}
		else
			face(c, o, pose, t, talk, blink);
		c.restore();
	}

	var CSS = ".kadr-dlg{position:fixed;left:0;right:0;bottom:0;z-index:980;display:flex;justify-content:center;padding:0 16px max(16px,env(safe-area-inset-bottom));pointer-events:none}\n.kadr-dlg.k-top{top:76px;bottom:auto;padding-bottom:0}\n.kadr-dlg.k-top.k-under{top:calc(84px + var(--kadr-hud-h,92px))}\n.kadr-dlg.k-under .kadr-dlg-card{width:min(520px,100%);pointer-events:none}\n.kadr-dlg.k-under .kadr-dlg-hero{width:120px;height:136px}\n.kadr-dlg.k-under .kadr-dlg-next{pointer-events:auto}\n.kadr-dlg.k-under .kadr-dlg-text{min-height:0}\n.kadr-dlg button,.kadr-shop button{word-break:normal;overflow-wrap:normal}\n@media (min-width:601px){.kadr-dlg.k-modal .kadr-dlg-card{width:min(760px,100%)}.kadr-dlg.k-modal .kadr-dlg-hero{width:290px;height:320px}}\n.kadr-dlg.k-modal{top:0;align-items:flex-end;pointer-events:auto}\n.kadr-dlg-back{position:absolute;inset:0;background:rgb(0 0 0/.55) center/cover no-repeat;opacity:0;transition:opacity .25s}\n.kadr-dlg-back::after{content:\"\";position:absolute;inset:0;background:linear-gradient(to top,rgb(var(--k-bg)/.96) 8%,rgb(var(--k-bg)/.35))}\n.kadr-dlg.k-on .kadr-dlg-back{opacity:1}\n.kadr-dlg.k-out .kadr-dlg-back{opacity:0}\n.kadr-dlg-card{position:relative;display:flex;align-items:flex-end;gap:6px;width:min(660px,100%);pointer-events:auto;opacity:0;transform:translateY(16px);transition:opacity .2s,transform .35s var(--k-spring)}\n.kadr-dlg.k-on .kadr-dlg-card{opacity:1;transform:none}\n.kadr-dlg.k-out .kadr-dlg-card{opacity:0;transform:translateY(10px)}\n.kadr-dlg-hero{flex:none;width:210px;height:236px;margin-bottom:-2px;filter:drop-shadow(0 10px 18px rgb(0 0 0/.35))}\n.kadr-dlg-box{flex:1;min-width:0;margin-bottom:10px;padding:14px 16px 12px;border-radius:20px;background:rgb(var(--k-s1));box-shadow:var(--k-pop);color:rgb(var(--k-tx));cursor:pointer}\n.kadr-dlg-name{margin-bottom:4px;color:rgb(var(--k-acc));font-size:14px;font-weight:800}\n.kadr-dlg-name i{color:rgb(var(--k-mut));font-style:normal;font-weight:600}\n.kadr-dlg-text{min-height:4.35em;font-size:15px;line-height:1.45}\n.kadr-dlg-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:10px}\n.kadr-dlg-next,.kadr-dlg-skip{height:34px;padding:0 16px;border:0;border-radius:11px;background:rgb(var(--k-acc));color:rgb(var(--k-ink));font:inherit;font-size:13px;font-weight:700;cursor:pointer}\n.kadr-dlg-skip{background:rgb(var(--k-ov)/.08);color:rgb(var(--k-tx))}\n.kadr-dlg-choice{display:grid;align-content:start;gap:3px;flex:1 1 210px;padding:10px 12px;border:0;border-radius:14px;background:rgb(var(--k-ov)/.06);box-shadow:var(--k-line);color:rgb(var(--k-tx));font:inherit;text-align:left;cursor:pointer;transition:transform .3s var(--k-spring)}\n.kadr-dlg-choice:active{transform:scale(.97)}\n.kadr-dlg-choice.primary{background:rgb(var(--k-acc)/.15);box-shadow:inset 0 0 0 1.5px rgb(var(--k-acc))}\n.kadr-dlg-choice strong{font-size:14px}\n.kadr-dlg-choice small{color:rgb(var(--k-tx2));font-size:12px;line-height:1.35}\n.kadr-raid-hud{position:fixed;top:76px;left:50%;z-index:760;width:min(430px,calc(100vw - 32px));padding:8px 12px 10px;border-radius:16px;background:rgb(var(--k-s1)/.94);box-shadow:var(--k-pop);color:rgb(var(--k-tx));opacity:0;transform:translate(-50%,-12px);transition:opacity .25s,transform .35s var(--k-spring);pointer-events:none}\n.kadr-raid-hud.k-on{opacity:1;transform:translate(-50%,0)}\n.kadr-raid-row{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800}\n.kadr-raid-lvl{flex:1;color:rgb(var(--k-mut));font-size:12px;font-weight:600}\n.kadr-raid-mute{width:28px;height:28px;border:0;border-radius:9px;background:rgb(var(--k-ov)/.08);color:rgb(var(--k-tx));cursor:pointer;pointer-events:auto;position:relative}\n.kadr-raid-mute::before{content:\"\";position:absolute;inset:6px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9v6h4l5 4V5L8 9Z'/%3E%3Cpath d='M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9v6h4l5 4V5L8 9Z'/%3E%3Cpath d='M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'/%3E%3C/svg%3E\") center/contain no-repeat}\n.kadr-raid-mute.k-off::before{-webkit-mask-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9v6h4l5 4V5L8 9Z'/%3E%3Cpath d='m16 9 5 6M21 9l-5 6'/%3E%3C/svg%3E\");mask-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9v6h4l5 4V5L8 9Z'/%3E%3Cpath d='m16 9 5 6M21 9l-5 6'/%3E%3C/svg%3E\")}\n.kadr-raid-bar{position:relative;height:13px;margin-top:6px;border-radius:7px;background:rgb(var(--k-ov)/.1);overflow:hidden}\n.kadr-raid-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#d8312b,#ff8a3a);transition:width .15s}\n.kadr-raid-bar b{position:relative;display:block;color:#fff;font-size:10px;font-weight:800;line-height:13px;text-align:center;text-shadow:0 1px 2px rgb(0 0 0/.6)}\n.kadr-raid-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}\n.kadr-raid-chips:empty{display:none}\n.kadr-raid-chips span{padding:3px 8px;border-radius:8px;background:rgb(var(--k-ov)/.08);font-size:11.5px;font-weight:700}\n.kadr-raid-chips .cut{background:#d8312b;color:#fff}\n.kadr-raid-chips .shield{background:#2a6fb8;color:#fff}\n.kadr-raid-chips .inv,.kadr-raid-chips .hits{background:#efe0b4;color:#3a2a10}\n.kadr-raid-chips .lock{background:#7a3ab8;color:#fff}\n.kadr-raid-chips .vpn{background:#2a8a5a;color:#fff}\n.kadr-raid-chips .bare{background:#5a5f68;color:#fff}\n.kadr-raid-chips .frz{background:#3a7bd5;color:#fff}\n.kadr-raid-chips .nl{background:linear-gradient(90deg,#ff8a2a,#d8312b);color:#fff}.kadr-raid-chips .web{background:#7a2a8c;color:#fff}\n.kadr-raid-buffs{display:flex;gap:6px;margin-top:7px}\n.kadr-raid-buffs[hidden],.kadr-raid-buff[hidden]{display:none}\n.kadr-raid-buff{flex:1;height:30px;padding:0 10px;border:0;border-radius:10px;color:#fff;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;pointer-events:auto;box-shadow:inset 0 -2px 0 rgb(0 0 0/.2)}\n.kadr-raid-buff.kol{background:linear-gradient(135deg,#2f6fd0,#69c8ff)}\n.kadr-raid-buff.vpn{background:linear-gradient(135deg,#23704a,#4fcf86)}\n.kadr-raid-buff:active{transform:scale(.97)}\nhtml.kadr-mud #maincontent{filter:blur(2.6px) saturate(1.5) hue-rotate(18deg);animation:kadr-mud 2.2s ease-in-out infinite;transition:filter .4s}\nhtml.kadr-mud header{filter:blur(2px) saturate(1.4)}\n@keyframes kadr-mud{0%,100%{transform:none}50%{transform:translate(2px,-2px) rotate(.25deg)}}\n.kadr-raid-btn.k-ready::after{content:\"\";position:absolute;top:7px;right:7px;width:8px;height:8px;border-radius:50%;background:#ff5a3a;box-shadow:0 0 0 2px rgb(var(--k-s1));animation:kadr-ready 1.4s ease-in-out infinite}\n@keyframes kadr-ready{50%{transform:scale(1.35)}}\n.kadr-shop-open .kadr-raid-btn{background:rgb(var(--k-ov)/.08);color:rgb(var(--k-tx))}\n.kadr-raid-scrim{position:fixed;inset:0;z-index:940;visibility:hidden;opacity:0;background:transparent;transition:opacity .25s,visibility 0s .25s}\n.kadr-shop-open .kadr-raid-scrim{visibility:visible;opacity:1;transition:opacity .25s,visibility 0s}\n.kadr-shop{position:fixed;inset:0;z-index:950;background:#0b0d10 center 35%/cover no-repeat;color:rgb(var(--k-tx));visibility:hidden;opacity:0;transition:opacity .25s ease,visibility 0s .25s}\n.kadr-shop::before{content:\"\";position:absolute;inset:0;background:radial-gradient(130% 95% at 50% 18%,rgb(6 8 12/.18),rgb(6 8 12/.78));pointer-events:none}\n.kadr-shop-open .kadr-shop{visibility:visible;opacity:1;transition:opacity .25s ease,visibility 0s}\n.kadr-shop-in{position:relative;height:100%;overflow-y:auto;overscroll-behavior:contain;padding:max(28px,env(safe-area-inset-top)) 16px max(28px,env(safe-area-inset-bottom))}\n.kadr-shop-panel{max-width:780px;margin:0 auto;padding:16px 18px 18px;border-radius:24px;background:rgb(var(--k-s1)/.86);box-shadow:0 24px 70px rgb(0 0 0/.5);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);transform:translateY(14px) scale(.985);transition:transform .4s var(--k-spring)}\n.kadr-shop-open .kadr-shop-panel{transform:none}\n.kadr-shop .kadr-sheet-head strong{font-size:20px}\n@media (min-width:900px){.kadr-shop-in{padding-top:64px}}\n.kadr-shop.k-busy .kadr-shop-body button{pointer-events:none;opacity:.6;transition:opacity .15s}\n.kadr-shop-hero{display:flex;align-items:flex-end;gap:10px;margin:4px 0 12px}\n.kadr-shop-cv{flex:none;width:112px;height:124px}\n.kadr-shop-say{flex:1;margin-bottom:12px;padding:10px 12px;border-radius:14px 14px 14px 4px;background:rgb(var(--k-ov)/.06);box-shadow:var(--k-line);font-size:13px;line-height:1.4}\n.kadr-shop-say b{display:block;margin-bottom:2px;color:rgb(var(--k-acc));font-size:12.5px}\n.kadr-shop-say i{color:rgb(var(--k-mut));font-style:normal}\n.kadr-shop-wallet{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:10px 12px;border-radius:15px;background:rgb(var(--k-acc)/.1)}\n.kadr-shop-wallet strong{font-size:24px;font-weight:800;line-height:1}\n.kadr-shop-wallet small{color:rgb(var(--k-tx2));font-size:13px;font-weight:600}\n.kadr-shop-coin{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f6eef0,#cdb6bf 55%,#7d5b69 80%),#cdb6bf;box-shadow:inset 0 -7px 0 -2px #2a1530}\n.kadr-shop-state{flex-basis:100%;color:rgb(var(--k-mut));font-size:12.5px;font-weight:500}\n.kadr-shop-row>span{display:grid;gap:2px}\n.kadr-shop-hp{display:grid;gap:4px;margin-top:6px}\n.kadr-shop-hpi{display:grid;grid-template-columns:70px 1fr 38px;align-items:center;gap:8px;font-size:12px;font-weight:600}\n.kadr-shop-hpi em{color:rgb(var(--k-tx2));font-style:normal}\n.kadr-shop-hpi b{text-align:right}\n.kadr-shop-hpb{height:6px;overflow:hidden;border-radius:3px;background:rgb(var(--k-ov)/.1)}\n.kadr-shop-hpb i{display:block;height:100%}\n.kadr-shop-hpb .ok{background:#5bd36b}\n.kadr-shop-hpb .mid{background:#f2c14e}\n.kadr-shop-hpb .low{background:#f0544a}\n.kadr-shop-skins{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}\n.kadr-shop-skin{display:grid;justify-items:center;gap:4px;padding:10px 6px;border:0;border-radius:14px;background:rgb(var(--k-ov)/.045);box-shadow:var(--k-line);color:rgb(var(--k-tx));font:inherit;cursor:pointer;transition:transform .3s var(--k-spring)}\n.kadr-shop-skin:active{transform:scale(.95)}\n.kadr-shop-skin.k-on{background:rgb(var(--k-acc)/.1);box-shadow:inset 0 0 0 1.5px rgb(var(--k-acc))}\n.kadr-shop-skin strong{font-size:12.5px;text-align:center}\n.kadr-shop-skin small{color:rgb(var(--k-mut));font-size:11.5px}\n.kadr-shop-sw{width:44px;height:36px;border-radius:10px;box-shadow:inset 0 0 0 1px rgb(0 0 0/.25)}\n.kadr-shop-pv{width:64px;height:58px}\n.kadr-shop-pv:not([width]){display:none}\n.sw-tower-brick{background:repeating-linear-gradient(0deg,#b8562f 0 6px,#d8c8b2 6px 7px)}\n.sw-tower-concrete{background:repeating-linear-gradient(0deg,#8f969b 0 6px,#3fe6c0 6px 7px)}\n.sw-tower-gold{background:repeating-linear-gradient(0deg,#d9a43a 0 6px,#fff1b8 6px 7px)}\n.sw-gun-steel{background:linear-gradient(#c3cdd4,#434c55)}\n.sw-gun-plasma{background:radial-gradient(circle at 70% 50%,#bff4ff 0 4px,transparent 6px),linear-gradient(#4a5a7a,#263048)}\n.sw-gun-rocket{background:radial-gradient(circle at 75% 50%,#d8442e 0 5px,transparent 6px),linear-gradient(#a07050,#3a2418)}\n.sw-shot-bolt{background:linear-gradient(100deg,transparent 30%,#ffd76a 30% 70%,#fff 70% 74%,transparent 74%),#1c1f24}\n.sw-shot-noodle{background:radial-gradient(circle at 50% 100%,transparent 6px,#f2cf6a 6px 8px,transparent 8px) 0 0/12px 10px,#5a2a12}\n.sw-shot-plasma{background:radial-gradient(circle,#ffffff 0 4px,#7fe8ff 5px 9px,transparent 12px),#152030}\n.sw-shot-rocket{background:linear-gradient(90deg,#ffaa3c 0 22%,#d9d9d9 22% 78%,#d8442e 78%),#1c1f24}\n.sw-router-brick{background:linear-gradient(#b6513f,#7a2e22)}\n.sw-router-rollton{background:linear-gradient(90deg,#d6261c,#f5b51e 50%,#d6261c)}\n@media (max-width:600px){.kadr-shop-in{padding:10px 10px max(16px,env(safe-area-inset-bottom))}.kadr-shop-panel{padding:12px 12px 14px;border-radius:20px;background:rgb(var(--k-s1)/.82)}}\n@media (max-width:600px){.kadr-dlg-hero{width:116px;height:138px}.kadr-dlg-box{padding:12px 14px 10px}.kadr-dlg-text{font-size:14px}.kadr-dlg-choice{flex-basis:100%}.kadr-dlg.k-top{top:70px}.kadr-dlg.k-top.k-under{top:calc(78px + var(--kadr-hud-h,92px))}.kadr-dlg.k-under .kadr-dlg-hero{width:96px;height:112px}.kadr-raid-hud{top:70px}}\n.kadr-shop.k-shadow{--k-acc:88 230 140;--k-ink:4 26 12;--k-s1:9 15 11;--k-tx:224 240 228;--k-tx2:172 200 182;--k-mut:122 154 132;--k-ov:190 255 210;--k-line:inset 0 0 0 1px rgb(190 255 210/.08);background-image:var(--kadr-shadow-bg)!important;background-position:center 0}\n.kadr-shop.k-shadow::before{background:radial-gradient(120% 90% at 50% 8%,rgb(0 40 14/.2),rgb(2 8 4/.86)),repeating-linear-gradient(0deg,rgb(0 0 0/.2) 0 1px,transparent 1px 3px)}\n.kadr-shop.k-shadow .kadr-shop-panel{background:rgb(8 14 10/.86);box-shadow:0 0 0 1px rgb(88 230 140/.2),0 24px 70px rgb(0 0 0/.6)}\n.kadr-shop.k-shadow .kadr-shop-say b{text-shadow:0 0 10px rgb(88 230 140/.5)}\n.kadr-shop-back{display:none}\n.kadr-shop.k-shadow .kadr-shop-back{display:inline-flex;align-items:center;gap:6px;flex:none;height:34px;padding:0 12px 0 11px;border:0;border-radius:11px;background:rgb(var(--k-ov)/.08);box-shadow:var(--k-line);color:rgb(var(--k-tx));font:inherit;font-size:13px;font-weight:700;cursor:pointer}\n.kadr-shop-back::before{content:\"\";width:7px;height:7px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}\n.kadr-shop-door{display:flex;align-items:center;gap:12px;width:100%;margin-top:8px;padding:10px 10px 10px 12px;border:0;border-radius:16px;background:linear-gradient(120deg,#07120b,#0d2416 60%,#133b23);box-shadow:inset 0 0 0 1px rgb(88 230 140/.35),0 6px 18px rgb(0 0 0/.22);color:#e2f2e6;font:inherit;text-align:left;cursor:pointer;transition:transform .3s var(--k-spring)}\n.kadr-shop-door:active{transform:scale(.98)}\n.kadr-shop-door>span:nth-child(2){display:grid;flex:1;gap:3px;min-width:0}\n.kadr-shop-door strong{color:#e2f2e6;font-size:14.5px;font-weight:800}\n.kadr-shop-door small{color:#9ccaab;font-size:12px;font-weight:500;line-height:1.3}\n.kadr-shop-door i{flex:none;height:34px;padding:0 16px;border-radius:11px;background:#58e68c;color:#04200c;font-style:normal;font-size:13px;font-weight:800;line-height:34px}\n.kadr-shop-ava{flex:none;width:50px;height:50px;border-radius:50%;background:#0a1a10 no-repeat 40% 2%/176% auto;box-shadow:0 0 0 2px #58e68c,0 0 14px rgb(88 230 140/.45)}\n.kadr-slot{display:flex;gap:6px;margin-top:8px}\n.kadr-slot i{display:grid;place-items:center;width:46px;height:50px;border-radius:11px;background:linear-gradient(#040906,#0f2016 50%,#040906);box-shadow:inset 0 0 0 1px rgb(88 230 140/.4),inset 0 7px 10px rgb(0 0 0/.6);color:#7dffb0;font-style:normal;font-size:25px;font-weight:900;line-height:1;text-shadow:0 0 9px rgb(88 230 140/.65);transition:filter .1s}\n.kadr-slot i.k-roll{filter:blur(1.3px)}\n.kadr-slot.k-jack i{animation:kadr-slot-win .45s ease-in-out 4 alternate;color:#fff4a8;text-shadow:0 0 12px rgb(255 214 90/.9);box-shadow:inset 0 0 0 1px rgb(255 214 90/.75),inset 0 7px 10px rgb(0 0 0/.6),0 0 18px rgb(255 206 80/.35)}\n.kadr-slot.k-triple i{box-shadow:inset 0 0 0 1px rgb(88 230 140/.95),inset 0 7px 10px rgb(0 0 0/.6),0 0 14px rgb(88 230 140/.35)}\n.kadr-slot.k-pair i{box-shadow:inset 0 0 0 1px rgb(88 230 140/.7),inset 0 7px 10px rgb(0 0 0/.6)}\n@keyframes kadr-slot-win{to{transform:translateY(-3px) scale(1.06)}}\n.kadr-slot-bets{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\n.kadr-slot-bets button{min-width:42px;min-height:0;height:32px;margin:0;padding:0 10px;border:0;border-radius:10px;background:rgb(var(--k-acc)/.08);box-shadow:inset 0 0 0 1px rgb(var(--k-acc)/.3);color:rgb(var(--k-tx));font:inherit;font-size:13px!important;font-weight:800;line-height:32px;font-variant-numeric:tabular-nums;cursor:pointer;transition:background .15s,color .15s}\n.kadr-slot-bets button.k-on{background:rgb(var(--k-acc));box-shadow:none;color:rgb(var(--k-ink))}\n.kadr-slot-bets button:disabled{opacity:.45;cursor:default}\n.kadr-slot-hist{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:8px}\n.kadr-slot-hist small{margin-right:4px;color:rgb(var(--k-mut));font-size:12px;font-weight:700}\n.kadr-slot-hist b{min-width:30px;padding:2px 6px;border-radius:7px;background:rgb(var(--k-ov)/.06);color:rgb(var(--k-tx2));font-size:12px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}\n.kadr-slot-hist b.k-up{background:rgb(88 230 140/.16);color:#7dffb0}\n.kadr-slot-hist b.k-down{background:rgb(255 96 96/.13);color:#ff9e9e}\n@media (prefers-reduced-motion:reduce){.kadr-slot.k-jack i{animation:none}}\n.kadr-raid-chips .bd{background:#0e3a1e;color:#7dffb0}\n.kadr-raid-chips .ins{background:#3a3210;color:#ffe07a}\n.kadr-dlg-field{display:grid;flex:1 1 100%;gap:5px}\n.kadr-dlg-input{width:100%;height:44px;padding:0 14px;border:0;border-radius:12px;background:rgb(var(--k-ov)/.07);box-shadow:inset 0 0 0 1.5px rgb(var(--k-acc)/.55);color:rgb(var(--k-tx));font:inherit;font-size:16px;font-weight:700;cursor:text}\n.kadr-dlg-input:focus{outline:none;box-shadow:inset 0 0 0 2px rgb(var(--k-acc))}\n.kadr-dlg-err{color:#e5483d;font-size:12.5px;font-weight:600;line-height:1.35}\n.kadr-dlg-err:empty{display:none}\n.kadr-dlg-card.k-wait .kadr-dlg-choice{opacity:.55;pointer-events:none}\n.kadr-stats{position:fixed;inset:0;z-index:950;background:#0b0d10 center 30%/cover no-repeat;color:rgb(var(--k-tx));visibility:hidden;opacity:0;transition:opacity .25s ease,visibility 0s .25s}\n.kadr-stats::before{content:\"\";position:absolute;inset:0;background:radial-gradient(130% 95% at 50% 18%,rgb(6 8 12/.4),rgb(6 8 12/.86));pointer-events:none}\n.kadr-stats-open .kadr-stats{visibility:visible;opacity:1;transition:opacity .25s ease,visibility 0s}\n.kadr-stats-open .kadr-stats-panel{transform:none}\n.kadr-stats button{word-break:normal;overflow-wrap:normal}\n.kadr-stats .kadr-sheet-head strong{font-size:20px}\n.kadr-stats-open .kadr-stats-btn{background:rgb(var(--k-ov)/.08);color:rgb(var(--k-tx))}\n.kadr-stats-btn.k-news::after{content:\"\";position:absolute;top:7px;right:7px;width:8px;height:8px;border-radius:50%;background:rgb(var(--k-acc));box-shadow:0 0 0 2px rgb(var(--k-s1))}\n.kadr-stats-back{display:inline-flex;align-items:center;gap:6px;flex:none;height:34px;padding:0 12px 0 11px;border:0;border-radius:11px;background:rgb(var(--k-ov)/.08);box-shadow:var(--k-line);color:rgb(var(--k-tx));font:inherit;font-size:13px;font-weight:700;cursor:pointer}\n.kadr-stats-back::before{content:\"\";width:7px;height:7px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}\n.kadr-stats-back[hidden]{display:none}\n.kadr-stats-tabs{display:flex;gap:3px;padding:3px;border-radius:13px;background:rgb(var(--k-ov)/.06);box-shadow:var(--k-line);overflow-x:auto;scrollbar-width:none}\n.kadr-stats-tabs::-webkit-scrollbar{display:none}\n.kadr-stats-tabs button{flex:1 0 auto;height:34px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:rgb(var(--k-tx2));font:inherit;font-size:13px;font-weight:700;white-space:nowrap;cursor:pointer;transition:transform .3s var(--k-spring)}\n.kadr-stats-tabs button:active{transform:scale(.94)}\n.kadr-stats-tabs button[aria-selected=\"true\"]{background:rgb(var(--k-acc));color:rgb(var(--k-ink))}\n.kadr-stats-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 2px}\n.kadr-stats-chips button{height:30px;padding:0 12px;border:0;border-radius:99px;background:rgb(var(--k-ov)/.06);box-shadow:var(--k-line);color:rgb(var(--k-tx2));font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}\n.kadr-stats-chips button[aria-pressed=\"true\"]{background:rgb(var(--k-acc)/.16);box-shadow:inset 0 0 0 1.5px rgb(var(--k-acc));color:rgb(var(--k-tx))}\n.kadr-stats-list,.kadr-stats-feed{display:grid;gap:6px;margin-top:10px}\n.kadr-stats-row{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:7px 12px 7px 8px;border:0;border-radius:14px;background:rgb(var(--k-ov)/.045);box-shadow:var(--k-line);color:rgb(var(--k-tx));font:inherit;text-align:left;cursor:pointer;transition:transform .3s var(--k-spring)}\n.kadr-stats-row:active{transform:scale(.985)}\n.kadr-stats-row.k-me{background:rgb(var(--k-acc)/.12);box-shadow:inset 0 0 0 1.5px rgb(var(--k-acc)/.7)}\n.kadr-stats-rank{display:grid;flex:none;place-items:center;width:30px;height:30px;border-radius:10px;background:rgb(var(--k-ov)/.07);font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}\n.kadr-stats-row.k-r1 .kadr-stats-rank{background:linear-gradient(135deg,#f7d36b,#c9962a);color:#2a1d00}\n.kadr-stats-row.k-r2 .kadr-stats-rank{background:linear-gradient(135deg,#eef2f6,#9aa4b0);color:#1d232b}\n.kadr-stats-row.k-r3 .kadr-stats-rank{background:linear-gradient(135deg,#f3bf98,#b06a3a);color:#2a1406}\n.kadr-stats-who{display:grid;flex:1;gap:2px;min-width:0}\n.kadr-stats-who strong,.kadr-stats-hero strong{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;min-width:0;font-size:14.5px;font-weight:800}\n.kadr-stats-n{min-width:0;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}\n.kadr-stats-who small{overflow:hidden;color:rgb(var(--k-mut));font-size:12px;font-weight:500;white-space:nowrap;text-overflow:ellipsis}\n.kadr-stats-badge,.kadr-stats-pr,.kadr-stats-flag{flex:none;padding:1px 7px;border-radius:7px;background:rgb(var(--k-acc)/.18);color:rgb(var(--k-acc));font-style:normal;font-size:11px;font-weight:800;line-height:1.5}\n.kadr-stats-flag{background:rgb(var(--k-ov)/.12);color:rgb(var(--k-tx2))}\n.kadr-stats-flag.k-ban{background:#d8312b;color:#fff}\n.kadr-stats-flag.k-sus{background:#f2c14e;color:#3a2a00}\n.kadr-stats-flag.k-staff{background:rgb(var(--k-acc)/.18);color:rgb(var(--k-acc))}\n.kadr-stats-appeal small{display:block;margin-top:2px;color:rgb(var(--k-mut));font-size:11.5px}\n.kadr-stats-appeal.k-hid{opacity:.6}\n.kadr-stats-aptext{white-space:pre-wrap;overflow-wrap:anywhere}\n.kadr-stats-appeal .kadr-stats-form{margin-top:0}\n.kadr-stats-val{display:grid;flex:none;justify-items:end;text-align:right}\n.kadr-stats-val strong{font-size:16px;font-weight:800;font-variant-numeric:tabular-nums}\n.kadr-stats-val small{color:rgb(var(--k-mut));font-size:11.5px;font-weight:600}\n.kadr-stats-ev{display:flex;align-items:flex-start;gap:10px;padding:9px 12px 9px 10px;border-radius:14px;background:rgb(var(--k-ov)/.04);font-size:13.5px;line-height:1.4;overflow-wrap:anywhere}\n.kadr-stats-ev>span:nth-child(2){flex:1;min-width:0}\n.kadr-stats-ev small{display:block;margin-top:1px;color:rgb(var(--k-mut));font-size:11.5px}\n.kadr-stats-ev .kadr-upd-btn,.kadr-stats-ev .kadr-stats-danger{flex:none;align-self:center}\n.kadr-stats-ev.k-hid{opacity:.55}\n.kadr-stats-ico{flex:none;width:26px;height:26px;margin-top:1px;border-radius:9px;background:rgb(var(--k-ov)/.14) center/16px no-repeat}\n.k-win>.kadr-stats-ico{background-color:#1f8a52;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14.5 4.5 20 4l-.5 5.5L9 20l-5-5Z'/%3E%3Cpath d='m6 13 5 5M4 20l2-2'/%3E%3C/svg%3E\")}\n.k-loss>.kadr-stats-ico{background-color:#b8322a;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 3a7 7 0 0 0-7 7c0 2.4 1.2 3.9 2.5 4.8V18h9v-3.2c1.3-.9 2.5-2.4 2.5-4.8a7 7 0 0 0-7-7Z'/%3E%3Ccircle cx='9.3' cy='10.5' r='1.3' fill='white'/%3E%3Ccircle cx='14.7' cy='10.5' r='1.3' fill='white'/%3E%3Cpath d='M10 18v3M14 18v3'/%3E%3C/svg%3E\")}\n.k-buy>.kadr-stats-ico{background-color:#6b47c9;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5.5 8h13l-1 12h-11Z'/%3E%3Cpath d='M9 10V7a3 3 0 0 1 6 0v3'/%3E%3C/svg%3E\")}\n.k-jack>.kadr-stats-ico{background-color:#c98a12;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z'/%3E%3C/svg%3E\")}\n.k-join>.kadr-stats-ico{background-color:#2a6fb8;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='10' cy='8' r='3.5'/%3E%3Cpath d='M3.5 20c.6-3.6 3.1-5.5 6.5-5.5s5.9 1.9 6.5 5.5M19 8v6M16 11h6'/%3E%3C/svg%3E\")}\n.k-mile>.kadr-stats-ico{background-color:#17806f;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.1' stroke-linecap='round'%3E%3Cellipse cx='12' cy='13.5' rx='4.5' ry='6'/%3E%3Ccircle cx='12' cy='6' r='2.2'/%3E%3Cpath d='M7.5 11 4 9.5M7.5 15 4 16.5M16.5 11 20 9.5M16.5 15 20 16.5M12 9v10'/%3E%3C/svg%3E\")}\n.kadr-stats-ev.k-prestige .kadr-stats-ico{background-color:#c98a12;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z'/%3E%3C/svg%3E\")}\n.kadr-stats-news>.kadr-stats-ico{background-color:rgb(var(--k-acc));background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 10v4h3l8 5V5L7 10Z'/%3E%3Cpath d='M18 9a4 4 0 0 1 0 6'/%3E%3C/svg%3E\")}\n.k-misc>.kadr-stats-ico{background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='M6 7h12M6 12h12M6 17h8'/%3E%3C/svg%3E\")}\n.kadr-stats-news{background:rgb(var(--k-acc)/.1);box-shadow:inset 0 0 0 1px rgb(var(--k-acc)/.35)}\n.kadr-stats-nick{display:inline;min-height:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:rgb(var(--k-acc));font:inherit;font-size:inherit!important;font-weight:800;line-height:inherit;vertical-align:baseline;cursor:pointer}\n.kadr-stats-nick:hover{text-decoration:underline}\n.kadr-stats-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin-top:8px}\n.kadr-stats-tile{display:grid;align-content:start;gap:2px;min-width:0;padding:10px 12px;border-radius:14px;background:rgb(var(--k-ov)/.045);box-shadow:var(--k-line)}\n.kadr-stats-tile strong{overflow:hidden;font-size:19px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.15;white-space:nowrap;text-overflow:ellipsis}\n.kadr-stats-tile small{color:rgb(var(--k-mut));font-size:12px;font-weight:600;line-height:1.25}\n.kadr-stats-hero{display:grid;gap:3px;margin:14px 2px 0}\n.kadr-stats-hero strong{font-size:21px}\n.kadr-stats-hero small{color:rgb(var(--k-mut));font-size:12.5px;line-height:1.35}\n.kadr-stats-wait,.kadr-stats-empty{margin:18px 4px;color:rgb(var(--k-mut));font-size:13.5px;text-align:center}\n.kadr-stats-box{display:grid;gap:8px;margin-top:12px;padding:12px 14px;border-radius:15px;background:rgb(var(--k-ov)/.05);box-shadow:var(--k-line);font-size:13.5px;line-height:1.45}\n.kadr-stats-box>.kadr-upd-btn{justify-self:start}\n.kadr-stats-box.k-bad{background:rgb(216 49 43/.12);box-shadow:inset 0 0 0 1px rgb(216 49 43/.35)}\n.kadr-stats-box.k-ok{background:rgb(var(--k-acc)/.12);box-shadow:inset 0 0 0 1px rgb(var(--k-acc)/.4)}\n.kadr-stats-form{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\n.kadr-stats-input{flex:1 1 150px;min-width:0;height:36px;padding:0 12px;border:0;border-radius:11px;background:rgb(var(--k-ov)/.07);box-shadow:var(--k-line);color:rgb(var(--k-tx));font:inherit;font-size:14px}\nselect.kadr-stats-input{flex:0 1 150px;padding-right:8px}\ntextarea.kadr-stats-input{flex-basis:100%;height:auto;min-height:66px;padding:8px 12px;line-height:1.4;resize:vertical}\ninput[type=\"number\"].kadr-stats-input{flex:0 1 120px}\n.kadr-stats-input:focus{outline:2px solid rgb(var(--k-acc));outline-offset:1px}\n.kadr-stats-form .kadr-upd-btn{flex:none;height:36px}\n.kadr-stats-danger.kadr-upd-btn{background:rgb(216 49 43/.14);color:#e5483d}\n.kadr-stats-danger.kadr-upd-btn:hover{background:rgb(216 49 43/.22)}\n.kadr-stats-err{margin:8px 2px 0;color:#e5483d;font-size:12.5px;font-weight:600}\n.kadr-stats-err:empty{display:none}\n.kadr-stats-admhead{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:15px;background:rgb(var(--k-acc)/.1)}\n.kadr-stats-admhead>span{display:grid;flex:1;min-width:0}\n.kadr-stats-admhead strong{font-size:15px;font-weight:800}\n.kadr-stats-admhead small{overflow:hidden;color:rgb(var(--k-mut));font-size:12px;white-space:nowrap;text-overflow:ellipsis}\n.kadr-stats-kv{display:grid;grid-template-columns:max-content 1fr;gap:5px 12px;margin:12px 2px 0;font-size:13px;line-height:1.4}\n.kadr-stats-kv dt{color:rgb(var(--k-mut));font-weight:600}\n.kadr-stats-kv dd{margin:0;font-weight:600;overflow-wrap:anywhere}\n.kadr-stats-key{padding:8px 10px;border-radius:10px;background:rgb(var(--k-ov)/.08);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;overflow-wrap:anywhere;user-select:all}\n.kadr-stats-link{display:block;margin:18px auto 2px;padding:6px 10px;border:0;background:none;color:rgb(var(--k-mut));font:inherit;font-size:12.5px;text-decoration:underline;cursor:pointer}\n.kadr-stats-more{justify-self:center;margin-top:4px}\n@media (max-width:600px){.kadr-stats-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.kadr-stats-tabs button{padding:0 10px;font-size:12.5px}.kadr-stats-input,.kadr-dlg-input{font-size:16px}.kadr-stats-kv{grid-template-columns:1fr;gap:1px}.kadr-stats-kv dd{margin-bottom:6px}}";

	(function () {
		if (D.getElementById('kadr-raid-css'))
			return;
		var st = D.createElement('style');
		st.id = 'kadr-raid-css';
		st.textContent = CSS;
		(D.head || D.documentElement).appendChild(st);
	})();

	var dlg = null, dlgQueue = [], poseIdx = {};

	function chunks(text) {
		var out = [], s = String(text).trim();
		while (s.length > 150) {
			var cut = s.lastIndexOf('. ', 150);
			if (cut < 60)
				cut = s.lastIndexOf(', ', 150);
			if (cut < 60)
				cut = s.lastIndexOf(' ', 150);
			out.push(s.slice(0, cut + 1).trim());
			s = s.slice(cut + 1).trim();
		}
		if (s)
			out.push(s);
		return out;
	}

	function nextPose(id, want) {
		var list = POSES[id] || [ {} ];
		if (want !== undefined)
			return list[want % list.length];
		poseIdx[id] = ((poseIdx[id] === undefined ? -1 : poseIdx[id]) + 1) % list.length;
		return list[poseIdx[id]];
	}

	function say(hero, lines, opt) {
		opt = opt || {};
		var steps = [];
		lines.forEach(function (l) {
			var o = typeof l === 'string' ? { t: l } : l, parts = chunks(o.t);
			parts.forEach(function (t, i) {
				steps.push({ t: t, hero: o.hero || hero, pose: i ? undefined : o.pose, choices: i === parts.length - 1 ? o.choices : null, input: i === parts.length - 1 ? o.input : null });
			});
		});
		return new Promise(function (resolve) {
			if (dlg)
				dlgQueue.push([ steps, opt, resolve ]);
			else
				openDlg(steps, opt, resolve);
		});
	}

	function openDlg(steps, opt, resolve) {
		dlg = { pending: true };
		var heroes = steps.map(function (s) { return s.hero === 'fox' ? 'hero-fox' : 'hero-' + s.hero; }).concat(opt.hq ? [ 'hq' ] : []);
		need(heroes.filter(function (v, i, a) { return a.indexOf(v) === i; })).then(function () { buildDlg(steps, opt, resolve); });
	}

	function buildDlg(steps, opt, resolve) {
		var cv = E('canvas', 'kadr-dlg-hero'), name = E('div', 'kadr-dlg-name'), text = E('div', 'kadr-dlg-text'), acts = E('div', 'kadr-dlg-acts');
		var card = E('div', 'kadr-dlg-card', [ cv, E('div', 'kadr-dlg-box', [ name, text, acts ]) ], { role: 'dialog', 'aria-live': 'polite' });
		var root = E('div', 'kadr-dlg' + (opt.modal ? ' k-modal' : '') + (opt.top ? ' k-top' : '') + (opt.top && hud ? ' k-under' : ''), [ opt.modal ? E('div', 'kadr-dlg-back') : null, card ]);
		if (opt.hq && IMG.hq)
			root.firstChild.style.backgroundImage = 'url("' + IMG.hq.src + '")';
		D.body.appendChild(root);
		var st = { root: root, cv: cv, steps: steps, i: -1, opt: opt, resolve: resolve, from: {}, to: {}, mixT: 1, shown: 0, full: '', t0: g.performance.now(), blinkAt: 0, blinkEnd: 0, raf: 0, auto: 0 };
		dlg = st;
		var finish = function (value) {
			g.cancelAnimationFrame(st.raf);
			g.clearTimeout(st.auto);
			D.removeEventListener('keydown', onKey, true);
			root.classList.add('k-out');
			g.setTimeout(function () { root.remove(); }, 220);
			dlg = null;
			resolve(value);
			var q = dlgQueue.shift();
			if (q)
				openDlg(q[0], q[1], q[2]);
		};
		var advance = function () {
			if (st.shown < st.full.length) {
				st.shown = st.full.length;
				return;
			}
			if (st.steps[st.i] && st.steps[st.i].choices)
				return;
			show(st.i + 1);
		};
		var show = function (i) {
			if (i >= st.steps.length)
				return finish(undefined);
			var s = st.steps[i], who = WHO[s.hero] || [ s.hero, '' ];
			st.i = i;
			st.full = s.t;
			st.shown = 0;
			st.from = st.cur || {};
			st.to = s.pose !== undefined ? (typeof s.pose === 'number' ? nextPose(s.hero, s.pose) : s.pose) : nextPose(s.hero);
			st.mixT = 0;
			st.hero = s.hero;
			name.textContent = who[0];
			if (who[1])
				name.appendChild(E('i', null, [ ' (' + who[1] + ')' ]));
			text.textContent = '';
			acts.textContent = '';
			if (s.choices) {
				var inp = null, err = null, first = null;
				var submit = function (ch, b) {
					if (!inp || ch.skip)
						return finish(ch.value);
					if (st.checking)
						return;
					var v = inp.value;
					if (!s.input.check)
						return finish({ v: ch.value, text: v });
					st.checking = true;
					b.disabled = true;
					err.textContent = '';
					card.classList.add('k-wait');
					Promise.resolve(s.input.check(v)).then(function (msg) {
						st.checking = false;
						b.disabled = false;
						card.classList.remove('k-wait');
						if (dlg !== st)
							return;
						if (msg) {
							err.textContent = msg;
							inp.focus();
							return;
						}
						finish({ v: ch.value, text: v });
					});
				};
				if (s.input) {
					inp = E('input', 'kadr-dlg-input', [], { type: 'text', maxlength: String(s.input.max || 32), placeholder: s.input.ph || '', 'aria-label': s.input.ph || 'Ответ', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done' });
					inp.value = s.input.value || '';
					err = E('div', 'kadr-dlg-err', [], { role: 'alert' });
					inp.addEventListener('keydown', function (ev) {
						if (ev.key === 'Escape')
							return;
						ev.stopPropagation();
						if (ev.key === 'Enter' && first) {
							ev.preventDefault();
							submit(first[0], first[1]);
						}
					});
					acts.appendChild(E('div', 'kadr-dlg-field', [ inp, err ]));
					g.setTimeout(function () {
						if (dlg === st)
							try {
								inp.focus({ preventScroll: true });
							}
							catch (e) {}
					}, 80);
				}
				s.choices.forEach(function (ch) {
					var b = E('button', 'kadr-dlg-choice' + (ch.primary ? ' primary' : ''), [ E('strong', null, [ ch.label ]), ch.sub ? E('small', null, [ ch.sub ]) : null ], { type: 'button' });
					if (!first && !ch.skip)
						first = [ ch, b ];
					b.addEventListener('click', function (ev) {
						ev.stopPropagation();
						submit(ch, b);
					});
					acts.appendChild(b);
				});
				if (opt.cancel && !opt.esc) {
					var c = E('button', 'kadr-dlg-skip', [ 'Не сейчас' ], { type: 'button' });
					c.addEventListener('click', function (ev) {
						ev.stopPropagation();
						finish(null);
					});
					acts.appendChild(c);
				}
			}
			else {
				var nb = E('button', 'kadr-dlg-next', [ i === st.steps.length - 1 ? 'Понятно' : 'Дальше' ], { type: 'button' });
				nb.addEventListener('click', function (ev) {
					ev.stopPropagation();
					advance();
				});
				acts.appendChild(nb);
			}
			g.clearTimeout(st.auto);
			if (opt.auto && !s.choices)
				st.auto = g.setTimeout(function () {
					if (dlg === st && st.i === i)
						show(i + 1);
				}, opt.auto + s.t.length * 45);
		};
		var onKey = function (ev) {
			if (dlg !== st)
				return;
			if ((ev.key === 'Enter' || ev.key === ' ') && !(st.steps[st.i] || {}).choices) {
				ev.preventDefault();
				advance();
			}
			else if (ev.key === 'Escape' && opt.cancel) {
				ev.preventDefault();
				finish(null);
			}
		};
		D.addEventListener('keydown', onKey, true);
		card.addEventListener('click', function (ev) {
			if (ev.target.closest('button'))
				return;
			ev.stopPropagation();
			advance();
		});
		var dpr = Math.min(2, g.devicePixelRatio || 1), cx = cv.getContext('2d');
		var loop = function (ts) {
			st.raf = g.requestAnimationFrame(loop);
			var w = cv.clientWidth, h = cv.clientHeight, t = (ts - st.t0) / 1000;
			if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
				cv.width = Math.round(w * dpr);
				cv.height = Math.round(h * dpr);
			}
			if (st.shown < st.full.length) {
				st.shown = Math.min(st.full.length, st.shown + 1.2);
				text.textContent = st.full.slice(0, Math.floor(st.shown));
			}
			st.mixT = Math.min(1, st.mixT + .07);
			var k = 1 - Math.pow(1 - st.mixT, 3);
			st.cur = mixPose(st.from, st.to, k);
			if (ts > st.blinkAt) {
				st.blinkEnd = ts + 130;
				st.blinkAt = ts + rand(2200, 5200);
			}
			cx.setTransform(dpr, 0, 0, dpr, 0, 0);
			cx.clearRect(0, 0, w, h);
			drawHero(cx, st.hero, w, h, st.cur, t, st.shown < st.full.length, ts < st.blinkEnd);
		};
		st.raf = g.requestAnimationFrame(loop);
		show(0);
		g.requestAnimationFrame(function () { root.classList.add('k-on'); });
	}

	function hint(key, hero, lines, opt) {
		if (raid.seen[key])
			return Promise.resolve();
		raid.seen[key] = true;
		save(true);
		return say(hero, lines, opt);
	}

	function choose(pre) {
		var hello = [ 'Здорово! Я Илькин, карась-маслач. Добро пожаловать в штаб Буффало.', 'Жуки лезут из метавселенной, а мы держим оборону. Турели уже ждут стройки.' ], greeted = false;
		return need([ 'hero-ilkin', 'hq' ]).then(function () {
			if (hasNick() && !raid.net.taken)
				return true;
			greeted = pre !== 'hard';
			net.asking = true;
			return askNick(greeted ? hello : [ 'Сначала представься.' ]).then(function (ok) {
				net.asking = false;
				return ok;
			});
		}).then(function (ok) {
			if (!ok)
				return null;
			if (pre === 'hard')
				return say('ilkin', [
					'Хардкор — режим повышенного взаимодействия. Во время боёв будут временные неудобства: муть на экране, игровые отключения связи. По-настоящему VPN и интернет отключаются, только если сам включишь это в панели.',
					{ t: 'Зато рейд-боссы, магазин прокачки и головы боссов в копилку. Для полного погружения рекомендую.', choices: [ { label: 'Включить хардкор', value: 'hard', primary: true }, { label: 'Остаться на нормальной', value: 'normal' } ] }
				], { modal: true, hq: true, cancel: true, esc: true });
			return say('ilkin', (greeted ? [ nickDone() ] : hello).concat([
				{ t: 'Выбирай сложность. Хардкор — режим повышенного взаимодействия: во время боёв будут временные неудобства. Для полного погружения рекомендую его.', choices: [
					{ label: 'Нормальная', sub: 'Остаются турели и жуки', value: 'normal' },
					{ label: 'Хардкор', sub: 'Добавляет рейд-боссов: они приходят фазой атаки и с небольшим шансом бьют турели, которые по ним стреляют', value: 'hard', primary: true }
				] }
			]), { modal: true, hq: true, cancel: true }).then(function (v) {
				if (!v)
					return null;
				raid.seen.hello = true;
				save(true);
				return say('ilkin', [ v === 'hard' ? 'Вот это по-нашему! Магазин прокачки — кнопка штаба в шапке. Тимурчик там всё покажет.' : 'Принято. Заскучаешь — хардкор включается в панели, в строке «Сложность».' ], { modal: true, hq: true }).then(function () { return v; });
			});
		});
	}

	function offer() {
		if (raid.seen.hello || raid.seen.offer)
			return Promise.resolve(null);
		raid.seen.offer = true;
		save(true);
		return choose();
	}

	var TALK = {
		rkn: {
			enter: [ 'Плановая проверка, сука. Трафик к досмотру.', 'Командир РКН на месте. Руки от роутера, долбоёб.', 'Поступила жалоба на твой ролтон. Сам на себя настучал, что ли?', 'Внеплановая проверка. Сопротивление бесполезно, клоун.', 'Ну здравствуй, нарушитель хуев.' ],
			'cut-podkop': [ 'Подкоп твой засыпал нахуй. Сиди на провайдере, как все.', 'VPN отключён, сука. Интернет теперь только провайдерский.', 'Podkop закопан. Жри отечественный трафик и не выёбывайся.' ],
			'cut-wan': [ 'Интернет отрублен целиком. Иди книжку почитай, долбоёб.', 'Рубильник опущен. Интернета нет вообще. Совсем, блядь.', 'Доступ в сеть закрыт нахуй. Наслаждайся тишиной.' ],
			'cut-game': [ 'Турели от сети отрезал. Роутер твой пока не трогаю, но стрелять им нечем, сука.', 'Связь турелям обрубил нахуй. Провода красные, дави жуков сам.', 'Твоя оборона без сети, лох. Интернет оставлю, мне не жалко.' ],
			'cut-fail': [ 'Роутер меня не слушается?! Похуй, турели я тебе всё равно заглушил.', 'Сеть не отрубилась, сука. Зато провода покраснели, любуйся.' ],
			cut: [ 'Ещё волна блокировок. Привыкай, лох.', 'Опять без связи? Ай-яй-яй, бедолага.', 'Повторное ограничение. Тебе понравится.', 'Плановое отключение, ёпта.', 'Блокировка, дубль два. Хули смотришь?', 'Снова рубильник. Скучал, сучёныш?' ],
			restore: [ 'Ладно, дыши. Пока.', 'Связь вернул. Не благодари, мудила.', 'Доступ восстановлен. Временно, сука.' ],
			shield: [ 'Суверенный щит! Твои тапы вне закона.', 'Щит поднят. Хуй пробьёшь.', 'Импортозамещённая защита, соси.', 'Щит из реестра. Тапай, тапай, клоун.' ],
			artem: [ 'Что за хуйня?! Кто выдал тебе VPN-щит?', 'Хакеры, блядь! Это всё Артём!', 'Мой рубильник не работает?! Протокол на тебя, сука!' ],
			'lost-podkop': [ 'Щит сдох. VPN выключен до конца боя, сиди на провайдере, сука.', 'Халява кончилась. Подкоп закопан до конца боя, нахуй.' ],
			'lost-wan': [ 'Щит сдох. Интернета нет до конца боя, нахуй.', 'Халява кончилась. Сеть отрублена до самого конца боя, долбоёб.' ],
			'lost-game': [ 'Щит сдох. Турели без связи до конца боя, сука.', 'Халява кончилась. Провода красные до самого конца боя, долбоёб.' ],
			'lost-fail': [ 'Щит сдох. Роутер упёрся, но турели молчат до конца боя, сука.' ],
			freeze: [ 'Колядки?! Вы ебанулись, на дворе не январь!', 'Щедрик-ведрик, блядь, что происходит?!', 'Замёрз нахуй... Это незаконно!' ],
			thaw: [ 'Оттаял. Теперь держись, сука: neverloose!', 'Neverloose врубил. Сейчас будет больно, мудила.', 'Разморозка. Бью вдвое, лошара.' ],
			taunt: [ 'Твой трафик подозрительно свободный, мудак.', 'Замедляю, значит существую.', 'Обход блокировок — статья. Сухари суши.', 'Я вижу все твои пакеты. Стыдоба.', 'Шифруешься? Подозрительно, сука.', 'Мой реестр длиннее твоего пинга.', 'Кликай, кликай. Всё записывается.', 'Скорость интернета — роскошь. Не для тебя, нищеброд.', 'Твои турели не зарегистрированы, ёбаный ты партизан.', 'Сайтов дохуя. Разрешённых — хуй да нихуя.', 'Отечественный интернет самый быстрый. Внутри.', 'Твой пинг внесён в реестр. Как и ты.', 'Я не замедляю. Я воспитываю.', 'Твой роутер слишком много знает. Придётся изъять.', 'Каждый твой тап — донос на самого себя.', 'Твой VPN уже в списке. Ты следующий.', 'Буферизация — духовная скрепа, долбоёб.', 'Тапаешь как бабка по кнопочному телефону.' ],
			low: [ 'Это нарушение, блядь! Протокол!', 'Сука... Отступаю в реестр запрещённых.', 'Срочно в отпуск по здоровью, нахуй!' ],
			death: [ 'Я вернусь. С новым законом, сука.', 'Внесите меня... в реестр павших...', 'Протокол... не дописан... блядь...', 'Обжалованию... не подлежит...' ],
			win: [ 'Ролтон изъят. Распишись, лошара.', 'Роутер конфискован в пользу государства. Плак-плак.', 'Ролтон опечатан. До выяснения, долбоёб.', 'Интернет у тебя теперь суверенный. Совсем, сука.' ],
			tower: [ 'Одна турель списана по статье.', 'Минус башня. Плюс галочка в отчёте.', 'Башня заблокирована нахуй. Навсегда.' ]
		},
		anus: {
			enter: [ 'Я пришёл за твоим ролтоном, сладенький.', 'Щупальца размяты. Ну что, начнём, лошара?', 'Кто тут так вкусно пахнет роутером? А, это ты.', 'Открываю рот. Закрываю тебе интернет.', 'Щупальца проголодались. Ты — меню.' ],
			storm: [ 'Щупальцевый шторм, сука!', 'Сейчас будет дохуя щупалец.', 'Обнимашки для всех турелей!', 'Лови! Все сразу, блядь!' ],
			freeze: [ 'Колядки?! Щупальца примёрзли, сука!', 'Щедрик-ведрик, блядь, отпустите!', 'Холодно... Щупальца в трубочку...' ],
			thaw: [ 'Оттаял. Neverloose, сука, держись!', 'Разморозился. Теперь вдвое злее, мудила.', 'Neverloose. Сейчас ты пожалеешь.' ],
			taunt: [ 'Не смотри мне в рот, извращенец.', 'Белая кровь — это стиль, а у тебя — понты.', 'У меня по щупальцу на каждый твой кривой палец.', 'Твои турели щекочут. Ещё, сука!', 'Я был тут до интернета. И буду после тебя.', 'Тапай, тапай. Мне нравится, как ты потеешь.', 'Ролтон пахнет вкусно. Ты — не очень.', 'Мой рот — портал. Не спрашивай куда, блядь.', 'Ещё одно щупальце — и ты обосрёшься.', 'Сколько тапов, столько щупалец, лох.', 'Щупальца не кусаются. Почти.', 'Я сегодня в настроении. В хуёвом для тебя.', 'Ролтон, иди к папочке.', 'Это не слюни, это стиль, сука.', 'Каждое щупальце — с характером. Как и я, мудила.', 'Обниму крепко. Отпущу никогда.' ],
			low: [ 'Щупальца устали, блядь...', 'Это была разминка, сука!', 'Щупальца дрожат... не от страха!' ],
			death: [ 'Я лишь первый из многих ртов...', 'Белая кровь... на твоих руках, сука...', 'Щупальца... отказали...', 'Рот закрывается... навсегда... блядь...' ],
			win: [ 'Ролтон мой. Ням, лошара.', 'Вкусный был роутер. Спасибо, долбоёб.', 'Спасибо за ужин, приходи ещё.', 'Турели были хрустящие. Как и ты.' ],
			tower: [ 'Одна башня — в рот.', 'Хрум, нахуй.', 'Ням. Башенка.' ]
		},
		kumys: {
			enter: [ 'Кумыс налит. Ну что, сосунок, начнём?', 'Кто тут против кумыса? Ты, мудила?', 'Пиала полная, настроение — уебать.', 'Принёс пиалу. Унесу ролтон.', 'Кумыс свежий, а ты — нет.' ],
			drink: [ 'Глоток кумыса — и хуй ты меня возьмёшь!', 'За здоровье! Моё, не твоё.', 'Пиала до дна, сука!', 'Кумыс, не подведи!' ],
			rage: [ 'КУМЫС ДАЁТ СИЛУ, БЛЯДЬ!', 'Лови, если сможешь, черепаха!', 'Меня шатает, а тебя щас разъебёт!' ],
			stun: [ 'Ой... перебрал, сука...', 'Голова кружится... блядь...', 'Кумыс кончился. Пиздец.' ],
			freeze: [ 'Колядки?! Кумыс замёрз нахуй!', 'Щедрик-ведрик... пиала примёрзла, блядь!', 'Холодно... а кумыс тёплый был...' ],
			thaw: [ 'Оттаял! Neverloose, сука, держись!', 'Разморозка. Кумыс бьёт вдвое!', 'Neverloose. Наливай и молись.' ],
			taunt: [ 'Кумыс — не напиток, а образ жизни. У тебя жизни нет.', 'Видишь муть? Это не кумыс, это твоё будущее.', 'Попади, если сможешь. Я быстрый, ты — нет.', 'Ещё пиалу — и я непобедим, а ты обосран.', 'Твой ролтон отлично пойдёт под кумыс.', 'Турели — мило. Кумыс — сила, лошара.', 'Я родня Ануса, но с пиалой и мозгами.', 'Не тряси экран, я и так трясусь.', 'Глоток — плюс сто к скорости. У тебя — минус сто к мозгам.', 'Пиала не пустеет, пока ты сосёшь.', 'Турели не пьют. Поэтому мажут.', 'Кобылье молоко — секрет моей формы. А твой секрет — криворукость.', 'Чем больше мути, тем мне веселее.', 'Кумыс бодрит. Ты — нет.' ],
			low: [ 'Последняя пиала, сука...', 'Где мой кумыс, блядь?!', 'Кумыс... на донышке...' ],
			death: [ 'Кумыс был... свежий...', 'Пиала разбита... сука...', 'Допить... не успел... блядь...', 'Пиала... пуста...' ],
			win: [ 'Ролтон закусим кумысом. Спасибо, лох.', 'Победа! Наливай, долбоёб.', 'Ролтон под кумыс — классика.', 'За победу! До дна! За тебя не пью.' ],
			tower: [ 'Башня упала. Как я после третьей пиалы.', 'Минус турель, сука!', 'Башня упала, а я стою. Почти.' ]
		},
		spider: {
			enter: [ 'Ну привет, муха. Залетай в паутинку.', 'Восемь лап, и все по твою душу, лошара.', 'Твои турельки такие милые. Сейчас упакую, сука.', 'Тише, муха, не дёргайся. Будет чуточку больно.', 'Сплела тебе подарочек. Нахуй не выкинешь.' ],
			web: [ 'Паутинка! Ловите, сучки!', 'Упаковала твои турельки. Соси.', 'Шёлковые обнимашки, блядь!', 'Попались, мушки!', 'Стоять, бояться, не стрелять, сука!' ],
			torn: [ 'Порвал мою паутину? Ну ты и мудак.', 'Эй! Я её полчаса плела, сука!', 'Рвёшь шёлк? Ничего, наплету ещё.', 'Руки убрал от моей паутины, долбоёб!' ],
			freeze: [ 'Колядки?! Паутина заиндевела, сука!', 'Щедрик-ведрик, блядь, лапки мёрзнут!', 'Холодно... Восемь лап, и все ледяные...' ],
			thaw: [ 'Оттаяла. Neverloose, муха, держись!', 'Разморозилась. Теперь кусаю вдвое, сука.', 'Neverloose. Сейчас запеленаю нахуй.' ],
			taunt: [ 'Ты уже в моей паутине, просто ещё не понял, лох.', 'Муха всегда думает, что улетит.', 'Восемь глаз, и все видят, как ты мажешь.', 'Тапай, тапай. Паутина от этого только крепче.', 'Ядом плююсь метко. А ты — нет.', 'Твой ролтон пахнет мухами.', 'Не люблю, когда дёргаются. Перестань, сука.', 'Завернула бы тебя в кокон, да мараться не хочу.', 'Турели в паутине — лучшие турели.', 'Сколько ни стреляй, лап у меня больше.', 'Сладенький, ты уже мой обед.', 'Моя паутина прочнее твоей обороны, лошара.', 'Шёлк натуральный, мудила. Не синтетика.', 'Яд не кусается. Почти.' ],
			low: [ 'Лапки дрожат, сука...', 'Паутинка рвётся... блядь...', 'Это была разминка, муха!' ],
			death: [ 'Паутина... осиротела...', 'Восемь лап... и все кверху... сука...', 'Кокон... теперь для меня...', 'Я ещё... сплету... блядь...' ],
			win: [ 'Ролтон в коконе. Приятного аппетита мне.', 'Упаковано, сука. Распишись.', 'Муха отлеталась. Ням.', 'Ролтон мой. Завернуть с собой?' ],
			tower: [ 'Минус турелька. Завернула.', 'Башня в коконе, сука!', 'Хрусть. Ещё одна.' ]
		},
		fox: {
			ask: [ '{boss} у ролтона, сука. Мочим сейчас или потом?', 'Тревога: у ворот {boss}. Драться будем?', 'У ролтона {boss}. Сейчас или позже?', '{boss} ждёт у ролтона. В бой?' ],
			alert: [ 'Тревога, блядь! К ролтону ползёт {boss}!', 'Все по местам, нахуй! Идёт {boss}!', '{boss} на подходе. Турели к бою, сука!', 'Ролтон в жопе: идёт {boss}!' ],
			win: [ '{boss} лёг нахуй!', '{boss} повержен. Красавчик!', 'Минус {boss}, ёпта!', 'Готово, {boss} всё. Пиздато!' ],
			lose: [ 'Ролтон сломан. Пиздец.', 'Ролтона больше нет, блядь.', 'Не удержали ролтон. Позорище.' ]
		},
		artem: {
			grant: [ 'Чистая работа. Держи VPN-щит, только против РКН. Не проеби.', 'Красиво, бля. Лови VPN-щит — штука редкая, жми с умом.', 'Накодил кое-что. VPN-щит, одна штука, редкость охуенная.' ],
			spare: [ 'Колядки и щит у тебя уже есть, третий в руки не дам. Держи {n}.', 'Карманы полные, лопнешь. На тебе {n} на чёрный рынок.', 'Баффов у тебя и так жопой жуй. Лови {n} и не ной.' ],
			grantkol: [ 'Держи «Колядки». Боссу пиздец как не понравится.', '«Колядки», одна штука. Заморозит любого, но потом он озвереет.', 'Лови «Колядки». Только не жми когда попало, долбоёб.' ],
			kolon: [ 'Колядки пошли! Бей, пока он во льду!', 'Щедрик-ведрик! Лупи его, пока стоит!', 'Заморозил! Пять секунд, не проеби!' ],
			shieldon: [ 'Щит поднят. Держу связь, сколько смогу.', 'VPN-щит включён. РКН сейчас охуеет.', 'Щит пошёл. Потом будет больно, но пока — кайф.' ],
			absorb: [ 'VPN-щит держит! Связь на месте.', 'Щит отработал. Турели в сети, сука!', 'РКН промахнулся. Мой щит, детка.' ],
			offshore: [ 'Офшор сработал. Босс полез в копилку, а там пусто. Лох.', 'Головы на Кипре, сука. Босс ушёл ни с чем.', 'Проебал, но ни одной головы не отдал. Вот за это я люблю офшоры.' ],
			hello: [ 'Заходи, только тихо. Тимурчик думает, тут кладовка.', 'О, клиент. Головы с собой? Тогда разговариваем.', 'Чего надо? Тут всё мимо кассы.', 'Пароль не спрашиваю, я его и так знаю.' ],
			kol: [ 'Колядки твои. Жми, когда босс у турелей, а не когда приспичит.', 'Держи Колядки. Заморозит любого, но потом не ной.', 'Колядки в кармане. Не проеби момент.' ],
			vpn: [ 'Щит у тебя. Дорогой, сука, береги.', 'VPN-щит твой. Только против РКН, не перепутай.', 'Держи щит. РКН охуеет.' ],
			bd: [ 'Залил бэкдор. Следующий бой турели бьют в полтора раза больнее.', 'Бэкдор в прошивке. Один бой — и он сам себя сотрёт, улик нет.', 'Подкрутил турели изнутри. Только Тимурчику не пизди.' ],
			ins: [ 'Головы на Кипре. Проиграешь следующий бой — босс уйдёт ни с чем.', 'Офшор открыт. Один бой ты непотопляемый, сука.', 'Спрятал головы. Даже я не найду. Ну, я-то найду.' ],
			jack: [ 'Три семёрки, блядь! Ты что, тоже хакер?', 'ДЖЕКПОТ! Сука, я этот автомат сам паял!', 'Три семёрки. {win}. Я в ахуе.' ],
			triple: [ 'Три в ряд! {win}, не трать всё сразу.', 'Тройка! Автомат сегодня добрый, сука.', 'Три одинаковых. Повезло, лошара.' ],
			pair: [ 'Пара. {win}, ставка отбита.', 'Пара. Навар — {net}, не радуйся.', 'Две одинаковых. Автомат тебя жалеет.' ],
			miss: [ 'Мимо. Автомат сказал спасибо.', 'Пусто. Ещё разок? Ну давай, давай.', 'Не повезло. Автомат доволен, я тоже.', 'Мимо, сука. Казино всегда в плюсе.', 'Минус {stake}. Автомат сказал спасибо.' ],
			high: [ 'Полтос на кон? Уважаю, хайроллер, блядь.', 'Ставка {stake}. Сейчас либо в дамки, либо в долги.', 'По-крупному играешь. Тимурчику не говори.' ],
			low: [ 'По головке ставишь? Ну, тоже игра.', 'Ставка {stake}. Осторожный, сука.' ]
		}
	};

	var TKEY = 'kadr-luci-raid-talk', DECAY = { cut: [ .75, .5, .35, .25 ], restore: [ .35, .2, .1 ], shield: [ 1, .45, .25, .15 ], drink: [ 1, .5, .3, .2 ], rage: [ .8, .35, .2 ], stun: [ 1, .5, .3 ], storm: [ 1, .5, .3, .2 ], tower: [ 1, .6 ], artem: [ 1, .5 ], web: [ 1, .5, .3, .2 ], torn: [ .6, .3, .15 ] };

	function quip(group, kind, vars) {
		var list = TALK[group] && TALK[group][kind];
		if (!list || !list.length)
			return '';
		var bags = {};
		try {
			bags = JSON.parse(g.localStorage.getItem(TKEY)) || {};
		}
		catch (e) {}
		var id = group + ':' + kind, bag = Array.isArray(bags[id]) ? bags[id].filter(function (i) { return i >= 0 && i < list.length; }) : [];
		if (!bag.length) {
			bag = list.map(function (v, i) { return i; });
			for (var i = bag.length - 1; i > 0; i--) {
				var j = Math.floor(Math.random() * (i + 1)), x = bag[i];
				bag[i] = bag[j];
				bag[j] = x;
			}
			if (bag.length > 1 && bag[0] === bags[id + ':last'])
				bag.push(bag.shift());
		}
		var pick = bag.shift();
		bags[id] = bag;
		bags[id + ':last'] = pick;
		try {
			g.localStorage.setItem(TKEY, JSON.stringify(bags));
		}
		catch (e) {}
		return list[pick].replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] !== undefined ? vars[k] : m; });
	}

	function speak(kind, force) {
		if (!F || F.boss.state === 'enter')
			return false;
		var n = F.said[kind] || 0, d = DECAY[kind];
		if (!force) {
			if (F.t - F.lastSay < 5)
				return false;
			if (d && Math.random() > d[Math.min(n, d.length - 1)] * (1 - F.vet * .35))
				return false;
		}
		var text = quip(F.type, kind);
		if (!text)
			return false;
		F.said[kind] = n + 1;
		F.lastSay = F.t;
		F.speech = { text: text, t0: F.t, until: F.t + Math.min(5.5, 1.8 + text.length * .055) };
		return true;
	}

	function bubble(c, G) {
		var sp = F.speech, b = F.boss;
		if (!sp || F.t > sp.until)
			return;
		var k = Math.max(.85, Math.min(1.1, G.k)), fs = Math.round(13.5 * k), pad = 10 * k, maxW = Math.min(250 * k, G.W - 32);
		c.save();
		c.font = '650 ' + fs + 'px Onest, system-ui, sans-serif';
		var words = sp.text.split(' '), rows = [], cur = '';
		words.forEach(function (wd) {
			var t = cur ? cur + ' ' + wd : wd;
			if (c.measureText(t).width > maxW - pad * 2 && cur) {
				rows.push(cur);
				cur = wd;
			}
			else
				cur = t;
		});
		if (cur)
			rows.push(cur);
		var lh = fs * 1.28, bw = Math.min(maxW, Math.max.apply(null, rows.map(function (r) { return c.measureText(r).width; })) + pad * 2), bh = rows.length * lh + pad * 1.6;
		var ax = b.x, ay = b.y - b.h * .82, topMin = (hud ? (G.W <= 600 ? 70 : 76) + (hud.h || 90) : 70) + 10;
		var side = ax + b.h * .32 + 14 + bw < G.W - 8 ? 1 : ax - b.h * .32 - 14 - bw > 8 ? -1 : 0;
		var bx = side > 0 ? ax + b.h * .32 + 14 : side < 0 ? ax - b.h * .32 - 14 - bw : Math.max(8, Math.min(G.W - 8 - bw, ax - bw / 2));
		var by = side ? ay - bh * .8 : ay - b.h * .25 - bh - 18;
		var tc = D.querySelector('.kadr-dlg.k-under:not(.k-out) .kadr-dlg-card');
		if (tc) {
			var tr = tc.getBoundingClientRect();
			if (tr.width && bx < tr.right && bx + bw > tr.left)
				topMin = Math.max(topMin, tr.bottom + 10);
		}
		by = Math.max(topMin, Math.min(G.H - bh - 8, by));
		var age = F.t - sp.t0, left = sp.until - F.t;
		c.globalAlpha = Math.min(1, age / .15, left / .3);
		var pop = 1 + .08 * Math.max(0, 1 - age / .18);
		c.translate(bx + bw / 2, by + bh / 2);
		c.scale(pop, pop);
		c.translate(-(bx + bw / 2), -(by + bh / 2));
		var r = 12 * k, tx = side > 0 ? bx : side < 0 ? bx + bw : Math.max(bx + r + 6, Math.min(bx + bw - r - 6, ax)), ty = side ? Math.max(by + r, Math.min(by + bh - r, ay)) : by + bh;
		c.shadowColor = 'rgba(0,0,0,.35)';
		c.shadowBlur = 14 * k;
		c.shadowOffsetY = 4 * k;
		c.beginPath();
		c.moveTo(bx + r, by);
		c.arcTo(bx + bw, by, bx + bw, by + bh, r);
		c.arcTo(bx + bw, by + bh, bx, by + bh, r);
		c.arcTo(bx, by + bh, bx, by, r);
		c.arcTo(bx, by, bx + bw, by, r);
		c.closePath();
		c.moveTo(tx, ty - (side ? 7 * k : 0) - (side ? 0 : 1));
		if (side)
			c.lineTo(tx - side * 13 * k, ty + 9 * k), c.lineTo(tx, ty + 7 * k);
		else
			c.lineTo(tx - 7 * k, ty), c.lineTo(tx + 2 * k, ty + 13 * k), c.lineTo(tx + 7 * k, ty);
		c.fillStyle = F.type === 'rkn' ? '#f4f6fb' : F.type === 'kumys' ? '#fbf6ea' : F.type === 'spider' ? '#f8eef2' : '#f7f2f6';
		c.fill();
		c.shadowColor = 'transparent';
		c.lineWidth = 1.6 * k;
		c.strokeStyle = F.type === 'rkn' ? '#1f3f7a' : F.type === 'kumys' ? '#8a6a3a' : F.type === 'spider' ? '#7a1d3c' : '#5a2a5c';
		c.stroke();
		c.fillStyle = '#16181d';
		c.textBaseline = 'top';
		rows.forEach(function (rw, i) { c.fillText(rw, bx + pad, by + pad * .8 + i * lh); });
		c.restore();
	}

	var AUD = null, TRACKS = {}, TRACK = { anus: 'boss-anus.mp3', kumys: 'boss-anus.mp3' }, muted = false, hud = null, liftAt = -1e9, lift = 0, progress = -1, look = 'color';

	try {
		muted = g.localStorage.getItem('kadr-luci-raid-mute') === '1';
	}
	catch (e) {}

	function active() {
		return !!(settings.bugVerse && settings.bugMode === 'hard');
	}

	function built() {
		return active() && progress >= 1;
	}

	var rpcQ = Promise.resolve(null);

	function rpc(args) {
		if (!g.L || typeof g.L.require !== 'function')
			return Promise.resolve(null);
		rpcQ = rpcQ.then(function () {
			return g.L.require('fs').then(function (fs) { return fs.exec('/usr/libexec/kadr-raid', args); }).catch(function () { return null; });
		});
		return rpcQ;
	}

	function track() {
		return (F && TRACK[F.type]) || 'boss.mp3';
	}

	function hush(a) {
		fade(a, 0, function () { a.pause(); });
	}

	function music(on) {
		if (on && !muted && F) {
			var name = track();
			if (AUD && AUD.__name !== name) {
				hush(AUD);
				AUD = null;
			}
			if (!TRACKS[name])
				TRACKS[name] = fetch(DIR + name + VQ, { credentials: 'same-origin' }).then(function (r) { return r.blob(); }).then(function (b) {
					var a = new Audio(URL.createObjectURL(new Blob([ b ], { type: 'audio/mpeg' })));
					a.loop = true;
					a.volume = 0;
					a.__fixed = a.volume > 0;
					a.__name = name;
					return a;
				}).catch(function () { delete TRACKS[name]; return null; });
			TRACKS[name].then(function (a) {
				if (!a || !F || muted || track() !== name)
					return;
				AUD = a;
				route();
				vol(a, 0);
				fade(a, .5);
			});
		}
		else if (AUD)
			hush(AUD);
	}

	var MIX = null;

	function vol(a, v) {
		var p = a.__gain ? a.__gain.gain : null;
		if (v !== undefined) {
			if (p)
				p.value = v;
			else
				a.volume = v;
		}
		return p ? p.value : a.volume;
	}

	function route() {
		var a = AUD;
		if (!a || !F || muted)
			return;
		if (a.paused) {
			var p = a.play();
			if (p && p.catch)
				p.catch(function () {});
		}
		if (!a.__fixed)
			return;
		if (MIX === null) {
			var AC = g.AudioContext || g.webkitAudioContext;
			try {
				MIX = AC ? new AC() : false;
			}
			catch (e) {
				MIX = false;
			}
		}
		if (!MIX)
			return;
		if (MIX.state !== 'running') {
			var r = MIX.resume();
			if (r && r.then)
				r.then(function () {
					if (MIX.state === 'running')
						route();
				}, function () {});
			return;
		}
		if (a.__gain)
			return;
		try {
			var gn = MIX.createGain();
			gn.gain.value = .5;
			MIX.createMediaElementSource(a).connect(gn);
			gn.connect(MIX.destination);
			a.__gain = gn;
		}
		catch (e) {
			a.__fixed = false;
		}
	}

	[ 'pointerdown', 'pointerup', 'touchend', 'click', 'keydown' ].forEach(function (n) {
		D.addEventListener(n, route, true);
	});

	function fade(a, to, done) {
		g.clearInterval(a.__fade);
		a.__fade = g.setInterval(function () {
			var was = vol(a), v = clamp(was + (to > was ? .05 : -.05), 0, 1);
			if ((to > was && v >= to) || (to <= was && v <= to))
				v = to;
			if (Math.abs(vol(a, v) - was) < .001 || v === to) {
				g.clearInterval(a.__fade);
				if (done)
					done();
			}
		}, 60);
	}

	function geo(w, L, heads) {
		var k = L[0].k, low = L[0].low;
		if (w.t - liftAt > 2) {
			liftAt = w.t;
			lift = 0;
			Array.prototype.forEach.call(D.querySelectorAll('.cbi-page-actions, .actions'), function (el) {
				var r = el.getBoundingClientRect();
				if (r.width > 0 && r.height > 0 && g.getComputedStyle(el).position === 'sticky')
					lift = Math.max(lift, r.height + 14);
			});
		}
		var r = { x: w.W / 2, y: L[0].y };
		return { W: w.W, H: w.H, k: k, rk: k * 1.3, low: low, sites: L, heads: heads || [], router: r };
	}

	function hp(key) {
		return F ? F.s[key] : raid.hp[key];
	}

	function targetPos(G, key) {
		if (key === 'r')
			return { x: G.router.x, y: G.router.y - 14 * G.k };
		var i = +key.slice(1), h = G.heads[i], S = G.sites[i];
		return h ? { x: h.hx, y: (h.hy + S.y) / 2 } : { x: S.x, y: S.y - 40 * G.k };
	}

	function pickTarget() {
		var list = [];
		if (F.s.t0 > 0)
			list.push('t0', 't0');
		if (F.s.t1 > 0)
			list.push('t1', 't1');
		if (F.s.r > 0)
			list.push('r');
		return list.length ? list[Math.floor(Math.random() * list.length)] : null;
	}

	function damage(key, v, G, x, y, quiet) {
		if (!F || !key || !(F.s[key] > 0))
			return;
		if (F.nl > F.t)
			v *= 2;
		v *= BAL.harm[working()];
		F.s[key] = Math.max(0, F.s[key] - v);
		var p = targetPos(G, key);
		if (!quiet)
			burst(x === undefined ? p.x : x, y === undefined ? p.y : y, 8, key === 'r' ? '#7fd3ff' : '#ffb24a', 140);
		if (F.s[key] <= 0) {
			burst(p.x, p.y, 26, '#ff6a3a', 220);
			if (key !== 'r')
				speak('tower', !F.said.tower);
		}
	}

	function burst(x, y, n, col, sp) {
		for (var i = 0; i < n; i++) {
			var a = rand(0, TAU), v = rand(.3, 1) * sp;
			F.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .25, t: 0, life: rand(.35, .8), r: rand(1.2, 3), col: col, g: 380 });
		}
	}

	function blood(x, y, n) {
		for (var i = 0; i < n; i++) {
			var a = rand(0, TAU), v = rand(40, 170);
			F.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: rand(.5, 1), r: rand(1.8, 4), col: '#f4f1ea', g: 420 });
		}
	}

	function bossBox(b) {
		return { x: b.x, y: b.y - b.h * .48, r: b.h * .44 };
	}

	function pick() {
		if (!raid.seen.spider && raid.wins + raid.losses > 0)
			return 'spider';
		var list = [ 'anus', 'kumys', 'rkn', 'spider' ];
		return list[Math.floor(Math.random() * list.length)];
	}

	function canFight() {
		return okNet() && built() && !F && raid.next <= now() && !(raid.fight && raid.fight.id !== fid && now() - raid.fight.at < 6e5) && D.visibilityState === 'visible';
	}

	var asking = false, askType = null, LKEY = 'kadr-luci-raid-later', LATER = 15 * 60 * 1000;

	function laterUntil() {
		try {
			return +g.localStorage.getItem(LKEY) || 0;
		}
		catch (e) {
			return 0;
		}
	}

	function later(on) {
		try {
			if (on)
				g.localStorage.setItem(LKEY, String(now() + LATER));
			else
				g.localStorage.removeItem(LKEY);
		}
		catch (e) {}
	}

	function go(type) {
		if (!canFight())
			return false;
		later(false);
		begin(type || askType || undefined);
		askType = null;
		return true;
	}

	function ask(force) {
		if (asking || dlg || !canFight() || (!force && laterUntil() > now()))
			return;
		asking = true;
		askType = askType || pick();
		say('fox', [ { t: quip('fox', 'ask', { boss: BOSS[askType] }), choices: [
			{ label: 'В бой', value: 'go', primary: true },
			{ label: 'Позже', sub: 'Напомню через 15 минут', value: 'later' }
		] } ], { top: true, cancel: true, esc: true }).then(function (v) {
			asking = false;
			if (v === 'go' && go())
				return;
			later(true);
			refresh();
		});
	}

	function begin(type, saved) {
		regen();
		type = type || (saved && saved.type) || pick();
		var lvl = saved ? saved.lvl : BAL.lvl(), max = saved ? saved.max : BAL.hp(type, lvl), gap = saved && isFinite(+saved.g) ? +saved.g : BAL.threat(lvl);
		F = {
			type: type, lvl: lvl, g: gap, max: max, hp: saved ? saved.hp : max, t: 0, start: saved ? saved.start : now(),
			s: saved ? saved.s : { t0: raid.hp.t0, t1: raid.hp.t1, r: raid.hp.r },
			boss: { x: 0, y: -999, h: 140, state: 'enter', st: 0, vx: 0, vy: 0, tx: 0, ty: 0, flip: false, hold: null, holdT: 0, hitT: 0, inv: 0, hits3: 0, shield: 0, wob: rand(0, 9) },
			tent: [], mins: [], swarm: [], fx: [], web: {}, nets: [], splats: [], k: saved ? saved.k : 0, cut: 0, cutLen: 0, mud: 0, pause: false,
			said: {}, lastSay: -99, speech: null, tauntAt: rand(14, 20), taunts: 0, lowSaid: false, vet: BAL.vet(),
			freeze: 0, nl: 0, shieldOn: 0, lost: !!(saved && saved.lost && type === 'rkn'), holdAt: 0, net: saved && saved.net !== undefined ? !!saved.net : !!settings.bugNet,
			atk: 2.5, phase: rand(18, 24), shieldT: rand(8, 12), dodge: rand(4, 7), retarget: 0, saveT: 0, drones: [ rand(0, TAU), rand(0, TAU) + Math.PI ]
		};
		F.bd = saved ? !!saved.bd : raid.bd > 0;
		F.ins = saved ? !!saved.ins : raid.ins > 0;
		F.used = saved && Array.isArray(saved.used) ? saved.used.filter(function (k) { return k === 'kol' || k === 'vpn'; }) : [];
		if (!saved) {
			raid.bd = 0;
			raid.ins = 0;
		}
		raid.fight = { at: now(), id: fid };
		save(true);
		closeShop();
		hudOn();
		music(true);
		if (!saved)
			say('fox', [ quip('fox', 'alert', { boss: BOSS[type] }) ], { top: true, auto: 1600 });
		var key = type === 'rkn' ? 'boss-rkn' : type === 'spider' ? 'boss-spider' : 'boss-anus';
		need([ key, 'boss-minion' ]);
		if (type === 'anus' && !raid.seen.anus) {
			F.pause = true;
			hint('anus', 'wolf', [ 'Это Анус. Стреляет щупальцами из-за рта, кровь у него белая. Не спрашивай.', 'Тапай по щупальцам, пока они не долетели до турелей и ролтона. И по нему самому тапай.' ], { modal: true }).then(function () { if (F) F.pause = false; });
		}
		else if (type === 'kumys' && !raid.seen.kumys) {
			F.pause = true;
			hint('kumys', 'wolf', [ 'Кумысник — родня Ануса. Пьёт кумыс, и от этого мутит весь экран.', 'Когда хлебнёт — три секунды неуязвим и носится как бешеный. Потом попади по нему три раза, и он успокоится.' ], { modal: true }).then(function () { if (F) F.pause = false; });
		}
		else if (type === 'spider' && !raid.seen.spider) {
			F.pause = true;
			hint('spider', 'wolf', [ 'Это Паучиха. Плюётся ядом — тапай по плевкам, пока не долетели до турелей и ролтона.', 'Раз в полминуты пуляет паутиной в турели. Турель в паутине не стреляет и потихоньку гниёт, и чем выше уровень, тем быстрее.', 'Тапни по паутине пять–семь раз, и она слетит. Над паутиной написано, сколько осталось.' ], { modal: true }).then(function () { if (F) F.pause = false; });
		}
	}

	function finish(win) {
		var f = F, delta = 0;
		F = null;
		music(false);
		hudOff();
		mud(false);
		if ((f.cut || f.lost) && f.net)
			rpc([ 'restore' ]);
		raid.hp = { t0: f.s.t0, t1: f.s.t1, r: f.s.r };
		raid.at = now();
		raid.next = now() + COOL;
		raid.fight = null;
		if (win) {
			delta = BAL.reward(f.type, f.lvl, f.s.t0 > 0 && f.s.t1 > 0 && f.s.r > 0);
			raid.heads += delta;
			raid.wins++;
		}
		else {
			delta = f.ins ? 0 : -BAL.penalty(f.lvl);
			raid.heads = Math.max(0, raid.heads + delta);
			raid.losses++;
		}
		raid.lvlOff = clamp(raid.lvlOff, 0, BAL.rawLvl());
		var drop = null, spare = 0, hid = !win && f.ins && raid.heads > 0;
		if (win && Math.random() < BUFF.drop) {
			var can = [];
			if (raid.kol < 1)
				can.push('kol', 'kol', 'kol');
			if (raid.buff < 1)
				can.push('vpn', 'vpn');
			drop = can.length ? can[Math.floor(Math.random() * can.length)] : 'spare';
			if (drop === 'kol')
				raid.kol++;
			else if (drop === 'vpn')
				raid.buff++;
			else {
				spare = BAL.spare(f.lvl);
				raid.heads += spare;
			}
		}
		raid.last = { boss: f.type, win: win, heads: delta, at: now() };
		save(true);
		logEv('fight', { b: f.type, w: win, l: f.lvl, h: delta, x: drop, s: spare, u: (f.used || []).concat(f.bd ? [ 'bd' ] : [], f.ins ? [ 'ins' ] : []), sec: Math.round((now() - f.start) / 1000) });
		try {
			g.localStorage.removeItem(FKEY);
		}
		catch (e) {}
		say('fox', [ win ? quip('fox', 'win', { boss: BOSS[f.type] }) + ' +' + delta + ' ' + plural(delta, 'голова', 'головы', 'голов') + ' в копилку. Следующий босс через 12 часов.' : quip('fox', 'lose') + (delta ? ' Минус ' + (-delta) + ' ' + plural(-delta, 'голова', 'головы', 'голов') + '.' : '') + ' Почини башни в штабе и готовься: через 12 часов новый босс.' ], { top: true, auto: 2600 }).then(function () {
			if (drop)
				return say('artem', [ quip('artem', drop === 'kol' ? 'grantkol' : drop === 'vpn' ? 'grant' : 'spare', { n: spare + ' ' + plural(spare, 'голову', 'головы', 'голов') }) ], { top: true, auto: 2400 });
			if (hid)
				return say('artem', [ quip('artem', 'offshore') ], { top: true, auto: 2400 });
		});
		refresh();
	}

	function plural(n, a, b, c) {
		n = Math.abs(n) % 100;
		var d = n % 10;
		return n > 10 && n < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c;
	}

	function persist() {
		try {
			g.localStorage.setItem(FKEY, JSON.stringify({ type: F.type, lvl: F.lvl, g: F.g, hp: F.hp, max: F.max, s: F.s, k: F.k, start: F.start, lost: !!F.lost, net: !!F.net, bd: !!F.bd, ins: !!F.ins, used: F.used || [], at: now() }));
		}
		catch (e) {}
	}

	function resume() {
		var f;
		try {
			f = JSON.parse(g.localStorage.getItem(FKEY));
		}
		catch (e) {
			f = null;
		}
		if (!f || !f.type)
			return;
		if (now() - f.at > 6e5) {
			try {
				g.localStorage.removeItem(FKEY);
			}
			catch (e) {}
			raid.hp = { t0: +f.s.t0 || 0, t1: +f.s.t1 || 0, r: +f.s.r || 0 };
			raid.next = Math.max(raid.next, f.at + COOL);
			raid.fight = null;
			save(true);
			return;
		}
		if (built() && !F)
			begin(f.type, f);
	}

	function cutWave(G) {
		var dur = WAVES[Math.min(F.k, WAVES.length - 1)];
		F.k++;
		F.boss.hold = 'rage';
		F.boss.holdT = 2;
		var n = Math.min(28, 8 + F.g);
		for (var i = 0; i < n; i++)
			F.swarm.push(spawnSwarm(G, i * .06));
		if (F.shieldOn > F.t) {
			F.reactAt = F.t + 3.4;
			say('artem', [ quip('artem', 'absorb') ], { top: true, auto: 1400 });
			return;
		}
		if (F.lost)
			return;
		var go = function () {
			if (!F || F.lost || F.shieldOn > F.t)
				return;
			F.cut = now() + dur * 1000;
			F.cutLen = dur;
			if (!F.net) {
				if (!F.said.info) {
					F.said.info = 1;
					speak('cut-game', true);
				}
				else
					speak('cut');
				return;
			}
			rpc([ 'cut', String(dur) ]).then(function (res) {
				if (!F || F.type !== 'rkn')
					return;
				var mode = ((res && res.stdout) || '').match(/mode=(\w+)/);
				if (!F.said.info) {
					F.said.info = 1;
					speak(mode && mode[1] === 'podkop' ? 'cut-podkop' : mode && mode[1] === 'wan' ? 'cut-wan' : 'cut-fail', true);
				}
				else
					speak('cut');
			});
		};
		if (raid.seen.rkn)
			return go();
		F.pause = true;
		hint('rkn', 'timur', [ F.net ? 'Это командир РКН. Его коронка — отключать интернет. Сейчас он вырубит тебе VPN.' : 'Это командир РКН. Его коронка — рубить связь. Сейчас он оставит турели без сети.', 'Пока нет связи, турели по нему не стреляют: провода горят красным. Дави рой жуков, пока они не сгрызли башни.', 'Отключения идут волнами, и каждая длиннее прошлой. Чем дольше бой, тем больнее.' ], { modal: true }).then(function () {
			if (!F)
				return;
			F.pause = false;
			go();
		});
	}

	function spawnTent(G, key, delay) {
		var p = targetPos(G, key);
		return { key: key, tx: p.x + rand(-8, 8) * G.k, ty: p.y + rand(-8, 8) * G.k, t: -(delay || 0), dur: Math.max(1.5, 2.4 - F.g * .03) * (bare() ? .75 : 1), dead: 0, seed: rand(0, 9) };
	}

	function spawnMin(G, key, b) {
		var p = targetPos(G, key);
		return { key: key, x: b.x + rand(-20, 20) * G.k, y: b.y - rand(0, 10) * G.k, tx: p.x + rand(-16, 16) * G.k, ty: (key === 'r' ? G.router.y + 4 * G.k : G.sites[+key.slice(1)].y + 4 * G.k) + rand(-4, 4) * G.k, sp: rand(30, 42) * G.k, bite: 0, ph: rand(0, 3), dead: 0 };
	}

	function spawnSwarm(G, delay) {
		var key = pickTarget() || 'r', p = targetPos(G, key), side = Math.floor(rand(0, 4));
		var x = side === 0 ? -20 : side === 1 ? G.W + 20 : rand(0, G.W), y = side === 2 ? -20 : side === 3 ? G.H + 20 : rand(0, G.H);
		return { key: key, x: x, y: y, tx: p.x + rand(-14, 14) * G.k, ty: (key === 'r' ? G.router.y : G.sites[+key.slice(1)].y) + rand(-6, 6) * G.k, sp: rand(60, 95), bite: 0, t: -(delay || 0), ph: rand(0, 3), dead: 0 };
	}

	function webTargets() {
		return [ 't0', 't1' ].filter(function (key) {
			return F.s[key] > 0 && !raid.off[key] && !F.web[key] && !F.nets.some(function (n) { return n.key === key; });
		});
	}

	function weaveStart(G, lvl) {
		var b = F.boss;
		if (webTargets().length) {
			b.state = 'weave';
			b.st = 0;
			b.casted = false;
			b.hold = null;
			b.holdT = 0;
			speak('web', !F.said.web);
			return;
		}
		var n = Math.min(6, 3 + Math.floor(lvl / 6));
		for (var i = 0; i < n; i++) {
			var key = pickTarget();
			if (key)
				F.tent.push(spawnTent(G, key, i * .22));
		}
		b.hold = 'attack';
		b.holdT = 1.2;
	}

	function weave(G) {
		var b = F.boss, list = webTargets();
		list.forEach(function (key, i) {
			var p = targetPos(G, key);
			F.nets.push({ key: key, t: -i * .3, dur: .5, tx: p.x, ty: p.y });
		});
		if (list.length) {
			b.hold = 'cast';
			b.holdT = .6 + .3 * list.length;
		}
	}

	function splat(x, y) {
		F.splats.push({ x: x, y: y, t: 0 });
		burst(x, y, 10, '#9be23a', 130);
		burst(x, y, 4, '#e8ff9a', 90);
	}

	function spitFrom(b) {
		return { x: b.x + (b.face || 1) * b.h * .2, y: b.y - b.h * .84 };
	}

	function hand(b) {
		var r = FR['boss-spider'].cast, w = r[2] * b.h / r[3];
		return { x: b.x + (b.face || 1) * w * .46, y: b.y - b.h * .8 };
	}

	function step(dt, G) {
		var b = F.boss, k = G.k, lvl = F.g, i;
		F.t += dt;
		var fr = F.freeze > F.t;
		b.h = clamp(G.H * .2, 110, 178);
		var minY = Math.max(G.H * .22, 70) + b.h, maxY = Math.max(minY + 10, G.H * (G.low ? .58 : .52));
		if (b.state === 'enter') {
			if (b.y < -900) {
				b.x = G.W / 2;
				b.y = -10;
				b.tx = G.W / 2;
				b.ty = (minY + maxY) / 2;
			}
			b.y += (b.ty - b.y) * Math.min(1, dt * 1.8);
			if (Math.abs(b.y - b.ty) < 4) {
				b.state = 'idle';
				speak('enter', true);
			}
		}
		else if (b.state === 'dead') {
			b.st += dt;
			if (b.st > 2.4)
				return finish(true);
		}
		else if (b.state === 'gloat') {
			b.st += dt;
			if (b.st > 2.6)
				return finish(false);
		}
		else if (fr) {
			b.vx = b.vy = 0;
			b.shield = 0;
		}
		else {
			if (b.state === 'drink') {
				b.st += dt;
				if (b.st > 1.2) {
					b.state = 'rage';
					speak('rage');
					b.st = 0;
					b.inv = 3;
					b.hits3 = 0;
					F.ram = .4;
					mud(true);
				}
			}
			else if (b.state === 'rage') {
				b.st += dt;
				b.inv = Math.max(0, b.inv - dt);
				F.ram -= dt;
				if (F.ram <= 0) {
					F.ram = 1.6;
					var tk = F.s.t0 > 0 || F.s.t1 > 0 ? (F.s.t0 > 0 && (F.s.t1 <= 0 || Math.random() < .5) ? 't0' : 't1') : 'r', tp = targetPos(G, tk);
					b.tx = tp.x;
					b.ty = Math.min(maxY + 60 * k, tp.y + b.h * .3);
					b.rammed = tk;
				}
				if (b.rammed) {
					var rp = targetPos(G, b.rammed);
					if (Math.hypot(b.x - rp.x, b.y - b.h * .4 - rp.y) < b.h * .55) {
						damage(b.rammed, BAL.ram(lvl), G);
						b.rammed = null;
						b.tx = rand(G.W * .3, G.W * .7);
						b.ty = rand(minY, maxY);
					}
				}
				if (b.st > 12 || (b.inv <= 0 && b.hits3 >= 3)) {
					b.state = 'stun';
					speak('stun');
					b.st = 0;
					mud(false);
				}
			}
			else if (b.state === 'stun') {
				b.st += dt;
				if (b.st > 1)
					b.state = 'idle';
			}
			else if (b.state === 'weave') {
				b.st += dt;
				if (b.st > 1.05 && !b.casted) {
					b.casted = true;
					weave(G);
				}
				if (b.st > 2.1) {
					b.state = 'idle';
					b.casted = false;
				}
			}
			var turretsDown = F.s.t0 <= 0 && F.s.t1 <= 0;
			if (turretsDown && b.state !== 'rage') {
				b.tx = G.router.x;
				b.ty = G.router.y - 10 * k;
				if (Math.hypot(b.x - G.router.x, b.y - G.router.y) < b.h * .7) {
					F.melee = (F.melee || 0) - dt;
					if (F.melee <= 0) {
						F.melee = 1.4;
						damage('r', BAL.ram(lvl), G);
					}
				}
			}
			else {
				F.retarget -= dt;
				F.dodge -= dt;
				if (F.retarget <= 0 || Math.hypot(b.x - b.tx, b.y - b.ty) < 6) {
					F.retarget = rand(2.5, 4.5);
					if (b.state !== 'rage') {
						b.tx = rand(G.W * .28, G.W * .72);
						b.ty = rand(minY, maxY);
					}
				}
				if (F.dodge <= 0 && b.state === 'idle') {
					F.dodge = rand(4, 7);
					b.tx = clamp(b.x + rand(-1, 1) * G.W * .25, G.W * .22, G.W * .78);
					b.ty = rand(minY, maxY);
					b.dash = .5;
				}
			}
			var sp = (34 + Math.min(lvl, 20) * 1.5) * (F.type === 'kumys' ? 1.35 : F.type === 'rkn' ? .85 : 1) * (b.state === 'rage' ? 3.2 : b.dash > 0 ? 3 : b.state === 'stun' || b.state === 'drink' || b.state === 'weave' ? 0 : 1) * Math.max(.7, k);
			b.dash = Math.max(0, (b.dash || 0) - dt);
			var dx = b.tx - b.x, dy = b.ty - b.y, dd = Math.hypot(dx, dy);
			if (dd > 1) {
				b.vx = dx / dd * Math.min(sp, dd / Math.max(dt, .001));
				b.vy = dy / dd * Math.min(sp, dd / Math.max(dt, .001));
				b.x += b.vx * dt;
				b.y += b.vy * dt;
			}
			else
				b.vx = b.vy = 0;
			if (b.state === 'idle') {
				F.atk -= dt;
				F.phase -= dt;
				if (F.atk <= 0) {
					if (F.type === 'rkn') {
						var bz = bare();
						F.atk = Math.max(3.6, 5.6 - lvl * .06) * (bz ? .55 : 1);
						var n = Math.min(6, 1 + Math.floor(lvl / 3)) + (bz ? 2 : 0);
						for (i = 0; i < n; i++) {
							var key = pickTarget();
							if (key)
								F.mins.push(spawnMin(G, key, b));
						}
						b.hold = 'point';
						b.holdT = .9;
					}
					else if (F.type === 'spider') {
						var bs = bare();
						F.atk = Math.max(2.4, 3.9 - lvl * .05) * (bs ? .55 : 1);
						var ns = Math.min(2, 1 + Math.floor(lvl / 8)) + (bs ? 1 : 0);
						for (i = 0; i < ns; i++) {
							var ksp = pickTarget();
							if (ksp) {
								F.tent.push(spawnTent(G, ksp, i * .3));
								if (!i)
									b.face = targetPos(G, ksp).x < b.x ? -1 : 1;
							}
						}
						b.hold = 'attack';
						b.holdT = .6;
					}
					else {
						var bt = bare();
						F.atk = Math.max(2.2, 3.6 - lvl * .05) * (F.type === 'kumys' ? .85 : 1) * (bt ? .55 : 1);
						var m = Math.min(3, 1 + Math.floor(lvl / 6)) + (bt ? 1 : 0);
						for (i = 0; i < m; i++) {
							var kk = pickTarget();
							if (kk)
								F.tent.push(spawnTent(G, kk, i * .25));
						}
						b.hold = 'attack';
						b.holdT = .6;
					}
				}
				if (F.phase <= 0) {
					F.phase = rand(26, 32);
					if (F.type === 'kumys') {
						b.state = 'drink';
						speak('drink', !F.said.drink);
						b.st = 0;
					}
					else if (F.type === 'rkn')
						cutWave(G);
					else if (F.type === 'spider')
						weaveStart(G, lvl);
					else {
						var storm = Math.min(9, 4 + Math.floor(lvl / 3));
						speak('storm', !F.said.storm);
						for (i = 0; i < storm; i++) {
							var ks = pickTarget();
							if (ks)
								F.tent.push(spawnTent(G, ks, i * .28));
						}
						b.hold = 'rage';
						b.holdT = 3;
					}
				}
				if (F.type === 'rkn') {
					F.shieldT -= dt;
					if (F.shieldT <= 0) {
						F.shieldT = rand(10, 14);
						b.shield = 3;
						speak('shield');
					}
				}
			}
			b.shield = Math.max(0, b.shield - dt);
		}
		b.holdT = Math.max(0, b.holdT - dt);
		b.hitT = Math.max(0, b.hitT - dt);
		if (F.cut && now() > F.cut) {
			F.cut = 0;
			speak('restore');
		}
		if (F.reactAt && F.t > F.reactAt) {
			F.reactAt = 0;
			speak('artem', true);
		}
		if (F.freeze && !fr) {
			F.freeze = 0;
			F.nl = F.t + BUFF.nl;
			speak('thaw', true);
		}
		if (F.shieldOn && F.t >= F.shieldOn) {
			F.shieldOn = 0;
			F.nl = F.t + BUFF.nl;
			vpnLose();
		}
		if (b.state === 'idle' && !fr && F.taunts < 5 - Math.round(F.vet * 3) && F.t > F.tauntAt) {
			if (speak('taunt')) {
				F.taunts++;
				F.tauntAt = F.t + 24 * (1 + F.vet * .5) * Math.pow(1.4, F.taunts) * rand(.85, 1.2);
			}
			else
				F.tauntAt = F.t + 3;
		}
		F.tent = F.tent.filter(function (t) {
			if (t.dead)
				return (t.dead += dt) < .45;
			if (fr)
				return true;
			t.t += dt;
			if (t.t >= t.dur) {
				damage(t.key, F.type === 'spider' ? BAL.spit(lvl) : BAL.tentacle(lvl), G, t.tx, t.ty);
				if (F.type === 'spider')
					splat(t.tx, t.ty);
				t.dead = .001;
				t.hit = true;
			}
			return true;
		});
		F.nets = F.nets.filter(function (n) {
			if (fr)
				return true;
			n.t += dt;
			if (n.t >= 0 && !n.go) {
				n.go = true;
				b.face = n.tx < b.x ? -1 : 1;
			}
			if (n.t < n.dur)
				return true;
			if (F.s[n.key] > 0 && !F.web[n.key]) {
				var need = BAL.webTaps();
				F.web[n.key] = { need: need, left: need, t: 0, shake: 0, puff: .6 };
				burst(n.tx, n.ty, 18, '#f1ebf7', 170);
			}
			return false;
		});
		Object.keys(F.web).forEach(function (key) {
			var w = F.web[key];
			if (!(F.s[key] > 0)) {
				delete F.web[key];
				return;
			}
			w.shake = Math.max(0, w.shake - dt);
			if (fr)
				return;
			w.t += dt;
			damage(key, BAL.web(lvl) * dt, G, undefined, undefined, true);
			w.puff -= dt;
			if (w.puff <= 0) {
				w.puff = .6;
				var wp = targetPos(G, key);
				burst(wp.x + rand(-10, 10) * k, wp.y + rand(-6, 6) * k, 2, '#c9a3d9', 50);
			}
		});
		F.splats = F.splats.filter(function (q) { return (q.t += dt) < .5; });
		var gnaw = function (m, dmg, every) {
			var d = Math.hypot(m.tx - m.x, m.ty - m.y);
			if (!m.key || !(F.s[m.key] > 0)) {
				m.key = pickTarget();
				if (!m.key)
					return;
				var p = targetPos(G, m.key);
				m.tx = p.x + rand(-14, 14) * k;
				m.ty = (m.key === 'r' ? G.router.y : G.sites[+m.key.slice(1)].y) + rand(-6, 6) * k;
				return;
			}
			if (d > 3) {
				var v = Math.min(m.sp * dt, d);
				m.x += (m.tx - m.x) / d * v;
				m.y += (m.ty - m.y) / d * v;
				m.ph += dt * 9;
				m.flip = m.tx > m.x;
			}
			else {
				m.bite -= dt;
				if (m.bite <= 0) {
					m.bite = every;
					damage(m.key, dmg, G, m.x, m.y - 6 * k);
				}
			}
		};
		F.mins = F.mins.filter(function (m) {
			if (m.dead)
				return (m.dead += dt) < .5;
			if (!fr)
				gnaw(m, BAL.bite(lvl), 1);
			return true;
		});
		F.swarm = F.swarm.filter(function (m) {
			if (m.dead)
				return (m.dead += dt) < .4;
			if (m.t < 0) {
				m.t += dt;
				return true;
			}
			if (!fr)
				gnaw(m, BAL.gnaw(lvl), 1.2);
			return true;
		});
		F.fx = F.fx.filter(function (p) {
			p.t += dt;
			p.vy += p.g * dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			return p.t < p.life;
		});
		if (F.hp <= 0 && b.state !== 'dead') {
			b.state = 'dead';
			b.st = 0;
			F.speech = null;
			speak('death', true);
			mud(false);
			if (F.type === 'rkn')
				burst(b.x, b.y - b.h * .5, 40, '#ff4a3a', 260);
			else if (F.type === 'spider') {
				burst(b.x, b.y - b.h * .5, 46, '#a8264a', 250);
				Object.keys(F.web).forEach(function (wk) {
					var wq = targetPos(G, wk);
					burst(wq.x, wq.y, 20, '#f1ebf7', 160);
				});
				F.web = {};
				F.nets = [];
			}
			else
				blood(b.x, b.y - b.h * .5, 60);
		}
		if (b.state !== 'dead' && b.state !== 'gloat' && F.s.t0 <= 0 && F.s.t1 <= 0 && F.s.r <= 0) {
			b.state = 'gloat';
			b.st = 0;
			b.hold = F.type === 'rkn' ? 'point' : 'attack';
			b.holdT = 2.6;
			mud(false);
			F.speech = null;
			speak('win', true);
		}
		F.saveT -= dt;
		if (F.saveT <= 0) {
			F.saveT = 1;
			persist();
		}
		hudSet();
	}

	function hitBoss(v, x, y, site, tap) {
		if (!F || F.boss.state === 'dead' || F.boss.state === 'enter' || F.boss.state === 'gloat')
			return false;
		var b = F.boss;
		if (b.inv > 0) {
			burst(x, y, 4, '#ffffff', 90);
			return false;
		}
		if (tap && b.shield > 0) {
			burst(x, y, 5, '#9fd8ff', 110);
			return false;
		}
		F.hp = Math.max(0, F.hp - v);
		b.hitT = .12;
		if (!F.lowSaid && F.hp > 0 && F.hp < F.max * .25) {
			F.lowSaid = true;
			speak('low', true);
		}
		if (F.type === 'rkn')
			burst(x, y, 4, '#ff6a4a', 120);
		else if (F.type === 'spider')
			burst(x, y, tap ? 5 : 3, '#b8304e', 120);
		else
			blood(x, y, tap ? 5 : 3);
		if (b.state === 'rage' && tap)
			b.hits3++;
		if (site !== undefined && !tap && Math.random() < .07) {
			var G = F.lastG, key = 't' + site;
			if (G && F.s[key] > 0) {
				if (F.type === 'rkn') {
					F.mins.push(spawnMin(G, key, b));
					F.mins.push(spawnMin(G, key, b));
				}
				else
					F.tent.push(spawnTent(G, key, 0));
			}
		}
		return true;
	}

	function mouth(b) {
		return { x: b.x, y: b.y - b.h * (F.type === 'rkn' ? .4 : .34) };
	}

	function drawTent(c, t, b, G, cream) {
		var m = mouth(b), u = clamp(t.t / t.dur, 0, 1), e = 1 - Math.pow(1 - u, 2), k = G.k, P = PAL || {};
		var tx = m.x + (t.tx - m.x) * e, ty = m.y + (t.ty - m.y) * e;
		if (t.dead) {
			var r = 1 - t.dead / .45;
			tx = m.x + (tx - m.x) * r;
			ty = m.y + (ty - m.y) * r;
		}
		var nx = -(ty - m.y), ny = tx - m.x, nl = Math.hypot(nx, ny) || 1, wig = Math.sin(F.t * 7 + t.seed) * 26 * k;
		nx /= nl;
		ny /= nl;
		var a0 = [ m.x, m.y ], a1 = [ m.x + (tx - m.x) * .35 + nx * wig, m.y + (ty - m.y) * .35 + ny * wig ], a2 = [ m.x + (tx - m.x) * .7 - nx * wig * .7, m.y + (ty - m.y) * .7 - ny * wig * .7 ], a3 = [ tx, ty ];
		var col = cream ? P.cream || '#e8d7b0' : P.tent || '#4a2148', dk = cream ? P.creamDk || '#9a8458' : P.tentDk || '#22091f', lt = cream ? P.creamLt || '#fff4d6' : P.tentLt || '#8a4f86', N = 16, L = [], R = [], C = [];
		for (var i = 0; i <= N; i++) {
			var q = i / N, pt = bez(a0, a1, a2, a3, q), tg = bezT(a0, a1, a2, a3, q), w = (11 - 8.2 * q) * k * (1 + .12 * Math.sin(q * 9 - F.t * 6 + t.seed));
			C.push([ pt, tg, w ]);
			L.push([ pt[0] - tg[1] * w, pt[1] + tg[0] * w ]);
			R.push([ pt[0] + tg[1] * w, pt[1] - tg[0] * w ]);
		}
		c.save();
		c.beginPath();
		L.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
		for (var j = R.length - 1; j >= 0; j--)
			c.lineTo(R[j][0], R[j][1]);
		c.closePath();
		c.fillStyle = col;
		c.fill();
		c.lineWidth = 1.4 * k;
		c.strokeStyle = dk;
		c.stroke();
		c.beginPath();
		R.forEach(function (p, i) { var pc = C[i]; c[i ? 'lineTo' : 'moveTo'](p[0] * .55 + pc[0][0] * .45, p[1] * .55 + pc[0][1] * .45); });
		c.lineWidth = 2.6 * k;
		c.strokeStyle = 'rgba(0,0,0,.28)';
		c.stroke();
		c.beginPath();
		L.forEach(function (p, i) { var pc = C[i]; c[i ? 'lineTo' : 'moveTo'](p[0] * .45 + pc[0][0] * .55, p[1] * .45 + pc[0][1] * .55); });
		c.lineWidth = 1.5 * k;
		c.strokeStyle = lt;
		c.globalAlpha = .75;
		c.stroke();
		c.globalAlpha = 1;
		for (var s2 = 2; s2 < N - 1; s2 += 2) {
			var pc2 = C[s2], sx = pc2[0][0] + pc2[1][1] * pc2[2] * .62, sy = pc2[0][1] - pc2[1][0] * pc2[2] * .62, sr = Math.max(.8, pc2[2] * .32);
			c.beginPath();
			c.ellipse(sx, sy, sr, sr * .8, Math.atan2(pc2[1][1], pc2[1][0]), 0, TAU);
			c.fillStyle = cream ? '#fff8e4' : P.sucker || '#f0c6dc';
			c.fill();
			c.beginPath();
			c.arc(sx, sy, sr * .42, 0, TAU);
			c.fillStyle = dk;
			c.fill();
		}
		if (!t.dead) {
			var pul = .5 + .4 * Math.sin(F.t * 12);
			c.beginPath();
			c.arc(tx, ty, 7 * k, 0, TAU);
			c.lineWidth = 1.6 * k;
			c.strokeStyle = 'rgba(255,80,80,' + pul + ')';
			c.stroke();
			c.beginPath();
			c.arc(tx, ty, 10 * k, -.6, .6);
			c.moveTo(tx + 10 * k * Math.cos(Math.PI - .6), ty + 10 * k * Math.sin(Math.PI - .6));
			c.arc(tx, ty, 10 * k, Math.PI - .6, Math.PI + .6);
			c.strokeStyle = 'rgba(255,80,80,' + (pul * .6) + ')';
			c.stroke();
		}
		c.restore();
		t.px = tx;
		t.py = ty;
	}

	function drawBug(c, m, G, h) {
		var key = m.bite > 0 && Math.hypot(m.tx - m.x, m.ty - m.y) <= 3 ? 'mf' : 'm' + (Math.floor(m.ph) % 3);
		var s = sprite('boss-minion', key, look === 'mono' ? 'mono' : null);
		if (m.dead) {
			blit(c, s, m.x, m.y, h * (1 - m.dead), m.flip, 1 - m.dead * 2);
			return;
		}
		blit(c, s, m.x, m.y, h, m.flip);
	}

	function weaveAura(c, b, k) {
		var u = clamp(b.st / 1.05, 0, 1), pu = .5 + .5 * Math.sin(F.t * 16), cx = b.x, cy = b.y - b.h * .55, r = b.h * (.45 + .25 * u);
		c.save();
		var gr = c.createRadialGradient(cx, cy, r * .15, cx, cy, r);
		gr.addColorStop(0, 'rgba(230,80,200,0)');
		gr.addColorStop(.7, 'rgba(200,60,190,' + (.18 + .22 * u * pu) + ')');
		gr.addColorStop(1, 'rgba(150,40,180,0)');
		c.fillStyle = gr;
		c.beginPath();
		c.arc(cx, cy, r, 0, TAU);
		c.fill();
		c.strokeStyle = 'rgba(244,226,250,' + (.35 + .45 * u) + ')';
		c.lineWidth = 1.1 * k;
		for (var i = 0; i < 9; i++) {
			var a = i / 9 * TAU + F.t * .7, far = r * (1.6 - u * .9);
			c.beginPath();
			c.moveTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far);
			c.lineTo(cx + Math.cos(a) * r * .35, cy + Math.sin(a) * r * .35);
			c.stroke();
		}
		c.restore();
	}

	function drawSpit(c, t, b, G) {
		var k = G.k, u = clamp(t.t / t.dur, 0, 1);
		if (t.ox === undefined) {
			var m0 = spitFrom(b);
			t.ox = m0.x;
			t.oy = m0.y;
		}
		var lift = Math.min(90 * k, Math.hypot(t.tx - t.ox, t.ty - t.oy) * .3), at = function (q) { return [ t.ox + (t.tx - t.ox) * q, t.oy + (t.ty - t.oy) * q - 4 * q * (1 - q) * lift ]; };
		var p = at(u), r = 7 * k;
		if (t.dead) {
			if (t.hit)
				return;
			r *= Math.max(0, 1 - t.dead / .45);
		}
		c.save();
		for (var j = 6; j >= 1; j--) {
			var q = at(Math.max(0, u - j * .035));
			c.globalAlpha = (1 - j / 7) * .55 * (t.dead ? .4 : 1);
			c.fillStyle = '#8fd12e';
			c.beginPath();
			c.arc(q[0], q[1], r * (1 - j * .1), 0, TAU);
			c.fill();
		}
		c.globalAlpha = 1;
		var gr = c.createRadialGradient(p[0] - r * .3, p[1] - r * .3, r * .1, p[0], p[1], r * 1.35);
		gr.addColorStop(0, '#f3ffb8');
		gr.addColorStop(.45, '#a6e63a');
		gr.addColorStop(1, 'rgba(70,140,20,0)');
		c.fillStyle = gr;
		c.beginPath();
		c.arc(p[0], p[1], r * 1.35, 0, TAU);
		c.fill();
		if (!t.dead) {
			var pul = .5 + .4 * Math.sin(F.t * 12);
			c.beginPath();
			c.arc(t.tx, t.ty, 7 * k, 0, TAU);
			c.lineWidth = 1.6 * k;
			c.strokeStyle = 'rgba(255,80,80,' + pul + ')';
			c.stroke();
			c.beginPath();
			c.arc(t.tx, t.ty, 10 * k, -.6, .6);
			c.moveTo(t.tx + 10 * k * Math.cos(Math.PI - .6), t.ty + 10 * k * Math.sin(Math.PI - .6));
			c.arc(t.tx, t.ty, 10 * k, Math.PI - .6, Math.PI + .6);
			c.strokeStyle = 'rgba(255,80,80,' + (pul * .6) + ')';
			c.stroke();
		}
		c.restore();
		t.px = p[0];
		t.py = p[1];
	}

	function drawNets(c, G) {
		var s = sprite('boss-spider', 'webshot', look === 'mono' ? 'mono' : null), k = G.k, hd = hand(F.boss);
		F.nets.forEach(function (n) {
			if (n.t < 0)
				return;
			if (n.ox === undefined) {
				n.ox = hd.x;
				n.oy = hd.y;
			}
			var u = clamp(n.t / n.dur, 0, 1), x = n.ox + (n.tx - n.ox) * u, y = n.oy + (n.ty - n.oy) * u - 4 * u * (1 - u) * 26 * k;
			c.save();
			c.strokeStyle = 'rgba(240,234,250,.8)';
			c.lineWidth = 1.2 * k;
			c.beginPath();
			c.moveTo(hd.x, hd.y);
			c.quadraticCurveTo((hd.x + x) / 2, (hd.y + y) / 2 - 18 * k, x, y);
			c.stroke();
			if (s) {
				var hh = (24 + 30 * u) * k, ww = s.w * hh / s.h;
				c.translate(x, y);
				c.rotate(Math.atan2(n.ty - n.oy, n.tx - n.ox));
				c.shadowColor = 'rgba(0,0,0,.35)';
				c.shadowBlur = 4 * k;
				c.drawImage(s.src, s.x, s.y, s.w, s.h, -ww * .55, -hh / 2, ww, hh);
			}
			c.restore();
		});
	}

	function drawWebs(c, G) {
		var s = sprite('boss-spider', 'dome', look === 'mono' ? 'mono' : null), k = G.k;
		Object.keys(F.web).forEach(function (key) {
			var w = F.web[key], i = +key.slice(1), S = G.sites[i], h = G.heads[i];
			if (!S)
				return;
			var base = S.y + 6 * k, top = h && isFinite(h.top) ? h.top : S.y - 70 * k, hh = Math.max(46 * k, (base - top) * 1.18), grow = Math.min(1, .55 + w.t / .3 * .45), frac = w.left / w.need;
			var sh = w.shake > 0 ? Math.sin(F.t * 80) * 3.5 * k * w.shake / .25 : 0, ww = s ? s.w * hh / s.h : hh * 1.15;
			c.save();
			var cy = base - hh * .5, gr = c.createRadialGradient(S.x, cy, hh * .1, S.x, cy, hh * .72);
			gr.addColorStop(0, 'rgba(190,100,235,' + (.26 * frac) + ')');
			gr.addColorStop(1, 'rgba(190,100,235,0)');
			c.fillStyle = gr;
			c.beginPath();
			c.ellipse(S.x, cy, ww * .55, hh * .62, 0, 0, TAU);
			c.fill();
			if (s) {
				c.shadowColor = 'rgba(30,0,40,.55)';
				c.shadowBlur = 3 * k;
				blit(c, s, S.x + sh, base, hh * grow, false, .4 + .6 * frac);
			}
			c.shadowColor = 'transparent';
			var label = '×' + w.left, fs = Math.round(13 * Math.max(.85, k)), bx = S.x, by = base - hh * grow - 20 * k;
			c.font = '800 ' + fs + 'px Onest, system-ui, sans-serif';
			var tw = c.measureText(label).width + 14 * k, th = fs + 8 * k, pu = .5 + .5 * Math.sin(F.t * 7);
			rrect(c, bx - tw / 2, by - th / 2, tw, th, th / 2);
			c.fillStyle = 'rgba(250,244,252,.96)';
			c.fill();
			c.lineWidth = (1.4 + pu) * k;
			c.strokeStyle = 'rgba(170,60,200,' + (.55 + .4 * pu) + ')';
			c.stroke();
			c.fillStyle = '#3a1240';
			c.textAlign = 'center';
			c.textBaseline = 'middle';
			c.fillText(label, bx, by + .5);
			c.restore();
			w.box = { x: S.x, y0: base - hh * grow - th, y1: base + 4 * k, r: Math.max(ww * grow * .5, 28 * k) };
		});
	}

	function drawSplats(c, G) {
		var s = sprite('boss-spider', 'splash', look === 'mono' ? 'mono' : null), k = G.k;
		if (!s)
			return;
		F.splats.forEach(function (q) {
			var u = q.t / .5;
			blit(c, s, q.x, q.y + 8 * k, (26 + 16 * u) * k, false, 1 - u);
		});
	}

	function webAt(x, y, slop) {
		var hit = null;
		Object.keys(F.web).forEach(function (key) {
			var bx = F.web[key].box;
			if (!hit && bx && Math.abs(x - bx.x) < bx.r + slop && y > bx.y0 - slop && y < bx.y1 + slop)
				hit = key;
		});
		return hit;
	}

	function tear(key, x, y) {
		var w = F.web[key];
		if (!w)
			return;
		w.left--;
		w.shake = .25;
		burst(x, y, 7, '#f1ebf7', 120);
		if (w.left > 0)
			return;
		var p = F.lastG ? targetPos(F.lastG, key) : { x: x, y: y };
		delete F.web[key];
		burst(p.x, p.y, 24, '#f1ebf7', 190);
		speak('torn');
	}

	function drawBoss(c, G) {
		var b = F.boss, k = G.k, key, flip = false, rk = F.type === 'rkn', sp = F.type === 'spider';
		if (b.state === 'dead')
			key = rk ? 'back' : 'dead';
		else if (b.state === 'enter')
			key = rk ? 'intro' : 'front';
		else if (rk && b.shield > 0)
			key = 'shield';
		else if (b.holdT > 0 && b.hold)
			key = b.hold;
		else if (sp && b.state === 'weave')
			key = 'ult';
		else if (b.state === 'rage' || b.state === 'drink')
			key = rk ? 'rage' : 'rage';
		else if (Math.abs(b.vx) > 20)
			key = rk ? 'side' : sp ? 'right' : (b.vx > 0 ? 'right' : 'left');
		else
			key = 'front';
		if (rk && key === 'side')
			flip = b.vx > 0;
		if (sp)
			flip = key === 'right' ? b.vx < 0 : key === 'attack' || key === 'cast' || key === 'ult' ? (b.face || 1) < 0 : false;
		if (sp && b.state === 'enter') {
			c.save();
			c.strokeStyle = 'rgba(236,230,246,.85)';
			c.lineWidth = 1.3 * k;
			c.beginPath();
			c.moveTo(b.x, 0);
			c.lineTo(b.x, b.y - b.h * .86);
			c.stroke();
			c.restore();
		}
		if (sp && b.state === 'weave' && !b.casted)
			weaveAura(c, b, k);
		var name = rk ? 'boss-rkn' : sp ? 'boss-spider' : 'boss-anus', variant = look === 'mono' ? 'mono' : b.hitT > 0 ? 'hit' : F.type === 'kumys' ? 'kumys' : null;
		var s = sprite(name, key, variant), h = b.h * (key === 'dead' ? .55 : key === 'rage' && rk ? 1.3 : 1);
		c.save();
		if (b.state === 'dead')
			c.globalAlpha = 1 - clamp((b.st - .6) / 1, 0, 1);
		if (b.inv > 0)
			c.globalAlpha *= .55 + .45 * Math.abs(Math.sin(F.t * 18));
		c.fillStyle = 'rgba(0,0,0,.22)';
		c.beginPath();
		c.ellipse(b.x, b.y + 2, b.h * .42, b.h * .08, 0, 0, TAU);
		c.fill();
		var wob = b.state === 'rage' ? Math.sin(F.t * 30) * 3 * k : Math.sin(F.t * 3 + b.wob) * 1.5 * k;
		blit(c, s, b.x + wob, b.y, h, flip);
		if (rk && key === 'shield' && b.state !== 'dead') {
			var pu = .5 + .5 * Math.sin(F.t * 13), rs = sprite(name, key, 'red');
			if (rs) {
				c.save();
				c.shadowColor = 'rgba(255,30,20,' + (.5 + .45 * pu) + ')';
				c.shadowBlur = (10 + 18 * pu) * k;
				blit(c, rs, b.x + wob, b.y, h, flip, .18 + .62 * pu);
				c.restore();
			}
		}
		if (F.type === 'kumys' && b.state !== 'dead')
			bowl(c, b, k);
		c.restore();
		if (rk && b.state !== 'dead')
			drones(c, b, k);
		if (b.shield > 0 && b.state !== 'dead') {
			var rp = .5 + .5 * Math.sin(F.t * 13);
			c.save();
			c.globalAlpha = .3 + .45 * rp;
			c.strokeStyle = '#ff3a2e';
			c.shadowColor = 'rgba(255,40,30,.8)';
			c.shadowBlur = 10 * k * rp;
			c.lineWidth = 3 * k;
			c.beginPath();
			c.ellipse(b.x, b.y - b.h * .5, b.h * .62, b.h * .6, 0, 0, TAU);
			c.stroke();
			c.restore();
			c.save();
			c.font = '800 ' + Math.round(11 * Math.max(.8, k)) + 'px Onest, system-ui, sans-serif';
			c.textAlign = 'center';
			c.fillStyle = '#ffd6d2';
			c.fillText('«Суверенный интернет»', b.x, b.y - b.h * 1.14);
			c.restore();
		}
	}

	function bowl(c, b, k) {
		var drink = b.state === 'drink', m = mouth(b), sway = Math.sin(F.t * 2.4) * 6 * k, P = PAL || {};
		var bx = drink ? m.x + 6 * k : b.x + b.h * .46 + sway, by = drink ? m.y - 6 * k : b.y - b.h * .62;
		var a0 = [ m.x + b.h * .1, m.y ], a1 = [ b.x + b.h * .52, b.y - b.h * .22 ], a3 = [ bx, by + 8 * k ];
		c.save();
		c.lineCap = 'round';
		[ [ 7.5, P.creamDk || '#9a8458' ], [ 5.2, P.cream || '#e8d7b0' ], [ 1.6, P.creamLt || '#fff4d6' ] ].forEach(function (st, n) {
			c.beginPath();
			c.moveTo(a0[0], a0[1] - (n === 2 ? 1.4 * k : 0));
			c.quadraticCurveTo(a1[0], a1[1] - (n === 2 ? 1.4 * k : 0), a3[0], a3[1] - (n === 2 ? 1.4 * k : 0));
			c.lineWidth = st[0] * k;
			c.strokeStyle = st[1];
			c.stroke();
		});
		var M = g.KadrMeta;
		c.translate(bx, by);
		c.rotate(drink ? -.9 : .15);
		if (M && M.model)
			M.model(c, 'bowl', 0, 0, k * .82, 'center', { mono: look === 'mono' });
		c.restore();
		c.fillStyle = 'rgba(255,255,255,.85)';
		for (var i = 0; i < 4; i++) {
			c.beginPath();
			c.arc(m.x - 14 * k + i * 9 * k, m.y + 4 * k + (i % 2) * 3 * k + (drink ? Math.sin(F.t * 9 + i) * 2 * k : 0), 2.4 * k, 0, TAU);
			c.fill();
		}
	}

	function drones(c, b, k) {
		var M = g.KadrMeta, s = .53 * k;
		if (!M || !M.model || !M.ready())
			return;
		var rl = M.point('drone', 'rotorL', 0, 0, s, 'center'), rr = M.point('drone', 'rotorR', 0, 0, s, 'center');
		F.drones.forEach(function (a0, i) {
			var a = a0 + F.t * (1.1 + i * .25), x = b.x + Math.cos(a) * b.h * .85, y = b.y - b.h * .9 + Math.sin(a * 2) * 10 * k;
			c.save();
			c.translate(x, y);
			c.rotate(Math.cos(a) * .12);
			M.model(c, 'drone', 0, 0, s, 'center', { mono: look === 'mono' });
			[ rl, rr ].forEach(function (p, j) {
				c.beginPath();
				c.ellipse(p[0], p[1] - 2 * s, 15 * s, 2.6 * s, 0, 0, TAU);
				c.fillStyle = 'rgba(210,214,220,.28)';
				c.fill();
				var sw = Math.sin(F.t * 40 + j * 1.7 + i);
				c.beginPath();
				c.moveTo(p[0] - 13 * sw * s, p[1] - 2 * s);
				c.lineTo(p[0] + 13 * sw * s, p[1] - 2 * s);
				c.lineWidth = 1.6 * s;
				c.strokeStyle = 'rgba(240,242,246,.55)';
				c.stroke();
			});
			var on = Math.sin(F.t * 10 + i) > 0;
			if (on) {
				var gr = c.createRadialGradient(0, 4 * s, 0, 0, 4 * s, 9 * s);
				gr.addColorStop(0, 'rgba(255,40,40,.7)');
				gr.addColorStop(1, 'rgba(255,40,40,0)');
				c.fillStyle = gr;
				c.fillRect(-9 * s, -5 * s, 18 * s, 18 * s);
			}
			c.restore();
		});
	}

	function tower(c, G) {
		var M = g.KadrMeta;
		if (!M || !M.model || !M.ready())
			return;
		var k = G.k, x = G.W * (G.low ? .76 : .7), base = G.router.y - 8 * k, h = Math.round(Math.min(G.H * (G.low ? .5 : .62), base - 90)), sz = M.size('mast'), kk = h / (sz[1] * .97);
		c.save();
		c.globalAlpha = .9;
		M.model(c, 'mast', x, base, kk, 'base', { mono: look === 'mono' });
		c.globalAlpha = 1;
		var pl = M.point('mast', 'plaque', x, base, kk, 'base');
		c.font = '900 ' + Math.max(7, Math.round(kk * 6.6)) + 'px Onest, system-ui, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillStyle = '#1a1a1a';
		c.fillText('РКН', pl[0], pl[1] + .5);
		[ 0, 1, 2 ].forEach(function (n) {
			var lp = M.point('mast', 'lamp' + n, x, base, kk, 'base'), on = Math.sin(F.t * 4 + n * Math.PI * .7) > 0;
			if (on) {
				var gr = c.createRadialGradient(lp[0], lp[1], 0, lp[0], lp[1], 10 * k);
				gr.addColorStop(0, 'rgba(255,42,42,.85)');
				gr.addColorStop(1, 'rgba(255,42,42,0)');
				c.fillStyle = gr;
				c.fillRect(lp[0] - 10 * k, lp[1] - 10 * k, 20 * k, 20 * k);
			}
			c.beginPath();
			c.arc(lp[0], lp[1], 2.2 * k, 0, TAU);
			c.fillStyle = on ? '#ff2a2a' : '#4a0d0d';
			c.fill();
		});
		c.restore();
	}

	function bez(a, b, c2, d, t) {
		var u = 1 - t;
		return [ u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c2[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c2[1] + t * t * t * d[1] ];
	}

	function bezT(a, b, c2, d, t) {
		var u = 1 - t, x = 3 * u * u * (b[0] - a[0]) + 6 * u * t * (c2[0] - b[0]) + 3 * t * t * (d[0] - c2[0]), y = 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c2[1] - b[1]) + 3 * t * t * (d[1] - c2[1]), l = Math.hypot(x, y) || 1;
		return [ x / l, y / l ];
	}

	function darkCopy(cv) {
		if (cv.__dark)
			return cv.__dark;
		var d = D.createElement('canvas'), x = d.getContext('2d');
		d.width = cv.width;
		d.height = cv.height;
		x.drawImage(cv, 0, 0);
		x.globalCompositeOperation = 'source-atop';
		x.fillStyle = 'rgba(24,16,12,.64)';
		x.fillRect(0, 0, d.width, d.height);
		cv.__dark = d;
		return d;
	}

	function rrect(c, x, y, w, h, r) {
		c.beginPath();
		c.moveTo(x + r, y);
		c.arcTo(x + w, y, x + w, y + h, r);
		c.arcTo(x + w, y + h, x, y + h, r);
		c.arcTo(x, y + h, x, y, r);
		c.arcTo(x, y, x + w, y, r);
		c.closePath();
	}

	function glowDot(c, x, y, r, col, rgb, on) {
		if (on && rgb) {
			var gr = c.createRadialGradient(x, y, 0, x, y, r * 3.6);
			gr.addColorStop(0, 'rgba(' + rgb + ',.7)');
			gr.addColorStop(1, 'rgba(' + rgb + ',0)');
			c.fillStyle = gr;
			c.fillRect(x - r * 3.6, y - r * 3.6, r * 7.2, r * 7.2);
		}
		c.beginPath();
		c.arc(x, y, r, 0, TAU);
		c.fillStyle = col;
		c.fill();
	}

	function rname() {
		return raid.skin.router === 'rollton' ? 'router-rollton' : 'router-brick';
	}

	function port(G, side) {
		var M = g.KadrMeta, p = M && M.point ? M.point(rname(), side < 0 ? 'portL' : 'portR', G.router.x, G.router.y, G.rk) : [ G.router.x + side * 30 * G.k, G.router.y - 7 * G.k ];
		return { x: p[0], y: p[1] };
	}

	function rtop(G) {
		var M = g.KadrMeta;
		return M && M.point ? M.point(rname(), 'top', G.router.x, G.router.y, G.rk)[1] : G.router.y - 70 * G.k;
	}

	function routerArt(c, G, skin, hpv, k) {
		var M = g.KadrMeta, P = PAL || {};
		if (!M || !M.model || !M.ready())
			return;
		var r = G.router, x = r.x, y = r.y, broken = hpv <= 0, roll = skin === 'rollton', name = roll ? 'router-rollton' : 'router-brick', mono = look === 'mono';
		var t = Date.now() / 1000, cut = F && (F.cut || F.lost), n = roll ? 3 : 4;
		c.save();
		M.model(c, name, x, y, k, 'base', { mono: mono, dark: broken && !mono });
		if (roll && !broken) {
			var st = M.point(name, 'steam', x, y, k);
			for (var i = 0; i < 4; i++) {
				var fz = (t * .32 + i / 4) % 1;
				c.beginPath();
				c.arc(st[0] - 6 * k + i * 4 * k + Math.sin(t * 1.4 + i * 2) * 5 * k * fz, st[1] - fz * 34 * k, (3 + fz * 9) * k, 0, TAU);
				c.fillStyle = 'rgba(255,255,255,' + (.22 * (1 - fz) * Math.min(1, fz * 5)) + ')';
				c.fill();
			}
		}
		for (var q = 0; q < n; q++) {
			var lp = M.point(name, 'led' + q, x, y, k), on, col, rgb;
			if (broken)
				on = false;
			else if (cut) {
				var wan = q === n - 2;
				col = q === 0 ? P.led : wan ? P.cut : P.amber;
				rgb = q === 0 ? '92,255,138' : wan ? '255,59,59' : '255,179,64';
				on = q === 0 || wan || Math.sin(t * 9 + q * 2) > 0;
			}
			else {
				col = P.led;
				rgb = '92,255,138';
				on = q === 0 || Math.sin(t * (6 + q * 3.3) + q * 2) > -.3;
			}
			glowDot(c, lp[0], lp[1], 1.15 * k, on ? col : P.ledOff, rgb, on);
		}
		var bd = M.point(name, 'body', x, y, k);
		if (hpv < 60)
			crack(c, bd[0], bd[1], k);
		if (hpv < 30)
			smoke(c, bd[0], bd[1] - 24 * k, k);
		if (broken && Math.random() < .15) {
			var sx = bd[0] + (Math.random() - .5) * 34 * k, sy = bd[1] - Math.random() * 20 * k;
			c.strokeStyle = 'rgba(255,220,120,.9)';
			c.lineWidth = 1 * k;
			c.beginPath();
			c.moveTo(sx, sy);
			c.lineTo(sx + (Math.random() - .5) * 8 * k, sy - Math.random() * 7 * k);
			c.stroke();
		}
		c.restore();
	}

	function crack(c, x, y, k) {
		c.strokeStyle = 'rgba(20,12,8,.8)';
		c.lineWidth = 1.2 * k;
		c.beginPath();
		c.moveTo(x - 10 * k, y - 6 * k);
		c.lineTo(x - 3 * k, y);
		c.lineTo(x - 6 * k, y + 5 * k);
		c.moveTo(x + 4 * k, y - 7 * k);
		c.lineTo(x + 9 * k, y + 2 * k);
		c.stroke();
	}

	function smoke(c, x, y, k) {
		var t = Date.now() / 1000;
		for (var i = 0; i < 4; i++) {
			var f = (t * .6 + i / 4) % 1;
			c.beginPath();
			c.arc(x + Math.sin(i * 2 + t) * 6 * k, y - f * 30 * k, (5 + f * 9) * k, 0, TAU);
			c.fillStyle = 'rgba(70,70,74,' + (.45 * (1 - f)) + ')';
			c.fill();
		}
	}

	function cables(c, G) {
		var k = G.k, red = F && (F.cut || F.lost), t = Date.now() / 1000, P = PAL || {}, gy = G.router.y + 6 * k;
		G.sites.forEach(function (S) {
			var key = 't' + S.i, dead = hp(key) <= 0, off = raid.off[key], idle = dead || off, side = S.s > 0 ? -1 : 1, a = port(G, side);
			var box = { x: S.x + S.s * 56 * k, y: S.y + 1 * k }, end = dead ? { x: box.x + S.s * 13 * k, y: box.y + 7 * k } : { x: box.x + S.s * 5 * k, y: box.y };
			var dx = end.x - a.x, ad = Math.abs(dx), p0 = [ a.x + side * 2 * k, a.y ], p1 = [ a.x + dx * .1, gy + 6 * k ], p2 = [ a.x + dx * .78, gy + 7 * k + Math.min(8 * k, ad * .012) ], p3 = [ end.x, end.y ];
			var col = idle ? '#5d636b' : red ? P.cut : P.cable, dk = idle ? '#2c3035' : red ? P.cutDk : P.cableDk;
			var path = function (dx, dy) {
				c.beginPath();
				c.moveTo(p0[0] + dx, p0[1] + dy);
				c.bezierCurveTo(p1[0] + dx, p1[1] + dy, p2[0] + dx, p2[1] + dy, p3[0] + dx, p3[1] + dy);
			};
			c.save();
			c.lineCap = 'round';
			path(1.2 * k, 2.6 * k);
			c.lineWidth = 7 * k;
			c.strokeStyle = 'rgba(0,0,0,.12)';
			c.stroke();
			c.lineWidth = 4 * k;
			c.strokeStyle = 'rgba(0,0,0,.18)';
			c.stroke();
			path(0, 0);
			c.lineWidth = 4.8 * k;
			c.strokeStyle = dk;
			c.stroke();
			if (!idle) {
				c.shadowColor = col;
				c.shadowBlur = (red ? 8 + 6 * Math.sin(t * 9) : 6) * k;
			}
			c.lineWidth = 3.2 * k;
			c.strokeStyle = col;
			c.stroke();
			c.shadowBlur = 0;
			path(-.4 * k, -1.1 * k);
			c.lineWidth = 1 * k;
			c.strokeStyle = 'rgba(255,255,255,' + (idle ? .18 : .5) + ')';
			c.stroke();
			var pts = [];
			for (var i = 0; i <= 24; i++)
				pts.push(bez(p0, p1, p2, p3, i / 24));
			var len = 0, acc = [ 0 ];
			for (var j = 1; j < pts.length; j++) {
				len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
				acc.push(len);
			}
			var at = function (d) {
				for (var q = 1; q < acc.length; q++)
					if (acc[q] >= d)
						return (q - 1 + (d - acc[q - 1]) / Math.max(.001, acc[q] - acc[q - 1])) / 24;
				return 1;
			};
			for (var dd = 46 * k; dd < len - 30 * k; dd += 58 * k) {
				var tt = at(dd), pp = bez(p0, p1, p2, p3, tt), tg = bezT(p0, p1, p2, p3, tt);
				c.save();
				c.translate(pp[0], pp[1]);
				c.rotate(Math.atan2(tg[1], tg[0]));
				c.fillStyle = idle ? '#3a3f45' : '#1c1f24';
				c.fillRect(-1.2 * k, -3.6 * k, 2.4 * k, 7.2 * k);
				c.fillStyle = 'rgba(255,255,255,.25)';
				c.fillRect(-1.2 * k, -3.6 * k, .7 * k, 7.2 * k);
				c.restore();
			}
			if (!idle && !red)
				for (var n = 0; n < 3; n++) {
					var pk = bez(p0, p1, p2, p3, at(((t * .42 + n / 3) % 1) * len)), gr = c.createRadialGradient(pk[0], pk[1], 0, pk[0], pk[1], 5 * k);
					gr.addColorStop(0, 'rgba(230,246,255,.95)');
					gr.addColorStop(.4, 'rgba(120,200,255,.55)');
					gr.addColorStop(1, 'rgba(120,200,255,0)');
					c.fillStyle = gr;
					c.fillRect(pk[0] - 5 * k, pk[1] - 5 * k, 10 * k, 10 * k);
				}
			var tg0 = bezT(p0, p1, p2, p3, 0), tg1 = bezT(p0, p1, p2, p3, 1);
			[ [ p0, tg0, 1 ], [ p3, tg1, -1 ] ].forEach(function (pl) {
				c.save();
				c.translate(pl[0][0], pl[0][1]);
				c.rotate(Math.atan2(pl[1][1], pl[1][0]));
				c.fillStyle = dk;
				c.fillRect(pl[2] > 0 ? 0 : -6 * k, -2.4 * k, 6 * k, 4.8 * k);
				c.fillStyle = 'rgba(225,235,245,.75)';
				c.fillRect(pl[2] > 0 ? -3.4 * k : 0, -1.9 * k, 3.4 * k, 3.8 * k);
				c.restore();
			});
			rrect(c, box.x - 5 * k, box.y - 4.6 * k, 10 * k, 9.2 * k, 1.6 * k);
			c.fillStyle = P.plastic;
			c.fill();
			c.lineWidth = .8 * k;
			c.strokeStyle = 'rgba(255,255,255,.18)';
			c.stroke();
			c.fillStyle = 'rgba(255,255,255,.12)';
			c.fillRect(box.x - 4 * k, box.y - 3.6 * k, 8 * k, 1.4 * k);
			var on = !idle;
			glowDot(c, box.x - S.s * 2 * k, box.y + 1 * k, 1 * k, dead ? '#222' : off ? P.ledOff : red ? P.cut : P.led, red ? '255,59,59' : '92,255,138', on && (red || Math.sin(t * 7 + S.i) > -.4));
			if (dead && Math.random() < .2) {
				c.strokeStyle = 'rgba(255,220,120,.95)';
				c.lineWidth = 1 * k;
				c.beginPath();
				c.moveTo(p3[0], p3[1]);
				c.lineTo(p3[0] + (Math.random() - .5) * 9 * k, p3[1] - Math.random() * 8 * k);
				c.stroke();
			}
			c.restore();
		});
	}

	function bars(c, G) {
		var k = G.k, fighting = !!F;
		var one = function (x, y, v) {
			if (!fighting && v >= 100)
				return;
			var w = 46 * k, h = 6 * k, f = clamp(v / 100, 0, 1), col = v > 60 ? [ '#7cf08a', '#2fae4a' ] : v > 30 ? [ '#ffd76a', '#d39a1e' ] : [ '#ff7a6a', '#c42a20' ];
			c.save();
			rrect(c, x - w / 2 - 1.5 * k, y - 1.5 * k, w + 3 * k, h + 3 * k, 3.4 * k);
			c.fillStyle = 'rgba(10,11,14,.78)';
			c.fill();
			if (f > 0) {
				var gr = c.createLinearGradient(0, y, 0, y + h);
				gr.addColorStop(0, col[0]);
				gr.addColorStop(1, col[1]);
				rrect(c, x - w / 2, y, Math.max(h, w * f), h, 2.4 * k);
				c.fillStyle = gr;
				c.fill();
				c.fillStyle = 'rgba(255,255,255,.35)';
				c.fillRect(x - w / 2 + 1.5 * k, y + .8 * k, Math.max(0, w * f - 3 * k), 1.2 * k);
			}
			c.fillStyle = 'rgba(0,0,0,.35)';
			for (var i = 1; i < 5; i++)
				c.fillRect(x - w / 2 + w * i / 5 - .4 * k, y + 1 * k, .8 * k, h - 2 * k);
			c.restore();
		};
		G.sites.forEach(function (S, i) {
			var h = G.heads[i];
			one(S.x, (h ? h.top : S.y - 120 * k) - 14 * k, hp('t' + i));
		});
		one(G.router.x, rtop(G) - 10 * k, hp('r'));
	}

	function switches(c, G) {
		if (!raid.sw)
			return;
		var k = G.k, P = PAL || {};
		G.sites.forEach(function (S) {
			var key = 't' + S.i, x = S.x - S.s * 30 * k, y = S.y + 3 * k, on = !raid.off[key], gr = c.createRadialGradient(x - 3 * k, y - 3 * k, 0, x, y, 11 * k);
			gr.addColorStop(0, P.rivet || '#e3e9ee');
			gr.addColorStop(.55, P.steel || '#7a8792');
			gr.addColorStop(1, P.steelDeep || '#262c33');
			c.save();
			c.beginPath();
			c.arc(x, y, 10.5 * k, 0, TAU);
			c.fillStyle = gr;
			c.fill();
			c.beginPath();
			c.arc(x, y, 7.6 * k, 0, TAU);
			c.fillStyle = '#121418';
			c.fill();
			c.shadowColor = on ? '#5cff8a' : '#ff4a3a';
			c.shadowBlur = 6 * k;
			c.lineWidth = 1.8 * k;
			c.lineCap = 'round';
			c.strokeStyle = on ? '#5cff8a' : '#ff5a4a';
			c.beginPath();
			c.arc(x, y, 4.4 * k, -Math.PI * .3, Math.PI * 1.3);
			c.stroke();
			c.beginPath();
			c.moveTo(x, y - 6 * k);
			c.lineTo(x, y - 1.6 * k);
			c.stroke();
			c.restore();
			S.sw = { x: x, y: y, r: 12 * k };
		});
	}

	function mud(on) {
		D.documentElement.classList.toggle('kadr-mud', !!on);
		if (F)
			F.mud = on ? 1 : 0;
	}

	function milk(c, G) {
		var t = F.t;
		c.save();
		for (var i = 0; i < 7; i++) {
			var x = (Math.sin(t * .35 + i * 1.7) * .5 + .5) * G.W, y = (Math.cos(t * .27 + i * 2.3) * .5 + .5) * G.H, r = (120 + 60 * Math.sin(t + i)) * Math.max(.7, G.k);
			var gr = c.createRadialGradient(x, y, 0, x, y, r);
			gr.addColorStop(0, 'rgba(250,246,232,.28)');
			gr.addColorStop(1, 'rgba(250,246,232,0)');
			c.fillStyle = gr;
			c.fillRect(x - r, y - r, r * 2, r * 2);
		}
		c.restore();
	}

	function useKol() {
		if (!F || raid.kol <= 0 || F.freeze || F.nl > F.t)
			return;
		var b = F.boss;
		if (b.state === 'dead' || b.state === 'gloat' || b.state === 'enter')
			return;
		raid.kol--;
		F.used = (F.used || []).concat('kol');
		save(true);
		if (b.state === 'drink' || b.state === 'rage' || b.state === 'weave') {
			b.state = 'idle';
			b.casted = false;
			mud(false);
		}
		b.inv = 0;
		b.shield = 0;
		F.freeze = F.t + BUFF.freeze;
		F.speech = null;
		speak('freeze', true);
		say('artem', [ quip('artem', 'kolon') ], { top: true, auto: 1300 });
		hudSet();
	}

	function useShield() {
		if (!F || F.type !== 'rkn' || raid.buff <= 0 || F.shieldOn || F.lost)
			return;
		raid.buff--;
		F.used = (F.used || []).concat('vpn');
		save(true);
		F.shieldOn = F.t + BUFF.shield;
		if (F.cut) {
			F.cut = 0;
			if (F.net)
				rpc([ 'restore' ]);
		}
		say('artem', [ quip('artem', 'shieldon') ], { top: true, auto: 1600 });
		F.reactAt = F.t + 3.2;
		hudSet();
	}

	function vpnLose() {
		if (!F || F.lost)
			return;
		F.lost = true;
		F.cut = 0;
		if (!F.net) {
			F.speech = null;
			speak('lost-game', true);
			return;
		}
		F.holdAt = now() + 1e4;
		rpc([ 'hold' ]).then(function (res) {
			if (!F || !F.lost)
				return;
			var out = (res && res.stdout) || '', m = out.match(/mode=(\w+)/);
			if (/error=cap/.test(out)) {
				F.lost = false;
				return;
			}
			F.speech = null;
			speak(m && m[1] === 'podkop' ? 'lost-podkop' : m && m[1] === 'wan' ? 'lost-wan' : 'lost-fail', true);
		});
	}

	function holdTick() {
		if (!F || !F.lost || !F.net || now() < F.holdAt)
			return;
		F.holdAt = now() + 1e4;
		rpc([ 'hold' ]).then(function (res) {
			if (F && F.lost && res && /error=cap/.test(res.stdout || ''))
				F.lost = false;
		});
	}

	function ice(c, b, k) {
		var left = F.freeze - F.t, a = Math.max(0, Math.min(1, left * 2, (BUFF.freeze - left) * 4)), cx = b.x, cy = b.y - b.h * .5, r = b.h * .64;
		c.save();
		c.globalAlpha = a;
		var gr = c.createRadialGradient(cx, cy, r * .15, cx, cy, r);
		gr.addColorStop(0, 'rgba(210,240,255,.22)');
		gr.addColorStop(.72, 'rgba(150,210,255,.38)');
		gr.addColorStop(1, 'rgba(150,210,255,0)');
		c.fillStyle = gr;
		c.beginPath();
		c.ellipse(cx, cy, r, r * .92, 0, 0, TAU);
		c.fill();
		c.strokeStyle = 'rgba(235,248,255,.9)';
		c.lineWidth = 1.5 * k;
		for (var i = 0; i < 10; i++) {
			var an = i / 10 * TAU + .3, x0 = cx + Math.cos(an) * r * .7, y0 = cy + Math.sin(an) * r * .64, l = (9 + (i % 3) * 6) * k;
			c.beginPath();
			c.moveTo(x0, y0);
			c.lineTo(x0 + Math.cos(an) * l, y0 + Math.sin(an) * l);
			c.moveTo(x0 + Math.cos(an) * l * .55, y0 + Math.sin(an) * l * .55);
			c.lineTo(x0 + Math.cos(an + .6) * l * .85, y0 + Math.sin(an + .6) * l * .85);
			c.stroke();
		}
		c.fillStyle = 'rgba(255,255,255,.92)';
		for (var j = 0; j < 16; j++) {
			var fx = cx + Math.sin(j * 7.3) * r * 1.25, fy = cy - r * 1.1 + ((F.t * 38 + j * 37) % (r * 2.3));
			c.beginPath();
			c.arc(fx, fy, (1.3 + (j % 3) * .7) * k, 0, TAU);
			c.fill();
		}
		c.restore();
	}

	function nlAura(c, b, k) {
		var pu = .5 + .5 * Math.sin(F.t * 12), cx = b.x, cy = b.y - b.h * .5, r = b.h * (.6 + .05 * pu);
		c.save();
		var gr = c.createRadialGradient(cx, cy, r * .3, cx, cy, r);
		gr.addColorStop(0, 'rgba(255,190,60,0)');
		gr.addColorStop(.75, 'rgba(255,120,30,' + (.26 + .16 * pu) + ')');
		gr.addColorStop(1, 'rgba(255,60,20,0)');
		c.fillStyle = gr;
		c.beginPath();
		c.arc(cx, cy, r, 0, TAU);
		c.fill();
		c.restore();
	}

	function nlLabel(c, b, k) {
		var pu = .5 + .5 * Math.sin(F.t * 12), y = b.y - b.h * 1.06;
		c.save();
		c.font = '900 ' + Math.round(14 * Math.max(.85, k)) + 'px Onest, system-ui, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.lineJoin = 'round';
		c.lineWidth = 4 * k;
		c.strokeStyle = 'rgba(40,8,0,.9)';
		c.strokeText('NEVERLOOSE ×2', b.x, y);
		c.fillStyle = pu > .5 ? '#ffd34a' : '#ff8a2a';
		c.fillText('NEVERLOOSE ×2', b.x, y);
		c.restore();
	}

	function hudOn() {
		if (hud)
			return;
		var mute = E('button', 'kadr-raid-mute', [], { type: 'button', 'aria-label': 'Музыка' });
		mute.addEventListener('click', function (ev) {
			ev.stopPropagation();
			muted = !muted;
			try {
				g.localStorage.setItem('kadr-luci-raid-mute', muted ? '1' : '0');
			}
			catch (e) {}
			mute.classList.toggle('k-off', muted);
			music(!muted);
		});
		mute.classList.toggle('k-off', muted);
		var kb = E('button', 'kadr-raid-buff kol', [ 'Колядки' ], { type: 'button', hidden: '' }), sb = E('button', 'kadr-raid-buff vpn', [ 'VPN-щит' ], { type: 'button', hidden: '' }), bx = E('div', 'kadr-raid-buffs', [ kb, sb ], { hidden: '' });
		[ kb, sb ].forEach(function (x) {
			x.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
		});
		kb.addEventListener('click', function (ev) {
			ev.stopPropagation();
			useKol();
		});
		sb.addEventListener('click', function (ev) {
			ev.stopPropagation();
			useShield();
		});
		hud = { el: E('div', 'kadr-raid-hud', [ E('div', 'kadr-raid-row', [ E('strong'), E('span', 'kadr-raid-lvl'), mute ]), E('div', 'kadr-raid-bar', [ E('i'), E('b') ]), bx, E('div', 'kadr-raid-chips') ]), kb: kb, sb: sb, bx: bx };
		D.body.appendChild(hud.el);
		hudSet();
		g.requestAnimationFrame(function () { if (hud) hud.el.classList.add('k-on'); });
	}

	function hudSet() {
		if (!hud || !F)
			return;
		var el = hud.el, chips = [];
		el.querySelector('strong').textContent = BOSS[F.type];
		el.querySelector('.kadr-raid-lvl').textContent = 'ур. ' + (F.lvl + 1);
		el.querySelector('.kadr-raid-bar i').style.width = (100 * F.hp / F.max).toFixed(1) + '%';
		el.querySelector('.kadr-raid-bar b').textContent = Math.ceil(F.hp) + ' / ' + F.max;
		if (F.lost)
			chips.push([ 'cut', 'Нет связи · турели молчат · до конца боя' ]);
		else if (F.cut)
			chips.push([ 'cut', 'Нет связи · турели молчат · ' + Math.ceil((F.cut - now()) / 1000) + ' с' ]);
		if (F.shieldOn > F.t)
			chips.push([ 'vpn', 'VPN-щит · ' + Math.ceil(F.shieldOn - F.t) + ' с' ]);
		if (F.freeze > F.t)
			chips.push([ 'frz', 'Заморожен · ' + Math.ceil(F.freeze - F.t) + ' с' ]);
		if (F.nl > F.t)
			chips.push([ 'nl', 'neverloose · урон ×2 · ' + Math.ceil(F.nl - F.t) + ' с' ]);
		if (F.bd)
			chips.push([ 'bd', 'Бэкдор · турели ×1,5' ]);
		if (F.ins)
			chips.push([ 'ins', 'Офшор · без штрафа' ]);
		if (hud.kb) {
			var kOk = raid.kol > 0 && !F.freeze && !(F.nl > F.t) && F.boss.state !== 'dead' && F.boss.state !== 'gloat' && F.boss.state !== 'enter', sOk = F.type === 'rkn' && raid.buff > 0 && !F.shieldOn && !F.lost && F.boss.state !== 'dead' && F.boss.state !== 'gloat';
			if (hud.kb.hidden === kOk)
				hud.kb.hidden = !kOk;
			if (hud.sb.hidden === sOk)
				hud.sb.hidden = !sOk;
			var any = kOk || sOk;
			if (hud.bx.hidden === any)
				hud.bx.hidden = !any;
		}
		if (F.boss.shield > 0)
			chips.push([ 'shield', 'Щит «Суверенный интернет»' ]);
		if (F.boss.inv > 0)
			chips.push([ 'inv', 'Неуязвим' ]);
		if (F.boss.state === 'rage' && F.boss.inv <= 0 && F.type === 'kumys')
			chips.push([ 'hits', 'Попади ещё ' + Math.max(0, 3 - F.boss.hits3) ]);
		var webs = F.web ? Object.keys(F.web).length : 0;
		if (webs)
			chips.push([ 'web', (webs > 1 ? 'Обе турели в паутине' : 'Турель в паутине') + ' · не стреляет · тапай по паутине' ]);
		var wk = working();
		if (wk < 2 && F.boss.state !== 'dead')
			chips.push([ 'bare', wk ? 'Одна турель · босс бьёт ×1,5' : 'Турели молчат · тапы вполсилы, босс бьёт ×2' ]);
		if (AC.lockUntil > g.performance.now())
			chips.push([ 'lock', 'Тапы не считаются: кликер' ]);
		var html = chips.map(function (c) { return '<span class="' + c[0] + '">' + c[1] + '</span>'; }).join('');
		var box = el.querySelector('.kadr-raid-chips');
		if (box.__h !== html) {
			box.innerHTML = html;
			box.__h = html;
		}
		var hh = el.offsetHeight;
		if (hh && hh !== hud.h) {
			hud.h = hh;
			D.documentElement.style.setProperty('--kadr-hud-h', hh + 'px');
		}
	}

	function hudOff() {
		if (!hud)
			return;
		var el = hud.el;
		hud = null;
		el.classList.remove('k-on');
		g.setTimeout(function () { el.remove(); }, 300);
	}

	var AC = { taps: [], lockUntil: 0, warned: false, tok: 25, tokT: 0 };

	function lock() {
		AC.lockUntil = g.performance.now() + 5000;
		if (!AC.warned) {
			AC.warned = true;
			say('ilkin', [ 'Э, кликер не катит. Пять секунд тапы не считаются, тапай сам.' ], { top: true, auto: 1600 });
		}
	}

	function note(ev, b) {
		var t = g.performance.now(), ts = ev.timeStamp > 0 && Math.abs(ev.timeStamp - t) < 1000 ? ev.timeStamp : t;
		AC.taps.push({ t: t, ts: ts, x: ev.clientX, y: ev.clientY, mouse: ev.pointerType === 'mouse', bx: b.x, by: b.y, ok: false });
		AC.taps = AC.taps.filter(function (p) { return t - p.t < 8000; });
		if (t < AC.lockUntil)
			return;
		var tp = AC.taps.slice(-24);
		if (tp.length === 24) {
			var iv = [];
			for (var i = 1; i < tp.length; i++)
				iv.push(tp[i].ts - tp[i - 1].ts);
			var med = iv.slice().sort(function (a, c) { return a - c; })[iv.length >> 1];
			if (med < 260 && iv.filter(function (v) { return Math.abs(v - med) <= 3; }).length >= iv.length * .7)
				return lock();
		}
		var win = AC.taps.filter(function (p) { return t - p.t < 3000; });
		if (win.length < 8 || win.some(function (p) { return p.mouse; }))
			return;
		var xs = win.map(function (p) { return p.x; }), ys = win.map(function (p) { return p.y; }), r = bossBox(b).r;
		var travel = Math.max.apply(null, win.map(function (p) { return Math.hypot(p.bx - win[0].bx, p.by - win[0].by); }));
		if (travel >= r && Math.max.apply(null, xs) - Math.min.apply(null, xs) < 3 && Math.max.apply(null, ys) - Math.min.apply(null, ys) < 3)
			lock();
	}

	function allow() {
		var t = g.performance.now(), cur = AC.taps[AC.taps.length - 1];
		if (!cur || t < AC.lockUntil || t - cur.t > 50)
			return false;
		AC.tok = Math.min(25, AC.tok + (t - AC.tokT) / 1000 * 5);
		AC.tokT = t;
		if (AC.tok < 1 || AC.taps.filter(function (p) { return p.ok && t - p.t < 1000; }).length >= 7)
			return false;
		AC.tok--;
		cur.ok = true;
		return true;
	}

	function press(x, y, ev, covered) {
		if (covered || !active())
			return false;
		var G = F ? F.lastG : lastG;
		if (raid.sw && G)
			for (var i = 0; i < G.sites.length; i++) {
				var S = G.sites[i];
				if (S.sw && Math.hypot(x - S.sw.x, y - S.sw.y) < S.sw.r + 4) {
					var key = 't' + S.i;
					raid.off[key] = !raid.off[key];
					save(true);
					return true;
				}
			}
		if (!F)
			return false;
		if (F.pause || !G)
			return false;
		if (ev.isTrusted)
			note(ev, F.boss);
		var slop = ev.pointerType === 'mouse' ? 4 : 10, best = null, bd = 1e9;
		var test = function (list, r, kind) {
			list.forEach(function (m) {
				if (m.dead || (m.t !== undefined && m.t < 0 && kind !== 'tent'))
					return;
				var px = kind === 'tent' ? m.px : m.x, py = kind === 'tent' ? m.py : m.y - r * .6, d = Math.hypot(x - px, y - py);
				if (px !== undefined && d < r + slop && d < bd) {
					bd = d;
					best = [ m, kind ];
				}
			});
		};
		test(F.tent, 16 * G.k, 'tent');
		test(F.mins, 15 * G.k, 'min');
		test(F.swarm, 11 * G.k, 'swarm');
		if (best) {
			if (ev.isTrusted && allow()) {
				best[0].dead = .001;
				if (best[1] === 'tent' && F.type === 'spider')
					burst(best[0].px, best[0].py, 8, '#9be23a', 110);
				else if (best[1] === 'tent')
					blood(best[0].px, best[0].py, 5);
				else
					burst(best[0].x, best[0].y - 6, 5, '#7d8c2e', 90);
			}
			return true;
		}
		var wkey = F.type === 'spider' ? webAt(x, y, slop) : null;
		if (wkey) {
			if (ev.isTrusted && allow())
				tear(wkey, x, y);
			return true;
		}
		var bb = bossBox(F.boss);
		if (F.boss.state !== 'dead' && Math.hypot(x - bb.x, y - bb.y) < bb.r + slop) {
			if (ev.isTrusted && allow())
				hitBoss(bare() ? BAL.bare : 1, x, y, undefined, true);
			return true;
		}
		return false;
	}

	var lastG = null, PAL = null;

	function under(c, w, L, P, heads) {
		PAL = P;
		progress = w.progress;
		look = w.look;
		if (!built())
			return;
		var G = geo(w, L, heads);
		lastG = G;
		if (F) {
			F.lastG = G;
			if (F.type === 'rkn')
				tower(c, G);
		}
		cables(c, G);
		routerArt(c, G, raid.skin.router, hp('r'), G.rk);
	}

	function over(c, w, L, P, dt, heads) {
		PAL = P;
		if (!built())
			return;
		var G = geo(w, L, heads);
		lastG = G;
		if (F) {
			F.lastG = G;
			if (!F.pause)
				step(Math.min(dt, .05), G);
			else
				hudSet();
			holdTick();
		}
		if (F) {
			var cream = F.type === 'kumys', mh = 30 * Math.max(.75, G.k), sp = F.type === 'spider';
			if (sp)
				drawWebs(c, G);
			F.mins.forEach(function (m) { drawBug(c, m, G, mh); });
			F.swarm.forEach(function (m) {
				if (m.t >= 0)
					drawBug(c, m, G, mh * .48);
			});
			F.tent.forEach(function (t) {
				if (t.t >= 0) {
					if (sp)
						drawSpit(c, t, F.boss, G);
					else
						drawTent(c, t, F.boss, G, cream);
				}
			});
			if (sp) {
				drawSplats(c, G);
				drawNets(c, G);
			}
			if (F.nl > F.t)
				nlAura(c, F.boss, G.k);
			drawBoss(c, G);
			if (F.freeze > F.t)
				ice(c, F.boss, G.k);
			if (F.nl > F.t)
				nlLabel(c, F.boss, G.k);
			bubble(c, G);
			F.fx.forEach(function (p) {
				c.globalAlpha = 1 - p.t / p.life;
				c.fillStyle = p.col;
				c.beginPath();
				c.arc(p.x, p.y, p.r, 0, TAU);
				c.fill();
			});
			c.globalAlpha = 1;
			if (F.mud)
				milk(c, G);
		}
		bars(c, G);
		switches(c, G);
	}

	function turretView(i) {
		var key = 't' + i, v = hp(key);
		return { hp: v / 100, dead: v <= 0, off: !!raid.off[key], online: !(F && (F.cut || F.lost)), web: !!(F && F.web && F.web[key]), skin: raid.skin, fight: !!F && F.boss.state !== 'enter' && F.boss.state !== 'dead' && !F.pause };
	}

	function aim() {
		if (!F || F.pause || F.boss.state === 'enter' || F.boss.state === 'dead')
			return null;
		var bb = bossBox(F.boss);
		return { x: bb.x, y: bb.y, vx: F.boss.vx, vy: F.boss.vy, r: bb.r };
	}

	function shot(x, y, site) {
		if (!F)
			return false;
		var bb = bossBox(F.boss);
		if (Math.hypot(x - bb.x, y - bb.y) > bb.r)
			return false;
		hitBoss(BAL.turret() * (F.bd ? BUFF.bd : 1), x, y, site, false);
		return true;
	}

	var shop = null, hbtn = null, scrim = null, booted = false;
	var TIPS = [
		'Урон качается по уровням. Каждый следующий дороже, зато турели бьют сильнее, а боссы — слабее.',
		'Башни и ролтон сами чинятся, сначала три единицы в час. Восстановление качается в штабе до восьми, а ремонт за головы — сразу до целого.',
		'Кнопка на турелях выключает их. Выключенная турель не злит босса, но и не стреляет.',
		'Лапша Ролтон вместо снарядов урона не прибавляет. Зато красиво.',
		'Проиграешь — заберут часть голов. Не копи их без дела, вкладывай в урон.',
		'Босс приходит раз в двенадцать часов. Лис спросит, драться ли сейчас: бой начнётся только по кнопке «В бой».',
		'У Артёма теневой магазин, вход ниже. Колядки и щит там сильные, но потом босс звереет: neverloose, урон ×2.',
		'Без турелей тапы бьют вполсилы. Береги башни и не выключай их зря.',
		'Паучиха пуляет паутиной в турели. Турель в паутине не стреляет и гниёт — тапни по паутине пять–семь раз, и она слетит.'
	];
	var ATIPS = [
		'Тут не спрашивают, откуда головы. И куда — тоже.',
		'Колядки морозят любого босса. Потом он звереет, так что бей, пока стоит.',
		'Бэкдор — мой код в твоих турелях. Один бой шмаляют в полтора раза сильнее, потом он сам себя стирает.',
		'Офшор прячет головы на один бой. Проиграешь — босс уйдёт ни с чем. Выиграешь — ну, деньги на ветер.',
		'Автомат честный. Почти. Крути сколько влезет, казино всегда в плюсе.',
		'VPN-щит работает только против РКН. Против остальных — как зонтик против танка.',
		'Тимурчик про мою лавку не знает. Ну, делает вид.'
	];

	function headerButton() {
		var want = active();
		if (want && !hbtn) {
			var pal = D.querySelector('.kadr-palette-btn');
			if (!pal)
				return;
			hbtn = E('button', 'kadr-ibtn kadr-raid-btn', [], { type: 'button', title: 'Штаб Буффало', 'aria-label': 'Штаб Буффало', 'aria-haspopup': 'dialog' });
			hbtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5.5c.2 3 2 4.6 4.6 4.6M20.5 5.5c-.2 3-2 4.6-4.6 4.6"/><path d="M8 9.5h8c.9 0 1.5.7 1.5 1.5v2.3c0 3.4-2.5 6.2-5.5 6.2s-5.5-2.8-5.5-6.2V11c0-.8.6-1.5 1.5-1.5Z"/><path d="M10 16.6h4"/><circle cx="9.7" cy="13" r=".9"/><circle cx="14.3" cy="13" r=".9"/></svg>';
			hbtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				if (shop && shop.open)
					closeShop();
				else
					openShop();
			});
			pal.parentNode.insertBefore(hbtn, pal);
		}
		else if (!want && hbtn) {
			closeShop();
			hbtn.remove();
			hbtn = null;
		}
		if (hbtn)
			hbtn.classList.toggle('k-ready', built() && !F && raid.next <= now() && okNet());
		statsButton();
	}

	function buildShop() {
		var cv = E('canvas', 'kadr-shop-cv'), tip = E('span', 'kadr-shop-tip'), body = E('div', 'kadr-shop-body');
		var close = E('button', 'kadr-ibtn kadr-close', [], { type: 'button', 'aria-label': 'Закрыть' }), back = E('button', 'kadr-shop-back', [ 'Штаб' ], { type: 'button', 'aria-label': 'Назад в штаб' }), title = E('strong', null, [ 'Штаб Буффало' ]), who = E('b', null, [ 'Тимурчик' ]);
		var panel = E('div', 'kadr-shop-panel', [
			E('div', 'kadr-sheet-head', [ back, title, close ]),
			E('div', 'kadr-shop-hero', [ cv, E('div', 'kadr-shop-say', [ who, tip ]) ]),
			body
		]);
		back.addEventListener('click', function (ev) {
			ev.stopPropagation();
			mode('hq');
		});
		var el = E('div', 'kadr-shop', [ E('div', 'kadr-shop-in', [ panel ]) ], { role: 'dialog', 'aria-label': 'Штаб Буффало', 'aria-modal': 'true' });
		close.addEventListener('click', function (ev) {
			ev.stopPropagation();
			closeShop();
		});
		scrim = E('div', 'kadr-raid-scrim');
		scrim.addEventListener('click', closeShop);
		D.body.appendChild(scrim);
		D.body.appendChild(el);
		shop = { el: el, cv: cv, tip: tip, body: body, title: title, who: who, mode: 'hq', spin: null, open: false, raf: 0, tipAt: 0, tipI: Math.floor(rand(0, TIPS.length)), atI: Math.floor(rand(0, ATIPS.length)), pose: POSES.timur[0], from: POSES.timur[0], mixT: 1, blinkAt: 0, blinkEnd: 0, t0: g.performance.now() };
		el.addEventListener('click', function (ev) {
			ev.stopPropagation();
			if (ev.target === el || ev.target.classList.contains('kadr-shop-in'))
				closeShop();
		});
		D.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape' && shop && shop.open && !dlg)
				closeShop();
		});
	}

	function setTip(text) {
		if (!shop)
			return;
		shop.tip.textContent = text;
		shop.from = shop.cur || shop.pose;
		shop.pose = nextPose(keeper());
		shop.mixT = 0;
		shop.tipAt = g.performance.now() + 9000;
	}

	function shopLoop(ts) {
		if (!shop || !shop.open)
			return;
		shop.raf = g.requestAnimationFrame(shopLoop);
		var cv = shop.cv, w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, g.devicePixelRatio || 1), c = cv.getContext('2d');
		if (!w || !h)
			return;
		if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
			cv.width = Math.round(w * dpr);
			cv.height = Math.round(h * dpr);
		}
		if (ts > shop.tipAt) {
			if (shop.mode === 'shadow') {
				shop.atI = (shop.atI + 1) % ATIPS.length;
				setTip(ATIPS[shop.atI]);
			}
			else {
				shop.tipI = (shop.tipI + 1) % TIPS.length;
				setTip(TIPS[shop.tipI]);
			}
		}
		if (shop.spin && !shop.spin.done)
			reels(ts);
		if (ts > shop.blinkAt) {
			shop.blinkEnd = ts + 130;
			shop.blinkAt = ts + rand(2400, 5600);
		}
		shop.mixT = Math.min(1, shop.mixT + .06);
		shop.cur = mixPose(shop.from, shop.pose, 1 - Math.pow(1 - shop.mixT, 3));
		c.setTransform(dpr, 0, 0, dpr, 0, 0);
		c.clearRect(0, 0, w, h);
		drawHero(c, keeper(), w, h, shop.cur, (ts - shop.t0) / 1000, false, ts < shop.blinkEnd);
	}

	function keeper() {
		return shop && shop.mode === 'shadow' ? 'artem' : 'timur';
	}

	function mode(m, quiet) {
		if (!shop)
			return;
		var sh = m === 'shadow';
		shop.mode = sh ? 'shadow' : 'hq';
		shop.el.classList.toggle('k-shadow', sh);
		shop.title.textContent = sh ? 'Теневой магазин' : 'Штаб Буффало';
		shop.who.textContent = sh ? 'Артём' : 'Тимурчик';
		shop.el.setAttribute('aria-label', sh ? 'Теневой магазин Артёма' : 'Штаб Буффало');
		if (sh && !shop.bg2) {
			shop.bg2 = true;
			shop.el.style.setProperty('--kadr-shadow-bg', 'url("' + DIR + 'hq.webp' + VQ + '")');
		}
		shop.pose = shop.from = shop.cur = POSES[keeper()][0];
		shop.mixT = 1;
		var sc = shop.el.querySelector('.kadr-shop-in');
		if (sc)
			sc.scrollTop = 0;
		renderShop();
		if (!quiet)
			setTip(sh ? quip('artem', 'hello') : TIPS[shop.tipI]);
	}

	function openShadow() {
		if (!shop || !shop.open)
			return;
		need([ 'hero-artem', 'hq' ]);
		mode('shadow');
		if (!raid.seen.shadow)
			need([ 'hero-artem' ]).then(function () {
				hint('shadow', 'artem', [
					'О, нашёл мою лавку. Я Артём. Тимурчику ни слова.',
					'Колядки и VPN-щит — баффы на бой. Дорогие, зато честно спизженные.',
					'Бэкдор разгоняет турели на один бой, офшор прячет головы, если проиграешь. Оба сгорают за один бой, так что бери перед дракой.',
					'А в углу автомат. Крути сколько хочешь, только потом не ной.'
				], { modal: true });
			});
	}

	function roll() {
		var k = slotRig, x = Math.random(), S = SLOT.sym, r;
		slotRig = null;
		if (!k)
			k = x < .03 ? 'jack' : x < .09 ? 'triple' : x < .3 ? 'pair' : 'miss';
		var mix = S.slice().sort(function () { return Math.random() - .5; });
		if (k === 'jack')
			r = [ '7', '7', '7' ];
		else if (k === 'triple') {
			var t = S[1 + Math.floor(Math.random() * (S.length - 1))];
			r = [ t, t, t ];
		}
		else if (k === 'pair') {
			r = [ mix[0], mix[0], mix[1] ];
			r.sort(function () { return Math.random() - .5; });
		}
		else
			r = mix.slice(0, 3);
		return { kind: k, reels: r };
	}

	function slotPay(k, st) {
		return Math.round(st * (SLOT.mult[k] || 0));
	}

	function reels(ts) {
		var sp = shop.spin, el = shop.body.querySelectorAll('.kadr-slot i'), e = ts - sp.t0;
		for (var i = 0; i < el.length; i++) {
			var stop = e > 650 + i * 380, ch = stop ? sp.reels[i] : SLOT.sym[(Math.floor(e / 70) + i * 2) % SLOT.sym.length];
			if (el[i].textContent !== ch)
				el[i].textContent = ch;
			el[i].classList.toggle('k-roll', !stop);
		}
		if (e > 1500) {
			sp.done = true;
			shop.hist = [ sp.win - sp.st ].concat(shop.hist || []).slice(0, 8);
			shop.net = (shop.net || 0) + sp.win - sp.st;
			renderShop();
			setTip(quip('artem', sp.kind, { win: money(sp.win), net: money(sp.win - sp.st), stake: money(sp.st) }));
		}
	}

	function openShop() {
		if (!active() || !gate())
			return;
		closeStats();
		need([ 'hero-timur', 'boss-anus' ]);
		if (!shop)
			buildShop();
		if (!shop.bg) {
			shop.bg = true;
			shop.el.style.backgroundImage = 'url("' + DIR + 'hq-shop.webp' + VQ + '")';
		}
		regen();
		mode('hq', true);
		shop.open = true;
		D.body.classList.add('kadr-shop-open');
		D.body.classList.remove('kadr-palette-open', 'kadr-menu-open');
		setTip(TIPS[shop.tipI]);
		g.cancelAnimationFrame(shop.raf);
		shop.raf = g.requestAnimationFrame(shopLoop);
		if (!raid.seen.shop)
			need([ 'hero-timur' ]).then(function () {
				hint('shop', 'timur', [
					'Здарова, я Тимурчик. Чиню ролтоны, иногда ломаю. Валюта тут одна — головы боссов.',
					'Урон турелей качается по уровням: каждый дороже прошлого, но турели бьют сильнее, а боссы — слабее. Не качаешься — догонят.',
					'Ремонт латает башни и ролтон после боссов. Сами они тоже чинятся, но медленно: три единицы в час. Восстановление можно прокачать до восьми.',
					'Кнопка на турелях даёт их выключать. Скины башен, стволов, снарядов и ролтона — для красоты, а лапша Ролтон — для души.'
				], { modal: true });
			});
	}

	function closeShop() {
		if (!shop || !shop.open)
			return;
		shop.open = false;
		g.cancelAnimationFrame(shop.raf);
		D.body.classList.remove('kadr-shop-open');
	}

	function money(n) {
		return n + ' ' + plural(n, 'голова', 'головы', 'голов');
	}

	function left(ms) {
		var m = Math.max(0, Math.ceil(ms / 6e4));
		return Math.floor(m / 60) + ' ч ' + (m % 60) + ' мин';
	}

	var buying = false, slotRig = null;

	function buy(price, fn, line, id) {
		if (buying)
			return;
		buying = true;
		if (shop)
			shop.el.classList.add('k-busy');
		var go = function () {
			buying = false;
			if (shop)
				shop.el.classList.remove('k-busy');
			var cost = typeof price === 'function' ? price() : price;
			if (cost === null)
				return renderShop();
			if (F && fn.peace)
				return renderShop();
			if (raid.heads < cost) {
				renderShop();
				return setTip('Не хватает голов. Нужно ' + money(cost) + ', а у тебя ' + money(raid.heads) + '.');
			}
			raid.heads -= cost;
			fn();
			save(true);
			if (id)
				logEv('buy', { i: id, p: cost });
			renderShop();
			if (line)
				setTip(typeof line === 'function' ? line() : line);
		};
		(g.KadrSync && g.KadrSync.pull ? g.KadrSync.pull() : Promise.resolve()).then(go, go);
	}

	function dropBosses(cb) {
		if (buying)
			return;
		buying = true;
		if (shop)
			shop.el.classList.add('k-busy');
		var go = function () {
			buying = false;
			if (shop)
				shop.el.classList.remove('k-busy');
			var step = BAL.dropStep();
			if (F || raid.dropAt > now() || step <= 0) {
				renderShop();
				if (cb)
					cb(false);
				return;
			}
			raid.lvlOff = clamp(raid.lvlOff + step, 0, BAL.rawLvl());
			raid.dropAt = now() + COOL;
			save(true);
			renderShop();
			setTip('Откатил боссов на ' + step + '. Теперь ур. ' + (BAL.lvl() + 1) + '.');
			if (cb)
				cb(true);
		};
		(g.KadrSync && g.KadrSync.pull ? g.KadrSync.pull() : Promise.resolve()).then(go, go);
	}

	function doPrestige(cb) {
		if (buying)
			return;
		buying = true;
		if (shop)
			shop.el.classList.add('k-busy');
		var go = function () {
			buying = false;
			if (shop)
				shop.el.classList.remove('k-busy');
			var curLvl = BAL.lvl();
			if (F || curLvl < PRESTIGE_LVL || raid.prestige >= MAXPRESTIGE) {
				renderShop();
				if (cb)
					cb(false);
				return;
			}
			var prevHeads = raid.heads, nextP = raid.prestige + 1;
			raid.prestige = nextP;
			raid.lvlOff = BAL.rawLvl();
			raid.heads = 0;
			raid.dmg = 0;
			raid.regen = 0;
			raid.hp = { t0: 100, t1: 100, r: 100 };
			raid.at = now();
			raid.dropAt = 0;
			save(true);
			logEv('prestige', { p: nextP, l: curLvl, h: prevHeads });
			renderShop();
			setTip('Престиж ' + nextP + '! Башни и головы обнулились, бонусы уже работают.');
			if (cb)
				cb(true);
		};
		(g.KadrSync && g.KadrSync.pull ? g.KadrSync.pull() : Promise.resolve()).then(go, go);
	}

	function peace(fn) {
		fn.peace = true;
		return fn;
	}

	function row(title, sub, btnText, onClick, disabled, extra) {
		var b = E('button', 'kadr-upd-btn' + (disabled ? '' : ' primary'), [ btnText ], { type: 'button' });
		if (disabled)
			b.setAttribute('disabled', '');
		else
			b.addEventListener('click', function (ev) {
				ev.stopPropagation();
				onClick();
			});
		return E('div', 'kadr-opt kadr-shop-row', [ E('span', null, [ E('span', null, [ title ]), sub ? E('small', 'kadr-opt-sub', [ sub ]) : null, extra || null ]), b ]);
	}

	function wallet(b) {
		var state = !built() ? 'Боссы придут, когда достроятся турели' : F ? 'Идёт бой с боссом ' + BOSS[F.type] : raid.next <= now() ? 'Босс у ролтона ждёт: бой начнётся, когда нажмёшь «В бой»' : 'Следующий босс через ' + left(raid.next - now());
		var n = raid.heads - (shop.spin && !shop.spin.done ? shop.spin.win : 0);
		b.appendChild(E('div', 'kadr-shop-wallet', [ E('span', 'kadr-shop-coin'), E('strong', null, [ String(n) ]), E('small', null, [ plural(n, 'голова', 'головы', 'голов') + ' боссов' ]), E('span', 'kadr-shop-state', [ state ]) ]));
	}

	function stash() {
		return [ raid.kol ? 'Колядки' : '', raid.buff ? 'VPN-щит' : '', raid.bd ? 'бэкдор' : '', raid.ins ? 'офшор' : '' ].filter(Boolean);
	}

	function shopSig() {
		return [ shop.mode, !!F, built(), raid.next <= now() ? 0 : left(raid.next - now()), raid.dropAt > now() ? left(raid.dropAt - now()) : 0, JSON.stringify(raid) ].join('|');
	}

	function confirmPrestige() {
		var nextP = raid.prestige + 1;
		if (F || BAL.lvl() < PRESTIGE_LVL || raid.prestige >= MAXPRESTIGE)
			return;
		say('timur', [ {
			t: 'Взять Престиж ' + nextP + '? Боссы сбросятся на ур. 1, головы и прокачка обнулятся. Скины и баффы останутся. Навсегда: урон +' + (nextP * 20) + '%, головы +' + (nextP * 15) + '%.',
			choices: [
				{ label: 'Взять Престиж ' + nextP, value: 'yes', primary: true },
				{ label: 'Отмена', value: 'no', skip: true }
			]
		} ], { modal: true }).then(function (v) {
			if (v === 'yes')
				doPrestige();
		});
	}

	function renderShop() {
		if (!shop)
			return;
		shop.sig = shopSig();
		if (shop.mode === 'shadow')
			return renderShadow();
		var b = shop.body, fighting = !!F, lvl = BAL.lvl();
		b.textContent = '';
		wallet(b);
		var hpBox = E('span', 'kadr-shop-hp');
		[ [ 't0', 'Турель Л' ], [ 't1', 'Турель П' ], [ 'r', 'Ролтон' ] ].forEach(function (p) {
			var v = Math.round(hp(p[0]));
			hpBox.appendChild(E('span', 'kadr-shop-hpi', [ E('em', null, [ p[1] ]), E('span', 'kadr-shop-hpb', [ E('i', v > 60 ? 'ok' : v > 30 ? 'mid' : 'low', [], { style: 'width:' + v + '%' }) ]), E('b', null, [ v + '%' ]) ]));
		});
		var rc = BAL.repairCost(), pMul = 1 + .2 * raid.prestige;
		var curDmg = BAL.turret().toFixed(2).replace(/\.?0+$/, ''), nxtDmg = ((1 + .35 * (raid.dmg + 1)) * pMul).toFixed(2).replace(/\.?0+$/, '');
		if (!fighting && built() && raid.next <= now())
			b.appendChild(E('div', 'kadr-opts kadr-shop-boss', [ row('Босс у ролтона', 'Ждёт, пока не нажмёшь. Можно и позже', 'В бой', function () { closeShop(); go(); }, !canFight()) ]));
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Оборона' ]));
		b.appendChild(E('div', 'kadr-opts', [
			row('Ремонт', fighting ? 'Во время боя чинить нельзя' : rc ? 'Всё до целого за ' + money(rc) : 'Всё целое', rc ? 'Починить · ' + rc : 'Целое', function () {
				buy(function () {
					regen();
					return BAL.repairCost() || null;
				}, peace(function () {
					raid.hp = { t0: 100, t1: 100, r: 100 };
					raid.at = now();
				}), 'Как новенькие. Даже кнопку не нажимал.', 'repair');
			}, fighting || !rc || raid.heads < rc, hpBox),
			raid.dmg < MAXDMG ? row('Урон турелей · ур. ' + raid.dmg, 'Следующий уровень: урон ×' + nxtDmg + ' вместо ×' + curDmg + (raid.prestige ? ' (с Престижем ★' + raid.prestige + ')' : ''), 'Качнуть · ' + BAL.dmgCost(raid.dmg), function () {
				buy(function () { return raid.dmg < MAXDMG ? BAL.dmgCost(raid.dmg) : null; }, peace(function () { raid.dmg++; }), 'Стволы подтянул. Теперь больнее.', 'dmg');
			}, fighting || raid.heads < BAL.dmgCost(raid.dmg)) : row('Урон турелей · максимум', raid.prestige ? 'Итоговый множитель ×' + curDmg + ' (с Престижем ★' + raid.prestige + ')' : 'Сильнее уже некуда', 'Максимум', null, true),
			raid.regen < MAXREGEN ? row('Восстановление · ' + BAL.regen() + ' в час', 'Башни и ролтон сами чинятся на ' + BAL.regen() + ' в час. Следующий уровень: ' + (BAL.regen() + 1) + ' в час', 'Качнуть · ' + BAL.regenCost(raid.regen), function () {
				buy(function () { return raid.regen < MAXREGEN ? BAL.regenCost(raid.regen) : null; }, peace(function () { regen(); raid.regen++; }), 'Подкрутил ремкомплект. Теперь заживает быстрее, сука.', 'regen');
			}, fighting || raid.heads < BAL.regenCost(raid.regen)) : row('Восстановление · максимум', 'Башни и ролтон чинятся на ' + BAL.regen() + ' в час', 'Максимум', null, true),
			raid.sw ? row('Кнопка на турелях', 'Есть: кружок у основания каждой турели', 'Куплено', null, true) : row('Кнопка на турелях', 'Выключать и включать каждую турель', 'Купить · ' + BAL.switchCost, function () {
				buy(function () { return raid.sw ? null : BAL.switchCost; }, function () { raid.sw = true; }, 'Поставил кнопки. Только не жми их во время боя без нужды.', 'sw');
			}, raid.heads < BAL.switchCost)
		]));
		var step = BAL.dropStep(), dropWait = raid.dropAt > now() ? raid.dropAt - now() : 0;
		var dropSub = fighting ? 'Во время боя откатывать нельзя' : dropWait > 0 ? 'Откат на перезарядке, осталось ' + left(dropWait) : lvl <= 0 ? 'Боссы уже на минимальном уровне' : 'Понизить уровень боссов на ' + step + ' (до ур. ' + (lvl - step + 1) + '). Перезарядка 12 ч';
		var dropBtn = dropWait > 0 ? left(dropWait) : lvl <= 0 ? 'Минимум' : 'Откатить · −' + step;
		var nextP = raid.prestige + 1, prMax = raid.prestige >= MAXPRESTIGE, prLock = lvl < PRESTIGE_LVL;
		var prSub = prMax ? 'Достигнут максимальный Престиж: урон +' + (raid.prestige * 20) + '%, головы +' + (raid.prestige * 15) + '%' : (raid.prestige ? 'Сейчас: урон +' + (raid.prestige * 20) + '%, головы +' + (raid.prestige * 15) + '%. ' : '') + 'Престиж ' + nextP + ': урон +' + (nextP * 20) + '%, головы +' + (nextP * 15) + '% навсегда (+20% и +15% за ранг). Сбрасывает уровень боссов, головы и прокачку';
		var prBtn = prMax ? 'Максимум' : prLock ? 'С ур. ' + (PRESTIGE_LVL + 1) : 'Престиж ' + nextP;
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Боссы и престиж' ]));
		b.appendChild(E('div', 'kadr-opts', [
			row('Откат боссов · ур. ' + (lvl + 1), dropSub, dropBtn, function () { dropBosses(); }, fighting || lvl <= 0 || dropWait > 0),
			row(raid.prestige ? 'Престиж · ★' + raid.prestige : 'Престиж', prSub, prBtn, confirmPrestige, fighting || prLock || prMax)
		]));
		var have = stash(), door = E('button', 'kadr-shop-door', [ E('span', 'kadr-shop-ava', [], { style: 'background-image:url("' + DIR + 'hero-artem.webp' + VQ + '")' }), E('span', null, [ E('strong', null, [ 'Теневой магазин Артёма' ]), E('small', null, [ have.length ? 'У тебя: ' + have.join(', ') : 'Колядки, VPN-щит, бэкдор в турели, офшор и автомат 777' ]) ]), E('i', null, [ 'Зайти' ]) ], { type: 'button' });
		door.addEventListener('click', function (ev) {
			ev.stopPropagation();
			openShadow();
		});
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Мимо кассы' ]));
		b.appendChild(door);
		var pvs = [];
		Object.keys(SHOP).forEach(function (kind) {
			b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ SHOP[kind].title ]));
			var grid = E('div', 'kadr-shop-skins');
			SHOP[kind].items.forEach(function (it) {
				var id = kind + ':' + it[0], own = raid.own.indexOf(id) > -1, on = raid.skin[kind] === it[0];
				var pv = E('canvas', 'kadr-shop-pv'), sw = E('span', 'kadr-shop-sw sw-' + kind + '-' + it[0]);
				var tile = E('button', 'kadr-shop-skin' + (on ? ' k-on' : ''), [ pv, sw, E('strong', null, [ it[1] ]), E('small', null, [ on ? 'Стоит' : own ? 'Поставить' : money(it[2]) ]) ], { type: 'button', 'aria-pressed': on ? 'true' : 'false' });
				pvs.push([ kind, it[0], pv, sw ]);
				tile.addEventListener('click', function (ev) {
					ev.stopPropagation();
					if (on)
						return;
					if (own) {
						raid.skin[kind] = it[0];
						save(true);
						renderShop();
						setTip(it[0] === 'rollton' ? 'Ролтон на месте. Главное — не заваривать.' : 'Поставил. Смотрится!');
						return;
					}
					buy(function () { return raid.own.indexOf(id) > -1 ? null : it[2]; }, function () {
						raid.own.push(id);
						raid.skin[kind] = it[0];
					}, 'Купил и сразу поставил. Носи на здоровье.', 'skin:' + id);
				});
				grid.appendChild(tile);
			});
			b.appendChild(grid);
		});
		pvs.forEach(function (q) { preview(q[0], q[1], q[2], q[3]); });
		b.appendChild(E('p', 'kadr-sheet-note', [ 'Побед ' + raid.wins + ' · поражений ' + raid.losses + ' · боссы ур. ' + (lvl + 1) + (raid.prestige ? ' · Престиж ' + raid.prestige : '') + (have.length ? ' · у тебя: ' + have.join(', ') : '') ]));
	}

	function renderShadow() {
		var b = shop.body, fighting = !!F, lvl = BAL.lvl(), bc = BAL.bdCost(lvl), ic = BAL.insCost(), spinning = !!(shop.spin && !shop.spin.done);
		b.textContent = '';
		wallet(b);
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Баффы на бой' ]));
		b.appendChild(E('div', 'kadr-opts', [
			raid.kol ? row('Колядки', 'Есть одна. Жми в бою: босс замерзает на ' + BUFF.freeze + ' с, потом звереет', 'Есть', null, true) : row('Колядки', 'Любой босс замерзает на ' + BUFF.freeze + ' с. После разморозки у него neverloose: урон ×2 на ' + BUFF.nl + ' с', 'Купить · ' + BUFF.kolPrice, function () {
				buy(function () { return raid.kol ? null : BUFF.kolPrice; }, function () { raid.kol = 1; }, function () { return quip('artem', 'kol'); }, 'kol');
			}, raid.heads < BUFF.kolPrice),
			raid.buff ? row('VPN-щит', 'Есть один. Только против РКН', 'Есть', null, true) : row('VPN-щит', 'Только против РКН: ' + BUFF.shield + ' с связь держится. Потом ' + (settings.bugNet ? 'VPN выключен' : 'турели без связи') + ' до конца боя, а у босса neverloose', 'Купить · ' + BUFF.vpnPrice, function () {
				buy(function () { return raid.buff ? null : BUFF.vpnPrice; }, function () { raid.buff = 1; }, function () { return quip('artem', 'vpn'); }, 'vpn');
			}, raid.heads < BUFF.vpnPrice)
		]));
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Услуги на один бой' ]));
		b.appendChild(E('div', 'kadr-opts', [
			raid.bd ? row('Бэкдор в турели', 'Залит. В следующем бою турели бьют ×1,5', 'Есть', null, true) : row('Бэкдор в турели', fighting ? 'Заливается между боями' : 'Следующий бой турели бьют в полтора раза сильнее. Потом бэкдор сам себя стирает', 'Купить · ' + bc, function () {
				buy(function () { return raid.bd ? null : BAL.bdCost(BAL.lvl()); }, peace(function () { raid.bd = 1; }), function () { return quip('artem', 'bd'); }, 'bd');
			}, fighting || raid.heads < bc),
			raid.ins ? row('Офшор', 'Открыт. Проиграешь следующий бой — босс не заберёт ни одной головы', 'Есть', null, true) : row('Офшор', fighting ? 'Открывается между боями' : 'Проиграешь следующий бой — босс не заберёт ни одной головы. Сгорает после боя, даже если победишь. Цена — десятая часть копилки', 'Купить · ' + ic, function () {
				buy(function () { return raid.ins ? null : BAL.insCost(); }, peace(function () { raid.ins = 1; }), function () { return quip('artem', 'ins'); }, 'ins');
			}, fighting || raid.heads < ic)
		]));
		var bet = raid.bet, done = shop.spin && shop.spin.done, broke = raid.heads < bet;
		var bets = E('span', 'kadr-slot-bets', SLOT.bets.map(function (v) {
			var c = E('button', v === bet ? 'k-on' : null, [ String(v) ], { type: 'button', 'aria-pressed': v === bet ? 'true' : 'false', title: 'Ставка ' + money(v) });
			c.disabled = fighting || spinning;
			c.addEventListener('click', function (ev) {
				ev.stopPropagation();
				if (raid.bet === v || F || (shop.spin && !shop.spin.done))
					return;
				raid.bet = v;
				save();
				renderShop();
				if (v >= 25 || v === 1)
					setTip(quip('artem', v === 1 ? 'low' : 'high', { stake: money(v) }));
			});
			return c;
		}));
		var reelsEl = E('span', 'kadr-slot' + (done && shop.spin.kind !== 'miss' ? ' k-' + shop.spin.kind : ''), (spinning ? [ '?', '?', '?' ] : shop.spin ? shop.spin.reels : [ '7', '7', '7' ]).map(function (c) { return E('i', null, [ c ]); }));
		var hist = shop.hist && shop.hist.length ? E('span', 'kadr-slot-hist', [ E('small', null, [ 'За заход ' + (shop.net > 0 ? '+' : shop.net < 0 ? '−' : '') + Math.abs(shop.net) ]) ].concat(shop.hist.map(function (d) { return E('b', d > 0 ? 'k-up' : d < 0 ? 'k-down' : null, [ (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) ]); }))) : null;
		var slot = E('span', null, [ bets, reelsEl, hist ]);
		var sub = fighting ? 'Во время боя автомат не крутится' : broke ? 'Голов меньше, чем ставка ' + bet + ' — выбери поменьше' : 'Ставка ' + money(bet) + '. Три семёрки — ' + slotPay('jack', bet) + ', три одинаковых — ' + slotPay('triple', bet) + ', пара — ' + slotPay('pair', bet);
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Автомат' ]));
		b.appendChild(E('div', 'kadr-opts', [
			row('Автомат 777', sub, 'Крутить · ' + bet, function () {
				if (shop.spin && !shop.spin.done)
					return;
				var st = raid.bet;
				buy(function () { return F || (shop.spin && !shop.spin.done) ? null : st; }, peace(function () {
					var o = roll(), win = slotPay(o.kind, st);
					raid.heads += win;
					logEv('slot', { n: 1, w: win, j: o.kind === 'jack' ? 1 : 0, t3: o.kind === 'triple' ? 1 : 0, st: st }, true);
					if (o.kind === 'jack' || o.kind === 'triple')
						logEv('jack', { j: o.kind, w: win });
					shop.spin = { kind: o.kind, reels: o.reels, win: win, st: st, t0: g.performance.now(), done: false };
				}));
			}, fighting || spinning || broke, slot)
		]));
		var have = stash();
		b.appendChild(E('p', 'kadr-sheet-note', [ have.length ? 'У тебя: ' + have.join(', ') + '. Бэкдор и офшор сгорают после следующего боя' : 'Бэкдор и офшор действуют один следующий бой и сгорают после него' ]));
	}

	function preview(kind, id, cv, sw) {
		var M = g.KadrMeta;
		if (!M || !M.model || !M.colors)
			return;
		var W = 64, H = 58, dpr = Math.min(2, g.devicePixelRatio || 1), tries = 0;
		cv.width = W * dpr;
		cv.height = H * dpr;
		sw.style.display = 'none';
		var c = cv.getContext('2d');
		(function draw() {
			c.setTransform(dpr, 0, 0, dpr, 0, 0);
			c.clearRect(0, 0, W, H);
			var ok = M.ready(), name, sz, kk;
			if (ok && kind === 'tower') {
				name = 'tower-' + id;
				sz = M.size(name);
				kk = Math.min((H - 2) / sz[1], (W - 2) / sz[0]);
				M.model(c, name, W / 2, H - 3, kk, 'base');
				var pv = M.point(name, 'pivot', W / 2, H - 3, kk), gn = 'gun-steel';
				c.save();
				c.translate(pv[0], pv[1]);
				c.rotate(-.3);
				M.model(c, gn, 0, 0, kk, 'pivot');
				c.restore();
			}
			else if (ok && kind === 'gun') {
				name = 'gun-' + id;
				sz = M.size(name);
				kk = Math.min((W - 6) / sz[0], (H - 6) / sz[1]) * .95;
				c.save();
				c.translate(W * .2, H * .64);
				c.rotate(-.36);
				M.model(c, name, 0, 0, kk, 'pivot');
				c.restore();
			}
			else if (kind === 'shot') {
				c.save();
				c.scale(1.5, 1.5);
				M.shot(c, id, W * .48, H * .34, 560, 0, .3);
				c.restore();
			}
			else if (ok) {
				name = id === 'rollton' ? 'router-rollton' : 'router-brick';
				sz = M.size(name);
				kk = Math.min((W - 4) / sz[0], (H - 3) / sz[1]);
				M.model(c, name, W / 2, H - 3, kk, 'base');
			}
			if (!ok && tries++ < 120)
				g.requestAnimationFrame(draw);
		})();
	}

	var NKEY = 'kadr-luci-net', SKEY = 'kadr-luci-stats-url', AKEY = 'kadr-luci-stats-admin', WKEY = 'kadr-luci-news-seen', STATS = 'https://kadr-stats.kadr-luci.workers.dev';
	var VER = (D.documentElement.getAttribute('data-kadr-version') || '').replace(/-r\d+$/, '');
	var RULE = 'Ник от 2 до 16 символов: буквы, цифры, пробел, точка, дефис или подчёркивание. Начинается и кончается буквой или цифрой.';
	var BOSS5 = { anus: [ 'Анусом', 'Анусу' ], kumys: [ 'Кумысником', 'Кумыснику' ], rkn: [ 'командиром РКН', 'командиру РКН' ], spider: [ 'Паучихой', 'Паучихе' ] };
	var ITEM = { kol: 'Колядки', vpn: 'VPN-щит', bd: 'бэкдор в турели', ins: 'офшор', dmg: 'прокачка урона', regen: 'прокачка восстановления', sw: 'кнопка на турелях', repair: 'ремонт' };
	var BUFFN = { kol: 'Колядки', vpn: 'VPN-щит', bd: 'бэкдор', ins: 'офшор' };
	var net = { busy: false, stale: '', timer: 0, nagT: 0, slow: 0, fail: 0, ok: 0, err: '', bugs: [ 0, 0 ], news: [], asking: false, banSaid: false, booted: false, lockAt: 0 };
	var NICK_RE = null;
	try {
		NICK_RE = [ new RegExp('^[\\p{L}\\p{N}](?:[\\p{L}\\p{N} _.\\-]*[\\p{L}\\p{N}])?$', 'u'), new RegExp('\\p{L}', 'u') ];
	}
	catch (e) {}

	function hasNick() {
		return !!(raid.net && raid.net.nick);
	}

	function okNet() {
		return hasNick() && !raid.net.ban;
	}

	function statsUrl() {
		var u = '';
		try {
			u = g.localStorage.getItem(SKEY) || '';
		}
		catch (e) {}
		return (/^https?:\/\/\S+$/.test(u) ? u : STATS).replace(/\/+$/, '');
	}

	function nq() {
		try {
			var o = JSON.parse(g.localStorage.getItem(NKEY));
			return o && Array.isArray(o.q) ? o : { q: [] };
		}
		catch (e) {
			return { q: [] };
		}
	}

	function nqSave(o) {
		try {
			g.localStorage.setItem(NKEY, JSON.stringify(o));
		}
		catch (e) {}
	}

	function uid() {
		return (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + now().toString(36)).replace(/[^a-z0-9]/g, '').slice(0, 20);
	}

	function logEv(k, d, quiet) {
		var o = nq();
		if (k === 'slot' || k === 'bugs') {
			for (var i = o.q.length - 1; i >= 0; i--) {
				var e = o.q[i];
				if (e.k === k && !e.f) {
					Object.keys(d).forEach(function (x) { e.d[x] = (+e.d[x] || 0) + d[x]; });
					nqSave(o);
					return;
				}
			}
		}
		o.q.push({ u: uid(), t: now(), k: k, d: d });
		if (o.q.length > 400)
			o.q.splice(0, o.q.length - 400);
		nqSave(o);
		if (!quiet)
			flushSoon(k === 'fight' ? 800 : 3000);
	}

	function kill(sq) {
		if (settings.bugVerse)
			net.bugs[sq ? 0 : 1]++;
	}

	function commitBugs() {
		var b = net.bugs;
		if (!b[0] && !b[1])
			return;
		net.bugs = [ 0, 0 ];
		logEv('bugs', { sq: b[0], sh: b[1] }, true);
	}

	function api(method, path, body, auth, ms, hx) {
		var ctl = g.AbortController ? new g.AbortController() : null, h = Object.assign({}, hx || {});
		var t = ctl ? g.setTimeout(function () { ctl.abort(); }, ms || 12000) : 0;
		if (body !== undefined)
			h['Content-Type'] = 'application/json';
		if (auth)
			h.Authorization = 'Bearer ' + auth;
		return g.fetch(statsUrl() + path, { method: method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl ? ctl.signal : undefined, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) {
			g.clearTimeout(t);
			return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j || {} }; });
		}, function () {
			g.clearTimeout(t);
			return { s: 0, j: {} };
		});
	}

	function errText(r) {
		return r.s === 429 && r.j.error !== 'wait' ? 'Слишком часто, подожди минуту' : r.s ? (r.j.msg || 'Ошибка сервера ' + r.s) : 'Сервер статистики не отвечает';
	}

	function flushSoon(ms) {
		g.clearTimeout(net.timer);
		net.timer = g.setTimeout(flush, ms || 3000);
	}

	function backoff() {
		return Math.min(6e5, 5000 * Math.pow(2, Math.min(7, net.fail)));
	}

	function netLock() {
		try {
			var t = +g.localStorage.getItem(NKEY + '-lock') || 0;
			if (t && t !== net.lockAt && now() - t < 15000)
				return false;
			net.lockAt = now();
			g.localStorage.setItem(NKEY + '-lock', String(net.lockAt));
		}
		catch (e) {}
		return true;
	}

	function netUnlock() {
		try {
			if (+g.localStorage.getItem(NKEY + '-lock') === net.lockAt)
				g.localStorage.removeItem(NKEY + '-lock');
		}
		catch (e) {}
	}

	function snap() {
		return { h: raid.heads, l: BAL.lvl(), w: raid.wins, lo: raid.losses, pr: raid.prestige, m: settings.bugMode === 'hard' ? 'hard' : 'normal', v: VER };
	}

	function flush() {
		g.clearTimeout(net.timer);
		var n = raid.net;
		if (net.busy || !settings.bugVerse || !n || !n.nick)
			return Promise.resolve(false);
		if (!n.id)
			return n.pend && !n.taken ? enroll().then(function () { return raid.net && raid.net.id ? flush() : false; }) : Promise.resolve(false);
		if (net.stale === n.tok && !freshTok())
			return Promise.resolve(false);
		if (!netLock()) {
			flushSoon(8000);
			return Promise.resolve(false);
		}
		net.busy = true;
		commitBugs();
		var o = nq(), batch = o.q.slice(0, 50);
		batch.forEach(function (e) { e.f = 1; });
		nqSave(o);
		return api('POST', '/v1/sync', { snap: snap(), ev: batch.map(function (e) { return { u: e.u, t: e.t, k: e.k, d: e.d }; }), ack: n.cmd || 0 }, n.id + '.' + n.tok).then(function (r) {
			net.busy = false;
			netUnlock();
			var o2 = nq(), acc = r.s === 200 && r.j.ok && Array.isArray(r.j.acc) ? r.j.acc : [];
			o2.q = o2.q.filter(function (e) { return acc.indexOf(e.u) < 0; });
			o2.q.forEach(function (e) { delete e.f; });
			nqSave(o2);
			if (r.s === 200 && r.j.ok) {
				net.fail = 0;
				net.slow = 0;
				net.ok = now();
				net.err = '';
				applySync(r.j);
				if (o2.q.length && acc.length)
					flushSoon(2500);
				return acc.length > 0;
			}
			if ((r.s === 401 || (r.s === 403 && r.j.error === 'auth')) && raid.net && raid.net.id === n.id) {
				if (r.s === 401 && r.j.error !== 'auth') {
					forget();
					return false;
				}
				if (freshTok() || raid.net.tok !== n.tok) {
					flushSoon(800);
					return false;
				}
				net.stale = n.tok;
				net.err = 'пропуск этого браузера устарел, его сменили на другом устройстве. Новый подтянется с роутера в течение минуты, или обнови страницу';
				return false;
			}
			if (r.s === 429 && r.j && r.j.error === 'slow' && !net.slow) {
				net.slow = 1;
				flushSoon(3000);
				return false;
			}
			net.slow = 0;
			net.fail++;
			net.err = errText(r);
			flushSoon(backoff());
			return false;
		});
	}

	function enroll() {
		var n = raid.net;
		net.busy = true;
		return api('POST', '/v1/register', { nick: n.nick }).then(function (r) {
			net.busy = false;
			if (!raid.net || raid.net.nick !== n.nick || raid.net.id)
				return;
			if (r.s === 200 && r.j.id) {
				raid.net = { id: r.j.id, tok: r.j.tok, nick: r.j.nick, cmd: 0 };
				net.fail = 0;
				net.err = '';
				save(true);
				refresh();
				return;
			}
			if (r.s === 409 || r.s === 400) {
				raid.net.taken = 1;
				save(true);
				nagNick();
				return;
			}
			net.fail++;
			net.err = errText(r);
			flushSoon(backoff());
		});
	}

	function forget() {
		var old = raid.net && raid.net.nick;
		raid.net = { nick: '', old: old || '', gone: 1, cmd: 0 };
		save(true);
		refresh();
		nagNick();
	}

	function applySync(j) {
		var n = raid.net, dirty = false;
		if (!n)
			return;
		if (j.me) {
			if (j.me.nick && j.me.nick !== n.nick) {
				n.nick = j.me.nick;
				dirty = true;
			}
			if ((j.me.badge || '') !== (n.badge || '')) {
				n.badge = j.me.badge || '';
				dirty = true;
			}
		}
		var ban = j.ban ? String(j.ban.r || '') || 'без объяснений' : '';
		if (ban !== (n.ban || '')) {
			n.ban = ban;
			net.banSaid = false;
			dirty = true;
		}
		var ap = j.ban && j.ban.ap || null;
		if (JSON.stringify(ap) !== JSON.stringify(net.ap || null)) {
			net.ap = ap;
			if (!dirty && stv && stv.open && stv.tab === 'me' && !stv.view)
				renderStats(true);
		}
		net.news = Array.isArray(j.news) ? j.news : [];
		if (dirty) {
			save(true);
			refresh();
		}
		if (Array.isArray(j.cmds) && j.cmds.length && !F)
			runCmds(j.cmds);
		statsButton();
		banSay();
		newsSay();
	}

	function runCmds(list) {
		var lines = [];
		list.forEach(function (c) {
			var n = raid.net;
			if (!c || !n || !(c.id > (n.cmd || 0)))
				return;
			var d = c.d || {}, by = String(d.by || 'Администрация');
			if (c.k === 'heads') {
				var v = Math.round(+d.n || 0);
				raid.heads = Math.max(0, raid.heads + v);
				lines.push(by + ': ' + (v > 0 ? '+' : '−') + money(Math.abs(v)) + (v > 0 ? ' в копилку' : ' из копилки') + (d.why ? '. ' + String(d.why).replace(/[.!?]$/, '') + '.' : '.'));
			}
			else if (c.k === 'buff') {
				var key = { kol: 'kol', vpn: 'buff', bd: 'bd', ins: 'ins' }[d.b];
				if (key) {
					raid[key] = 1;
					lines.push(by + ': тебе в подарок ' + (ITEM[d.b] || d.b) + '.');
				}
			}
			else if (c.k === 'wipe') {
				var keep = raid.net, seen = raid.seen;
				raid = fresh();
				raid.net = keep;
				raid.seen = seen;
				lines.push(by + ': твой прогресс обнулён. Головы, прокачка и скины — всё с нуля.');
			}
			else if (c.k === 'msg' && d.text)
				lines.push(by + ': ' + String(d.text));
			raid.net.cmd = c.id;
		});
		save(true);
		refresh();
		flushSoon(1500);
		if (lines.length)
			need([ 'hero-ilkin' ]).then(function () {
				say('ilkin', [ 'Тебе весточка от администрации.' ].concat(lines), { modal: true });
			});
	}

	function banSay(force) {
		var b = raid.net && raid.net.ban;
		if (!b || (net.banSaid && !force) || (!force && (dlg || F)))
			return;
		net.banSaid = true;
		need([ 'hero-ilkin' ]).then(function () {
			say('ilkin', [ 'Тебя забанили. Причина: ' + b.replace(/[.!?]+$/, '') + '.', 'Боссы и штаб для тебя закрыты, пока не разбанят. Статистику смотреть можно — кнопка с кубком в шапке.', 'Не согласен — напиши апелляцию там же, во вкладке «Я». Админы прочитают и ответят через меня.' ], { modal: true });
		});
	}

	function seenNews() {
		try {
			return +g.localStorage.getItem(WKEY) || 0;
		}
		catch (e) {
			return 0;
		}
	}

	function markNews(list) {
		var top = (list || []).reduce(function (m, n) { return Math.max(m, +n.id || 0); }, 0);
		if (top > seenNews()) {
			try {
				g.localStorage.setItem(WKEY, String(top));
			}
			catch (e) {}
		}
		statsButton();
	}

	function unseenNews() {
		var s = seenNews();
		return net.news.some(function (n) { return +n.id > s; });
	}

	function newsSay() {
		if (dlg || F || net.asking)
			return;
		var s = seenNews(), fresh2 = net.news.filter(function (n) { return +n.id > s; });
		if (!fresh2.length)
			return;
		markNews(fresh2);
		need([ 'hero-ilkin' ]).then(function () {
			say('ilkin', fresh2.slice(0, 3).reverse().map(function (n) { return 'Объявление: ' + n.text; }), { top: true, auto: 4200 });
		});
	}

	function nickBad(v) {
		var n = Array.from(v).length;
		if (n < 2 || n > 16)
			return RULE;
		if (NICK_RE ? !(NICK_RE[0].test(v) && NICK_RE[1].test(v)) : /[<>"'`\\\/@#$%^&*()+=\[\]{}|;:,?!~]/.test(v))
			return RULE;
		return null;
	}

	function claim(v) {
		v = String(v || '').replace(/\s+/g, ' ').trim();
		var bad = nickBad(v);
		if (bad)
			return Promise.resolve(bad);
		return api('POST', '/v1/register', { nick: v }, null, 9000).then(function (r) {
			if (r.s === 200 && r.j.id) {
				raid.net = { id: r.j.id, tok: r.j.tok, nick: r.j.nick, cmd: 0 };
				net.err = '';
				net.fail = 0;
				save(true);
				refresh();
				flushSoon(600);
				return null;
			}
			if (r.s === 409)
				return 'Ник «' + v + '» уже занят. Давай другой.';
			if (r.s === 400)
				return r.j.msg ? r.j.msg.replace(/[.]?$/, '.') : RULE;
			raid.net = { nick: v, pend: 1, cmd: 0 };
			net.why = r.s === 403 ? 'closed' : r.s === 429 ? 'slow' : '';
			net.err = errText(r);
			save(true);
			refresh();
			return null;
		});
	}

	function nickDone() {
		var n = raid.net || {};
		if (n.id)
			return 'Записал, ' + n.nick + '. Теперь ты в общей статистике: кнопка с кубком в шапке.';
		if (net.why === 'closed')
			return 'Записал, ' + n.nick + '. Админы сейчас закрыли запись в статистику, внесу тебя, как откроют. Играть можно уже сейчас.';
		if (net.why === 'slow')
			return 'Записал, ' + n.nick + '. С твоего адреса сегодня уже толпа новичков, внесу тебя чуть позже. Играть можно уже сейчас.';
		return 'Записал, ' + n.nick + '. Сервер статистики сейчас не отвечает, внесу тебя, как только оживёт.';
	}

	function askNick(lead, why) {
		var n = raid.net || {}, lines = (lead || []).slice();
		lines.push({ t: why || 'Как тебя звать? Ник пойдёт в общую статистику метавселенной: кто кого завалил, кто сколько жуков раздавил. Его увидят все.', input: { ph: 'Твой ник', max: 16, value: n.taken || n.gone ? '' : n.nick || '', check: claim }, choices: [ { label: 'Это я', sub: 'Сменить ник потом сможет только администрация', value: 'ok', primary: true } ] });
		return need([ 'hero-ilkin', 'hq' ]).then(function () {
			return say('ilkin', lines, { modal: true, hq: true, cancel: true });
		}).then(function (r) {
			return !!(r && r.v === 'ok' && hasNick() && !raid.net.taken);
		});
	}

	function nagNick(force) {
		var n = raid.net;
		if (net.asking || !settings.bugVerse || (hasNick() && !n.taken))
			return;
		if (!force && (dlg || F || (shop && shop.open) || (stv && stv.open) || D.visibilityState !== 'visible')) {
			g.clearTimeout(net.nagT);
			net.nagT = g.setTimeout(nagNick, 6000);
			return;
		}
		net.asking = true;
		var why = n && n.taken ? 'Пока сервер статистики лежал, ник «' + n.nick + '» кто-то занял. Придумай другой.' : n && n.gone ? 'Твой профиль в статистике удалила администрация. Представься заново.' : null;
		askNick(why ? null : [ 'Стоять! В метавселенной теперь общая статистика: кто кого завалил, кто сколько жуков раздавил. Без ника дальше не пущу.' ], why).then(function (ok) {
			net.asking = false;
			if (ok)
				say('ilkin', [ nickDone() ], { modal: true });
			refresh();
		});
	}

	function gate() {
		if (!hasNick()) {
			nagNick(true);
			return false;
		}
		if (raid.net.ban) {
			banSay(true);
			return false;
		}
		return true;
	}

	function netBoot() {
		if (!settings.bugVerse)
			return;
		if (!net.booted) {
			net.booted = true;
			var o = nq();
			o.q.forEach(function (e) { delete e.f; });
			nqSave(o);
			g.setInterval(function () {
				if (settings.bugVerse && D.visibilityState === 'visible')
					flush();
			}, 3e5);
			g.setInterval(commitBugs, 3e4);
			D.addEventListener('visibilitychange', function () {
				if (D.visibilityState === 'hidden')
					commitBugs();
				else if (settings.bugVerse && now() - net.ok > 6e4)
					flushSoon(1500);
			});
			g.addEventListener('pagehide', commitBugs);
			flushSoon(2500);
		}
		if (!hasNick() || raid.net.taken) {
			g.clearTimeout(net.nagT);
			net.nagT = g.setTimeout(nagNick, 2500);
		}
	}

	function fmt(n) {
		n = Math.round(+n || 0);
		return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
	}

	function ago(t) {
		var s = Math.max(0, (now() - t) / 1000);
		if (s < 60)
			return 'только что';
		if (s < 3600)
			return Math.floor(s / 60) + ' мин назад';
		if (s < 86400)
			return Math.floor(s / 3600) + ' ч назад';
		if (s < 7 * 86400)
			return Math.floor(s / 86400) + ' дн назад';
		return day(t);
	}

	function day(t) {
		var d = new Date(t), p = function (x) { return (x < 10 ? '0' : '') + x; };
		return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear();
	}

	function item(i) {
		var m = /^skin:([a-z]+):([a-z]+)$/.exec(i || '');
		if (m && SHOP[m[1]]) {
			var it = SHOP[m[1]].items.filter(function (x) { return x[0] === m[2]; })[0];
			return 'скин «' + (it ? it[1] : m[2]) + '»';
		}
		return ITEM[i] || i;
	}

	function used(u) {
		return u && u.length ? ' · в ход пошли: ' + u.map(function (k) { return BUFFN[k] || k; }).join(', ') : '';
	}

	function feedText(e) {
		var d = e.d || {}, B;
		switch (e.k) {
		case 'join':
			return [ 'join', 'теперь в метавселенной' ];
		case 'fight':
			B = BOSS5[d.b] || [ 'боссом', 'боссу' ];
			if (d.w)
				return [ 'win', '— победа над ' + B[0] + ' ур. ' + ((+d.l || 0) + 1) + ' · +' + money(+d.h || 0) + (d.x === 'kol' ? ' и Колядки с босса' : d.x === 'vpn' ? ' и VPN-щит с босса' : d.x === 'spare' && d.s ? ' и ещё ' + d.s + ' из заначки' : '') + used(d.u) ];
			return [ 'loss', '— слив ' + B[1] + ' ур. ' + ((+d.l || 0) + 1) + (d.h ? ' · −' + money(-d.h) : d.u && d.u.indexOf('ins') > -1 ? ' · офшор спас все головы' : '') + used(d.u) ];
		case 'buy':
			return [ 'buy', '— покупка: ' + item(d.i) + (d.p ? ' за ' + money(d.p) : '') ];
		case 'jack':
			return [ 'jack', (d.j === 'jack' ? '— джекпот 777 в автомате' : '— три в ряд в автомате') + ' · +' + money(+d.w || 0) ];
		case 'mile':
			return [ 'mile', '— уже ' + fmt(d.n) + ' ' + plural(+d.n || 0, 'жук', 'жука', 'жуков') + ' на счету' ];
		case 'prestige':
			return [ 'prestige', '— взял Престиж ' + (+d.p || 1) + ' на ур. ' + ((+d.l || 0) + 1) ];
		}
		return null;
	}

	var stv = null, sbtn = null;
	var TOPS = [ [ 'heads', 'Головы' ], [ 'wins', 'Боссы' ], [ 'bugs', 'Жуки' ], [ 'lvl', 'Уровень' ], [ 'slot', 'Автомат' ], [ 'best', 'Рекорд' ] ];
	var ACTN = { ban: 'бан', unban: 'разбан', appeal: 'апелляция', rename: 'смена ника', reset: 'сброс статистики', wipe: 'обнуление прогресса', heads: 'головы', buff: 'бафф', msg: 'сообщение', badge: 'значок', note: 'заметка', clear: 'снят флаг', hide: 'скрыта запись', unhide: 'возвращена запись', news: 'объявление', unnews: 'снято объявление', delete: 'удаление игрока', gift: 'подарок всем', reg: 'регистрация', season: 'новый сезон', modadd: 'новый модератор', moddel: 'отозван модератор' };

	function statsButton() {
		var want = !!settings.bugVerse;
		if (want && !sbtn) {
			var pal = D.querySelector('.kadr-palette-btn');
			if (!pal)
				return;
			sbtn = E('button', 'kadr-ibtn kadr-stats-btn', [], { type: 'button', title: 'Статистика метавселенной', 'aria-label': 'Статистика метавселенной', 'aria-haspopup': 'dialog' });
			sbtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5h8v5.2a4 4 0 0 1-8 0Z"/><path d="M8 6.5H5.2c0 2.5 1.2 4 3.2 4.3M16 6.5h2.8c0 2.5-1.2 4-3.2 4.3"/><path d="M12 13.7V17M8.5 20h7M10 17h4"/></svg>';
			sbtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				if (stv && stv.open)
					closeStats();
				else
					openStats();
			});
			pal.parentNode.insertBefore(sbtn, hbtn && hbtn.parentNode === pal.parentNode ? hbtn : pal);
		}
		else if (!want && sbtn) {
			closeStats();
			sbtn.remove();
			sbtn = null;
		}
		if (sbtn)
			sbtn.classList.toggle('k-news', unseenNews());
	}

	function buildStats() {
		var close = E('button', 'kadr-ibtn kadr-close', [], { type: 'button', 'aria-label': 'Закрыть' });
		var back = E('button', 'kadr-stats-back', [ 'Назад' ], { type: 'button' });
		var title = E('strong', null, [ 'Статистика' ]), tabs = E('div', 'kadr-stats-tabs', [], { role: 'tablist' }), body = E('div', 'kadr-stats-body');
		var panel = E('div', 'kadr-shop-panel kadr-stats-panel', [ E('div', 'kadr-sheet-head', [ back, title, close ]), tabs, body ]);
		var inner = E('div', 'kadr-shop-in', [ panel ]);
		var el = E('div', 'kadr-stats', [ inner ], { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Статистика метавселенной' });
		el.style.backgroundImage = 'url("' + DIR + 'hq-shop.webp' + VQ + '")';
		close.addEventListener('click', function (ev) {
			ev.stopPropagation();
			closeStats();
		});
		back.addEventListener('click', function (ev) {
			ev.stopPropagation();
			goBack();
		});
		el.addEventListener('click', function (ev) {
			ev.stopPropagation();
			if (ev.target === el || ev.target === inner)
				closeStats();
		});
		D.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape' && stv && stv.open && !dlg) {
				ev.preventDefault();
				goBack(true);
			}
		});
		D.body.appendChild(el);
		stv = { el: el, inner: inner, body: body, tabs: tabs, title: title, back: back, tab: 'top', by: 'heads', view: null, open: false, cache: {}, token: 0, role: null, sec: 'players', apst: 'open', q: '', sort: 'seen', pid: null, flash: '' };
	}

	function goBack(esc) {
		if (stv.view)
			stv.view = null;
		else if (stv.tab === 'admin' && stv.pid)
			stv.pid = null;
		else if (esc)
			return closeStats();
		renderStats();
	}

	function openStats(tab) {
		if (!stv)
			buildStats();
		if (shop && shop.open)
			closeShop();
		if (tab)
			stv.tab = tab;
		stv.view = null;
		stv.open = true;
		stv.cache = {};
		D.body.classList.add('kadr-stats-open');
		D.body.classList.remove('kadr-palette-open', 'kadr-menu-open');
		renderStats();
		flush().then(function (sent) {
			if (sent && stv.open && !stv.view && stv.tab !== 'admin') {
				stv.cache = {};
				renderStats(true);
			}
		});
	}

	function closeStats() {
		if (!stv || !stv.open)
			return;
		stv.open = false;
		D.body.classList.remove('kadr-stats-open');
	}

	function adminKey() {
		try {
			return g.localStorage.getItem(AKEY) || '';
		}
		catch (e) {
			return '';
		}
	}

	function setAdminKey(k) {
		try {
			if (k)
				g.localStorage.setItem(AKEY, k);
			else
				g.localStorage.removeItem(AKEY);
		}
		catch (e) {}
	}

	function adm(method, path, body) {
		var n = raid.net, hx = path === 'me' && n && n.id && n.tok ? { 'X-Kadr-Me': n.id + '.' + n.tok } : null;
		return api(method, '/v1/admin/' + path, body, adminKey(), 0, hx).then(function (r) {
			if (r.s === 401) {
				setAdminKey('');
				if (stv)
					stv.role = null;
			}
			return r;
		});
	}

	function renderStats(keep) {
		if (!stv)
			return;
		var tabs = [ [ 'top', 'Рейтинг' ], [ 'feed', 'Лента' ], [ 'sum', 'Всего' ], [ 'me', 'Я' ] ];
		if (adminKey() || stv.tab === 'admin')
			tabs.push([ 'admin', 'Админка' ]);
		stv.tabs.textContent = '';
		tabs.forEach(function (t) {
			var b = E('button', null, [ t[1] ], { type: 'button', role: 'tab', 'aria-selected': !stv.view && stv.tab === t[0] ? 'true' : 'false' });
			b.addEventListener('click', function (ev) {
				ev.stopPropagation();
				stv.tab = t[0];
				stv.view = null;
				renderStats();
			});
			stv.tabs.appendChild(b);
		});
		stv.back.hidden = !(stv.view || (stv.tab === 'admin' && stv.pid));
		stv.title.textContent = stv.view ? 'Игрок' : stv.tab === 'admin' ? 'Админка' : 'Статистика';
		stv.token++;
		var b = stv.body, y = stv.inner.scrollTop;
		b.textContent = '';
		if (stv.flash) {
			b.appendChild(E('div', 'kadr-stats-box k-ok', [ stv.flash ]));
			stv.flash = '';
		}
		if (stv.view)
			viewPlayer(b, stv.view);
		else
			({ top: viewTop, feed: viewFeed, sum: viewSum, me: viewMe, admin: viewAdmin })[stv.tab](b);
		stv.inner.scrollTop = keep ? y : 0;
	}

	function fetchTo(b, path, fill, opt) {
		opt = opt || {};
		var token = stv.token, c = stv.cache[path];
		if (c && !opt.fresh && now() - c.at < 20000)
			return fill(c.j);
		var wait = E('p', 'kadr-stats-wait', [ 'Гружу…' ]);
		b.appendChild(wait);
		(opt.admin ? adm('GET', path) : api('GET', path)).then(function (r) {
			if (!stv || stv.token !== token)
				return;
			wait.remove();
			if (r.s === 200) {
				if (!opt.admin)
					stv.cache[path] = { at: now(), j: r.j };
				return fill(r.j);
			}
			if (opt.admin && r.s === 401)
				return renderStats();
			if (opt.fail && opt.fail(r) !== false)
				return;
			b.appendChild(box(r.s ? errText(r) : 'Сервер статистики не отвечает. Если ты в России, Cloudflare могут резать: попробуй через VPN.', 'Ещё раз', function () { stv.cache = {}; renderStats(true); }, 'bad'));
		});
	}

	function box(text, btn, fn, cls) {
		var b = btn ? E('button', 'kadr-upd-btn primary', [ btn ], { type: 'button' }) : null;
		if (b)
			b.addEventListener('click', function (ev) {
				ev.stopPropagation();
				fn();
			});
		return E('div', 'kadr-stats-box' + (cls ? ' k-' + cls : ''), [ E('div', null, [ text ]), b ]);
	}

	function empty(t) {
		return E('p', 'kadr-stats-empty', [ t ]);
	}

	function chips(list, cur, fn) {
		var row2 = E('div', 'kadr-stats-chips');
		list.forEach(function (c) {
			var b = E('button', null, [ c[1] ], { type: 'button', 'aria-pressed': c[0] === cur ? 'true' : 'false' });
			b.addEventListener('click', function (ev) {
				ev.stopPropagation();
				fn(c[0]);
			});
			row2.appendChild(b);
		});
		return row2;
	}

	function group(b, title, tiles) {
		b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ title ]));
		b.appendChild(E('div', 'kadr-stats-tiles', tiles.map(function (t) { return E('div', 'kadr-stats-tile', [ E('strong', null, [ t[0] ]), E('small', null, [ t[1] ]) ]); })));
	}

	function tile(n, a, b2, c) {
		return [ fmt(n), plural(+n || 0, a, b2, c) ];
	}

	function nickEl(r, cls) {
		return E('strong', cls || null, [ E('span', 'kadr-stats-n', [ r.n ]), r.pr > 0 ? E('em', 'kadr-stats-pr', [ '★' + r.pr ], { title: 'Престиж ' + r.pr }) : null, r.b ? E('em', 'kadr-stats-badge', [ r.b ]) : null ]);
	}

	function metric(r, by) {
		switch (by) {
		case 'wins':
			return [ fmt(r.w), plural(r.w, 'победа', 'победы', 'побед') ];
		case 'bugs':
			return [ fmt(r.bg + r.sh), plural(r.bg + r.sh, 'жук', 'жука', 'жуков') ];
		case 'lvl':
			return [ (r.pr > 0 ? '★' + r.pr + ' · ' : '') + 'ур. ' + (r.lvl + 1), 'боссов' ];
		case 'slot':
			return [ fmt(r.j), plural(r.j, 'джекпот', 'джекпота', 'джекпотов') ];
		case 'best':
			return [ '+' + fmt(r.best), 'за бой' ];
		}
		return [ fmt(r.h), plural(r.h, 'голова', 'головы', 'голов') ];
	}

	function prow(rank, r, by) {
		var v = metric(r, by), me = !!(raid.net && raid.net.id === r.id);
		var sub2 = 'Побед ' + fmt(r.w) + ' · сливов ' + fmt(r.lo) + ' · жуков ' + fmt(r.bg + r.sh) + ' · ' + ago(r.s);
		var b = E('button', 'kadr-stats-row' + (me ? ' k-me' : '') + (rank < 4 ? ' k-r' + rank : ''), [ E('b', 'kadr-stats-rank', [ String(rank) ]), E('span', 'kadr-stats-who', [ nickEl(r), E('small', null, [ sub2 ]) ]), E('span', 'kadr-stats-val', [ E('strong', null, [ v[0] ]), E('small', null, [ v[1] ]) ]) ], { type: 'button' });
		b.addEventListener('click', function (ev) {
			ev.stopPropagation();
			stv.view = r.id;
			renderStats();
		});
		return b;
	}

	function viewTop(b) {
		b.appendChild(chips(TOPS, stv.by, function (v) {
			stv.by = v;
			renderStats(true);
		}));
		var list = E('div', 'kadr-stats-list');
		b.appendChild(list);
		fetchTo(list, '/v1/top?by=' + stv.by + '&lim=50', function (j) {
			if (!j.rows.length)
				return list.appendChild(empty('Пока никого. Будь первым.'));
			j.rows.forEach(function (r, i) { list.appendChild(prow(i + 1, r, j.by)); });
			b.appendChild(E('p', 'kadr-sheet-note', [ 'Игроков в статистике: ' + fmt(j.total) + '. Головы в рейтинге считаются по боям и покупкам, а не по тому, что написано в браузере.' ]));
		});
	}

	function newsCard(n) {
		return E('div', 'kadr-stats-ev kadr-stats-news', [ E('span', 'kadr-stats-ico'), E('span', null, [ E('b', null, [ 'Объявление. ' ]), n.text, E('small', null, [ ago(n.t) ]) ]) ]);
	}

	function evRow(e, link) {
		var t = feedText(e);
		if (!t)
			return null;
		var nick = link ? E('button', 'kadr-stats-nick', [ e.n ], { type: 'button' }) : E('b', null, [ e.n ]);
		if (link)
			nick.addEventListener('click', function (ev) {
				ev.stopPropagation();
				stv.view = e.p;
				renderStats();
			});
		return E('div', 'kadr-stats-ev k-' + t[0], [ E('span', 'kadr-stats-ico'), E('span', null, [ nick, ' ' + t[1], E('small', null, [ ago(e.t) ]) ]) ]);
	}

	function viewFeed(b) {
		var list = E('div', 'kadr-stats-feed');
		b.appendChild(list);
		var more = function (before) {
			fetchTo(list, '/v1/feed?lim=30' + (before ? '&before=' + before : ''), function (j) {
				if (!before) {
					(j.news || []).forEach(function (n) { list.appendChild(newsCard(n)); });
					markNews(j.news);
					if (!j.rows.length)
						list.appendChild(empty('Лента пустая. Завали кого-нибудь.'));
				}
				j.rows.forEach(function (e) {
					var r = evRow(e, true);
					if (r)
						list.appendChild(r);
				});
				if (j.rows.length === 30) {
					var m = E('button', 'kadr-upd-btn kadr-stats-more', [ 'Показать ещё' ], { type: 'button' });
					m.addEventListener('click', function (ev) {
						ev.stopPropagation();
						m.remove();
						more(j.rows[29].id);
					});
					list.appendChild(m);
				}
			});
		};
		more(0);
	}

	function viewSum(b) {
		fetchTo(b, '/v1/sum', function (j) {
			(j.news || []).forEach(function (n) { b.appendChild(newsCard(n)); });
			markNews(j.news);
			group(b, 'Игроки', [ tile(j.players, 'игрок', 'игрока', 'игроков'), [ fmt(j.day), 'заходили за сутки' ], [ fmt(j.week), 'за неделю' ], [ fmt(j.hard), 'на хардкоре' ] ]);
			group(b, 'Боссы', [ tile(j.wins, 'победа', 'победы', 'побед'), tile(j.losses, 'слив', 'слива', 'сливов'), [ fmt(j.anus), 'Анус' ], [ fmt(j.kumys), 'Кумысник' ], [ fmt(j.rkn), 'Командир РКН' ], [ fmt(j.spider), 'Паучиха' ] ]);
			group(b, 'Головы', [ [ fmt(j.earned), 'добыто в боях' ], [ fmt(j.lost), 'отдано боссам' ], [ fmt(j.spent), 'потрачено в штабе' ], [ fmt(j.heads), 'на руках у всех' ] ]);
			group(b, 'Жуки', [ [ fmt(j.bugs), 'раздавлено руками' ], [ fmt(j.shot), 'сбито турелями' ] ]);
			group(b, 'Автомат 777', [ tile(j.spins, 'прокрут', 'прокрута', 'прокрутов'), tile(j.jacks, 'джекпот', 'джекпота', 'джекпотов'), [ fmt(j.triples), 'три в ряд' ], [ fmt(Math.abs(j.slot)), j.slot > 0 ? 'автомат проиграл' : 'наварил автомат' ] ]);
			if (j.top) {
				var rec = E('button', 'kadr-stats-row k-r1', [ E('b', 'kadr-stats-rank', [ '★' ]), E('span', 'kadr-stats-who', [ E('strong', null, [ E('span', 'kadr-stats-n', [ j.top.n ]) ]), E('small', null, [ 'Рекорд: больше всех голов за один бой' ]) ]), E('span', 'kadr-stats-val', [ E('strong', null, [ '+' + fmt(j.top.best) ]), E('small', null, [ 'за бой' ]) ]) ], { type: 'button' });
				rec.addEventListener('click', function (ev) {
					ev.stopPropagation();
					stv.view = j.top.id;
					renderStats();
				});
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Рекорд' ]));
				b.appendChild(E('div', 'kadr-stats-list', [ rec ]));
			}
		});
	}

	function profile(b, j) {
		var p = j.p, sl = p.sl || 0;
		b.appendChild(E('div', 'kadr-stats-hero', [ nickEl(p), E('small', null, [ (j.rank ? 'Место ' + j.rank + ' по головам · ' : '') + (p.m === 'hard' ? 'хардкор' : 'нормальная сложность') + ' · с нами с ' + day(p.c) + ' · был ' + ago(p.s) ]) ]));
		var piggy = [ tile(p.h, 'голова', 'головы', 'голов'), [ 'ур. ' + (p.lvl + 1), 'уровень боссов' ], [ '+' + fmt(p.best), 'рекорд за бой' ], tile(p.buys, 'покупка', 'покупки', 'покупок') ];
		if (p.pr > 0)
			piggy.splice(2, 0, [ '★' + p.pr, 'престиж' ]);
		group(b, 'Копилка', piggy);
		group(b, 'Боссы', [ tile(p.w, 'победа', 'победы', 'побед'), tile(p.lo, 'слив', 'слива', 'сливов'), [ fmt(p.k.anus), 'Анус' ], [ fmt(p.k.kumys), 'Кумысник' ], [ fmt(p.k.rkn), 'Командир РКН' ], [ fmt(p.k.spider), 'Паучиха' ], [ fmt(p.e), 'голов добыто' ], [ fmt(p.x), 'голов отдано' ] ]);
		group(b, 'Жуки и автомат', [ [ fmt(p.bg), 'жуков раздавлено' ], [ fmt(p.sh), 'сбито турелями' ], tile(p.sp, 'прокрут', 'прокрута', 'прокрутов'), tile(p.j, 'джекпот', 'джекпота', 'джекпотов'), [ (sl > 0 ? '+' : '') + fmt(sl), 'итог в автомате' ] ]);
		if (j.ev && j.ev.length) {
			b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Недавно' ]));
			var list = E('div', 'kadr-stats-feed');
			j.ev.forEach(function (e) {
				var r = evRow(e, false);
				if (r)
					list.appendChild(r);
			});
			b.appendChild(list);
		}
	}

	function viewPlayer(b, id) {
		fetchTo(b, '/v1/player?id=' + encodeURIComponent(id), function (j) { profile(b, j); }, { fail: function (r) {
			if (r.s !== 404)
				return false;
			b.appendChild(empty('Игрока нет в статистике: удалён или забанен.'));
		} });
	}

	function syncLine(b) {
		var q = nq().q.length + (net.bugs[0] || net.bugs[1] ? 1 : 0);
		var t = net.err ? 'Синхронизация: ' + net.err + '.' : net.ok ? 'Синхронизировано ' + ago(net.ok) + '.' : 'Ещё не синхронизировалось.';
		var btn = E('button', 'kadr-upd-btn', [ 'Отправить сейчас' ], { type: 'button' });
		btn.addEventListener('click', function (ev) {
			ev.stopPropagation();
			btn.disabled = true;
			flush().then(function () {
				stv.cache = {};
				renderStats(true);
			});
		});
		b.appendChild(E('div', 'kadr-stats-box', [ E('div', null, [ t + (q ? ' В очереди: ' + q + '.' : '') ]), btn ]));
	}

	function viewMe(b) {
		var n = raid.net;
		if (!n || !n.nick)
			b.appendChild(box('Ты ещё не представился. Без ника в общую статистику не попасть.', 'Представиться', function () {
				closeStats();
				nagNick(true);
			}));
		else if (!n.id) {
			b.appendChild(box(n.taken ? 'Ник «' + n.nick + '» занят, нужен другой.' : 'Ник «' + n.nick + '» записан, ждём сервер статистики.', n.taken ? 'Сменить ник' : null, function () {
				closeStats();
				nagNick(true);
			}));
			syncLine(b);
		}
		else {
			if (n.ban) {
				b.appendChild(box('Ты в бане. Причина: ' + n.ban.replace(/[.!?]+$/, '') + '. Боссы и штаб закрыты, в общем рейтинге тебя не видно.', null, null, 'bad'));
				appealBox(b);
			}
			else {
				var pf = E('div', 'kadr-stats-me');
				b.appendChild(pf);
				fetchTo(pf, '/v1/player?id=' + n.id, function (j) { profile(pf, j); }, { fail: function (r) { return r.s === 404 ? (pf.appendChild(empty('Профиль скрыт.')), true) : false; } });
			}
			syncLine(b);
			tokBox(b);
		}
		var link = E('button', 'kadr-stats-link', [ 'Вход для администрации' ], { type: 'button' });
		link.addEventListener('click', function (ev) {
			ev.stopPropagation();
			stv.tab = 'admin';
			renderStats();
		});
		b.appendChild(link);
	}

	function tokBox(b) {
		var n = raid.net, err = E('p', 'kadr-stats-err', [], { role: 'alert' });
		var go = danger('Сменить пропуск', function (bt) {
			if (net.busy) {
				err.textContent = 'Идёт синхронизация, нажми ещё раз через пару секунд.';
				return;
			}
			net.busy = true;
			bt.disabled = true;
			api('POST', '/v1/rotate', {}, n.id + '.' + n.tok).then(function (r) {
				net.busy = false;
				bt.disabled = false;
				if (r.s === 200 && raid.net && raid.net.id === r.j.id) {
					raid.net.tok = r.j.tok;
					raid.net.tt = Math.max(+r.j.tt || 0, (raid.net.tt || 0) + 1);
					net.stale = '';
					net.err = '';
					save(true);
					stv.flash = 'Пропуск сменён. Старый больше нигде не работает.';
					renderStats(true);
					flushSoon(1500);
					return;
				}
				if (r.j && (r.j.error === 'auth' || r.j.error === 'race')) {
					freshTok();
					err.textContent = 'Пропуск уже сменили на другом устройстве. Обнови страницу, тут подтянется новый.';
					return;
				}
				err.textContent = errText(r);
			});
		});
		b.appendChild(E('div', 'kadr-stats-box kadr-stats-tok', [ E('strong', null, [ 'Пропуск' ]), E('div', null, [ 'По пропуску сервер узнаёт, что это ты. Логина и пароля нет, пропуск лежит в этом браузере и на роутере. Если думаешь, что его утащили, смени: старый перестанет работать везде. Устройства этого роутера подхватят новый — на них просто обнови страницу.' ]), go, err ]));
	}

	function appealBox(b) {
		var ap = net.ap, n = raid.net, wrap = E('div', 'kadr-stats-box kadr-stats-appeal');
		b.appendChild(wrap);
		if (ap && ap.st === 'open') {
			wrap.appendChild(E('strong', null, [ 'Апелляция на рассмотрении' ]));
			wrap.appendChild(E('div', null, [ 'Отправлена ' + ago(ap.t) + '. Как только админ решит, Илькин передаст ответ.' ]));
			return;
		}
		var left = ap && ap.st === 'no' ? Math.ceil((ap.next - now()) / 36e5) : 0;
		if (ap && ap.st === 'no') {
			wrap.appendChild(E('strong', null, [ 'Апелляцию отклонили' ]));
			wrap.appendChild(E('div', null, [ (ap.reply ? 'Ответ: ' + ap.reply.replace(/[.!?]+$/, '') + '. ' : '') + (left > 0 ? 'Новую можно подать через ' + left + ' ' + plural(left, 'час', 'часа', 'часов') + '.' : 'Можно подать новую.') ]));
			if (left > 0)
				return;
		}
		else {
			wrap.appendChild(E('strong', null, [ 'Апелляция' ]));
			wrap.appendChild(E('div', null, [ 'Не согласен с баном — объясни почему. Прочитает администрация, ответ передаст Илькин. Одна апелляция за раз, после отказа новую можно через сутки.' ]));
		}
		var t = input('Почему бан стоит снять', { area: true, max: 600 }), err = E('p', 'kadr-stats-err', [], { role: 'alert' });
		var send = btn('Отправить апелляцию', function (bt) {
			var v = t.value.trim();
			if (v.length < 10) {
				err.textContent = 'Коротко. Напиши хотя бы пару предложений, от 10 символов.';
				return;
			}
			bt.disabled = true;
			api('POST', '/v1/appeal', { text: v }, n.id + '.' + n.tok).then(function (r) {
				bt.disabled = false;
				if (r.s === 200) {
					net.ap = r.j.ap;
					return renderStats(true);
				}
				if (r.j.error === 'notban')
					flushSoon(200);
				err.textContent = errText(r);
			});
		});
		wrap.appendChild(form([ t, send ]));
		wrap.appendChild(err);
	}

	function input(ph, o) {
		o = o || {};
		var el = E(o.area ? 'textarea' : 'input', 'kadr-stats-input', [], Object.assign({ placeholder: ph, 'aria-label': ph, autocomplete: 'off', spellcheck: 'false' }, o.area ? { rows: '3' } : { type: o.type || 'text' }, o.max ? { maxlength: String(o.max) } : {}));
		if (o.value !== undefined && o.value !== null)
			el.value = String(o.value);
		return el;
	}

	function btn(label, fn, cls) {
		var b = E('button', 'kadr-upd-btn' + (cls ? ' ' + cls : ' primary'), [ label ], { type: 'button' });
		b.addEventListener('click', function (ev) {
			ev.stopPropagation();
			fn(b);
		});
		return b;
	}

	function danger(label, fn) {
		var armed = 0;
		return btn(label, function (b) {
			if (now() - armed < 4000) {
				armed = 0;
				return fn(b);
			}
			armed = now();
			b.textContent = 'Точно? Жми ещё раз';
			g.setTimeout(function () {
				if (armed) {
					armed = 0;
					b.textContent = label;
				}
			}, 4000);
		}, 'kadr-stats-danger');
	}

	function form(kids) {
		return E('div', 'kadr-stats-form', kids);
	}

	function act(a, params, done) {
		var err = stv.err;
		return adm('POST', 'act', Object.assign({ a: a }, params || {})).then(function (r) {
			if (r.s === 200) {
				stv.flash = 'Готово: ' + (ACTN[a] || a) + '.';
				if (done)
					done(r.j);
				renderStats(true);
				return r.j;
			}
			if (r.s === 401)
				return renderStats();
			if (err)
				err.textContent = errText(r);
			return null;
		});
	}

	function viewAdmin(b) {
		var key = adminKey();
		if (key && !stv.role) {
			b.appendChild(E('p', 'kadr-stats-wait', [ 'Проверяю ключ…' ]));
			var token = stv.token;
			adm('GET', 'me').then(function (r) {
				if (!stv || stv.token !== token)
					return;
				if (r.s === 200) {
					stv.role = r.j;
					return renderStats();
				}
				b.textContent = '';
				if (r.s !== 401)
					b.appendChild(box(errText(r), 'Ещё раз', function () { renderStats(); }, 'bad'));
				else
					login(b, 'Ключ больше не подходит.');
			});
			return;
		}
		if (!key)
			return login(b);
		var who = stv.role.role === 'owner' ? 'Владелец' : 'Модератор ' + stv.role.name;
		b.appendChild(E('div', 'kadr-stats-admhead', [ E('span', null, [ E('strong', null, [ who ]), E('small', null, [ 'Сервер: ' + statsUrl().replace(/^https?:\/\//, '') ]) ]), btn('Выйти', function () {
			setAdminKey('');
			stv.role = null;
			stv.pid = null;
			stv.tab = 'me';
			renderStats();
		}, ' ') ]));
		stv.err = E('p', 'kadr-stats-err', [], { role: 'alert' });
		if (stv.pid) {
			b.appendChild(stv.err);
			return admPlayer(b, stv.pid);
		}
		var secs = [ [ 'players', 'Игроки' ], [ 'appeals', 'Апелляции' + (stv.role.appeals ? ' · ' + stv.role.appeals : '') ], [ 'news', 'Объявления' ], [ 'audit', 'Журнал' ] ];
		if (stv.role.role === 'owner')
			secs.push([ 'mods', 'Модераторы' ], [ 'server', 'Сервер' ]);
		b.appendChild(chips(secs, stv.sec, function (v) {
			stv.sec = v;
			renderStats();
		}));
		b.appendChild(stv.err);
		({ players: admPlayers, appeals: admAppeals, news: admNews, audit: admAudit, mods: admMods, server: admServer })[stv.sec](b);
	}

	function login(b, why) {
		var inp = input('Ключ администратора', { type: 'password' }), err = E('p', 'kadr-stats-err', [ why || '' ], { role: 'alert' });
		var go2 = btn('Войти', function (bt) {
			var k = inp.value.trim();
			if (k.length < 16) {
				err.textContent = 'Ключ короче 16 символов — такого не бывает.';
				return;
			}
			bt.disabled = true;
			setAdminKey(k);
			adm('GET', 'me').then(function (r) {
				bt.disabled = false;
				if (r.s === 200) {
					stv.role = r.j;
					stv.sec = 'players';
					return renderStats();
				}
				setAdminKey('');
				err.textContent = r.s === 401 ? 'Ключ не подходит.' : errText(r);
			});
		});
		inp.addEventListener('keydown', function (ev) {
			ev.stopPropagation();
			if (ev.key === 'Enter')
				go2.click();
		});
		b.appendChild(E('div', 'kadr-stats-box', [ E('div', null, [ 'Вход для администрации. Ключ останется только в этом браузере.' ]), form([ inp, go2 ]), err ]));
		b.appendChild(E('p', 'kadr-sheet-note', [ 'Владелец задаёт свой ключ секретом ADMIN_KEY в настройках воркера на Cloudflare. Модераторам ключи выдаёт владелец в разделе «Модераторы». Игрок из этого браузера станет аккаунтом администрации: модераторы не смогут его банить и трогать.' ]));
	}

	function staffName(w) {
		return !w ? '' : w === 'owner' ? 'владелец' : String(w).replace(/^mod:/, 'модератор ');
	}

	function flags(p) {
		return [ p.staff ? E('i', 'kadr-stats-flag k-staff', [ p.staff === 'owner' ? 'владелец' : 'модер' ]) : null, p.banned ? E('i', 'kadr-stats-flag k-ban', [ 'бан' ]) : null, p.sus ? E('i', 'kadr-stats-flag k-sus', [ 'подозрительный' ]) : null, p.twins > 1 ? E('i', 'kadr-stats-flag', [ 'IP ×' + p.twins ]) : null ];
	}

	function admPlayers(b) {
		var q = input('Ник или id', { value: stv.q, max: 32 });
		var find = btn('Найти', function () {
			stv.q = q.value.trim();
			renderStats(true);
		});
		q.addEventListener('keydown', function (ev) {
			ev.stopPropagation();
			if (ev.key === 'Enter')
				find.click();
		});
		b.appendChild(form([ q, find ]));
		b.appendChild(chips([ [ 'seen', 'Активные' ], [ 'created', 'Новые' ], [ 'heads', 'Головы' ], [ 'sus', 'Подозрительные' ], [ 'banned', 'Баны' ] ], stv.sort, function (v) {
			stv.sort = v;
			renderStats(true);
		}));
		var list = E('div', 'kadr-stats-list');
		b.appendChild(list);
		fetchTo(list, 'players?sort=' + stv.sort + '&q=' + encodeURIComponent(stv.q), function (j) {
			if (!j.rows.length)
				return list.appendChild(empty('Никого не нашёл.'));
			j.rows.forEach(function (p) {
				var r = E('button', 'kadr-stats-row', [ E('span', 'kadr-stats-who', [ E('strong', null, [ E('span', 'kadr-stats-n', [ p.nick ]), p.prestige > 0 ? E('em', 'kadr-stats-pr', [ '★' + p.prestige ], { title: 'Престиж ' + p.prestige }) : null, p.badge ? E('em', 'kadr-stats-badge', [ p.badge ]) : null ].concat(flags(p))), E('small', null, [ 'Голов ' + fmt(p.h) + (p.heads !== p.h ? ' (в браузере ' + fmt(p.heads) + ')' : '') + ' · побед ' + fmt(p.wins) + ' · был ' + ago(p.seen) ]) ]) ], { type: 'button' });
				r.addEventListener('click', function (ev) {
					ev.stopPropagation();
					stv.pid = p.id;
					renderStats();
				});
				list.appendChild(r);
			});
		}, { admin: true });
	}

	function kv2(pairs) {
		var dl = E('dl', 'kadr-stats-kv');
		pairs.forEach(function (p) {
			if (p[1] === null || p[1] === undefined || p[1] === '')
				return;
			dl.appendChild(E('dt', null, [ p[0] ]));
			dl.appendChild(E('dd', null, [ String(p[1]) ]));
		});
		return dl;
	}

	function admPlayer(b, id) {
		fetchTo(b, 'player?id=' + encodeURIComponent(id), function (j) {
			var p = j.p, owner = stv.role.role === 'owner', calc = p.base === null ? null : p.base + p.calc;
			b.appendChild(E('div', 'kadr-stats-hero', [ E('strong', null, [ E('span', 'kadr-stats-n', [ p.nick ]), p.prestige > 0 ? E('em', 'kadr-stats-pr', [ '★' + p.prestige ], { title: 'Престиж ' + p.prestige }) : null, p.badge ? E('em', 'kadr-stats-badge', [ p.badge ]) : null ].concat(flags(p))), E('small', null, [ 'id ' + p.id ]) ]));
			b.appendChild(kv2([
				[ 'Создан', day(p.created) + ', ' + ago(p.created) ],
				[ 'Был', ago(p.seen) ],
				[ 'Режим', (p.mode === 'hard' ? 'хардкор' : p.mode === 'normal' ? 'нормальная' : '—') + (p.ver ? ', тема ' + p.ver : '') ],
				[ 'Головы', 'в рейтинге ' + fmt(p.h) + ' · в браузере ' + fmt(p.heads) + (calc === null ? '' : ' · по событиям ' + fmt(calc)) ],
				[ 'Бои', 'побед ' + fmt(p.wins) + ', сливов ' + fmt(p.losses) + ' (в браузере ' + fmt(p.gw) + ' и ' + fmt(p.gl) + '), уровень ' + (p.lvl + 1) + (p.prestige > 0 ? ', престиж ' + p.prestige : '') ],
				[ 'Флаги', [ p.sus & 1 ? 'голов в браузере больше, чем по событиям' : '', p.sus & 2 ? 'бои чаще, чем разрешено' : '' ].filter(Boolean).join('; ') ],
				[ 'IP-группа', p.ip ? p.ip + (j.twins.length ? ' — ещё ' + j.twins.map(function (t) { return t.nick + (t.banned ? ' (бан)' : ''); }).join(', ') : ' — один') : '' ],
				[ 'Бан', p.banned ? (p.ban_reason || '') + ' · ' + (p.ban_by || '') + ' · ' + ago(p.ban_at) : '' ],
				[ 'Заметка', p.note || '' ]
			]));
			var go = function (a, extra) { return function () { act(a, Object.assign({ id: p.id }, extra ? extra() : {})); }; };
			var stf = !owner && !!p.staff;
			if (stf)
				b.appendChild(box('Это аккаунт администрации. Модератору тут можно только написать сообщение, остальное — к владельцу.', null, null));
			if (!stf) {
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Бан' ]));
				if (p.banned && !owner && p.ban_by === 'owner')
					b.appendChild(E('p', 'kadr-sheet-note', [ 'Этот бан выдал владелец — снять или поменять его может только он.' ]));
				else if (p.banned)
					b.appendChild(form([ btn('Разбанить', go('unban')) ]));
				else {
					var why = input('Причина бана', { max: 200 });
					b.appendChild(form([ why, danger('Забанить', go('ban', function () { return { r: why.value }; })) ]));
				}
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Профиль' ]));
				var nn = input('Новый ник', { value: p.nick, max: 16 }), bg = input('Значок, пусто — снять', { value: p.badge || '', max: 20 }), nt = input('Заметка для админов', { value: p.note || '', max: 300 });
				b.appendChild(form([ nn, btn('Сменить ник', go('rename', function () { return { nick: nn.value }; })) ]));
				b.appendChild(form([ bg, btn('Поставить значок', go('badge', function () { return { text: bg.value }; })) ]));
				b.appendChild(form([ nt, btn('Сохранить заметку', go('note', function () { return { text: nt.value }; }), ' ') ]));
				if (p.sus)
					b.appendChild(form([ btn('Снять флаг', go('clear'), ' ') ]));
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Головы и баффы' ]));
				var hn = input('Голов', { type: 'number', max: 7 }), hw = input('За что', { max: 120 });
				hn.setAttribute('inputmode', 'numeric');
				var heads = function (sign) {
					return function () {
						var v = Math.abs(Math.round(+hn.value || 0));
						if (!v) {
							stv.err.textContent = 'Сколько голов? Не ноль.';
							return;
						}
						act('heads', { id: p.id, n: sign * v, why: hw.value });
					};
				};
				b.appendChild(form([ hn, hw, btn('Выдать', heads(1)), btn('Забрать', heads(-1), 'kadr-stats-danger') ]));
				b.appendChild(form([ [ 'kol', 'Колядки' ], [ 'vpn', 'VPN-щит' ], [ 'bd', 'Бэкдор' ], [ 'ins', 'Офшор' ] ].map(function (x) { return btn('+ ' + x[1], go('buff', function () { return { b: x[0] }; }), ' '); })));
			}
			b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Сообщение от Илькина' ]));
			var msg = input('Текст сообщения', { area: true, max: 300 });
			b.appendChild(form([ msg, btn('Отправить', go('msg', function () { return { text: msg.value }; })) ]));
			if (!stf) {
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Опасное' ]));
				b.appendChild(form([ danger('Сбросить статистику', go('reset')), danger('Обнулить прогресс', go('wipe')), owner ? danger('Удалить игрока', function () { act('delete', { id: p.id }, function () { stv.pid = null; }); }) : null ]));
				b.appendChild(E('p', 'kadr-sheet-note', [ 'Сброс статистики обнуляет счётчики и прячет записи из ленты. Обнуление прогресса ещё и стирает у игрока головы, прокачку и скины. Удаление убирает игрока целиком: Илькин спросит ник заново.' ]));
			}
			if (j.ev.length) {
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Записи игрока' ]));
				var list = E('div', 'kadr-stats-feed');
				j.ev.forEach(function (e) {
					var d = {};
					try {
						d = JSON.parse(e.d);
					}
					catch (x) {}
					var t = feedText({ k: e.k, d: d }), txt = t ? t[1].replace(/^— /, '') : e.k === 'bugs' ? 'жуки: руками ' + (d.sq || 0) + ', турелями ' + (d.sh || 0) : e.k === 'slot' ? 'автомат: ' + (d.n || 0) + ' прокрутов, итог ' + fmt((d.w || 0) - (d.st || 0)) : e.k;
					var tog = btn(e.hidden ? 'Вернуть' : 'Скрыть', function () { act(e.hidden ? 'unhide' : 'hide', { ev: e.id }); }, ' ');
					list.appendChild(E('div', 'kadr-stats-ev k-' + (t ? t[0] : 'misc') + (e.hidden ? ' k-hid' : ''), [ E('span', 'kadr-stats-ico'), E('span', null, [ txt + (d.z ? ' (не засчитан: слишком часто)' : ''), E('small', null, [ ago(e.t) + (e.feed ? '' : ' · не в ленте') + (e.hidden ? ' · скрыто' : '') ]) ]), !stf && (e.feed || e.hidden) ? tog : null ]));
				});
				b.appendChild(list);
			}
			if (j.cmds.length) {
				b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Отправлено игроку' ]));
				b.appendChild(kv2(j.cmds.map(function (c) {
					var d = {};
					try {
						d = JSON.parse(c.d);
					}
					catch (x) {}
					return [ ago(c.t), (ACTN[c.k] || c.k) + (c.k === 'heads' ? ' ' + (d.n > 0 ? '+' : '') + d.n : c.k === 'buff' ? ' ' + (BUFFN[d.b] || d.b) : c.k === 'msg' ? ': ' + d.text : '') + ' · ' + (c.id <= p.ack ? 'получено' : 'ждёт игрока') ];
				})));
			}
		}, { admin: true, fail: function (r) {
			if (r.s !== 404)
				return false;
			stv.pid = null;
			b.appendChild(empty('Игрока уже нет.'));
		} });
	}

	function admAppeals(b) {
		b.appendChild(chips([ [ 'open', 'Ждут решения' ], [ 'all', 'Все' ] ], stv.apst, function (v) {
			stv.apst = v;
			renderStats(true);
		}));
		var list = E('div', 'kadr-stats-list');
		b.appendChild(list);
		fetchTo(list, 'appeals?st=' + stv.apst, function (j) {
			if (stv.apst === 'open')
				stv.role.appeals = j.rows.length;
			if (!j.rows.length)
				return list.appendChild(empty(stv.apst === 'open' ? 'Апелляций нет, все довольны.' : 'Апелляций ещё не было.'));
			j.rows.forEach(function (a) {
				var can = stv.role.role === 'owner' || (!a.staff && a.ban_by !== 'owner');
				var who = E('button', 'kadr-stats-nick', [ a.nick ], { type: 'button' });
				who.addEventListener('click', function (ev) {
					ev.stopPropagation();
					stv.pid = a.player;
					renderStats();
				});
				var card = E('div', 'kadr-stats-box kadr-stats-appeal' + (a.st === 'open' ? '' : ' k-hid'), [
					E('div', null, [ who, E('small', null, [ ago(a.t) + (a.ban_reason ? ' · бан: ' + a.ban_reason : '') + (a.ban_by ? ' · выдал ' + staffName(a.ban_by) : '') ]) ]),
					E('div', 'kadr-stats-aptext', [ a.text ])
				]);
				if (a.st !== 'open')
					card.appendChild(E('small', null, [ (a.st === 'ok' ? 'Принята' : 'Отклонена') + (a.by ? ' · ' + staffName(a.by) : '') + (a.done ? ' · ' + ago(a.done) : '') + (a.reply ? ' · «' + a.reply + '»' : '') ]));
				else if (!can)
					card.appendChild(E('small', null, [ a.staff ? 'Это аккаунт администрации — решает владелец.' : 'Бан выдал владелец — решать ему.' ]));
				else {
					var rp = input('Ответ игроку, можно пусто', { max: 300 });
					var done = function () {
						if (stv.role.appeals)
							stv.role.appeals--;
					};
					card.appendChild(form([ rp, btn('Разбанить', function () { act('appeal', { ap: a.id, ok: true, reply: rp.value }, done); }), btn('Отказать', function () { act('appeal', { ap: a.id, ok: false, reply: rp.value }, done); }, 'kadr-stats-danger') ]));
				}
				list.appendChild(card);
			});
		}, { admin: true });
		b.appendChild(E('p', 'kadr-sheet-note', [ 'Разбан по апелляции снимает бан, отказ его оставляет. В обоих случаях игроку придёт сообщение от Илькина с твоим ответом. После отказа новую апелляцию можно подать через сутки, после нового бана — сразу.' ]));
	}

	function admNews(b) {
		var t = input('Текст объявления', { area: true, max: 300 }), days = input('Дней', { type: 'number', value: 3, max: 3 });
		days.setAttribute('inputmode', 'numeric');
		b.appendChild(form([ t, days, btn('Опубликовать', function () { act('news', { text: t.value, days: +days.value || 0 }); }) ]));
		b.appendChild(E('p', 'kadr-sheet-note', [ 'Объявление видно в ленте и итогах, а Илькин один раз зачитает его каждому игроку. Ноль дней — висит, пока не снимешь.' ]));
		var list = E('div', 'kadr-stats-feed');
		b.appendChild(list);
		fetchTo(list, 'news', function (j) {
			if (!j.rows.length)
				return list.appendChild(empty('Объявлений ещё не было.'));
			j.rows.forEach(function (n) {
				var on = !n.off && (!n.until || n.until > now());
				list.appendChild(E('div', 'kadr-stats-ev kadr-stats-news' + (on ? '' : ' k-hid'), [ E('span', 'kadr-stats-ico'), E('span', null, [ n.text, E('small', null, [ ago(n.t) + ' · ' + n.by + (on ? n.until ? ' · до ' + day(n.until) : ' · бессрочно' : ' · снято') ]) ]), on ? btn('Снять', function () { act('unnews', { nid: n.id }); }, ' ') : null ]));
			});
		}, { admin: true });
	}

	function admAudit(b) {
		var list = E('div', 'kadr-stats-feed');
		b.appendChild(list);
		fetchTo(list, 'audit', function (j) {
			if (!j.rows.length)
				return list.appendChild(empty('Журнал пуст.'));
			j.rows.forEach(function (a) {
				var d = {};
				try {
					d = JSON.parse(a.d) || {};
				}
				catch (x) {}
				var what = [ d.nick, d.ok !== undefined ? (d.ok ? 'разбан' : 'отказ') + (d.reply ? ', ответ «' + d.reply + '»' : '') : '', d.from ? d.from + ' → ' + d.to : '', d.r ? 'причина: ' + d.r : '', d.n ? (d.n > 0 ? '+' : '') + d.n + ' голов' : '', d.b ? BUFFN[d.b] || d.b : '', d.text ? '«' + d.text + '»' : '', d.badge !== undefined && a.act === 'badge' ? (d.badge ? '«' + d.badge + '»' : 'снят') : '', d.name || '', d.on !== undefined ? (d.on ? 'открыта' : 'закрыта') : '', d.why ? d.why : '' ].filter(Boolean).join(' · ');
				list.appendChild(E('div', 'kadr-stats-ev k-misc', [ E('span', 'kadr-stats-ico'), E('span', null, [ E('b', null, [ a.who === 'owner' ? 'Владелец' : a.who.replace(/^mod:/, 'Модератор ') ]), ' — ' + (ACTN[a.act] || a.act) + (what ? ': ' + what : ''), E('small', null, [ ago(a.t) ]) ]) ]));
			});
		}, { admin: true });
	}

	function admMods(b) {
		var name = input('Имя модератора', { max: 24 }), out = E('div');
		b.appendChild(form([ name, btn('Выдать ключ', function () {
			adm('POST', 'act', { a: 'modadd', name: name.value }).then(function (r) {
				if (r.s !== 200) {
					stv.err.textContent = errText(r);
					return;
				}
				out.textContent = '';
				var k = E('div', 'kadr-stats-key', [ r.j.key ]);
				out.appendChild(E('div', 'kadr-stats-box k-ok', [ E('div', null, [ 'Ключ для «' + name.value.trim() + '». Показываю один раз — скопируй и передай модератору лично.' ]), k, btn('Скопировать', function (bt) {
					try {
						g.navigator.clipboard.writeText(r.j.key).then(function () { bt.textContent = 'Скопировано'; }, function () { bt.textContent = 'Выдели и скопируй сам'; });
					}
					catch (x) {
						bt.textContent = 'Выдели и скопируй сам';
					}
				}, ' ') ]));
				name.value = '';
				loadMods();
			});
		}) ]));
		b.appendChild(out);
		var list = E('div', 'kadr-stats-feed');
		b.appendChild(list);
		var loadMods = function () {
			list.textContent = '';
			stv.token++;
			fetchTo(list, 'mods', function (j) {
				if (!j.rows.length)
					return list.appendChild(empty('Модераторов нет.'));
				j.rows.forEach(function (m) {
					list.appendChild(E('div', 'kadr-stats-ev k-misc' + (m.revoked ? ' k-hid' : ''), [ E('span', 'kadr-stats-ico'), E('span', null, [ E('b', null, [ m.name ]), m.revoked ? ' — ключ отозван' : '', E('small', null, [ 'выдан ' + day(m.created) + (m.used ? ' · заходил ' + ago(m.used) : ' · ещё не заходил') ]) ]), m.revoked ? null : danger('Отозвать', function () { act('moddel', { mid: m.id }); }) ]));
				});
			}, { admin: true });
		};
		loadMods();
		b.appendChild(E('p', 'kadr-sheet-note', [ 'Модератор может банить, разбирать апелляции, менять ники, выдавать головы и баффы, писать игрокам, сбрасывать статистику и вести объявления. Аккаунты администрации ему можно только написать, а бан от владельца он не снимет и не поменяет. Удалять игроков, дарить всем, закрывать регистрацию, начинать сезон и выдавать ключи может только владелец.' ]));
	}

	function admServer(b) {
		fetchTo(b, 'state', function (s) {
			group(b, 'Сейчас', [ tile(s.players, 'игрок', 'игрока', 'игроков'), [ fmt(s.banned), 'в бане' ], [ fmt(s.sus), 'подозрительных' ], [ s.reg ? 'открыта' : 'закрыта', 'регистрация' ] ]);
			b.appendChild(form([ s.reg ? danger('Закрыть регистрацию', function () { act('reg', { on: false }); }) : btn('Открыть регистрацию', function () { act('reg', { on: true }); }) ]));
			b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Подарок всем' ]));
			var gn = input('Голов каждому', { type: 'number', max: 6 }), gw = input('Повод', { max: 160 }), gb = E('select', 'kadr-stats-input', [ [ '', 'Без баффа' ], [ 'kol', 'Колядки' ], [ 'vpn', 'VPN-щит' ], [ 'bd', 'Бэкдор' ], [ 'ins', 'Офшор' ] ].map(function (o) { return E('option', null, [ o[1] ], { value: o[0] }); }), { 'aria-label': 'Бафф в подарок' });
			gn.setAttribute('inputmode', 'numeric');
			b.appendChild(form([ gn, gb, gw, danger('Подарить всем', function () { act('gift', { n: Math.max(0, Math.round(+gn.value || 0)), b: gb.value || null, why: gw.value }); }) ]));
			b.appendChild(E('p', 'kadr-sheet-note', [ 'Подарок получат все, кто уже есть в статистике, и появится объявление на три дня.' ]));
			b.appendChild(E('span', 'kadr-tiles-group kadr-opts-title', [ 'Новый сезон' ]));
			var cf = input('СБРОС', { max: 10 });
			b.appendChild(E('p', 'kadr-sheet-note', [ 'Названия у сезона нет. Чтобы подтвердить, впиши в поле слово СБРОС.' ]));
			b.appendChild(form([ cf, danger('Начать новый сезон', function () { act('season', { confirm: cf.value.trim().toUpperCase() }); }) ]));
			b.appendChild(E('p', 'kadr-sheet-note', [ 'Сезон обнуляет статистику всем и прячет ленту. Головы, прокачка и скины у игроков остаются.' ]));
		}, { admin: true });
	}

	function refresh() {
		headerButton();
		if (shop && shop.open)
			renderShop();
	}

	function abort() {
		if (!F)
			return;
		var f = F;
		F = null;
		music(false);
		hudOff();
		mud(false);
		if ((f.cut || f.lost) && f.net)
			rpc([ 'restore' ]);
		raid.hp = { t0: f.s.t0, t1: f.s.t1, r: f.s.r };
		raid.fight = null;
		raid.next = Math.max(raid.next, now() + COOL);
		save(true);
		try {
			g.localStorage.removeItem(FKEY);
		}
		catch (e) {}
	}

	function sync(s) {
		settings = s || {};
		netBoot();
		if (!active())
			abort();
		headerButton();
		if (!booted && active()) {
			booted = true;
			regen();
			save(false);
			rpc([ 'heal' ]);
			g.setTimeout(function () { if (!F && active()) ask(); }, 1500);
		}
	}

	g.addEventListener('kadr-raid-sync', function () {
		var f = raid.fight, mn = raid.net;
		raid = load();
		if (F)
			raid.fight = f;
		if (mn && mn.id && raid.net && raid.net.id === mn.id && (mn.tt || 0) > (raid.net.tt || 0)) {
			raid.net.tok = mn.tok;
			raid.net.tt = mn.tt;
			save(true);
		}
		if (net.stale && raid.net && raid.net.tok !== net.stale) {
			net.stale = '';
			net.err = '';
			flushSoon(1000);
		}
		refresh();
	});

	g.setInterval(function () {
		if (!F && built()) {
			resume();
			headerButton();
			if (shop && shop.open && shop.sig !== shopSig())
				renderShop();
			if (active())
				ask();
		}
	}, 5000);

	g.KadrRaid = {
		choose: choose,
		offer: offer,
		say: say,
		sync: sync,
		press: press,
		under: under,
		over: over,
		turret: turretView,
		aim: aim,
		shot: shot,
		rate: function () { return 1.5; },
		fighting: function () { return !!(F && !F.pause && F.boss.state !== 'enter' && F.boss.state !== 'dead'); },
		active: active,
		openShop: openShop,
		openStats: openStats,
		kill: kill,
		state: function () { return raid; },
		debug: {
			begin: function (type) {
				raid.next = 0;
				raid.fight = null;
				if (F)
					abort();
				raid.next = 0;
				begin(type);
			},
			fight: function () { return F; },
			damage: function (key, v) {
				if (F)
					damage(key, v, F.lastG || lastG);
			},
			geo: function () { return lastG ? { k: lastG.k, low: lastG.low, router: lastG.router, sites: lastG.sites.map(function (S) { return { i: S.i, x: S.x, y: S.y, sw: S.sw || null }; }) } : null; },
			dlg: function () { return dlg && dlg.steps ? { i: dlg.i, n: dlg.steps.length, hero: dlg.hero, text: dlg.full, typing: dlg.shown < dlg.full.length, choices: !!(dlg.steps[dlg.i] || {}).choices, queue: dlgQueue.length } : dlg ? { pending: true, queue: dlgQueue.length } : null; },
			ask: function (force) { ask(!!force); },
			later: function () { return laterUntil(); },
			shadow: function () { openShadow(); },
			mode: function () { return shop && shop.open ? shop.mode : null; },
			rig: function (k) { slotRig = k; },
			net: function () { return { q: nq().q, busy: net.busy, fail: net.fail, err: net.err, ok: net.ok, bugs: net.bugs.slice(), url: statsUrl(), asking: net.asking }; },
			flush: function () { commitBugs(); return flush(); },
			nag: function () { nagNick(true); },
			set: function (o) {
				Object.keys(o).forEach(function (k) { raid[k] = o[k]; });
				save(true);
				refresh();
			},
			finish: function (win) {
				if (F)
					finish(win);
			},
			drop: dropBosses,
			prestige: doPrestige,
			snap: snap,
			ui: { feedText: feedText, metric: metric, nickEl: nickEl },
			ac: AC,
			bal: BAL
		}
	};
})(window);
