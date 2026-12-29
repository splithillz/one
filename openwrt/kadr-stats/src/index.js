const BOSS = [ 'anus', 'kumys', 'rkn', 'spider' ];
const BUFFS = [ 'kol', 'vpn', 'bd', 'ins' ];
const FEED_BUY = /^(kol|vpn|bd|ins|dmg|regen|skin:[a-z]+:[a-z]+)$/;
const MILES = [ 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000 ];
const LAT = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', 0: 'о', 3: 'з', 'ё': 'е' };
const RESERVED = [ 'admin', 'админ', 'administrator', 'администратор', 'администрация', 'moderator', 'модератор', 'модер', 'илькин', 'тимурчик', 'лис', 'волк', 'артём', 'system', 'система', 'kadr', 'кадр', 'root', 'support', 'поддержка', 'owner', 'владелец' ];
const CORS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Kadr-Me',
	'Access-Control-Max-Age': '86400'
};
const HEADS = 'CASE WHEN base IS NULL THEN heads ELSE MIN(heads, MAX(0, base + calc)) END';
const PUB = 'id, nick, badge, ' + HEADS + ' AS h, lvl, prestige, wins, losses, earned, lost, best, k_anus, k_kumys, k_rkn, k_spider, bugs, shot, spins, jacks, triples, slot, buys, seen, created, mode';
const TOP = {
	heads: 'h DESC, wins DESC',
	wins: 'wins DESC, h DESC',
	bugs: '(bugs + shot) DESC, h DESC',
	lvl: 'prestige DESC, lvl DESC, wins DESC',
	slot: 'jacks DESC, slot DESC',
	best: 'best DESC, wins DESC'
};
const SORT = {
	seen: 'seen DESC',
	created: 'created DESC',
	heads: 'h DESC',
	wins: 'wins DESC',
	sus: 'sus DESC, seen DESC',
	banned: 'banned DESC, ban_at DESC'
};
const RESET = 'wins = 0, losses = 0, earned = 0, spent = 0, lost = 0, best = 0, k_anus = 0, k_kumys = 0, k_rkn = 0, k_spider = 0, bugs = 0, shot = 0, spins = 0, jacks = 0, triples = 0, slot = 0, buys = 0, base = NULL, calc = 0, sus = 0, fight_at = 0, prestige = 0';
const OWNER = [ 'delete', 'gift', 'reg', 'season', 'modadd', 'moddel' ];
const APPEAL_GAP = 864e5;
const NICK_RULE = 'Ник от 2 до 16 символов: буквы, цифры, пробел, точка, дефис или подчёркивание. Начинается и кончается буквой или цифрой';

const hits = new Map();

class Fail extends Error {
	constructor(status, code, msg) {
		super(msg);
		this.status = status;
		this.code = code;
	}
}

function json(data, status) {
	return new Response(JSON.stringify(data), {
		status: status || 200,
		headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, CORS)
	});
}

async function body(req, max) {
	const text = await req.text();
	if (text.length > (max || 65536))
		throw new Fail(413, 'big', 'Слишком много данных');
	let o;
	try {
		o = JSON.parse(text || '{}');
	}
	catch (e) {
		throw new Fail(400, 'json', 'Кривой JSON');
	}
	return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
}

function int(v, a, b, d) {
	v = Math.floor(Number(v));
	return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : (d === undefined ? a : d);
}

