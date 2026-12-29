# Boss Rollback & Prestige Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add tactical boss-level rollback (−5 levels, 12h cooldown) and a classic clicker Prestige system (permanent turret damage +20%/rank and boss head reward +15%/rank) to `luci-theme-kadr` with full event-authoritative leaderboard, feed, and anti-cheat support in `kadr-stats`.

**Architecture:** Client state in `openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js` separates current boss level from `wins`/`losses` via a clamped `lvlOff` offset, adds `dropAt` and `prestige` fields synced automatically via `KadrSync`, and adds HQ + Stats UI. The Cloudflare Worker `openwrt/kadr-stats/src/index.js` adds a `prestige` column (`migrate-1.8.7.sql`), validates `prestige` events authoritatively in `judge()`, scales fight reward caps by `prestige`, and updates `TOP.lvl` sorting.

**Tech Stack:** ES5 IIFE JavaScript (`kadr-raid.js`), Cloudflare Workers ES Modules + D1 SQLite (`kadr-stats`), Node.js built-in test runner (`node:test`, `node:assert/strict`, `node:vm`).

**Spec:** `docs/superpowers/specs/2026-12-29-boss-rollback-and-prestige-design.md`

## Global Constraints

- `openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js` MUST remain ES5-compatible inside its IIFE (`var`, `function`, no `const`/`let`/arrow functions/template literals).
- Rollback step is `5` levels (`DROP_STEP = 5`), cooldown is `12 * HOUR` (`COOL`), never lowers boss level below `0` (`ур. 1`), never modifies `heads`, `dmg`, `regen`, `hp`, `own`, `skin`, `sw`, `kol`, `buff`, `bd`, `ins`, `next`, `wins`, `losses`, or `prestige`.
- Prestige threshold is internal `lvl >= 14` (displayed as `ур. 15`), max rank is `99` (`MAXPRESTIGE = 99`).
- Prestige resets: `lvlOff = rawLvl` (boss level → `0` / `ур. 1`), `heads = 0`, `dmg = 0`, `regen = 0`, `hp = { t0: 100, t1: 100, r: 100 }`, `at = now()`, `dropAt = 0`.
- Prestige preserves: `own`, `skin`, `sw`, `kol`, `buff`, `bd`, `ins`, `bet`, `seen`, `net`, `wins`, `losses`, `next`, `last`.
- Prestige formulas: `turret = (1 + .35 * raid.dmg) * (1 + .2 * raid.prestige)`, `reward = Math.round((2 + Math.floor(l / 3) + (intact ? 1 : 0) + (type === 'rkn' ? 1 : 0)) * (1 + .15 * raid.prestige))`, `spare = Math.round((2 + Math.floor(l / 3)) * (1 + .15 * raid.prestige))`.
- Neither rollback nor Prestige is permitted while a fight is active (`F !== null`).
- `players.prestige` in `kadr-stats` is event-authoritative (updated ONLY by valid `prestige` events in `judge()` with `l >= 14` and `pr === D.prestige + 1`, never raised by `snap.pr`); `snap.pr > D.prestige` flags `D.sus |= 4`.
- All user-facing copy is in Russian, matching the existing tone of `kadr-raid.js`.

## Review Focus

- Loss at `ур. 1` (`BAL.lvl() === 0`) after rollback or Prestige must clamp `raid.lvlOff <= rawLvl` so the very next win raises the boss level to `ур. 2` instead of staying stuck at `ур. 1` (pinned in Task 2).
- Rollback when `0 < BAL.lvl() < 5` (e.g. `lvl = 2`) must drop only to `0` (`ур. 1`) without making `lvlOff > rawLvl` or negative `lvl` (pinned in Task 2).
- Taking Prestige with `raid.heads > 0` followed by `sync()` must subtract `h` from `D.calc` so `heads <= base + calc + 30` holds and `sus |= 1` is not triggered (pinned in Task 1).
- A `fight` event arriving in the same `sync()` batch after a valid `prestige` event must be capped using the updated `D.prestige`, whereas an invalid `prestige` event must not increase `D.prestige` for subsequent fights in the batch (pinned in Task 1).
- Spoofing `snap.pr = 99` or submitting a `prestige` event with `l < 14` or skipped rank (`p = 3` from `0`) must leave `players.prestige` unchanged and set `sus |= 4` (pinned in Task 1).

---

### Task 1: Server schema, D1 migration, and `kadr-stats` Prestige support

