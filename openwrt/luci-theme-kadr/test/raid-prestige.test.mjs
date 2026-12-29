import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAID_JS_PATH = path.resolve(__dirname, '../htdocs/luci-static/kadr/kadr-raid.js');
const RAID_SRC = fs.readFileSync(RAID_JS_PATH, 'utf8');

const HOUR = 36e5;
const COOL = 12 * HOUR;

function makeClassList() {
	const set = new Set();
	return {
		add: (...cls) => cls.forEach((c) => set.add(c)),
		remove: (...cls) => cls.forEach((c) => set.delete(c)),
		toggle: (c, force) => {
			if (force === undefined) {
				if (set.has(c)) { set.delete(c); return false; }
				set.add(c); return true;
			}
			if (force) { set.add(c); return true; }
			set.delete(c); return false;
		},
		contains: (c) => set.has(c)
	};
}

function makeElement(tag) {
	const attrs = new Map();
	const children = [];
	const el = {
		tagName: String(tag || 'div').toUpperCase(),
		className: '',
		textContent: '',
		innerHTML: '',
		children,
		classList: makeClassList(),
		style: {
			setProperty: () => {},
			removeProperty: () => {}
		},
		setAttribute: (k, v) => attrs.set(k, String(v)),
		getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
		removeAttribute: (k) => attrs.delete(k),
		appendChild: (c) => {
			children.push(c);
			if (c && typeof c === 'object') c.parentNode = el;
			return c;
		},
		removeChild: (c) => {
			const i = children.indexOf(c);
			if (i >= 0) children.splice(i, 1);
			return c;
		},
		remove: () => {
			if (el.parentNode) el.parentNode.removeChild(el);
		},
		addEventListener: () => {},
		removeEventListener: () => {},
		querySelector: (sel) => {
			const parts = String(sel || '').trim().split(/\s+/);
			const matchOne = (node, tok) => {
				if (!node || !node.tagName) return false;
				if (tok.startsWith('.')) {
					const cls = tok.slice(1);
					return String(node.className || '').split(/\s+/).includes(cls) || node.classList.contains(cls);
				}
				return node.tagName.toLowerCase() === tok.toLowerCase();
			};
			const find = (root, idx) => {
				for (const c of root.children || []) {
					if (!c || typeof c !== 'object' || !c.tagName) continue;
					if (matchOne(c, parts[idx])) {
						if (idx === parts.length - 1) return c;
						const sub = find(c, idx + 1);
						if (sub) return sub;
					}
					const deeper = find(c, idx);
					if (deeper) return deeper;
				}
				return null;
			};
			return find(el, 0);
		},
		querySelectorAll: () => [],
		getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }),
		getContext: () => ({
			clearRect: () => {},
			fillRect: () => {},
			drawImage: () => {},
			save: () => {},
			restore: () => {},
			translate: () => {},
			rotate: () => {},
			scale: () => {},
			beginPath: () => {},
			arc: () => {},
			fill: () => {},
			stroke: () => {},
			getImageData: () => ({ data: new Uint8ClampedArray(4) }),
			putImageData: () => {}
		})
	};
	return el;
}

function createHarness(initialStorage = {}) {
	const store = new Map(Object.entries(initialStorage));
	const listeners = new Map();
	let nextTimerId = 1;
	let pullCount = 0;

	const localStorage = {
		getItem: (k) => (store.has(k) ? store.get(k) : null),
		setItem: (k, v) => store.set(k, String(v)),
		removeItem: (k) => store.delete(k),
		clear: () => store.clear()
	};

	const documentElement = makeElement('html');
	documentElement.setAttribute('data-kadr-version', '2.0.0');
	const head = makeElement('head');
	const body = makeElement('body');

	const document = {
		currentScript: { src: '/luci-static/kadr/kadr-raid.js?v=test' },
		documentElement,
		head,
		body,
		visibilityState: 'visible',
		createElement: (tag) => makeElement(tag),
		createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
		getElementById: () => null,
		querySelector: () => null,
		querySelectorAll: () => [],
		addEventListener: () => {},
		removeEventListener: () => {}
	};

	const win = {
		document,
		localStorage,
		Math,
		Date,
		JSON,
		Object,
		Array,
		String,
		Number,
		Boolean,
		RegExp,
		Error,
		Promise,
		isFinite,
		isNaN,
		parseInt,
		parseFloat,
		performance: { now: () => Date.now() },
		innerWidth: 1280,
		innerHeight: 720,
		devicePixelRatio: 1,
		location: { href: 'http://localhost/', pathname: '/' },
		navigator: { userAgent: 'node-test' },
		getComputedStyle: () => ({ getPropertyValue: () => '255 255 255' }),
		setTimeout: () => nextTimerId++,
		clearTimeout: () => {},
		setInterval: () => nextTimerId++,
		clearInterval: () => {},
		requestAnimationFrame: () => nextTimerId++,
		cancelAnimationFrame: () => {},
		addEventListener: (ev, fn) => {
			if (!listeners.has(ev)) listeners.set(ev, []);
			listeners.get(ev).push(fn);
		},
		removeEventListener: () => {},
		dispatchEvent: (ev) => {
			const fns = listeners.get(ev.type || ev) || [];
			fns.forEach((fn) => fn(ev));
		},
		fetch: () => Promise.resolve({ ok: false, status: 404, blob: () => Promise.resolve({}) }),
		KadrSync: {
			pull: () => {
				pullCount++;
				return Promise.resolve();
			},
			raidChanged: () => {}
		}
	};
	win.window = win;
	win.self = win;

	vm.createContext(win);
	vm.runInContext(RAID_SRC, win, { filename: 'kadr-raid.js' });

	return {
		win,
		raid: () => win.KadrRaid.state(),
		debug: win.KadrRaid.debug,
		BAL: win.KadrRaid.debug.bal,
		store,
		getPullCount: () => pullCount
	};
}

