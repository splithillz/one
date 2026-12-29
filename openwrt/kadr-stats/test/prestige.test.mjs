import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { timingSafeEqual, createHash } from 'node:crypto';
import worker from '../src/index.js';

if (typeof globalThis.crypto.subtle.timingSafeEqual !== 'function') {
	globalThis.crypto.subtle.timingSafeEqual = (a, b) => timingSafeEqual(a, b);
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function sha256(s) {
	return createHash('sha256').update(s).digest('hex');
}

function makePlayer(overrides = {}) {
	const id = overrides.id || 'player000001';
	const rawTok = overrides.rawTok || 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6';
	return {
		id,
		nick: overrides.nick || 'Tester',
		nkey: (overrides.nick || 'Tester').toLowerCase(),
		tok: sha256(rawTok),
		created: 1700000000000,
		seen: 1700000000000,
		ip: '1234567890',
		mode: 'normal',
		ver: '1.8.7',
		heads: 50,
		base: 50,
		calc: 0,
		lvl: 14,
		prestige: 0,
		gw: 14,
		gl: 0,
		wins: 14,
		losses: 0,
		earned: 50,
		spent: 0,
		lost: 0,
		best: 10,
		k_anus: 4,
		k_kumys: 4,
		k_rkn: 3,
		k_spider: 3,
		bugs: 0,
		shot: 0,
		spins: 0,
		jacks: 0,
		triples: 0,
		slot: 0,
		buys: 0,
		fight_at: 0,
		banned: 0,
		ban_reason: null,
		ban_by: null,
		ban_at: null,
		badge: null,
		note: null,
		sus: 0,
		ack: 0,
		staff: null,
		...overrides,
		rawTok
	};
}

function createMockDB(initialPlayers = []) {
	const players = new Map();
	for (const p of initialPlayers) {
		const copy = { ...p };
		delete copy.rawTok;
		players.set(copy.id, copy);
	}
	const events = [];
	const queries = [];

	function applyPlayerUpdate(sql, args) {
		const m = /^UPDATE\s+players\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+id\s*=\s*\?)?$/i.exec(sql.trim());
		if (!m)
			throw new Error('Unhandled UPDATE players SQL: ' + sql);
		const assignments = m[1].split(',').map((s) => s.trim());
		const hasWhereId = /\s+WHERE\s+id\s*=\s*\?$/i.test(sql.trim());
		const targetRows = hasWhereId ? [ players.get(args[args.length - 1]) ].filter(Boolean) : [ ...players.values() ];
		for (const row of targetRows) {
			let idx = 0;
			for (const expr of assignments) {
				let mm;
				if ((mm = /^(\w+)\s*=\s*\1\s*\+\s*\?$/i.exec(expr))) {
					row[mm[1]] = (row[mm[1]] || 0) + args[idx++];
				}
				else if ((mm = /^(\w+)\s*=\s*\?$/i.exec(expr))) {
					row[mm[1]] = args[idx++];
				}
				else if ((mm = /^(\w+)\s*=\s*NULL$/i.exec(expr))) {
					row[mm[1]] = null;
				}
				else if ((mm = /^(\w+)\s*=\s*(-?\d+)$/i.exec(expr))) {
					row[mm[1]] = Number(mm[2]);
				}
				else {
					throw new Error('Unhandled SET expression: ' + expr);
				}
			}
		}
		return { meta: { changes: targetRows.length } };
	}

	function projectPubRow(row, selectClause) {
		const out = {};
		const cols = selectClause.split(',').map((c) => c.trim());
		for (const col of cols) {
			if (/\bAS\s+h$/i.test(col)) {
				out.h = row.base == null ? row.heads : Math.min(row.heads, Math.max(0, row.base + row.calc));
			}
			else if (/^\w+$/.test(col)) {
				out[col] = row[col];
			}
		}
		return out;
	}

	function exec(sql, args, mode) {
		queries.push({ sql, args: [ ...args ] });
		const s = sql.trim();

		if (/^SELECT \* FROM players WHERE id = \?$/i.test(s)) {
			const row = players.get(args[0]) || null;
			return mode === 'first' ? (row ? { ...row } : null) : { results: row ? [ { ...row } ] : [] };
		}
		if (/^SELECT id, nick, nkey, banned, ban_by, staff FROM players WHERE id = \?$/i.test(s)) {
			const row = players.get(args[0]) || null;
			return row ? { id: row.id, nick: row.nick, nkey: row.nkey, banned: row.banned, ban_by: row.ban_by, staff: row.staff } : null;
		}
		if (/^SELECT uid FROM events WHERE player = \?/i.test(s)) {
			const pid = args[0];
			const uids = new Set(JSON.parse(args[1] || '[]'));
			const found = events.filter((e) => e.player === pid && uids.has(e.uid)).map((e) => ({ uid: e.uid }));
			return { results: found };
		}
		if (/^INSERT OR IGNORE INTO events/i.test(s)) {
			const [ player, uid, t, ct, k, d, feed ] = args;
			if (!events.some((e) => e.player === player && e.uid === uid)) {
				events.push({ id: events.length + 1, player, uid, t, ct, k, d, feed, hidden: 0 });
			}
			return { meta: { changes: 1 } };
		}
		if (/^UPDATE players SET /i.test(s)) {
			return applyPlayerUpdate(s, args);
		}
		if (/^UPDATE events SET hidden = 1/i.test(s)) {
			for (const e of events) {
				if (!args.length || e.player === args[0])
					e.hidden = 1;
			}
			return { meta: { changes: events.length } };
		}
		if (/^SELECT COUNT\(\*\) AS n FROM players WHERE banned = 0$/i.test(s)) {
			const n = [ ...players.values() ].filter((p) => !p.banned).length;
			return { n };
		}
		if (/^SELECT (.+) FROM players WHERE banned = 0 ORDER BY (.+) LIMIT \?$/i.test(s)) {
			const m = /^SELECT (.+) FROM players WHERE banned = 0 ORDER BY (.+) LIMIT \?$/i.exec(s);
			const selectClause = m[1];
			const orderClause = m[2];
			const lim = args[0];
			const list = [ ...players.values() ].filter((p) => !p.banned).map((p) => ({
				raw: p,
				proj: projectPubRow(p, selectClause)
			}));
			const orderParts = orderClause.split(',').map((p) => p.trim());
			list.sort((a, b) => {
				for (const part of orderParts) {
					const pm = /^(\w+)\s+(ASC|DESC)$/i.exec(part);
					if (!pm)
						continue;
					const col = pm[1];
					const dir = pm[2].toUpperCase() === 'DESC' ? -1 : 1;
					const av = col === 'h' ? a.proj.h : (a.raw[col] || 0);
					const bv = col === 'h' ? b.proj.h : (b.raw[col] || 0);
					if (av !== bv)
						return (av - bv) * dir;
				}
				return 0;
			});
			return { results: list.slice(0, lim).map((x) => x.proj) };
		}
		if (/^SELECT .* FROM (cmds|news|rl|kv|mods|appeals)/i.test(s)) {
			return mode === 'first' ? null : { results: [] };
		}
		if (/^(INSERT|DELETE) /i.test(s)) {
			return { meta: { changes: 1, last_row_id: 1 } };
		}
		throw new Error('Unhandled SQL in mock DB: ' + s);
	}

	function prepare(sql) {
		const stmt = {
			sql,
			args: [],
			bind(...a) {
				this.args = a;
				return this;
			},
			async first() {
				return exec(this.sql, this.args, 'first');
			},
			async all() {
				return exec(this.sql, this.args, 'all');
			},
			async run() {
				return exec(this.sql, this.args, 'run');
			}
		};
		return stmt;
	}

	return {
		players,
		events,
		queries,
		DB: {
			prepare,
			async batch(stmts) {
				const out = [];
				for (const st of stmts)
					out.push(await st.run());
				return out;
			}
		}
	};
}