**Files:**
- Create: `openwrt/kadr-stats/migrate-1.8.7.sql`
- Modify: `openwrt/kadr-stats/schema.sql:1-45`
- Modify: `openwrt/kadr-stats/src/index.js:13-32,214-243,296-337,365-371`
- Test: `openwrt/kadr-stats/test/prestige.test.mjs`

**Interfaces:**
- Consumes: Existing `worker.fetch(req, env, ctx)` default export in `openwrt/kadr-stats/src/index.js`.
- Produces:
  - D1 column `players.prestige INTEGER NOT NULL DEFAULT 0`
  - `/v1/sync` accepts `ev` items with `k: 'prestige'`, `d: { p: number, l: number, h: number }` and `snap.pr: number`
  - `/v1/top?by=lvl` orders by `prestige DESC, lvl DESC, wins DESC`
  - `pub(r)` JSON includes `pr: number` (`0..99`)

- [ ] **Step 1: Write the failing test suite in `openwrt/kadr-stats/test/prestige.test.mjs`**

Create an ES module test file using `node:test` and `node:assert/strict` with a lightweight in-memory mock D1 `env.DB` (supporting `prepare().bind().first()/all()/run()`, `batch()`, and tracking player rows, events, and SQL statements) that imports `../src/index.js` and tests:
1. `valid_prestige_event`: syncing `{ k: 'prestige', d: { p: 1, l: 14, h: 50 } }` with `snap: { h: 0, l: 0, w: 14, lo: 0, pr: 1 }` sets `prestige = 1`, subtracts `50` from `calc`, inserts a `feed = 1` event, and leaves `sus === 0`.
2. `invalid_prestige_rejected`: syncing `{ k: 'prestige', d: { p: 1, l: 10, h: 20 } }` (`l < 14`) or `{ k: 'prestige', d: { p: 3, l: 14, h: 20 } }` (skipped rank) keeps `prestige = 0`, sets `sus |= 4`, and inserts event with `z: 1`, `feed = 0`.
3. `snap_pr_spoof_flagged`: syncing `snap: { h: 10, l: 5, w: 5, lo: 0, pr: 99 }` with no prestige event keeps `prestige = 0` and sets `sus |= 4`.
4. `fight_cap_scales_with_prestige`: in a single sync batch, after a valid `prestige` event (`p: 1`) followed by a `fight` win at `l: 14` with `h: Math.round(9 * 1.15)` (`10`) and another at `p: 3` with `h: Math.ceil((6 + 14) * 1.45) + 1`, `judge()` accepts the scaled reward without clipping; an invalid prestige event before a fight does NOT raise the fight cap.
5. `top_lvl_and_pub_include_prestige`: `/v1/top?by=lvl` issues `ORDER BY prestige DESC, lvl DESC, wins DESC` and `pub()` returns `pr`.
6. `reset_clears_prestige`: `schema.sql` and `migrate-1.8.7.sql` define `prestige INTEGER NOT NULL DEFAULT 0`, and admin `season` / `reset` SQL includes `prestige = 0`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test openwrt/kadr-stats/test/prestige.test.mjs`
Expected: FAIL (missing `migrate-1.8.7.sql`, `prestige` not handled in `judge()`/`sync()`/`PUB`/`TOP.lvl`/`RESET`).

- [ ] **Step 3: Create `openwrt/kadr-stats/migrate-1.8.7.sql` and update `openwrt/kadr-stats/schema.sql`**

- `openwrt/kadr-stats/migrate-1.8.7.sql`:
  ```sql
  ALTER TABLE players ADD COLUMN prestige INTEGER NOT NULL DEFAULT 0;
  ```
- `openwrt/kadr-stats/schema.sql`: add `prestige INTEGER NOT NULL DEFAULT 0,` after `lvl INTEGER NOT NULL DEFAULT 0,` in `CREATE TABLE IF NOT EXISTS players`.

- [ ] **Step 4: Implement Prestige support and anti-cheat in `openwrt/kadr-stats/src/index.js`**

- Update `PUB` to include `prestige`.
- Update `TOP.lvl` to `'prestige DESC, lvl DESC, wins DESC'`.
- Update `RESET` to include `prestige = 0`.
- Update `pub(r)` to include `pr: r.prestige || 0`.
- In `sync()`: initialize `D.prestige = p.prestige || 0`.
- In `judge(item, D, t, gap)`:
  - In `case 'fight'`: compute `const mult = 1 + 0.15 * (D.prestige || 0);`, bound `h` upper limit to `Math.ceil((6 + l) * mult) + 2` when `w`, and `s` upper limit to `Math.ceil((3 + l) * mult) + 2` when `x === 'spare'`.
  - Add `case 'prestige'`: parse `pr = int(d.p, 1, 99)`, `l = int(d.l, 0, 9999)`, `h = int(d.h, 0, 1e8)`. If `l < 14 || pr !== (D.prestige || 0) + 1`, set `D.sus |= 4` and return `[ { p: pr, l: l, h: h, z: 1 }, 0 ]`. Otherwise set `D.prestige = pr`, `D.calc -= h`, and return `[ { p: pr, l: l, h: h }, 1 ]`.
- In `sync()`: after `if (s) { ... }`, if `s && s.pr !== undefined && int(s.pr, 0, 99) > D.prestige`, set `D.sus |= 4`. Include `D.prestige !== (p.prestige || 0)` in `changed`, and add `prestige = ?` (bound to `D.prestige`) to `UPDATE players`.

- [ ] **Step 5: Run tests and syntax check**

Run: `node --check openwrt/kadr-stats/src/index.js && node --test openwrt/kadr-stats/test/prestige.test.mjs`
Expected: PASS (all 6 tests pass, exit code 0).

- [ ] **Step 6: Commit**

```bash
git add openwrt/kadr-stats/migrate-1.8.7.sql openwrt/kadr-stats/schema.sql openwrt/kadr-stats/src/index.js openwrt/kadr-stats/test/prestige.test.mjs
git commit -m "kadr-stats: add event-authoritative prestige, D1 migration, and anti-cheat"
```

---

### Task 2: Client state, `lvlOff` invariant, `BAL` formulas, and rollback/Prestige core actions

**Files:**
- Modify: `openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js:18-20,58-107,180-205,1334-1344,3814-3816,5205-5241`
- Test: `openwrt/luci-theme-kadr/test/raid-prestige.test.mjs`

**Interfaces:**
- Consumes: Existing `raid`, `clean()`, `save()`, `now()`, `COOL`, `BAL`, `finish()`, `logEv()`, `KadrSync`, `renderShop()`, `setTip()` in `kadr-raid.js`.
- Produces (internal to `kadr-raid.js` IIFE & exposed via `g.KadrRaid.debug` for tests/UI):
  - Constants: `DROP_STEP = 5`, `PRESTIGE_LVL = 14`, `MAXPRESTIGE = 99`
  - `raid` fields: `lvlOff` (int `0..rawLvl`), `dropAt` (ms timestamp `>= 0`), `prestige` (int `0..99`)
  - `BAL.rawLvl() -> number`, `BAL.lvl() -> number`, `BAL.turret() -> number`, `BAL.reward(type, l, intact) -> number`, `BAL.spare(l) -> number`, `BAL.dropStep() -> number`
  - `dropBosses(cb) -> void` (async via `KadrSync.pull()`, rolls back `Math.min(5, BAL.lvl())`, sets `dropAt = now() + COOL`, calls `save(true)`)
  - `doPrestige(cb) -> void` (async via `KadrSync.pull()`, increments `prestige`, resets run fields, preserves permanent fields, logs `logEv('prestige', { p, l, h })`, calls `save(true)`)
  - `snap()` returns `{ h, l, w, lo, pr, m, v }`

- [ ] **Step 1: Write the failing test suite in `openwrt/luci-theme-kadr/test/raid-prestige.test.mjs`**

Create a Node.js `node:test` file that loads `kadr-raid.js` into a `vm` context with minimal `window`, `document`, `localStorage`, and `KadrSync` stubs and tests:
1. `fresh_and_clean_defaults`: fresh `raid` has `lvlOff === 0`, `dropAt === 0`, `prestige === 0`; `clean()` clamps `lvlOff` to `[0, rawLvl]` and `prestige` to `[0, 99]`.
2. `bal_formulas_with_prestige`: verifies `BAL.turret()`, `BAL.reward('anus', 14, true)`, `BAL.reward('rkn', 14, false)`, `BAL.spare(14)` for `prestige = 0, 1, 2`.
3. `rollback_normal_and_partial`: from `wins = 10, losses = 0` (`lvl = 10`), `dropBosses` lowers `BAL.lvl()` to `5`, sets `dropAt >= now() + 12*HOUR - 1000`, preserves `heads`/`dmg`/`wins`/`losses`; second call during cooldown is a no-op; from `lvl = 2` (with cooldown expired), `dropBosses` lowers `BAL.lvl()` to `0` (not negative) with `lvlOff === rawLvl`.
4. `loss_at_level_zero_does_not_stick`: after rolling back to `lvl = 0` (`wins = 10, losses = 0, lvlOff = 10`), losing 2 fights (`losses = 2`, `rawLvl = 9`) clamps `lvlOff` to `9` so `BAL.lvl() === 0`, and then winning 1 fight (`wins = 11, rawLvl = 10`) immediately yields `BAL.lvl() === 1` (`ур. 2`).
5. `prestige_resets_and_preserves`: at `lvl = 14`, `heads = 80`, `dmg = 8`, `regen = 3`, `hp = { t0: 40, t1: 50, r: 60 }`, `own = [..., 'tower:gold']`, `sw = true`, `kol = 1`, `buff = 1`, `bd = 1`, `ins = 1`, `next = 9999999999999`, calling `doPrestige`:
   - increments `prestige` to `1`, sets `BAL.lvl() === 0`, `heads === 0`, `dmg === 0`, `regen === 0`, `hp === { t0: 100, t1: 100, r: 100 }`, `dropAt === 0`;
   - preserves `own`, `skin`, `sw`, `kol`, `buff`, `bd`, `ins`, `wins`, `losses`, `next`;
   - queues a `prestige` event `{ p: 1, l: 14, h: 80 }` in `kadr-luci-net`.
6. `prestige_and_rollback_blocked_when_ineligible_or_fighting`: `doPrestige` is a no-op when `lvl < 14` or during an active fight; `dropBosses` is a no-op during an active fight or at `lvl === 0`.
7. `snap_includes_pr`: `debug.snap()` (or queued sync payload) includes `pr: raid.prestige`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test openwrt/luci-theme-kadr/test/raid-prestige.test.mjs`
Expected: FAIL (`lvlOff`/`prestige`/`dropBosses`/`doPrestige` not implemented).

