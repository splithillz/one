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

function makeClassList(el) {
	const set = new Set();
	const syncFromClassName = () => {
		set.clear();
		for (const c of String(el._className || '').split(/\s+/)) {
			if (c) set.add(c);
		}
	};
	const syncToClassName = () => {
		el._className = Array.from(set).join(' ');
	};
	return {
		_sync: syncFromClassName,
		add: (...cls) => {
			syncFromClassName();
			cls.forEach((c) => { if (c) set.add(c); });
			syncToClassName();
		},
		remove: (...cls) => {
			syncFromClassName();
			cls.forEach((c) => set.delete(c));
			syncToClassName();
		},
		toggle: (c, force) => {
			syncFromClassName();
			let res;
			if (force === undefined) {
				if (set.has(c)) { set.delete(c); res = false; }
				else { set.add(c); res = true; }
			} else if (force) {
				set.add(c);
				res = true;
			} else {
				set.delete(c);
				res = false;
			}
			syncToClassName();
			return res;
		},
		contains: (c) => {
			syncFromClassName();
			return set.has(c);
		}
	};
}

function matchSimple(node, token) {
	if (!node || !node.tagName) return false;
	const parts = token.match(/[.#]?[^.#]+/g) || [];
	for (const p of parts) {
		if (p.startsWith('.')) {
			const cls = p.slice(1);
			if (!node.classList.contains(cls)) return false;
		} else if (p.startsWith('#')) {
			if (node.id !== p.slice(1)) return false;
		} else {
			if (node.tagName.toLowerCase() !== p.toLowerCase()) return false;
		}
	}
	return parts.length > 0;
}

function queryAll(root, selector) {
	const groups = String(selector || '').split(',').map((s) => s.trim()).filter(Boolean);
	const out = [];
	const seen = new Set();

	for (const sel of groups) {
		const parts = sel.split(/\s+/).filter(Boolean);
		const walk = (node, idx) => {
			for (const c of node.children || []) {
				if (!c || typeof c !== 'object' || !c.tagName) continue;
				if (matchSimple(c, parts[idx])) {
					if (idx === parts.length - 1) {
						if (!seen.has(c)) {
							seen.add(c);
							out.push(c);
						}
					} else {
						walk(c, idx + 1);
					}
				}
				walk(c, idx);
			}
		};
		walk(root, 0);
	}
	return out;
}

function makeElement(tag) {
	const attrs = new Map();
	const children = [];
	const listeners = new Map();
	const el = {
		nodeType: 1,
		tagName: String(tag || 'div').toUpperCase(),
		id: '',
		_className: '',
		innerHTML: '',
		children,
		parentNode: null,
		style: {
			setProperty: () => {},
			removeProperty: () => {}
		},
		get className() {
			return el._className;
		},
		set className(v) {
			el._className = String(v || '');
			el.classList._sync();
		},
		get firstChild() {
			return children[0] || null;
		},
		get textContent() {
			return children.map((c) => (c && c.textContent != null ? c.textContent : '')).join('');
		},
		set textContent(v) {
			children.length = 0;
			const s = String(v == null ? '' : v);
			if (s !== '') children.push({ nodeType: 3, textContent: s, parentNode: el });
		},
		get disabled() {
			return attrs.has('disabled');
		},
		set disabled(v) {
			if (v) attrs.set('disabled', '');
			else attrs.delete('disabled');
		},
		setAttribute: (k, v) => {
			if (k === 'id') el.id = String(v);
			attrs.set(k, String(v));
		},
		getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
		hasAttribute: (k) => attrs.has(k),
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
		addEventListener: (ev, fn) => {
			if (!listeners.has(ev)) listeners.set(ev, []);
			listeners.get(ev).push(fn);
		},
		removeEventListener: (ev, fn) => {
			const list = listeners.get(ev);
			if (!list) return;
			const i = list.indexOf(fn);
			if (i >= 0) list.splice(i, 1);
		},
		click: () => {
			if (el.disabled) return;
			const list = (listeners.get('click') || []).slice();
			const ev = { target: el, stopPropagation: () => {}, preventDefault: () => {} };
			for (const fn of list) fn(ev);
		},
		focus: () => {},
		querySelector: (sel) => queryAll(el, sel)[0] || null,
		querySelectorAll: (sel) => queryAll(el, sel),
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
			setTransform: () => {},
			beginPath: () => {},
			arc: () => {},
			fill: () => {},
			stroke: () => {},
			getImageData: () => ({ data: new Uint8ClampedArray(4) }),
			putImageData: () => {}
		})
	};
	el.classList = makeClassList(el);
	return el;
}