function makeCtx() {
	return { waitUntil() {} };
}

async function postSync(mock, player, payload, envExtra = {}) {
	const req = new Request('https://stats.example/v1/sync', {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${player.id}.${player.rawTok}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(payload)
	});
	const res = await worker.fetch(req, { DB: mock.DB, FIGHT_GAP: '0', ...envExtra }, makeCtx());
	return { status: res.status, json: await res.json() };
}

test('valid_prestige_event', async () => {
	const p = makePlayer({ id: 'pvalid000001', heads: 50, base: 50, calc: 0, lvl: 14, prestige: 0, sus: 0 });
	const mock = createMockDB([ p ]);

	const res = await postSync(mock, p, {
		ev: [ { u: 'evpr0001', t: Date.now(), k: 'prestige', d: { p: 1, l: 14, h: 50 } } ],
		snap: { h: 0, l: 0, w: 14, lo: 0, pr: 1 }
	});

	assert.equal(res.status, 200);
	const stored = mock.players.get(p.id);
	assert.equal(stored.prestige, 1);
	assert.equal(stored.calc, -50);
	assert.equal(stored.sus, 0);

	assert.equal(mock.events.length, 1);
	assert.equal(mock.events[0].k, 'prestige');
	assert.equal(mock.events[0].feed, 1);
	assert.deepEqual(JSON.parse(mock.events[0].d), { p: 1, l: 14, h: 50 });
});