- [ ] **Step 3: Implement state, `BAL`, `finish` clamping, `dropBosses`, `doPrestige`, and `snap` in `openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js`**

- Add constants next to `MAXDMG, MAXREGEN`: `var DROP_STEP = 5, PRESTIGE_LVL = 14, MAXPRESTIGE = 99;`.
- Add `lvlOff: 0, dropAt: 0, prestige: 0` to `fresh()`.
- In `clean(r)`: compute `var rawLvl = Math.max(0, o.wins - Math.floor(o.losses / 2));`, set `o.lvlOff = clamp(Math.floor(+r.lvlOff || 0), 0, rawLvl);`, `o.dropAt = Math.max(0, +r.dropAt || 0);`, `o.prestige = clamp(Math.floor(+r.prestige || 0), 0, MAXPRESTIGE);`.
- In `BAL`:
  - `rawLvl: function () { return Math.max(0, raid.wins - Math.floor(raid.losses / 2)); }`
  - `lvl: function () { return Math.max(0, BAL.rawLvl() - raid.lvlOff); }`
  - `dropStep: function () { return Math.min(DROP_STEP, BAL.lvl()); }`
  - `turret: function () { return (1 + .35 * raid.dmg) * (1 + .2 * raid.prestige); }`
  - `spare: function (l) { return Math.round((2 + Math.floor(l / 3)) * (1 + .15 * raid.prestige)); }`
  - `reward: function (type, l, intact) { return Math.round((2 + Math.floor(l / 3) + (intact ? 1 : 0) + (type === 'rkn' ? 1 : 0)) * (1 + .15 * raid.prestige)); }`