function callAsync(fn) {
	return new Promise((resolve) => {
		let settled = false;
		fn((res) => {
			if (!settled) {
				settled = true;
				resolve(res);
			}
		});
		// Fallback microtask flush if callback is not invoked (e.g. blocked before pull)
		Promise.resolve().then(() => Promise.resolve()).then(() => {
			if (!settled) {
				settled = true;
				resolve(undefined);
			}
		});
	});
}

test('fresh_and_clean_defaults', () => {
	const freshH = createHarness();
	const freshState = freshH.raid();
	assert.equal(freshState.lvlOff, 0);
	assert.equal(freshState.dropAt, 0);
	assert.equal(freshState.prestige, 0);

	// clean() clamps lvlOff to [0, rawLvl], prestige to [0, 99], dropAt >= 0
	const dirtyHigh = {
		wins: 4,
		losses: 2, // rawLvl = 4 - floor(2/2) = 3
		lvlOff: 10,
		dropAt: -500,
		prestige: 150
	};
	const highH = createHarness({ 'kadr-luci-raid': JSON.stringify(dirtyHigh) });
	assert.equal(highH.raid().lvlOff, 3);
	assert.equal(highH.raid().dropAt, 0);
	assert.equal(highH.raid().prestige, 99);

	const dirtyLow = {
		wins: 4,
		losses: 0,
		lvlOff: -7,
		dropAt: 12345,
		prestige: -3
	};
	const lowH = createHarness({ 'kadr-luci-raid': JSON.stringify(dirtyLow) });
	assert.equal(lowH.raid().lvlOff, 0);
	assert.equal(lowH.raid().dropAt, 12345);
	assert.equal(lowH.raid().prestige, 0);
});

test('bal_formulas_with_prestige', () => {
	const h = createHarness();
	const { debug, BAL } = h;

	debug.set({ dmg: 4, prestige: 0 });
	assert.ok(Math.abs(BAL.turret() - 2.4) < 1e-9);
	assert.equal(BAL.reward('anus', 14, true), 7);
	assert.equal(BAL.reward('rkn', 14, false), 7);
	assert.equal(BAL.spare(14), 6);

	debug.set({ dmg: 4, prestige: 1 });
	assert.ok(Math.abs(BAL.turret() - 2.4 * 1.2) < 1e-9);
	assert.equal(BAL.reward('anus', 14, true), Math.round(7 * 1.15)); // 8
	assert.equal(BAL.reward('rkn', 14, false), Math.round(7 * 1.15)); // 8
	assert.equal(BAL.spare(14), Math.round(6 * 1.15)); // 7

	debug.set({ dmg: 4, prestige: 2 });
	assert.ok(Math.abs(BAL.turret() - 2.4 * 1.4) < 1e-9);
	assert.equal(BAL.reward('anus', 14, true), Math.round(7 * 1.3)); // 9
	assert.equal(BAL.reward('rkn', 14, false), Math.round(7 * 1.3)); // 9
	assert.equal(BAL.spare(14), Math.round(6 * 1.3)); // 8
});

test('rollback_normal_and_partial', async () => {
	const h = createHarness();
	const { debug, BAL, raid } = h;

	debug.set({ wins: 10, losses: 0, lvlOff: 0, dropAt: 0, heads: 25, dmg: 3 });
	assert.equal(BAL.lvl(), 10);

	const before = Date.now();
	await callAsync(debug.drop);

	assert.equal(BAL.lvl(), 5);
	assert.equal(raid().lvlOff, 5);
	assert.ok(raid().dropAt >= before + COOL - 1000, 'dropAt should be ~12h from now');
	assert.equal(raid().heads, 25);
	assert.equal(raid().dmg, 3);
	assert.equal(raid().wins, 10);
	assert.equal(raid().losses, 0);

	// Second call during cooldown is a no-op
	const savedDropAt = raid().dropAt;
	await callAsync(debug.drop);
	assert.equal(BAL.lvl(), 5);
	assert.equal(raid().lvlOff, 5);
	assert.equal(raid().dropAt, savedDropAt);

	// Partial rollback from lvl = 2 with expired cooldown -> clamps to lvl = 0, lvlOff === rawLvl
	debug.set({ wins: 10, losses: 0, lvlOff: 8, dropAt: Date.now() - 1000 });
	assert.equal(BAL.lvl(), 2);
	await callAsync(debug.drop);
	assert.equal(BAL.lvl(), 0);
	assert.equal(raid().lvlOff, BAL.rawLvl());
	assert.equal(raid().lvlOff, 10);
});