test('invalid_prestige_rejected', async () => {
	// Subcase 1: l < 14
	const pLow = makePlayer({ id: 'pinval000001', heads: 20, base: 20, calc: 0, lvl: 10, prestige: 0, sus: 0 });
	const mockLow = createMockDB([ pLow ]);
	const resLow = await postSync(mockLow, pLow, {
		ev: [ { u: 'evbad001', t: Date.now(), k: 'prestige', d: { p: 1, l: 10, h: 20 } } ],
		snap: { h: 20, l: 10, w: 10, lo: 0, pr: 0 }
	});
	assert.equal(resLow.status, 200);
	assert.equal(mockLow.players.get(pLow.id).prestige, 0);
	assert.equal(mockLow.players.get(pLow.id).calc, 0);
	assert.equal((mockLow.players.get(pLow.id).sus & 4), 4);
	assert.equal(mockLow.events.length, 1);
	assert.equal(mockLow.events[0].feed, 0);
	assert.equal(JSON.parse(mockLow.events[0].d).z, 1);

	// Subcase 2: skipped rank (p: 3 when current prestige is 0)
	const pSkip = makePlayer({ id: 'pinval000002', heads: 20, base: 20, calc: 0, lvl: 14, prestige: 0, sus: 0 });
	const mockSkip = createMockDB([ pSkip ]);
	const resSkip = await postSync(mockSkip, pSkip, {
		ev: [ { u: 'evbad002', t: Date.now(), k: 'prestige', d: { p: 3, l: 14, h: 20 } } ],
		snap: { h: 20, l: 14, w: 14, lo: 0, pr: 0 }
	});
	assert.equal(resSkip.status, 200);
	assert.equal(mockSkip.players.get(pSkip.id).prestige, 0);
	assert.equal(mockSkip.players.get(pSkip.id).calc, 0);
	assert.equal((mockSkip.players.get(pSkip.id).sus & 4), 4);
	assert.equal(mockSkip.events.length, 1);
	assert.equal(mockSkip.events[0].feed, 0);
	assert.equal(JSON.parse(mockSkip.events[0].d).z, 1);
});

test('snap_pr_spoof_flagged', async () => {
	const p = makePlayer({ id: 'pspoof000001', heads: 10, base: 10, calc: 0, lvl: 5, prestige: 0, sus: 0 });
	const mock = createMockDB([ p ]);

	const res = await postSync(mock, p, {
		ev: [],
		snap: { h: 10, l: 5, w: 5, lo: 0, pr: 99 }
	});

	assert.equal(res.status, 200);
	const stored = mock.players.get(p.id);
	assert.equal(stored.prestige, 0);
	assert.equal((stored.sus & 4), 4);
});

test('fight_cap_scales_with_prestige', async () => {
	// Valid prestige (p: 1) followed by fight win at l: 14 with h = Math.round(9 * 1.15) (10)
	const p1 = makePlayer({ id: 'pfight000001', heads: 50, base: 50, calc: 0, lvl: 14, prestige: 0, sus: 0 });
	const mock1 = createMockDB([ p1 ]);
	const h1 = Math.round(9 * 1.15);
	const res1 = await postSync(mock1, p1, {
		ev: [
			{ u: 'evpr1001', t: Date.now(), k: 'prestige', d: { p: 1, l: 14, h: 50 } },
			{ u: 'evfg1001', t: Date.now(), k: 'fight', d: { b: 'anus', w: 1, l: 14, h: h1, sec: 12 } }
		],
		snap: { h: h1, l: 1, w: 15, lo: 0, pr: 1 }
	});
	assert.equal(res1.status, 200);
	const fightEv1 = mock1.events.find((e) => e.k === 'fight');
	assert.ok(fightEv1, 'fight event should be recorded');
	assert.equal(JSON.parse(fightEv1.d).h, h1);

	// Valid prestige (p: 3) followed by fight win at l: 14 with h = Math.ceil((6 + 14) * 1.45) + 1 (30)
	const p3 = makePlayer({ id: 'pfight000002', heads: 50, base: 50, calc: 0, lvl: 14, prestige: 2, sus: 0 });
	const mock3 = createMockDB([ p3 ]);
	const h3 = Math.ceil((6 + 14) * 1.45) + 1;
	const res3 = await postSync(mock3, p3, {
		ev: [
			{ u: 'evpr3001', t: Date.now(), k: 'prestige', d: { p: 3, l: 14, h: 50 } },
			{ u: 'evfg3001', t: Date.now(), k: 'fight', d: { b: 'rkn', w: 1, l: 14, h: h3, sec: 15 } }
		],
		snap: { h: h3, l: 1, w: 15, lo: 0, pr: 3 }
	});
	assert.equal(res3.status, 200);
	const fightEv3 = mock3.events.find((e) => e.k === 'fight');
	assert.ok(fightEv3, 'fight event at prestige 3 should be recorded');
	assert.equal(JSON.parse(fightEv3.d).h, h3);

	// Invalid prestige before a fight does NOT raise the fight cap
	const pBad = makePlayer({ id: 'pfight000003', heads: 50, base: 50, calc: 0, lvl: 14, prestige: 0, sus: 0 });
	const mockBad = createMockDB([ pBad ]);
	const resBad = await postSync(mockBad, pBad, {
		ev: [
			{ u: 'evprb001', t: Date.now(), k: 'prestige', d: { p: 3, l: 14, h: 50 } },
			{ u: 'evfgb001', t: Date.now(), k: 'fight', d: { b: 'rkn', w: 1, l: 14, h: h3, sec: 15 } }
		],
		snap: { h: 50 + h3, l: 14, w: 15, lo: 0, pr: 0 }
	});
	assert.equal(resBad.status, 200);
	const fightEvBad = mockBad.events.find((e) => e.k === 'fight');
	assert.ok(fightEvBad, 'fight event after invalid prestige should be recorded');
	assert.equal(JSON.parse(fightEvBad.d).h, 22, 'fight cap should stay at prestige 0 cap (6 + 14 + 2 = 22)');
});