- In `finish(win)`: immediately after updating `raid.wins` / `raid.losses`, clamp `raid.lvlOff = clamp(raid.lvlOff, 0, BAL.rawLvl());`.
- Add `dropBosses(cb)` and `doPrestige(cb)` using the same `buying` + `KadrSync.pull()` guard pattern as `buy()`.
- In `snap()`: add `pr: raid.prestige`.
- In `g.KadrRaid.debug`: add `drop: dropBosses`, `prestige: doPrestige`, `snap: snap`.

- [ ] **Step 4: Run tests and syntax check**

Run: `node --check openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js && node --test openwrt/luci-theme-kadr/test/raid-prestige.test.mjs`
Expected: PASS (all 7 tests pass, exit code 0).

- [ ] **Step 5: Commit**

```bash
git add openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js openwrt/luci-theme-kadr/test/raid-prestige.test.mjs
git commit -m "luci-theme-kadr: add boss rollback and Prestige core state and formulas"
```

---

### Task 3: HQ UI («Боссы и престиж») and Stats UI (Prestige badges, leaderboard, feed, profile, admin)

**Files:**
- Modify: `openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js:520,3485-3566,4191-4209,4434-4452,4551-4560,4865-4905,5205-5241`
- Test: `openwrt/luci-theme-kadr/test/raid-ui.test.mjs`