function text(v, max) {
	return String(v == null ? '' : v).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function rid(n) {
	const b = new Uint8Array(n), A = 'abcdefghijklmnopqrstuvwxyz0123456789';
	crypto.getRandomValues(b);
	let s = '';
	for (const x of b)
		s += A[x % 36];
	return s;
}

async function sha(s) {
	const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
	return [ ...new Uint8Array(d) ].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function same(a, b) {
	const A = new TextEncoder().encode(a), B = new TextEncoder().encode(b);
	return A.length === B.length && crypto.subtle.timingSafeEqual(A, B);
}

function cleanNick(s) {
	s = String(s == null ? '' : s).normalize('NFC').replace(/\s+/g, ' ').trim();
	const n = [ ...s ].length;
	if (n < 2 || n > 16)
		return null;
	if (!/^[\p{L}\p{N}](?:[\p{L}\p{N} _.\-]*[\p{L}\p{N}])?$/u.test(s) || !/\p{L}/u.test(s))
		return null;
	return s;
}

function nickKey(s) {
	return [ ...String(s).toLowerCase() ].map((c) => LAT[c] || c).join('').replace(/[ _.\-]/g, '');
}

const RKEYS = new Set(RESERVED.map(nickKey));

async function ipKey(req, env) {
	return (await sha((env.SALT || 'kadr-stats') + ':' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 10);
}

function throttle(k, gap) {
	const t = Date.now(), last = hits.get(k) || 0;
	if (hits.size > 20000)
		hits.clear();
	if (t - last < gap)
		throw new Fail(429, 'slow', 'Слишком часто, подожди');
	hits.set(k, t);
}

function budget(k, max, sec) {
	const t = Date.now(), b = hits.get(k);
	if (!b || typeof b !== 'object' || b.exp < t) {
		hits.set(k, { n: 1, exp: t + sec * 1000 });
		return;
	}
	if (++b.n > max)
		throw new Fail(429, 'slow', 'Слишком часто, подожди');
}

async function bump(env, k, sec) {
	const t = Date.now();
	const r = await env.DB.prepare('INSERT INTO rl (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = CASE WHEN exp < ?3 THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ?3 THEN ?2 ELSE exp END RETURNING n').bind(k, t + sec * 1000, t).first();
	return r ? r.n : 1;
}

async function over(env, k, max) {
	const r = await env.DB.prepare('SELECT n, exp FROM rl WHERE k = ?').bind(k).first();
	return !!(r && r.exp > Date.now() && r.n >= max);
}

async function kv(env, k) {
	const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first();
	return r ? r.v : null;
}

async function news(env, t, n) {
	const r = await env.DB.prepare('SELECT id, t, text FROM news WHERE off = 0 AND (until IS NULL OR until > ?) ORDER BY id DESC LIMIT ?').bind(t, n || 3).all();
	return r.results;
}

function feedRow(r) {
	let d = {};
	try {
		d = JSON.parse(r.d);
	}
	catch (e) {}
	return { id: r.id, t: r.t, p: r.player, n: r.nick, b: r.badge || null, k: r.k, d: d };
}

async function register(req, env) {
	const ip = await ipKey(req, env);
	if (await over(env, 'reg:' + ip, 6))
		throw new Fail(429, 'slow', 'С этого адреса уже много регистраций. Попробуй через час');
	if ((await kv(env, 'reg')) === 'off')
		throw new Fail(403, 'closed', 'Регистрация закрыта администрацией');
	const b = await body(req, 2048), nick = cleanNick(b.nick);
	if (!nick)
		throw new Fail(400, 'nick', NICK_RULE);
	const key = nickKey(nick);
	if (RKEYS.has(key))
		throw new Fail(409, 'taken', 'Этот ник занят');
	const id = rid(12), tok = rid(32), t = Date.now();
	try {
		await env.DB.batch([
			env.DB.prepare('INSERT INTO players (id, nick, nkey, tok, created, seen, ip) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, nick, key, await sha(tok), t, t, ip),
			env.DB.prepare('INSERT INTO events (player, uid, t, k, d, feed) VALUES (?, ?, ?, ?, ?, 1)').bind(id, 'join', t, 'join', '{}')
		]);
	}
	catch (e) {
		if (/UNIQUE/i.test(String(e && e.message)))
			throw new Fail(409, 'taken', 'Этот ник занят');
		throw e;
	}
	await bump(env, 'reg:' + ip, 3600);
	return json({ id: id, tok: tok, nick: nick });
}

async function me(req, env) {
	const m = /^Bearer ([a-z0-9]{12})\.([a-z0-9]{32})$/.exec(req.headers.get('Authorization') || '');
	if (!m)
		throw new Fail(401, 'auth', 'Нет пропуска');
	const p = await env.DB.prepare('SELECT * FROM players WHERE id = ?').bind(m[1]).first();
	if (!p)
		throw new Fail(401, 'gone', 'Такого игрока больше нет');
	if (!same(p.tok, await sha(m[2])))
		throw new Fail(403, 'auth', 'Пропуск не подходит');
	return p;
}

async function rotate(req, env) {
	const p = await me(req, env);
	throttle('r:' + p.id, 10000);
	const tok = rid(32), t = Date.now();
	const r = await env.DB.prepare('UPDATE players SET tok = ? WHERE id = ? AND tok = ?').bind(await sha(tok), p.id, p.tok).run();
	if (!r.meta || !r.meta.changes)
		throw new Fail(409, 'race', 'Пропуск только что сменили, обнови страницу');
	return json({ id: p.id, tok: tok, tt: t });
}

function judge(item, D, t, gap) {
	const d = item.d && typeof item.d === 'object' && !Array.isArray(item.d) ? item.d : {};
	switch (item.k) {
	case 'fight': {
		const b = BOSS.indexOf(d.b) > -1 ? d.b : null;
		if (!b)
			return null;
		const mult = 1 + 0.15 * (D.prestige || 0);
		const w = !!d.w, l = int(d.l, 0, 9999), h = w ? int(d.h, 0, Math.ceil((6 + l) * mult) + 2) : int(d.h, -1e8, 0);
		const x = [ 'kol', 'vpn', 'spare' ].indexOf(d.x) > -1 ? d.x : null, s = x === 'spare' ? int(d.s, 0, Math.ceil((3 + l) * mult) + 2) : 0;
		const u = Array.isArray(d.u) ? BUFFS.filter((k) => d.u.indexOf(k) > -1) : [];
		const out = { b: b, w: w ? 1 : 0, l: l, h: h, x: x, s: s, u: u, sec: int(d.sec, 0, 36000) };
		if (t - D.fight_at < gap) {
			D.sus |= 2;
			out.z = 1;
			return [ out, 0 ];
		}
		D.fight_at = t;
		if (w) {
			D.wins++;
			D['k_' + b]++;
			D.earned += h + s;
			D.best = Math.max(D.best, h);
		}
		else {
			D.losses++;
			D.lost -= h;
		}
		D.calc += h + s;
		return [ out, 1 ];
	}
	case 'prestige': {
		const pr = int(d.p, 1, 99), l = int(d.l, 0, 9999), h = int(d.h, 0, 1e8);
		if (l < 14 || pr !== (D.prestige || 0) + 1) {
			D.sus |= 4;
			return [ { p: pr, l: l, h: h, z: 1 }, 0 ];
		}
		D.prestige = pr;
		D.calc -= h;
		return [ { p: pr, l: l, h: h }, 1 ];
	}
	case 'buy': {
		const i = typeof d.i === 'string' && /^[a-z0-9:]{2,32}$/.test(d.i) ? d.i : null;
		if (!i)
			return null;
		const pr = int(d.p, 0, 1e6);
		D.spent += pr;
		D.buys++;
		D.calc -= pr;
		return [ { i: i, p: pr }, FEED_BUY.test(i) ? 1 : 0 ];
	}
	case 'slot': {
		const n = int(d.n, 0, 1e5);
		if (!n)
			return null;
		const st = int(d.st, 0, n * 50), w = int(d.w, 0, st * 10), j = int(d.j, 0, n), t3 = int(d.t3, 0, n - j);
		D.spins += n;
		D.jacks += j;
		D.triples += t3;
		D.slot += w - st;
		D.calc += w - st;
		return [ { n: n, w: w, j: j, t3: t3, st: st }, 0 ];
	}
	case 'jack': {
		const j = d.j === 'jack' || d.j === 'triple' ? d.j : null;
		if (!j)
			return null;
		return [ { j: j, w: int(d.w, 0, j === 'jack' ? 500 : 200) }, 1 ];
	}
	case 'bugs': {
		const sq = int(d.sq, 0, 2e4), sh = int(d.sh, 0, 2e4);
		if (!sq && !sh)
			return null;
		D.bugs += sq;
		D.shot += sh;
		return [ { sq: sq, sh: sh }, 0 ];
	}
	}
	return null;
}

async function sync(req, env) {
	const p = await me(req, env);
	throttle('s:' + p.id, 1500);
	const b = await body(req), t = Date.now(), gap = int(env.FIGHT_GAP, 0, 864e5, 600) * 1000;
	const list = Array.isArray(b.ev) ? b.ev.slice(0, 60) : [];
	const acc = [], fresh = [];
	for (const it of list) {
		if (it && typeof it === 'object' && typeof it.u === 'string' && /^[a-z0-9]{6,32}$/.test(it.u)) {
			acc.push(it.u);
			fresh.push(it);
		}
	}
	const D = { wins: 0, losses: 0, earned: 0, spent: 0, lost: 0, best: p.best, k_anus: 0, k_kumys: 0, k_rkn: 0, k_spider: 0, bugs: 0, shot: 0, spins: 0, jacks: 0, triples: 0, slot: 0, buys: 0, calc: 0, sus: p.sus, fight_at: p.fight_at, prestige: p.prestige || 0 };
	const rows = [];
	if (!p.banned && fresh.length) {
		const known = new Set((await env.DB.prepare('SELECT uid FROM events WHERE player = ? AND uid IN (SELECT value FROM json_each(?))').bind(p.id, JSON.stringify(fresh.map((e) => e.u))).all()).results.map((r) => r.uid));
		const dup = new Set();
		for (const it of fresh) {
			if (known.has(it.u) || dup.has(it.u))
				continue;
			dup.add(it.u);
			const j = judge(it, D, t, gap);
			if (j)
				rows.push([ it.u, int(it.t, 0, 9e15, null), it.k, JSON.stringify(j[0]), j[1] ]);
		}
		const was = p.bugs + p.shot, now = was + D.bugs + D.shot;
		for (const m of MILES) {
			if (was < m && now >= m)
				rows.push([ 'm' + m + 'x' + t.toString(36), null, 'mile', JSON.stringify({ n: m }), 1 ]);
		}
	}
	const s = b.snap && typeof b.snap === 'object' ? b.snap : null;
	let heads = p.heads, lvl = p.lvl, gw = p.gw, gl = p.gl, mode = p.mode, ver = p.ver, base = p.base;
	const calc = p.calc + D.calc;
	if (s) {
		heads = int(s.h, 0, 1e8);
		lvl = int(s.l, 0, 99999);
		gw = int(s.w, 0, 1e7);
		gl = int(s.lo, 0, 1e7);
		mode = s.m === 'hard' || s.m === 'normal' ? s.m : mode;
		ver = typeof s.v === 'string' && /^[0-9a-z.\-]{1,16}$/i.test(s.v) ? s.v : ver;
		if (base === null || base === undefined)
			base = Math.max(0, heads - calc);
		if (heads > base + calc + 30)
			D.sus |= 1;
	}
	if (s && s.pr !== undefined && int(s.pr, 0, 99) > D.prestige)
		D.sus |= 4;
	const ack = Math.max(p.ack, int(b.ack, 0, 9e15, 0));
	const changed = rows.length || heads !== p.heads || lvl !== p.lvl || gw !== p.gw || gl !== p.gl || mode !== p.mode || ver !== p.ver || base !== p.base || D.sus !== p.sus || D.prestige !== (p.prestige || 0) || ack !== p.ack || t - p.seen > 3e5;
	if (changed) {
		const st = rows.map((r) => env.DB.prepare('INSERT OR IGNORE INTO events (player, uid, t, ct, k, d, feed) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(p.id, r[0], t, r[1], r[2], r[3], r[4]));
		st.push(env.DB.prepare('UPDATE players SET seen = ?, heads = ?, base = ?, calc = calc + ?, lvl = ?, prestige = ?, gw = ?, gl = ?, mode = ?, ver = ?, wins = wins + ?, losses = losses + ?, earned = earned + ?, spent = spent + ?, lost = lost + ?, best = ?, k_anus = k_anus + ?, k_kumys = k_kumys + ?, k_rkn = k_rkn + ?, k_spider = k_spider + ?, bugs = bugs + ?, shot = shot + ?, spins = spins + ?, jacks = jacks + ?, triples = triples + ?, slot = slot + ?, buys = buys + ?, fight_at = ?, sus = ?, ack = ? WHERE id = ?')
			.bind(t, heads, base === undefined ? null : base, D.calc, lvl, D.prestige, gw, gl, mode || null, ver || null, D.wins, D.losses, D.earned, D.spent, D.lost, D.best, D.k_anus, D.k_kumys, D.k_rkn, D.k_spider, D.bugs, D.shot, D.spins, D.jacks, D.triples, D.slot, D.buys, D.fight_at, D.sus, ack, p.id));
		await env.DB.batch(st);
	}
	const cmds = (await env.DB.prepare("SELECT id, k, d FROM cmds WHERE id > ? AND (player = ? OR (player = '*' AND t >= ?)) ORDER BY id LIMIT 20").bind(ack, p.id, p.created).all()).results.map((c) => {
		let d = {};
		try {
			d = JSON.parse(c.d);
		}
		catch (e) {}
		return { id: c.id, k: c.k, d: d };
	});
	return json({
		ok: 1,
		t: t,
		me: { id: p.id, nick: p.nick, badge: p.badge || null },
		ban: p.banned ? { r: p.ban_reason || '', t: p.ban_at || 0, ap: apOut(await lastAppeal(env, p)) } : null,
		cmds: cmds,
		news: await news(env, t),
		acc: acc
	});
}

async function top(env, url) {
	const by = TOP[url.searchParams.get('by')] ? url.searchParams.get('by') : 'heads';
	const lim = int(url.searchParams.get('lim'), 1, 100, 50);
	const r = await env.DB.prepare('SELECT ' + PUB + ' FROM players WHERE banned = 0 ORDER BY ' + TOP[by] + ' LIMIT ?').bind(lim).all();
	const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM players WHERE banned = 0').first();
	return json({ by: by, total: n ? n.n : 0, rows: r.results.map(pub) });
}

function pub(r) {
	return {
		id: r.id, n: r.nick, b: r.badge || null, h: r.h, lvl: r.lvl, pr: r.prestige || 0, w: r.wins, lo: r.losses, e: r.earned, x: r.lost, best: r.best,
		k: { anus: r.k_anus, kumys: r.k_kumys, rkn: r.k_rkn, spider: r.k_spider },
		bg: r.bugs, sh: r.shot, sp: r.spins, j: r.jacks, t3: r.triples, sl: r.slot, buys: r.buys, s: r.seen, c: r.created, m: r.mode || null
	};
}

async function feed(env, url) {
	const before = int(url.searchParams.get('before'), 0, 9e15, 0), lim = int(url.searchParams.get('lim'), 1, 60, 30);
	const r = await env.DB.prepare('SELECT e.id, e.t, e.k, e.d, e.player, p.nick, p.badge FROM events e JOIN players p ON p.id = e.player WHERE e.feed = 1 AND e.hidden = 0 AND p.banned = 0 AND (?1 = 0 OR e.id < ?1) ORDER BY e.id DESC LIMIT ?2').bind(before, lim).all();
	return json({ rows: r.results.map(feedRow), news: before ? [] : await news(env, Date.now()) });
}

async function sum(env) {
	const t = Date.now();
	const r = await env.DB.prepare('SELECT COUNT(*) AS players, SUM(CASE WHEN seen > ?1 THEN 1 ELSE 0 END) AS day, SUM(CASE WHEN seen > ?2 THEN 1 ELSE 0 END) AS week, SUM(CASE WHEN mode = \'hard\' THEN 1 ELSE 0 END) AS hard, SUM(wins) AS wins, SUM(losses) AS losses, SUM(k_anus) AS anus, SUM(k_kumys) AS kumys, SUM(k_rkn) AS rkn, SUM(k_spider) AS spider, SUM(earned) AS earned, SUM(spent) AS spent, SUM(lost) AS lost, SUM(bugs) AS bugs, SUM(shot) AS shot, SUM(spins) AS spins, SUM(jacks) AS jacks, SUM(triples) AS triples, SUM(slot) AS slot, SUM(buys) AS buys, SUM(' + HEADS + ') AS heads FROM players WHERE banned = 0').bind(t - 864e5, t - 7 * 864e5).first();
	const o = {};
	Object.keys(r || {}).forEach((k) => { o[k] = r[k] || 0; });
	const best = await env.DB.prepare('SELECT id, nick, best FROM players WHERE banned = 0 AND best > 0 ORDER BY best DESC LIMIT 1').first();
	o.top = best ? { id: best.id, n: best.nick, best: best.best } : null;
	o.news = await news(env, t, 5);
	return json(o);
}

async function profile(env, url) {
	const id = url.searchParams.get('id') || '';
	const r = await env.DB.prepare('SELECT ' + PUB + ', banned FROM players WHERE id = ?').bind(id).first();
	if (!r || r.banned)
		throw new Fail(404, 'none', 'Нет такого игрока');
	const rank = await env.DB.prepare('SELECT COUNT(*) + 1 AS n FROM players WHERE banned = 0 AND ' + HEADS + ' > ?').bind(r.h).first();
	const ev = await env.DB.prepare('SELECT e.id, e.t, e.k, e.d, e.player, ? AS nick, ? AS badge FROM events e WHERE e.player = ? AND e.feed = 1 AND e.hidden = 0 ORDER BY e.id DESC LIMIT 20').bind(r.nick, r.badge || null, id).all();
	return json({ p: pub(r), rank: rank ? rank.n : 0, ev: ev.results.map(feedRow) });
}

async function admin(req, env) {
	const ip = await ipKey(req, env);
	if (await over(env, 'adm:' + ip, 10))
		throw new Fail(429, 'slow', 'Слишком много неверных ключей. Подожди час');
	const m = /^Bearer (\S{16,200})$/.exec(req.headers.get('Authorization') || '');
	if (m) {
		const kh = await sha(m[1]);
		if (env.ADMIN_KEY && env.ADMIN_KEY.length >= 16 && same(kh, await sha(env.ADMIN_KEY)))
			return { role: 'owner', name: 'Владелец', who: 'owner', tag: 'owner' };
		const md = await env.DB.prepare('SELECT id, name FROM mods WHERE kh = ? AND revoked = 0').bind(kh).first();
		if (md) {
			await env.DB.prepare('UPDATE mods SET used = ? WHERE id = ?').bind(Date.now(), md.id).run();
			return { role: 'mod', name: md.name, who: 'mod:' + md.name, id: md.id, tag: 'mod:' + md.id };
		}
	}
	await bump(env, 'adm:' + ip, 3600);
	throw new Fail(401, 'admin', 'Ключ не подходит');
}

async function bindStaff(req, env, a) {
	const m = /^([a-z0-9]{12})\.([a-z0-9]{32})$/.exec(req.headers.get('X-Kadr-Me') || '');
	if (!m)
		return null;
	const p = await env.DB.prepare('SELECT id, tok, staff FROM players WHERE id = ?').bind(m[1]).first();
	if (!p || !same(p.tok, await sha(m[2])))
		return null;
	if (p.staff !== a.tag && (!p.staff || a.tag === 'owner'))
		await env.DB.prepare('UPDATE players SET staff = ? WHERE id = ?').bind(a.tag, p.id).run();
	return p.id;
}

function guard(a, p, k) {
	if (a.role === 'owner')
		return;
	if (p.staff && k !== 'msg')
		throw new Fail(403, 'rank', 'Это аккаунт администрации, модератору тут можно только написать');
	if ((k === 'ban' || k === 'unban') && p.banned && p.ban_by === 'owner')
		throw new Fail(403, 'rank', 'Этот бан выдал владелец, снять или поменять его может только он');
}

async function target(env, id, a, k) {
	const p = await env.DB.prepare('SELECT id, nick, nkey, banned, ban_by, staff FROM players WHERE id = ?').bind(String(id || '')).first();
	if (!p)
		throw new Fail(404, 'none', 'Нет такого игрока');
	if (a)
		guard(a, p, k);
	return p;
}

async function lastAppeal(env, p) {
	return p.banned ? env.DB.prepare('SELECT id, st, t, reply, done FROM appeals WHERE player = ? AND ban_at = ? ORDER BY id DESC LIMIT 1').bind(p.id, p.ban_at || 0).first() : null;
}

function apOut(ap) {
	return ap ? { st: ap.st, t: ap.t, reply: ap.reply || '', next: ap.st === 'no' ? (ap.done || ap.t) + APPEAL_GAP : 0 } : null;
}

async function appeal(req, env) {
	const p = await me(req, env);
	if (!p.banned)
		throw new Fail(409, 'notban', 'Ты не в бане, апеллировать нечего');
	const b = await body(req, 4096), m = text(b.text, 600), t = Date.now();
	if (m.length < 10)
		throw new Fail(400, 'text', 'Напиши хотя бы пару предложений, от 10 символов');
	throttle('a:' + p.id, 3000);
	const last = await lastAppeal(env, p);
	if (last && last.st === 'open')
		throw new Fail(409, 'open', 'Апелляция уже ждёт решения');
	if (last && last.st === 'no' && (last.done || last.t) + APPEAL_GAP > t)
		throw new Fail(429, 'wait', 'Новую апелляцию можно подать через ' + Math.ceil(((last.done || last.t) + APPEAL_GAP - t) / 36e5) + ' ч');
	await env.DB.prepare('INSERT INTO appeals (player, t, ban_at, text) VALUES (?, ?, ?, ?)').bind(p.id, t, p.ban_at || 0, m).run();
	return json({ ok: 1, ap: apOut({ st: 'open', t: t }) });
}

function cmd(env, player, k, d, by) {
	return env.DB.prepare('INSERT INTO cmds (player, t, k, d, by) VALUES (?, ?, ?, ?, ?)').bind(player, Date.now(), k, JSON.stringify(d), by);
}

function sign(a) {
	return a.role === 'owner' ? 'Администрация' : 'Модератор ' + a.name;
}

async function act(req, env, a) {
	const b = await body(req, 8192), k = String(b.a || ''), t = Date.now(), DB = env.DB;
	if (OWNER.indexOf(k) > -1 && a.role !== 'owner')
		throw new Fail(403, 'owner', 'Это может только владелец');
	let res = { ok: 1 }, tgt = null, info = null;
	switch (k) {
	case 'ban': {
		const p = await target(env, b.id, a, k), r = text(b.r, 200) || 'без объяснений';
		await DB.prepare('UPDATE players SET banned = 1, ban_reason = ?, ban_by = ?, ban_at = ? WHERE id = ?').bind(r, a.who, t, p.id).run();
		tgt = p.id;
		info = { nick: p.nick, r: r };
		break;
	}
	case 'unban': {
		const p = await target(env, b.id, a, k);
		await DB.batch([
			DB.prepare('UPDATE players SET banned = 0, ban_reason = NULL, ban_by = NULL, ban_at = NULL WHERE id = ?').bind(p.id),
			DB.prepare('UPDATE appeals SET st = \'ok\', by = ?, done = ? WHERE player = ? AND st = \'open\'').bind(a.who, t, p.id)
		]);
		tgt = p.id;
		info = { nick: p.nick };
		break;
	}
	case 'appeal': {
		const ap = await DB.prepare('SELECT * FROM appeals WHERE id = ?').bind(int(b.ap, 1, 9e15, 0)).first();
		if (!ap || ap.st !== 'open')
			throw new Fail(404, 'none', 'Нет такой открытой апелляции');
		const p = await target(env, ap.player, a, 'unban'), ok = !!b.ok, reply = text(b.reply, 300);
		const st = [ DB.prepare('UPDATE appeals SET st = ?, reply = ?, by = ?, done = ? WHERE id = ?').bind(ok ? 'ok' : 'no', reply || null, a.who, t, ap.id) ];
		if (ok)
			st.push(DB.prepare('UPDATE players SET banned = 0, ban_reason = NULL, ban_by = NULL, ban_at = NULL WHERE id = ?').bind(p.id));
		const said = reply ? (/[.!?…)]$/.test(reply) ? reply : reply + '.') : '';
		st.push(cmd(env, p.id, 'msg', { text: ok ? 'Апелляцию приняли, бан снят.' + (said ? ' ' + said : '') : 'Апелляцию отклонили.' + (said ? ' Ответ: ' + said : '') + ' Новую можно подать через сутки.', by: sign(a) }, a.who));
		await DB.batch(st);
		tgt = p.id;
		info = { nick: p.nick, ok: ok, reply: reply };
		break;
	}
	case 'rename': {
		const p = await target(env, b.id, a, k), nick = cleanNick(b.nick);
		if (!nick)
			throw new Fail(400, 'nick', NICK_RULE);
		const key = nickKey(nick);
		const clash = await DB.prepare('SELECT id FROM players WHERE nkey = ? AND id != ?').bind(key, p.id).first();
		if (clash)
			throw new Fail(409, 'taken', 'Этот ник занят');
		await DB.batch([
			DB.prepare('UPDATE players SET nick = ?, nkey = ? WHERE id = ?').bind(nick, key, p.id),
			cmd(env, p.id, 'msg', { text: 'Тебе сменили ник: был «' + p.nick + '», теперь «' + nick + '».', by: sign(a) }, a.who)
		]);
		tgt = p.id;
		info = { from: p.nick, to: nick };
		break;
	}
	case 'reset':
	case 'wipe': {
		const p = await target(env, b.id, a, k), st = [
			DB.prepare('UPDATE players SET ' + RESET + ' WHERE id = ?').bind(p.id),
			DB.prepare('UPDATE events SET hidden = 1 WHERE player = ?').bind(p.id)
		];
		if (k === 'wipe')
			st.push(cmd(env, p.id, 'wipe', { by: sign(a) }, a.who));
		await DB.batch(st);
		tgt = p.id;
		info = { nick: p.nick };
		break;
	}
	case 'heads': {
		const p = await target(env, b.id, a, k), n = int(b.n, -1e6, 1e6, 0);
		if (!n)
			throw new Fail(400, 'n', 'Сколько голов? Не ноль');
		await DB.batch([
			DB.prepare('UPDATE players SET calc = calc + ? WHERE id = ?').bind(n, p.id),
			cmd(env, p.id, 'heads', { n: n, why: text(b.why, 120), by: sign(a) }, a.who)
		]);
		tgt = p.id;
		info = { nick: p.nick, n: n };
		break;
	}
	case 'buff': {
		const p = await target(env, b.id, a, k);
		if (BUFFS.indexOf(b.b) < 0)
			throw new Fail(400, 'b', 'Нет такого баффа');
		await cmd(env, p.id, 'buff', { b: b.b, by: sign(a) }, a.who).run();
		tgt = p.id;
		info = { nick: p.nick, b: b.b };
		break;
	}
	case 'msg': {
		const p = await target(env, b.id, a, k), m = text(b.text, 300);
		if (!m)
			throw new Fail(400, 'text', 'Пустое сообщение');
		await cmd(env, p.id, 'msg', { text: m, by: sign(a) }, a.who).run();
		tgt = p.id;
		info = { nick: p.nick, text: m };
		break;
	}
	case 'badge': {
		const p = await target(env, b.id, a, k), m = text(b.text, 20);
		await DB.prepare('UPDATE players SET badge = ? WHERE id = ?').bind(m || null, p.id).run();
		tgt = p.id;
		info = { nick: p.nick, badge: m };
		break;
	}
	case 'note': {
		const p = await target(env, b.id, a, k), m = text(b.text, 300);
		await DB.prepare('UPDATE players SET note = ? WHERE id = ?').bind(m || null, p.id).run();
		tgt = p.id;
		info = { nick: p.nick };
		break;
	}
	case 'clear': {
		const p = await target(env, b.id, a, k);
		await DB.prepare('UPDATE players SET sus = 0 WHERE id = ?').bind(p.id).run();
		tgt = p.id;
		info = { nick: p.nick };
		break;
	}
	case 'hide':
	case 'unhide': {
		const id = int(b.ev, 1, 9e15, 0);
		if (a.role !== 'owner') {
			const o = await DB.prepare('SELECT p.staff FROM events e JOIN players p ON p.id = e.player WHERE e.id = ?').bind(id).first();
			if (o && o.staff)
				throw new Fail(403, 'rank', 'Это запись администрации, модератору её не скрыть');
		}
		const r = await DB.prepare('UPDATE events SET hidden = ? WHERE id = ?').bind(k === 'hide' ? 1 : 0, id).run();
		if (!r.meta.changes)
			throw new Fail(404, 'none', 'Нет такой записи');
		tgt = String(id);
		break;
	}
	case 'news': {
		const m = text(b.text, 300), days = int(b.days, 0, 365, 0);
		if (!m)
			throw new Fail(400, 'text', 'Пустое объявление');
		const r = await DB.prepare('INSERT INTO news (t, text, by, until) VALUES (?, ?, ?, ?)').bind(t, m, a.who, days ? t + days * 864e5 : null).run();
		res.id = r.meta.last_row_id;
		tgt = String(res.id);
		info = { text: m, days: days };
		break;
	}
	case 'unnews': {
		const id = int(b.nid, 1, 9e15, 0), r = await DB.prepare('UPDATE news SET off = 1 WHERE id = ?').bind(id).run();
		if (!r.meta.changes)
			throw new Fail(404, 'none', 'Нет такого объявления');
		tgt = String(id);
		break;
	}
	case 'delete': {
		const p = await target(env, b.id, a, k);
		await DB.batch([
			DB.prepare('DELETE FROM events WHERE player = ?').bind(p.id),
			DB.prepare('DELETE FROM cmds WHERE player = ?').bind(p.id),
			DB.prepare('DELETE FROM appeals WHERE player = ?').bind(p.id),
			DB.prepare('DELETE FROM players WHERE id = ?').bind(p.id)
		]);
		tgt = p.id;
		info = { nick: p.nick };
		break;
	}
	case 'gift': {
		const n = int(b.n, 0, 1e5, 0), bf = BUFFS.indexOf(b.b) > -1 ? b.b : null, why = text(b.why, 160);
		if (!n && !bf)
			throw new Fail(400, 'gift', 'Подарок пустой');
		const st = [];
		if (n) {
			st.push(cmd(env, '*', 'heads', { n: n, why: why, by: sign(a) }, a.who));
			st.push(DB.prepare('UPDATE players SET calc = calc + ? WHERE created <= ?').bind(n, t));
		}
		if (bf)
			st.push(cmd(env, '*', 'buff', { b: bf, by: sign(a) }, a.who));
		const label = { kol: 'Колядки', vpn: 'VPN-щит', bd: 'Бэкдор', ins: 'Офшор' };
		st.push(DB.prepare('INSERT INTO news (t, text, by, until) VALUES (?, ?, ?, ?)').bind(t, 'Подарок всем: ' + [ n ? '+' + n + ' голов' : '', bf ? label[bf] : '' ].filter(Boolean).join(' и ') + (why ? '. ' + why : ''), a.who, t + 3 * 864e5));
		await DB.batch(st);
		info = { n: n, b: bf, why: why };
		break;
	}
	case 'reg': {
		const on = !!b.on;
		await DB.prepare('INSERT INTO kv (k, v) VALUES (\'reg\', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v').bind(on ? 'on' : 'off').run();
		info = { on: on };
		break;
	}
	case 'season': {
		if (b.confirm !== 'СБРОС')
			throw new Fail(400, 'confirm', 'Напиши СБРОС, чтобы подтвердить');
		await DB.batch([
			DB.prepare('UPDATE players SET ' + RESET),
			DB.prepare('UPDATE events SET hidden = 1 WHERE hidden = 0')
		]);
		break;
	}
	case 'modadd': {
		const name = text(b.name, 24);
		if (!name)
			throw new Fail(400, 'name', 'Как зовут модератора?');
		const key = 'kmod-' + rid(32), id = rid(10);
		await DB.prepare('INSERT INTO mods (id, name, kh, created, by) VALUES (?, ?, ?, ?, ?)').bind(id, name, await sha(key), t, a.who).run();
		res.key = key;
		res.id = id;
		tgt = id;
		info = { name: name };
		break;
	}
	case 'moddel': {
		const r = await DB.prepare('UPDATE mods SET revoked = 1 WHERE id = ?').bind(String(b.mid || '')).run();
		if (!r.meta.changes)
			throw new Fail(404, 'none', 'Нет такого модератора');
		await DB.prepare('UPDATE players SET staff = NULL WHERE staff = ?').bind('mod:' + String(b.mid)).run();
		tgt = String(b.mid);
		break;
	}
	default:
		throw new Fail(400, 'act', 'Нет такого действия');
	}
	await DB.prepare('INSERT INTO audit (t, who, act, target, d) VALUES (?, ?, ?, ?, ?)').bind(t, a.who, k, tgt, info ? JSON.stringify(info) : null).run();
	return json(res);
}

async function adminGet(req, env, url, a, path) {
	const DB = env.DB;
	if (path === 'me') {
		const pid = await bindStaff(req, env, a);
		const ap = await DB.prepare('SELECT COUNT(*) AS n FROM appeals WHERE st = \'open\'').first();
		return json({ role: a.role, name: a.name, me: pid, appeals: ap ? ap.n : 0 });
	}
	if (path === 'state') {
		const r = await DB.prepare('SELECT COUNT(*) AS players, SUM(banned) AS banned, SUM(CASE WHEN sus > 0 THEN 1 ELSE 0 END) AS sus FROM players').first();
		const ap = await DB.prepare('SELECT COUNT(*) AS n FROM appeals WHERE st = \'open\'').first();
		return json({ reg: (await kv(env, 'reg')) !== 'off', players: r.players || 0, banned: r.banned || 0, sus: r.sus || 0, appeals: ap ? ap.n : 0 });
	}
	if (path === 'appeals') {
		const st = [ 'open', 'ok', 'no', 'all' ].indexOf(url.searchParams.get('st')) > -1 ? url.searchParams.get('st') : 'open';
		const r = await DB.prepare('SELECT a.id, a.player, a.t, a.ban_at, a.text, a.st, a.reply, a.by, a.done, p.nick, p.banned, p.ban_reason, p.ban_by, p.ban_at AS pban, p.staff FROM appeals a JOIN players p ON p.id = a.player WHERE (?1 = \'all\' OR a.st = ?1) ORDER BY a.id DESC LIMIT 60').bind(st).all();
		return json({ rows: r.results });
	}
	if (path === 'players') {
		const q = text(url.searchParams.get('q'), 32), key = q ? '%' + nickKey(q).replace(/[%_\\]/g, '\\$&') + '%' : '';
		const sort = SORT[url.searchParams.get('sort')] || SORT.seen, lim = int(url.searchParams.get('lim'), 1, 100, 40), off = int(url.searchParams.get('off'), 0, 1e6, 0);
		const r = await DB.prepare('SELECT ' + HEADS + ' AS h, *, (SELECT COUNT(*) FROM players q WHERE q.ip = players.ip) AS twins FROM players WHERE (?1 = \'\' OR nkey LIKE ?2 ESCAPE \'\\\' OR id = ?1) ORDER BY ' + sort + ' LIMIT ?3 OFFSET ?4').bind(q, key, lim, off).all();
		return json({ rows: r.results.map((p) => { delete p.tok; delete p.nkey; return p; }) });
	}
	if (path === 'player') {
		const id = url.searchParams.get('id') || '';
		const p = await DB.prepare('SELECT ' + HEADS + ' AS h, * FROM players WHERE id = ?').bind(id).first();
		if (!p)
			throw new Fail(404, 'none', 'Нет такого игрока');
		delete p.tok;
		delete p.nkey;
		const ev = await DB.prepare('SELECT id, t, ct, k, d, feed, hidden FROM events WHERE player = ? ORDER BY id DESC LIMIT 60').bind(id).all();
		const cm = await DB.prepare('SELECT id, t, k, d, by FROM cmds WHERE player = ? ORDER BY id DESC LIMIT 20').bind(id).all();
		const tw = p.ip ? await DB.prepare('SELECT id, nick, banned FROM players WHERE ip = ? AND id != ? LIMIT 20').bind(p.ip, id).all() : { results: [] };
		return json({ p: p, ev: ev.results, cmds: cm.results, twins: tw.results });
	}
	if (path === 'audit') {
		const off = int(url.searchParams.get('off'), 0, 1e6, 0);
		const r = await DB.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 100 OFFSET ?').bind(off).all();
		return json({ rows: r.results });
	}
	if (path === 'news') {
		const r = await DB.prepare('SELECT * FROM news ORDER BY id DESC LIMIT 50').all();
		return json({ rows: r.results });
	}
	if (path === 'mods') {
		if (a.role !== 'owner')
			throw new Fail(403, 'owner', 'Это может только владелец');
		const r = await DB.prepare('SELECT id, name, created, by, used, revoked FROM mods ORDER BY created DESC').all();
		return json({ rows: r.results });
	}
	throw new Fail(404, 'route', 'Нет такого адреса');
}

async function route(req, env, ctx) {
	const url = new URL(req.url), path = url.pathname.replace(/\/+$/, ''), M = req.method;
	if (Math.random() < .02)
		ctx.waitUntil(env.DB.prepare('DELETE FROM rl WHERE exp < ?').bind(Date.now()).run().catch(() => {}));
	if (path.indexOf('/v1/admin/') === 0) {
		const a = await admin(req, env), sub = path.slice(10);
		if (M === 'POST' && sub === 'act')
			return act(req, env, a);
		if (M === 'GET')
			return adminGet(req, env, url, a, sub);
		throw new Fail(405, 'method', 'Не тот метод');
	}
	if (M === 'POST' && path === '/v1/register')
		return register(req, env);
	if (M === 'POST' && path === '/v1/sync')
		return sync(req, env);
	if (M === 'POST' && path === '/v1/rotate')
		return rotate(req, env);
	if (M === 'POST' && path === '/v1/appeal')
		return appeal(req, env);
	if (M !== 'GET')
		throw new Fail(405, 'method', 'Не тот метод');
	budget('g:' + (req.headers.get('CF-Connecting-IP') || ''), 120, 60);
	if (path === '' || path === '/v1/ping')
		return json({ ok: 1, t: Date.now(), name: 'kadr-stats' });
	if (path === '/v1/top')
		return top(env, url);
	if (path === '/v1/feed')
		return feed(env, url);
	if (path === '/v1/sum')
		return sum(env);
	if (path === '/v1/player')
		return profile(env, url);
	if (path === '/v1/news')
		return json({ rows: await news(env, Date.now(), 5) });
	throw new Fail(404, 'route', 'Нет такого адреса');
}

export default {
	async scheduled(ev, env) {
		const t = Date.now();
		await env.DB.batch([
			env.DB.prepare('DELETE FROM rl WHERE exp < ?').bind(t),
			env.DB.prepare('DELETE FROM events WHERE feed = 0 AND t < ?').bind(t - 45 * 864e5)
		]);
	},
	async fetch(req, env, ctx) {
		if (req.method === 'OPTIONS')
			return new Response(null, { status: 204, headers: CORS });
		try {
			return await route(req, env, ctx);
		}
		catch (e) {
			if (e instanceof Fail)
				return json({ error: e.code, msg: e.message }, e.status);
			console.error(e && e.stack || e);
			return json({ error: 'server', msg: 'Сервер прилёг, попробуй позже' }, 500);
		}
	}
};