test('top_lvl_and_pub_include_prestige', async () => {
	const pA = makePlayer({ id: 'ptop00000001', nick: 'Alpha', lvl: 20, prestige: 0, wins: 50 });
	const pB = makePlayer({ id: 'ptop00000002', nick: 'Bravo', lvl: 3, prestige: 2, wins: 10 });
	const mock = createMockDB([ pA, pB ]);

	const req = new Request('https://stats.example/v1/top?by=lvl&lim=10');
	const res = await worker.fetch(req, { DB: mock.DB }, makeCtx());
	assert.equal(res.status, 200);
	const data = await res.json();

	const topQuery = mock.queries.find((q) => /ORDER BY/i.test(q.sql));
	assert.ok(topQuery, 'should query top players');
	assert.match(topQuery.sql, /ORDER BY prestige DESC, lvl DESC, wins DESC/);

	assert.equal(data.rows.length, 2);
	assert.equal(data.rows[0].id, 'ptop00000002');
	assert.equal(data.rows[0].pr, 2);
	assert.equal(data.rows[1].id, 'ptop00000001');
	assert.equal(data.rows[1].pr, 0);
});

test('reset_clears_prestige', async () => {
	const schemaSql = readFileSync(resolve(ROOT, 'schema.sql'), 'utf8');
	assert.match(schemaSql, /prestige\s+INTEGER\s+NOT\s+NULL\s+DEFAULT\s+0/i);

	const migratePath = resolve(ROOT, 'migrate-1.8.7.sql');
	assert.ok(existsSync(migratePath), 'migrate-1.8.7.sql must exist');
	const migrateSql = readFileSync(migratePath, 'utf8');
	assert.match(migrateSql, /ALTER\s+TABLE\s+players\s+ADD\s+COLUMN\s+prestige\s+INTEGER\s+NOT\s+NULL\s+DEFAULT\s+0/i);

	const adminKey = 'supersecretadminkey123456';
	const p1 = makePlayer({ id: 'preset000001', nick: 'ResetMe', prestige: 4 });
	const p2 = makePlayer({ id: 'preset000002', nick: 'SeasonMe', prestige: 7 });
	const mock = createMockDB([ p1, p2 ]);

	// Admin reset single player
	const resetReq = new Request('https://stats.example/v1/admin/act', {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${adminKey}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ a: 'reset', id: p1.id })
	});
	const resetRes = await worker.fetch(resetReq, { DB: mock.DB, ADMIN_KEY: adminKey }, makeCtx());
	assert.equal(resetRes.status, 200);
	const resetQuery = mock.queries.find((q) => /^UPDATE players SET /i.test(q.sql) && /WHERE id = \?/i.test(q.sql));
	assert.ok(resetQuery, 'reset should issue UPDATE players');
	assert.match(resetQuery.sql, /\bprestige\s*=\s*0\b/);
	assert.equal(mock.players.get(p1.id).prestige, 0);
	assert.equal(mock.players.get(p2.id).prestige, 7);

	// Admin season reset all players
	const seasonReq = new Request('https://stats.example/v1/admin/act', {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${adminKey}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ a: 'season', confirm: 'СБРОС' })
	});
	const seasonRes = await worker.fetch(seasonReq, { DB: mock.DB, ADMIN_KEY: adminKey }, makeCtx());
	assert.equal(seasonRes.status, 200);
	const seasonQuery = mock.queries.find((q) => /^UPDATE players SET /i.test(q.sql) && !/WHERE/i.test(q.sql));
	assert.ok(seasonQuery, 'season should issue UPDATE players without WHERE');
	assert.match(seasonQuery.sql, /\bprestige\s*=\s*0\b/);
	assert.equal(mock.players.get(p2.id).prestige, 0);
});