test('loss_at_level_zero_does_not_stick', () => {
	const h = createHarness();
	const { debug, BAL, raid } = h;

	debug.set({ wins: 10, losses: 0, lvlOff: 10, seen: { anus: true } });
	assert.equal(BAL.rawLvl(), 10);
	assert.equal(BAL.lvl(), 0);

	// Lose 2 fights -> losses = 2, rawLvl = 9, lvlOff must clamp to 9
	debug.begin('anus');
	debug.finish(false);
	debug.begin('anus');
	debug.finish(false);

	assert.equal(raid().losses, 2);
	assert.equal(BAL.rawLvl(), 9);
	assert.equal(raid().lvlOff, 9);
	assert.equal(BAL.lvl(), 0);

	// Win 1 fight -> wins = 11, rawLvl = 10, lvlOff stays 9 -> BAL.lvl() === 1 (ур. 2)
	debug.begin('anus');
	debug.finish(true);

	assert.equal(raid().wins, 11);
	assert.equal(BAL.rawLvl(), 10);
	assert.equal(raid().lvlOff, 9);
	assert.equal(BAL.lvl(), 1);
});

test('prestige_resets_and_preserves', async () => {
	const h = createHarness();
	const { debug, BAL, raid, store } = h;

	const own = [ 'tower:brick', 'gun:steel', 'shot:bolt', 'router:brick', 'tower:gold' ];
	const skin = { tower: 'gold', gun: 'steel', shot: 'bolt', router: 'brick' };

	debug.set({
		wins: 14,
		losses: 0,
		lvlOff: 0,
		prestige: 0,
		heads: 80,
		dmg: 8,
		regen: 3,
		hp: { t0: 40, t1: 50, r: 60 },
		own: own.slice(),
		skin: { ...skin },
		sw: true,
		kol: 1,
		buff: 1,
		bd: 1,
		ins: 1,
		next: 9999999999999,
		dropAt: Date.now() + HOUR
	});

	assert.equal(BAL.lvl(), 14);
	await callAsync(debug.prestige);

	const s = raid();
	assert.equal(s.prestige, 1);
	assert.equal(BAL.lvl(), 0);
	assert.equal(s.lvlOff, BAL.rawLvl());
	assert.equal(s.heads, 0);
	assert.equal(s.dmg, 0);
	assert.equal(s.regen, 0);
	assert.deepEqual({ ...s.hp }, { t0: 100, t1: 100, r: 100 });
	assert.equal(s.dropAt, 0);

	// Preserved fields
	assert.deepEqual(Array.from(s.own), own);
	assert.deepEqual({ ...s.skin }, skin);
	assert.equal(s.sw, true);
	assert.equal(s.kol, 1);
	assert.equal(s.buff, 1);
	assert.equal(s.bd, 1);
	assert.equal(s.ins, 1);
	assert.equal(s.wins, 14);
	assert.equal(s.losses, 0);
	assert.equal(s.next, 9999999999999);

	// Queued prestige event in kadr-luci-net
	const netQueue = JSON.parse(store.get('kadr-luci-net') || '{"q":[]}');
	const ev = netQueue.q.find((e) => e.k === 'prestige');
	assert.ok(ev, 'expected a prestige event in kadr-luci-net');
	assert.deepEqual(ev.d, { p: 1, l: 14, h: 80 });
});

test('prestige_and_rollback_blocked_when_ineligible_or_fighting', async () => {
	const h = createHarness();
	const { debug, BAL, raid } = h;

	// Prestige blocked when lvl < 14
	debug.set({ wins: 13, losses: 0, lvlOff: 0, heads: 50, prestige: 0, seen: { anus: true } });
	await callAsync(debug.prestige);
	assert.equal(raid().prestige, 0);
	assert.equal(raid().heads, 50);

	// Rollback blocked when lvl === 0
	debug.set({ wins: 5, losses: 0, lvlOff: 5, dropAt: 0 });
	assert.equal(BAL.lvl(), 0);
	await callAsync(debug.drop);
	assert.equal(raid().lvlOff, 5);
	assert.equal(raid().dropAt, 0);

	// Both blocked during an active fight
	debug.set({ wins: 14, losses: 0, lvlOff: 0, heads: 80, dropAt: 0, prestige: 0, seen: { anus: true } });
	debug.begin('anus');
	assert.ok(debug.fight(), 'fight should be active');

	await callAsync(debug.prestige);
	assert.equal(raid().prestige, 0);
	assert.equal(raid().heads, 80);

	await callAsync(debug.drop);
	assert.equal(raid().lvlOff, 0);
	assert.equal(raid().dropAt, 0);
});

test('snap_includes_pr', () => {
	const h = createHarness();
	const { debug } = h;

	assert.equal(debug.snap().pr, 0);
	debug.set({ prestige: 3 });
	assert.equal(debug.snap().pr, 3);
});