**Interfaces:**
- Consumes: `BAL`, `dropBosses`, `doPrestige`, `PRESTIGE_LVL`, `MAXPRESTIGE`, `say`, `row`, `left`, `renderShop`, `setTip`, `nickEl`, `metric`, `feedText`, `profile` from Task 2 and existing `kadr-raid.js`.
- Produces:
  - HQ section «Боссы и престиж» rendered by `renderShop()` with «Откат боссов» and «Престиж» rows + Timur confirmation dialog (`say('timur', ...)`)
  - Prestige badge `★N` (`.kadr-stats-pr`) in `nickEl(r)`, `metric(r, 'lvl')`, `profile()`, HQ footer note, and `viewAdmin`
  - Feed event rendering for `case 'prestige'` in `feedText(e)` and CSS `.kadr-stats-pr` / `.kadr-stats-ev.k-prestige .kadr-stats-ico` in `var CSS`

- [ ] **Step 1: Write the failing UI test suite in `openwrt/luci-theme-kadr/test/raid-ui.test.mjs`**

Create a Node.js `node:test` file loading `kadr-raid.js` in a `vm` sandbox with a minimal DOM stub (supporting `createElement`, `appendChild`, `querySelectorAll`, `textContent`, `classList`, `setAttribute`, `addEventListener`, `click`) and testing:
1. `feed_text_prestige`: `feedText({ k: 'prestige', d: { p: 2, l: 14, h: 40 } })` returns `[ 'prestige', '— взял Престиж 2 на ур. 15' ]`.
2. `metric_lvl_with_and_without_prestige`: `metric({ lvl: 4, pr: 0 }, 'lvl')` returns `[ 'ур. 5', 'боссов' ]`; `metric({ lvl: 4, pr: 2 }, 'lvl')` returns `[ '★2 · ур. 5', 'боссов' ]`.
3. `nick_el_shows_prestige_badge`: `nickEl({ n: 'Test', b: null, pr: 3 })` includes a child with class `kadr-stats-pr` and text `★3`; `pr: 0` omits it.
4. `hq_renders_rollback_and_prestige_rows`: opening HQ with `wins = 15, prestige = 0` renders section «Боссы и престиж» with enabled «Откатить · −5» and enabled «Престиж 1» buttons; at `wins = 0` rollback button is disabled («Минимум») and Prestige button is disabled («С ур. 15»); during cooldown rollback button is disabled and shows remaining time.
5. `hq_prestige_requires_confirmation`: clicking «Престиж 1» opens a modal dialog with 2 choices (`yes` / `no`) and does NOT reset `raid` until `yes` is chosen; choosing `no` leaves `raid` untouched; choosing `yes` increments `raid.prestige` to `1`.
6. `hq_footer_shows_prestige`: when `raid.prestige === 2`, HQ footer note contains `Престиж 2`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test openwrt/luci-theme-kadr/test/raid-ui.test.mjs`
Expected: FAIL (UI rows, `feedText` prestige case, `kadr-stats-pr` badge not yet implemented).

- [ ] **Step 3: Implement HQ UI, confirmation dialog, Stats UI updates, and CSS in `openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js`**

- In `var CSS` (line 520): add `.kadr-stats-pr` (accent pill styled like `.kadr-stats-badge` using `rgb(var(--k-acc))`) and `.kadr-stats-ev.k-prestige .kadr-stats-ico` (gold/accent star icon matching `.k-mile` / `.k-jack`).
- In `shopSig()`: include `raid.dropAt > now() ? left(raid.dropAt - now()) : 0` so cooldown ticks refresh HQ cleanly.
- In `renderShop()`:
  - Update turret damage row subtitle/label if `raid.prestige > 0` to reflect total multiplier `BAL.turret()`.
  - Insert section `Боссы и престиж` between `Оборона` and `Мимо кассы`:
    - **Откат боссов**: shows current boss level (`ур. (lvl + 1)`), cooldown or `-step` effect; button disabled when `fighting || lvl <= 0 || raid.dropAt > now()`. On click calls `dropBosses()` and sets a Timur tip.
    - **Престиж**: shows current rank/bonuses if `raid.prestige > 0` and next rank bonuses (`+20%` урон, `+15%` головы за ранг); button `Престиж (raid.prestige + 1)` enabled when `!fighting && lvl >= PRESTIGE_LVL && raid.prestige < MAXPRESTIGE`. On click calls `confirmPrestige()` which opens `say('timur', [ { t: ..., choices: [ [ 'Взять Престиж ' + (raid.prestige + 1), 'yes' ], [ 'Отмена', 'no' ] ] } ], { modal: true })`, and only on `'yes'` invokes `doPrestige()`.
  - Append `(raid.prestige ? ' · Престиж ' + raid.prestige : '')` to the HQ footer `kadr-sheet-note`.
- In `feedText(e)`: add `case 'prestige': return [ 'prestige', '— взял Престиж ' + (+d.p || 1) + ' на ур. ' + ((+d.l || 0) + 1) ];`.
- In `nickEl(r, cls)`: render `r.pr > 0 ? E('em', 'kadr-stats-pr', [ '★' + r.pr ], { title: 'Престиж ' + r.pr }) : null` next to `.kadr-stats-n`.
- In `metric(r, by)`: for `case 'lvl'`, return `[ (r.pr > 0 ? '★' + r.pr + ' · ' : '') + 'ур. ' + (r.lvl + 1), 'боссов' ]`.
- In `profile(b, j)`: when `p.pr > 0`, include `[ '★' + p.pr, 'престиж' ]` in the `Копилка` tiles.
- In `viewAdmin`: show `★N` badge in player row/header and `престиж N` in the `Бои` detail line when `p.prestige > 0`.
- Expose `ui: { feedText: feedText, metric: metric, nickEl: nickEl }` on `g.KadrRaid.debug` for direct unit testing.

- [ ] **Step 4: Run tests and syntax check**

Run: `node --check openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js && node --test openwrt/luci-theme-kadr/test/raid-ui.test.mjs openwrt/luci-theme-kadr/test/raid-prestige.test.mjs`
Expected: PASS (all tests pass, exit code 0).

- [ ] **Step 5: Commit**

```bash
git add openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js openwrt/luci-theme-kadr/test/raid-ui.test.mjs
git commit -m "luci-theme-kadr: add HQ rollback/Prestige UI and stats Prestige display"
```

---

### Task 4: Documentation & full verification

**Files:**
- Modify: `openwrt/kadr-stats/README.md`
- Modify: `openwrt/luci-theme-kadr/README.md`

**Interfaces:**
- Consumes: Completed Tasks 1–3.
- Produces: Up-to-date migration instructions and feature documentation; verified green test suite.

- [ ] **Step 1: Update `openwrt/kadr-stats/README.md` and `openwrt/luci-theme-kadr/README.md`**

- In `openwrt/kadr-stats/README.md`: document applying `migrate-1.8.7.sql` before deploying `kadr-stats` for `luci-theme-kadr 1.8.7` (matching how `migrate-1.8.6.sql` is documented).
- In `openwrt/luci-theme-kadr/README.md`: briefly document «Откат боссов (−5 ур., раз в 12 ч)» and «Престиж (с ур. 15, +20% к урону турелей и +15% к наградам за ранг)» in the HQ / Hardcore section.

- [ ] **Step 2: Run full test suite and checks**

Run:
```bash
node --check openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js && \
node --check openwrt/kadr-stats/src/index.js && \
node --test openwrt/kadr-stats/test/prestige.test.mjs openwrt/luci-theme-kadr/test/raid-prestige.test.mjs openwrt/luci-theme-kadr/test/raid-ui.test.mjs
```
Expected: All syntax checks and all unit tests PASS with 0 failures.

- [ ] **Step 3: Verify ES5 compliance in `kadr-raid.js` diff**

Run: `git diff main -- openwrt/luci-theme-kadr/htdocs/luci-static/kadr/kadr-raid.js | grep -E '^\+.*\b(const|let)\b|^\+.*=>' || echo "ES5_OK"`
Expected: `ES5_OK` (no `const`, `let`, or `=>` introduced in `kadr-raid.js`).

- [ ] **Step 4: Commit**

```bash
git add openwrt/kadr-stats/README.md openwrt/luci-theme-kadr/README.md
git commit -m "docs: document boss rollback, Prestige, and migrate-1.8.7.sql"
```