function flushAsync() {
	return new Promise((resolve) => setImmediate(resolve));
}

function createHarness(initialStorage = {}) {
	const store = new Map(Object.entries(initialStorage));
	const winListeners = new Map();
	let nextTimerId = 1;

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
	documentElement.appendChild(head);
	documentElement.appendChild(body);

	const document = {
		currentScript: { src: '/luci-static/kadr/kadr-raid.js?v=test' },
		documentElement,
		head,
		body,
		visibilityState: 'visible',
		createElement: (tag) => makeElement(tag),
		createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
		getElementById: (id) => queryAll(documentElement, '#' + id)[0] || null,
		querySelector: (sel) => queryAll(documentElement, sel)[0] || null,
		querySelectorAll: (sel) => queryAll(documentElement, sel),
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
			if (!winListeners.has(ev)) winListeners.set(ev, []);
			winListeners.get(ev).push(fn);
		},
		removeEventListener: () => {},
		dispatchEvent: (ev) => {
			const fns = winListeners.get(ev.type || ev) || [];
			fns.forEach((fn) => fn(ev));
		},
		fetch: () => Promise.resolve({ ok: false, status: 404, blob: () => Promise.resolve({}) }),
		KadrSync: {
			pull: () => Promise.resolve(),
			raidChanged: () => {}
		}
	};
	win.window = win;
	win.self = win;

	vm.createContext(win);
	vm.runInContext(RAID_SRC, win, { filename: 'kadr-raid.js' });

	return {
		win,
		document,
		raid: () => win.KadrRaid.state(),
		debug: win.KadrRaid.debug,
		ui: win.KadrRaid.debug.ui,
		openHQ: (stateOverrides = {}) => {
			win.KadrRaid.sync({ bugVerse: true, bugMode: 'hard' });
			win.KadrRaid.debug.set({
				seen: { shop: true, anus: true },
				net: { nick: 'Tester', id: 'p1', tok: 'a'.repeat(32), tt: 1 },
				...stateOverrides
			});
			win.KadrRaid.openShop();
			return document.querySelector('.kadr-shop-body');
		}
	};
}

function findShopRow(body, titlePrefix) {
	const rows = body.querySelectorAll('.kadr-shop-row');
	return rows.find((r) => r.textContent.includes(titlePrefix)) || null;
}

test('feed_text_prestige', () => {
	const h = createHarness();
	assert.ok(h.ui && typeof h.ui.feedText === 'function', 'expected debug.ui.feedText');
	assert.deepEqual(
		Array.from(h.ui.feedText({ k: 'prestige', d: { p: 2, l: 14, h: 40 } })),
		[ 'prestige', '— взял Престиж 2 на ур. 15' ]
	);
});

test('metric_lvl_with_and_without_prestige', () => {
	const h = createHarness();
	assert.ok(h.ui && typeof h.ui.metric === 'function', 'expected debug.ui.metric');
	assert.deepEqual(Array.from(h.ui.metric({ lvl: 4, pr: 0 }, 'lvl')), [ 'ур. 5', 'боссов' ]);
	assert.deepEqual(Array.from(h.ui.metric({ lvl: 4, pr: 2 }, 'lvl')), [ '★2 · ур. 5', 'боссов' ]);
});

test('nick_el_shows_prestige_badge', () => {
	const h = createHarness();
	assert.ok(h.ui && typeof h.ui.nickEl === 'function', 'expected debug.ui.nickEl');

	const withPr = h.ui.nickEl({ n: 'Test', b: null, pr: 3 });
	const badge = withPr.querySelector('.kadr-stats-pr');
	assert.ok(badge, 'expected .kadr-stats-pr badge when pr > 0');
	assert.equal(badge.textContent, '★3');

	const withoutPr = h.ui.nickEl({ n: 'Test', b: null, pr: 0 });
	assert.equal(withoutPr.querySelector('.kadr-stats-pr'), null, 'expected no .kadr-stats-pr when pr === 0');
});

test('hq_renders_rollback_and_prestige_rows', () => {
	const h = createHarness();

	// Case 1: wins = 15, prestige = 0 -> both enabled
	let body = h.openHQ({ wins: 15, losses: 0, lvlOff: 0, dropAt: 0, prestige: 0 });
	assert.ok(body, 'expected .kadr-shop-body');
	const titles = body.querySelectorAll('.kadr-opts-title').map((el) => el.textContent);
	assert.ok(titles.includes('Боссы и престиж'), 'expected section «Боссы и престиж»');

	let dropRow = findShopRow(body, 'Откат боссов');
	let prRow = findShopRow(body, 'Престиж');
	assert.ok(dropRow, 'expected «Откат боссов» row');
	assert.ok(prRow, 'expected «Престиж» row');

	let dropBtn = dropRow.querySelector('button');
	let prBtn = prRow.querySelector('button');
	assert.equal(dropBtn.textContent, 'Откатить · −5');
	assert.equal(dropBtn.disabled, false);
	assert.equal(prBtn.textContent, 'Престиж 1');
	assert.equal(prBtn.disabled, false);

	// Case 2: wins = 0 -> rollback disabled («Минимум»), Prestige disabled («С ур. 15»)
	body = h.openHQ({ wins: 0, losses: 0, lvlOff: 0, dropAt: 0, prestige: 0 });
	dropRow = findShopRow(body, 'Откат боссов');
	prRow = findShopRow(body, 'Престиж');
	dropBtn = dropRow.querySelector('button');
	prBtn = prRow.querySelector('button');
	assert.equal(dropBtn.disabled, true);
	assert.equal(dropBtn.textContent, 'Минимум');
	assert.equal(prBtn.disabled, true);
	assert.equal(prBtn.textContent, 'С ур. 15');

	// Case 3: during cooldown -> rollback disabled and shows remaining time
	body = h.openHQ({ wins: 15, losses: 0, lvlOff: 0, dropAt: Date.now() + 2 * HOUR + 15 * 60e3, prestige: 0 });
	dropRow = findShopRow(body, 'Откат боссов');
	dropBtn = dropRow.querySelector('button');
	assert.equal(dropBtn.disabled, true);
	assert.match(dropBtn.textContent, /\d+\s*ч\s*\d+\s*мин/);
});

test('hq_prestige_requires_confirmation', async () => {
	const h = createHarness();
	const body = h.openHQ({ wins: 15, losses: 0, lvlOff: 0, dropAt: 0, prestige: 0, heads: 50, dmg: 3 });

	const prRow = findShopRow(body, 'Престиж');
	assert.ok(prRow, 'expected «Престиж» row');
	const prBtn = prRow.querySelector('button');
	assert.equal(prBtn.textContent, 'Престиж 1');

	// Click Prestige 1 -> opens modal with 2 choices, does NOT reset raid yet
	prBtn.click();
	await flushAsync();
	await flushAsync();

	let dlgEl = h.document.querySelector('.kadr-dlg.k-modal');
	assert.ok(dlgEl, 'expected modal dialog .kadr-dlg.k-modal');
	let choices = dlgEl.querySelectorAll('.kadr-dlg-choice');
	assert.equal(choices.length, 2, 'expected 2 choices in confirmation modal');
	assert.equal(h.raid().prestige, 0, 'raid.prestige must not change before confirming');
	assert.equal(h.raid().heads, 50, 'raid.heads must not change before confirming');

	// Choose 'no' (second choice: Отмена) -> raid untouched
	choices[1].click();
	await flushAsync();
	await flushAsync();
	assert.equal(h.raid().prestige, 0);
	assert.equal(h.raid().heads, 50);
	assert.equal(h.raid().dmg, 3);

	// Click Prestige 1 again and choose 'yes' (first choice) -> increments prestige to 1
	const prRow2 = findShopRow(h.document.querySelector('.kadr-shop-body'), 'Престиж');
	prRow2.querySelector('button').click();
	await flushAsync();
	await flushAsync();

	const dialogs = h.document.querySelectorAll('.kadr-dlg.k-modal');
	dlgEl = dialogs[dialogs.length - 1];
	choices = dlgEl.querySelectorAll('.kadr-dlg-choice');
	assert.equal(choices.length, 2);
	choices[0].click();
	await flushAsync();
	await flushAsync();

	assert.equal(h.raid().prestige, 1);
	assert.equal(h.raid().heads, 0);
	assert.equal(h.raid().dmg, 0);
});

test('hq_footer_shows_prestige', () => {
	const h = createHarness();
	const body = h.openHQ({ wins: 5, losses: 0, lvlOff: 0, prestige: 2 });
	const note = body.querySelector('.kadr-sheet-note');
	assert.ok(note, 'expected .kadr-sheet-note footer');
	assert.ok(note.textContent.includes('Престиж 2'), 'expected footer to contain «Престиж 2», got: ' + note.textContent);
});
