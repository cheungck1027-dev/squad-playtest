import { CROWD, CROWD_TEXT } from '@ns/src/data/crowd.js';
import { COLUMN, COLUMN_TEXT, burstOf, columnStage, niceNumber } from '@ns/src/data/column.js';
import { MECH, endlessWave } from '@ns/src/data/campaign.js';
import { setPower, setTarget, sideLimit } from '@ns/src/crowd/battle.js';
import { followLane, bankLane, launchMount } from '@ns/src/column/lane-motion.js';
import { stepLean } from '@ns/src/crowd/feel.js';
import { applyGate, evolutionLevel, gateIndexAt, gateSegment, shootGate, squadRadius } from '@ns/src/crowd/rules.js';
import { bossClash, canShootGate, laneAt, laneX, coverCols, gateResult, gateShotRange, phalanxColFor, phalanxColX, phalanxColsFor, salvoCount, salvoLayout, shotDamage } from '@ns/src/column/rules.js';
import { WEAPONS, armAt, weaponAt, weaponLevel, weaponRate } from '@ns/src/data/weapons.js';
import { formatNumber } from '@ns/src/core/format.js';
import { LEAD_ID, MATE_IDS, MAX_MATES, chainOrder, rosterOf } from '@ns/src/data/characters.js';
export { setKeyDir, setPower, setTarget } from '@ns/src/crowd/battle.js';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export function createColumnBattle(opts = {}) {
const state =  ({
mode: 'column', seed: opts.seed ?? 1, t: 0, events: [], banner: { text: '', t: 0, tone: 'info' },
keyDir: 0, kills: 0, attempts: 0,
startForm: Math.max(0, Math.min(Math.floor(opts.startForm ?? 0) || 0, CROWD.evolution.thresholds.length)),
startWeapon: Math.max(0, Math.min(Math.floor(opts.startWeapon ?? 0) || 0, WEAPONS.length)),
mateIds: [...new Set(Array.isArray(opts.mates) ? opts.mates : [])].filter((id) => MATE_IDS.includes(id)).slice(0, MAX_MATES),
mateCfg: opts.mateCfg ?? null, boost: { charge: 1, burstTime: 0, burstMul: 0, ...(opts.boost ?? {}) },
});
enterStage(state, opts.stageNo ?? 1);
return state;
}
export function enterStage(state, no) {
state.stageNo = no;
state.stage = columnStage(no);
state.phase = 'run';
state.dist = 0; state.next = 0; state.hold = 0;
state.power = state.startForm > 0 ? CROWD.evolution.thresholds[state.startForm - 1] : (COLUMN.numbers.startPower ?? CROWD.squad.startPower);
if (COLUMN.numbers.weapons && state.startWeapon > 0) state.power = Math.max(state.power, weaponAt(state.startWeapon - 1));
state.peak = state.power;
state.members = 1;
state.x = 0; state.targetX = 0;
state.units = [{ x: 0, d: 0, born: 0, v: 0 }];
state.ents = []; state.bullets = []; state.fx = [];
state.cd = COLUMN.fire.interval; state.muzzle = 0; state.salvo = 0;
state.weapon = Math.max(weaponLevel(state.power), COLUMN.numbers.minWeapon ?? 0); state.weaponUp = null; state.weaponT = 0; state.shotN = 0; state.burstN = 0;
state.pop = { t: 0, tone: 'gain' }; state.flash = 0; state.shake = 0;
state.form = evolutionLevel(state.power); state.formPeak = state.form; state.evoT = 0;
state.boss = null; state.bossSpawned = false;
state.pointerSteering = false; state.runClock = 0; state.controlTime = 0; state.laneBank = 0; state.laneVelocity = 0; state.shotMount = null;
state.vx = 0; state.lean = 0; state.leanV = 0; state.strafe = 0; state.recoil = 0; state.hurt = 0; state.slow = 0;
state.gained = 0; state.lost = 0; state.kills = 0;
state.burst = { charge: 0, cut: 0, t: 0, n: 0, go: false, full: false, order: null };
const T = COLUMN.team;
state.team = { mates: (state.mateIds ?? []).map((id, i) => { const cfg = state.mateCfg?.[id] ?? rosterOf(id).battle, sl = T.slots[cfg.slot]; return { id, cfg, x: sl[0], d: sl[1], cd: cfg.interval * (0.4 + 0.3 * i), shot: 0, fireT: 0, lag: 1 - 0.18 * i, dcd: cfg.drone ? cfg.drone.interval * 0.6 : 0 }; }) };
state.shells = [];
state.mud = 0; state.rapid = 0; state.repel = { guard: false, burst: false }; state.wave = state.stage.endless ? 1 : 0;
const guard = state.team.mates.find((m) => m.cfg.guard)?.cfg.guard;
state.guard = guard ? { cfg: guard, up: false, cd: guard.every * 0.5, t: 0, n: 0, saved: 0, flash: 0 } : null;
state.burst.order = null;
}
function chargeBurst(state, amount) {
const b = state.burst;
if (!b || b.t > 0 || b.cut > 0 || b.charge >= 1 || !(amount > 0)) return;
b.charge = Math.min(1, b.charge + amount * (state.boost?.charge ?? 1));
if (b.charge >= 1) state.events.push({ type: 'burstReady' });
}
export const burstReady = (state) => !!state.burst && state.burst.charge >= 1 && state.burst.t <= 0 && state.burst.cut <= 0 && (state.phase === 'run' || state.phase === 'boss');
export const burstActive = (state) => !!state.burst && state.burst.t > 0;
export function triggerBurst(state) {
if (!burstReady(state)) return false;
const b = state.burst;
b.order = chainOrder([LEAD_ID, ...state.team.mates.map((m) => m.id)]); b.full = !!b.order;
b.charge = 0; b.cut = burstCfg(state).cutTime; b.n++; b.go = true;
b.T = burstCfg(state).time; b.M = burstCfg(state).mul;
return true;
}
export function burstCfg(state) {
const base = burstOf(state.burst), B = state.boost, time = B?.burstTime ?? 0, mul = state.burst?.full ? B?.burstMul ?? 0 : 0;
if (!time && !mul) return base;
const c = state.burstCache;
if (c && c.base === base) return c.out;
state.burstCache = { base, out: { ...base, time: base.time + time, mul: Math.round((base.mul + mul) * 100) / 100 } };
return state.burstCache.out;
}
function stepTeam(s, dt, rate) {
const T = COLUMN.team, F = COLUMN.fire, P = COLUMN.phalanx;
let aim = null, aimW = 0;
for (const e of s.ents) {
const ok = e.type === 'phalanx' ? e.left > 0 : (e.type === 'barrier' || e.type === 'boss') && !e.dead;
if (ok && e.d > 0.3 && Math.abs(e.x - s.x) < 0.5 && (!aim || e.d < aim.d)) { aim = e; aimW = e.type === 'phalanx' ? Math.abs(phalanxColX(e.cols, e.cols - 1)) : e.type === 'barrier' ? COLUMN.barrier.halfWidth * 0.7 : 0.2; }
}
for (const m of s.team.mates) {
const c = m.cfg, sl = T.slots[c.slot];
m.x += (s.x + sl[0] - m.x) * (1 - Math.exp(-T.follow * m.lag * dt)); m.d = sl[1];
m.fireT = Math.max(0, m.fireT - dt);
if (!(s.power > 0)) continue;
if (c.drone && (m.dcd -= dt * rate) <= 0) {
m.dcd += c.drone.interval;
const x = m.x + c.drone.side, d0 = m.d + F.startD, tx = aim ? clamp(x, aim.x - aimW, aim.x + aimW) : x;
s.bullets.push({ x, d: d0, launchX:x, launchD:d0, launchY:COLUMN.camera.bulletUp*.55, form: s.form, fresh: true, mate: m.id, mk: `${m.id}:drone`, half: 0, pierce: 1, chain: 0, dmg: Math.max(1, Math.floor(s.power / 4 * c.drone.share * c.drone.interval)), near: 0, vx: aim && aim.d - d0 < c.drone.range ? (tx - x) * c.drone.speed / Math.max(0.6, aim.d - d0) : 0, speed: c.drone.speed, range: m.d + c.drone.range, off: 0 });
if (s.events.length < 60) s.events.push({ type: 'droneFire', id: m.id });
}
if ((m.cd -= dt * rate) > 0) continue;
const n = c.burst ?? 1, dmg = Math.max(1, Math.floor(s.power / 4 * c.share * c.interval / n));
if (c.kind === 'lob') {
if (!aim || aim.d > c.range) { m.cd = 0; continue; }
m.cd += c.interval; m.shot++; m.fireT = 0.5;
s.shells.push({ mate: m.id, x: m.x, d: m.d + 0.3, x0: m.x, d0: m.d + 0.3, t: 0, T: c.blast.time, ent: aim, ox: clamp(m.x - aim.x, -aimW, aimW) * 0.4, od: aim.type === 'phalanx' ? 0.25 : 0, dmg, form: s.form });
if (s.events.length < 60) s.events.push({ type: 'mateFire', id: m.id });
continue;
}
m.shot++; m.fireT = 0.5;
m.cd += n > 1 ? (m.shot % n ? c.burstGap : c.interval - c.burstGap * (n - 1)) : c.interval;
const x = m.x + (c.alt ? (m.shot % 2 ? c.alt : -c.alt) : 0);
const d0 = m.d + F.startD, tx = aim ? clamp(x, aim.x - aimW, aim.x + aimW) : x, vx = aim && aim.d - d0 < c.range ? (tx - x) * c.speed / Math.max(0.6, aim.d - d0) : 0;
s.bullets.push({ x, d: d0, launchX:x, launchD:d0, launchY:COLUMN.camera.bulletUp*.55, form: s.form, fresh: true, mate: m.id, half: c.half, pierce: c.pierce, chain: 0, dmg, near: c.near, vx, speed: c.speed, range: m.d + c.range, off: 0 });
if (s.events.length < 60) s.events.push({ type: 'mateFire', id: m.id });
}
stepShells(s, dt);
const g = s.guard;
if (g) {
g.flash = Math.max(0, g.flash - dt);
if (g.t > 0) g.t = Math.max(0, g.t - dt);
else if (!g.up && (g.cd -= dt) <= 0) { g.up = true; s.events.push({ type: 'shieldUp' }); fx(s, 'ring', s.x, 0.7, 0.4, { color: '90,150,255', size: 1.1 }, true); }
}
}
function stepShells(s, dt) {
if (!s.shells.length) return;
let kept = 0;
for (const sh of s.shells) {
sh.t += dt;
const e = sh.ent, alive = e && !e.dead && s.ents.includes(e), front = alive && e.type === 'phalanx' ? phalanxFront(e) : 0;
if (alive) { sh.tx = e.x + sh.ox; sh.td = Math.max(0.6, e.d + front + sh.od); }
else if (sh.td !== undefined) sh.td -= COLUMN.world.scroll * dt;
const k = Math.min(1, sh.t / sh.T);
sh.x = sh.x0 + ((sh.tx ?? sh.x0) - sh.x0) * k; sh.d = sh.d0 + ((sh.td ?? sh.d0 + 3) - sh.d0) * k; sh.k = k;
if (k < 1) { s.shells[kept++] = sh; continue; }
explode(s, sh);
}
s.shells.length = kept;
}
function phalanxFront(e) { let f = Infinity; for (let c = 0; c < e.cols; c++) if (e.front[c] < e.rows) f = Math.min(f, e.front[c]); return f === Infinity ? 0 : f * COLUMN.phalanx.gapD; }
function explode(s, sh) {
const B = (s.team.mates.find((m) => m.id === sh.mate)?.cfg ?? rosterOf(sh.mate).battle).blast, reach = 0.9;
fx(s, 'ring', sh.x, sh.d, 0.45, { color: '255,120,190', size: B.half * 5 }, true);
fx(s, 'puff', sh.x, sh.d, 0.4, { color: '255,200,120', size: B.half * 1.6 }, true);
s.shake = Math.max(s.shake, 0.12);
s.events.push({ type: 'blast', id: sh.mate });
for (const e of s.ents) {
if (e.dead) continue;
if (e.type === 'phalanx') {
const fd = e.d + phalanxFront(e), wide = Math.abs(phalanxColX(e.cols, e.cols - 1)) + COLUMN.phalanx.r;
if (e.left > 0 && Math.abs(fd - sh.d) < reach && Math.abs(e.x - sh.x) < wide + B.half) hit(s, e, { x: clamp(sh.x, e.x - wide, e.x + wide), form: sh.form, mate: sh.mate, half: B.half, pierce: B.rows, chain: 0, dmg: sh.dmg, near: 0 }, fd);
} else if ((e.type === 'barrier' || e.type === 'boss') && Math.abs(e.d - sh.d) < reach && Math.abs(e.x - sh.x) < 0.45) hit(s, e, { x: sh.x, form: sh.form, mate: sh.mate, half: B.half, pierce: 1, chain: 0, dmg: sh.dmg, near: 0 }, e.d);
}
}
export const resultReady = (state) => (state.phase === 'defeat' || state.phase === 'clear') && state.hold <= 0;
export function confirmResult(state) {
if (!resultReady(state)) return false;
if (state.phase === 'defeat') state.attempts++;
enterStage(state, state.phase === 'clear' ? state.stageNo + 1 : state.stageNo);
state.banner = { text: '', t: 0, tone: 'info' };
return true;
}
export const progress = (state) => clamp(state.dist / state.stage.boss.at, 0, 1);
function fx(state, k, x, d, life, extra, force) {
if (!force && state.fx.length >= COLUMN.fxCap) return;
state.fx.push({ k, x, d, t: 0, life, ...extra });
}
const floatText = (state, x, d, text, tone) => fx(state, 'num', x, d, 0.8, { text, tone }, true);
const INC = () => COLUMN.numbers.income ?? 1;
const hitState = () => ({ hit: 0, pop: 0, ft: -1 });
function spawnLane(state, item, lane, d, at) {
const x = item.x ?? laneX(lane), B = COLUMN.bricks, R = COLUMN.barrier, P = COLUMN.phalanx, W = COLUMN.world;
if (item.type === 'bricks') {
state.ents.push({ type: 'bricks', lane, at, x, d, n: item.n, head: 0, val: item.val ?? 1, pct: item.pct ?? 0, gap: B.gap, prize: false, lock: null, ...hitState() });
} else if (item.type === 'barrier') {
const wall = { type: 'barrier', lane, at, x, d, hp: item.hp, max: item.hp, pushed: false, ...hitState() };
state.ents.push(wall);
state.ents.push({ type: 'bricks', lane, at, x, d: d + R.prizeLead, n: item.prize.n, head: 0, val: item.prize.val ?? 1, pct: item.prize.pct ?? 0, gap: R.prizeGap, prize: true, lock: wall, ...hitState() });
} else if (item.type === 'phalanx') {
const far = (d / W.scroll - P.early) * (W.scroll + P.speed);
state.ents.push({
type: 'phalanx', lane, at, x, d: Math.max(d, far), cols: item.cols, rows: item.rows,
bite: item.bite ?? 1,
tough: item.tough ?? 1, elite: !!item.elite, bounty: item.bounty ?? 1, wear: new Uint8Array(item.cols),
alive: new Uint8Array(item.cols * item.rows).fill(1), front: new Int16Array(item.cols), left: item.cols * item.rows, total: item.cols * item.rows, ...hitState(),
x0: x, sway: item.sway ?? null, shield: item.shield ?? 0, shieldMax: item.shield ?? 0,
});
}
}
function prepareGateValues(row, power) {
if (!row.live || row.d > Math.max(COLUMN.gate.liveD, gateShotRange())) return;
for (const g of row.gates) {
if (!(g.frac > 0)) continue;
g.val = niceNumber(Math.max(1, power * g.frac * (g.op === 'add' ? INC() : 1)));
g.val0 = g.val;
}
row.live = false;
}
function spawn(state, item) {
const d = item.at - state.dist;
if (item.type === 'gates') {
const row = { type: 'gates', d, used: false, picked: -1, introChoice: item.introChoice, gates: item.gates.map((g) => ({ ...g, val: g.val ?? 0, hits: 0, hit: 0, pop: 0, flipT: 0 })), live: item.gates.some((g) => g.frac > 0) };
prepareGateValues(row, state.power);
state.ents.push(row);
} else if (item.type === 'section') {
item.lanes.forEach((l, lane) => { if (l) spawnLane(state, l, lane, d, item.at); });
} else if (item.type === 'hazard') {
state.ents.push({ type: 'hazard', lane: item.lane, x: laneX(item.lane), d, len: item.len, rate: item.rate, ...hitState() });
} else if (item.type === 'slow' || item.type === 'boost') {
state.ents.push({ type: item.type, lane: item.lane, x: laneX(item.lane), d, len: item.len, used: false, ...hitState() });
} else if (item.type === 'miniboss') {
const far = d / COLUMN.world.scroll * (COLUMN.world.scroll + COLUMN.boss.speed);
state.ents.push({ type: 'boss', mini: true, prize: item.prize, x: 0, d: far, hp: item.hp, max: item.hp, ...hitState() });
}
}
function spawnDue(state) {
const W = COLUMN.world, T = state.stage.timeline;
while (state.next < T.length && T[state.next].at - state.dist <= W.spawnDistance) spawn(state, T[state.next++]);
const B = state.stage.boss;
if (!state.bossSpawned && B.at - state.dist <= W.spawnDistance) {
state.bossSpawned = true;
const d = (B.at - state.dist) / W.scroll * (W.scroll + COLUMN.boss.speed);
state.boss = { type: 'boss', x: 0, d, hp: B.hp, max: B.hp, slam: B.slam ?? null, phases: B.phases ?? 1, phase: 1, atk: null, atkCd: B.slam ? B.slam.every : 0, ...hitState() };
state.ents.push(state.boss);
}
}
function fire(state) {
if (COLUMN.numbers.weapons) return fireWeapon(state);
const n = salvoCount(state.power), F = COLUMN.fire;
if (!n) return F.interval;
const mount = launchMount(state);
for (const o of salvoLayout(n)) {
const d = mount.d-o.d, x=mount.x+o.x;
state.bullets.push({x,d,launchX:x,launchD:d,launchY:mount.y,vx:0,form:state.form,fresh:true});
}
state.salvo = n;
state.muzzle = 0.06;
state.recoil = CROWD.feel.recoil.time;
state.events.push({ type: 'fire', weapon: -1 });
return F.interval;
}
function fireWeapon(state) {
const F = COLUMN.fire;
if (!(state.power > 0)) return F.interval;
const A = armAt(state.weapon, state.power), W = A.weapon, n = A.count, dmg = Math.max(1, Math.floor(state.power * W.out / (4 * weaponRate(W) * n))), shot = ++state.shotN;
const aim = aimSalvo(state, A, shot), sway = !aim && W.sweep ? Math.sin(shot * 1.9) * W.sweep : 0;
const mount = launchMount(state);
for (let i=0;i<n;i++) {
const off=(i-(n-1)/2)*W.gap+sway;
const d=F.startD, x=aim && !W.fan ? aim.xs[i] : state.x+off;
const vx=aim && W.fan ? (aim.xs[i]-x)*W.speed/Math.max(.6,aim.ds[i]-d) : off*W.fan;
const b={ x,d,launchX:x,launchD:d,launchY:mount.y,form:state.form,fresh:true,w:A.level,
volley:shot,half:W.half,pierce:A.pierce,chain:A.chain,dmg,vx,speed:W.speed,range:W.range,off };
const aimD=Math.max(d+1,aim?.ds[i] ?? W.range);
b.inkX=mount.x+off*.18; b.inkD=mount.d;
b.inkSlope=(x+vx*(aimD-d)/(W.speed || 1)-b.inkX)/(aimD-d);
if (W.kind==='shot') state.bullets.push(b);
else {
b.x=aim?.xs[i] ?? state.x+off;
scan(state,b,W);
}
}
state.salvo = n;
state.muzzle = 0.06;
state.events.push({ type: 'fire', weapon: A.level });
if (W.interval >= 0.15 || shot % 4 === 0) state.recoil = CROWD.feel.recoil.time;
if (++state.burstN < W.burst) return W.burstGap;
state.burstN = 0;
return W.interval - W.burstGap * (W.burst - 1);
}
function aimSalvo(state, A, shot) {
const W = A.weapon, P = COLUMN.phalanx, reach = COLUMN.fire.aimReach;
if (W.half >= 0.3) return null;
let e = null, cand = null;
for (const t of state.ents) {
if (t.type !== 'phalanx' || t.left <= 0 || t.d > W.range || (e && t.d >= e.d)) continue;
const list = [];
for (let c = 0; c < t.cols; c++) if (t.front[c] < t.rows && Math.abs(t.x + phalanxColX(t.cols, c) - state.x) <= reach && t.d + t.front[c] * P.gapD > 0) list.push(c);
if (list.length) { e = t; cand = list; }
}
if (!e) return null;
cand.sort((p, q) => e.front[p] - e.front[q] || ((p + shot * 3) % e.cols) - ((q + shot * 3) % e.cols));
const side = (coverCols(W.half) - 1) / 2, used = new Set(), xs = [], ds = [];
for (let i = 0; i < A.count; i++) {
const c = cand.find((k) => !used.has(k)) ?? cand[i % cand.length];
for (let k = c - side; k <= c + side; k++) used.add(k);
xs.push(e.x + phalanxColX(e.cols, c)); ds.push(e.d + e.front[c] * P.gapD);
}
return { e, xs, ds };
}
function scan(state, b, W) {
const F = COLUMN.fire;
let ent = null, at = Infinity;
for (const e of state.ents) {
const d = hitDistance(e, b.x, e.type === 'phalanx' ? F.muzzleD : F.startD, W.range, b.half);
if (d >= 0 && d < at) { at = d; ent = e; }
}
if (W.kind === 'strike') { if (ent) fx(state, 'pillar', b.x, at, 0.32, { half: b.half, w: b.w }); } else fx(state, 'beam', b.x, ent ? at : W.range, Math.max(0.07, W.interval * 1.5), { half: b.half, w: b.w, launchX:b.inkX, launchY:b.launchY, launchD:b.inkD });
if (ent) hit(state, ent, b, at);
}
export const brickHeadD = (e) => (e.head < e.n ? e.d + e.head * e.gap : null);
export const bricksOpen = (e) => !e.lock || e.lock.hp <= 0;
const rowGateIndex = (row, x) => row.introChoice && x === 0 ? 0 : gateIndexAt(row.gates.length, x);
function hitDistance(e, x, from, to, half = 0) {
let d = -1;
if (e.dead) return -1;
if (e.type === 'bricks') {
if (e.head >= e.n || !bricksOpen(e) || Math.abs(x - e.x) > COLUMN.bricks.halfWidth + half) return -1;
d = e.d + e.head * e.gap;
} else if (e.type === 'barrier') {
if (Math.abs(x - e.x) > COLUMN.barrier.halfWidth + half) return -1;
d = e.d;
} else if (e.type === 'phalanx') {
const c = phalanxColFor(e, x, half);
if (c < 0) return -1;
d = e.d + e.front[c] * COLUMN.phalanx.gapD;
} else if (e.type === 'gates') {
if (e.used || !canShootGate(e.gates[rowGateIndex(e, x)], e.d, to)) return -1;
d = e.d;
} else if (e.type === 'boss') {
if (Math.abs(x - e.x) > COLUMN.boss.halfWidth + half) return -1;
d = e.d;
}
return d >= from - 0.06 && d <= to && d > 0 ? d : -1;
}
function stepBullets(state, dt) {
const F = COLUMN.fire, B = state.bullets, E = state.ents;
let kept = 0;
for (let i = 0; i < B.length; i++) {
const b = B[i], from = b.d, range = b.range ?? F.range, speed = b.speed ?? F.speed;
if (from >= range) continue;
const to = Math.min(range, from + speed * dt), flightDt = speed > 0 ? (to - from) / speed : dt;
const near = b.fresh ? Math.min(from, F.muzzleD) : from, half = b.half ?? 0;
b.fresh = false;
if (b.launchX !== undefined) b.x = b.launchX + b.vx * (to-b.launchD)/speed;
else if (b.vx) b.x += b.vx * flightDt;
let ent = null, at = Infinity;
for (let k = 0; k < E.length; k++) {
if (b.mate && (E[k].type === 'bricks' || E[k].type === 'gates')) continue;
const d = hitDistance(E[k], b.x, E[k].type === 'phalanx' ? near : from, to, half);
if (d >= 0 && d < at) { at = d; ent = E[k]; }
}
b.d = to;
if (ent) { hit(state, ent, b, at); continue; }
if (to < range) B[kept++] = b;
}
B.length = kept;
}
function hit(state, e, b, d) {
const dmg = Math.round((b.dmg ?? shotDamage(state.power)) * (b.near ? 1 + b.near * clamp(1 - (d - 1) / 4, 0, 1) : 1)), half = b.half ?? 0, look = b.w !== undefined ? WEAPONS[b.w].look : null;
e.hit = 0.08; e.pop = 0.16;
if (state.events.length < 48) state.events.push({ type: 'hit', on: e.type === 'phalanx' && e.elite ? 'elite' : e.type });
if (look && look.hit === 'blast') fx(state, 'ring', b.x, d, 0.28, { color: look.glow, size: (half + 0.06) * 2.2 });
if (state.burst?.t > 0 && e.type !== 'bricks') fx(state, 'ring', b.x, d, 0.2, { color: '255,214,102', size: 0.34 });
if (e.type === 'bricks') { fx(state, 'spark', b.x, d, 0.14, { color: COLUMN.bullets[Math.min(b.form, COLUMN.bullets.length - 1)].glow, on: 'bricks' }); takeBrick(state, e, b.x, d); return; }
if (e.type === 'gates') {
const i = rowGateIndex(e, b.x), g = e.gates[i], [x0, x1] = gateSegment(e.gates.length, i);
const { shootRange, falloffDistance, farShare } = COLUMN.gate;
const falloff = clamp((d - shootRange) / falloffDistance, 0, 1);
const charge = dmg * (COLUMN.numbers.gateShare ?? 1) * INC() * (1 - (1 - farShare) * falloff);
const gain = Math.max(1, Math.round(charge));
const gapAfterHit = g.matchMultiplier ? Math.max(0, Math.round(state.power * g.matchMultiplier) - state.power - (g.val + gain)) : 0;
const catchUp = Math.max(2 * gain, Math.round(dmg * 0.25));
const next = shootGate(g, gain + Math.min(catchUp, gapAfterHit));
g.op = next.op; g.val = next.val; g.hits++; g.hit = CROWD.gate.hitTime; g.pop = CROWD.gate.popTime;
fx(state, 'spark', b.x, d, 0.14, { color: COLUMN.bullets[Math.min(b.form, COLUMN.bullets.length - 1)].glow, on: 'gates' });
if (next.flipped) { g.flipT = CROWD.gate.flipTime; floatText(state, (x0 + x1) / 2, d + 0.25, CROWD_TEXT.flip, 'gain'); fx(state, 'ring', (x0 + x1) / 2, d, 0.5, { color: '70,235,170', size: 0.8 }, true); }
return;
}
if (e.type === 'phalanx' && e.shield > 0) {
e.shield -= dmg;
fx(state, 'spark', b.x, d, 0.14, { color: '120,180,255', on: 'barrier' });
if (e.shield <= 0) { e.shield = 0; fx(state, 'ring', e.x, d, 0.45, { color: '120,180,255', size: 1 }, true); floatText(state, e.x, d + 0.3, COLUMN_TEXT.shieldDown, 'gain'); state.events.push({ type: 'barrierBroken', lane: e.lane }); chargeBurst(state, COLUMN.burst.wall / 2); }
return;
}
if (e.type === 'phalanx') {
const P = COLUMN.phalanx, main = phalanxColFor(e, b.x, half), pierce = b.pierce ?? 1;
let bounty = 0;
const fell = (c) => {
const r = e.front[c];
if (r >= e.rows) return false;
if (e.tough > 1 && ++e.wear[c] < e.tough) { fx(state, 'spark', e.x + phalanxColX(e.cols, c), e.d + r * P.gapD, 0.12, { color: '200,150,255', on: 'elite' }); return true; }
if (e.tough > 1) e.wear[c] = 0;
e.alive[r * e.cols + c] = 0; e.front[c]++; e.left--;
state.kills++; bounty += e.bounty ?? 1; chargeBurst(state, COLUMN.burst.phalanx / e.total);
fx(state, 'fell', e.x + phalanxColX(e.cols, c), e.d + r * P.gapD, 0.42, { vx: (((r * 7 + c * 13) % 9) - 4) * 0.09 });
return true;
};
const cols = half > 0 ? phalanxColsFor(e, b.x, half) : [main];
for (const c of cols) for (let k = 0; k < pierce; k++) { if (e.d + e.front[c] * P.gapD > d + pierce * P.gapD + 1e-6 || !fell(c)) break; }
if (b.chain > 0) {
const others = [];
for (let c = 0; c < e.cols; c++) if (!cols.includes(c) && e.front[c] < e.rows) others.push(c);
others.sort((p, q) => Math.abs(p - main) - Math.abs(q - main));
const pts = [];
for (const c of others.slice(0, b.chain)) { pts.push([e.x + phalanxColX(e.cols, c), e.d + e.front[c] * P.gapD]); fell(c); }
if (pts.length) fx(state, 'zap', b.x, d, 0.16, { pts, w: b.w });
}
const K = COLUMN.numbers.bounty;
if (K > 0 && bounty > 0) {
const gain = Math.max(bounty, Math.round(state.power * K * bounty * INC())); state.gained += gain; setPower(state, state.power + gain);
e.bountyAcc = (e.bountyAcc ?? 0) + gain;
if (state.t - (e.bountyT ?? -9) >= 0.4) { floatText(state, e.x, Math.max(0.4, d), `+${formatNumber(e.bountyAcc)}`, 'gain'); e.bountyAcc = 0; e.bountyT = state.t; }
}
return;
}
fx(state, 'spark', b.x, d, 0.14, { color: COLUMN.bullets[Math.min(b.form, COLUMN.bullets.length - 1)].glow, on: e.type });
if (e.type === 'barrier' || e.type === 'boss') {
const damage = Math.min(dmg, Math.ceil(Math.max(0, e.hp)));
const width = (e.type === 'boss' ? COLUMN.boss : COLUMN.barrier).halfWidth;
const impactX = clamp(b.x, e.x-width, e.x+width);
if (e.damageLabel && state.fx.includes(e.damageLabel) && e.damageLabel.t < .22) {
e.damageLabel.amount += damage;
} else {
const before = state.fx.length;
const side = Math.abs(e.x)>.32 ? Math.sign(e.x) : -(e.damageLabel?.side ?? -1);
fx(state, 'damageLabel', impactX, d, .62, { amount: damage, hot: state.burst?.t > 0, side, target: e.type });
e.damageLabel = state.fx.length > before ? state.fx[before] : null;
}
if (e.type === 'barrier' && e.hp <= dmg) fx(state, 'fragments', e.x, d, .52, {}, true);
}
e.hp -= dmg;
if (e.hp > 0) return;
e.dead = true;
if (e.type === 'barrier') {
fx(state, 'puff', e.x, e.d, 0.5, { color: '255,200,90', size: 0.24, on: 'wallBreak' }, true);
fx(state, 'ring', e.x, e.d, 0.5, { color: '255,220,120', size: 0.9, on: 'wallBreak' }, true);
fx(state, 'num', e.x, e.d + .3, .8, { text: COLUMN_TEXT.broken, tone: 'gain', on: 'wallBreak' }, true);
state.shake = Math.max(state.shake, 0.2);
state.events.push({ type: 'barrierBroken', lane: e.lane });
chargeBurst(state, COLUMN.burst.wall);
} else if (e.type === 'boss' && e.mini) {
const gain = Math.round(state.power * e.prize * INC());
state.gained += gain; setPower(state, state.power + gain);
fx(state, 'puff', e.x, e.d, 0.6, { color: '255,120,200', size: 0.35 }, true);
fx(state, 'ring', e.x, e.d, 0.6, { color: '255,220,120', size: 1.4 }, true);
floatText(state, e.x, e.d + 0.3, `${COLUMN_TEXT.miniDown} +${formatNumber(gain)}`, 'gain');
state.shake = Math.max(state.shake, 0.3);
state.events.push({ type: 'miniBossDown' });
} else if (e.type === 'boss') win(state, e);
}
function takeBrick(state, e, x, d) {
e.head++; e.pop = 0.16;
state.events.push({ type: 'brick', prize: e.prize });
chargeBurst(state, COLUMN.burst.brick / e.n);
state.gained += e.val;
let receipt = e.receipt;
if (!receipt || receipt.t >= 0.45) {
receipt = { k: 'num', x: e.x, d, t: 0, life: 0.65, tone: 'gain', amount: 0 };
state.fx.push(receipt);
e.receipt = receipt;
}
receipt.t = 0; receipt.d = d + 0.15; receipt.amount += e.val;
receipt.text = `+${formatNumber(receipt.amount)}`;
if (e.prize) fx(state, 'ring', e.x, d, 0.4, { color: '255,220,120', size: 0.6 }, true);
setPower(state, state.power + e.val);
}
function win(state, boss) {
if (state.stage.endless) return nextWave(state, boss);
boss.dead = true;
fx(state, 'puff', boss.x, boss.d, 0.7, { color: '255,120,200', size: 0.5 }, true);
fx(state, 'ring', boss.x, boss.d, 0.7, { color: '255,255,255', size: 2 }, true);
state.shake = 0.5; state.flash = 0.3;
state.phase = 'clear'; state.hold = COLUMN.holdTime.clear;
state.banner = { text: COLUMN_TEXT.clear, t: COLUMN.holdTime.clear, tone: 'gain' };
state.events.push({ type: 'stageClear', stage: state.stageNo, power: state.power, form: state.form });
}
function nextWave(state, boss) {
boss.dead = true;
fx(state, 'puff', boss.x, boss.d, 0.7, { color: '255,120,200', size: 0.5 }, true);
fx(state, 'ring', boss.x, boss.d, 0.7, { color: '255,255,255', size: 2 }, true);
state.shake = 0.4; state.flash = 0.2;
state.wave++;
state.banner = { text: COLUMN_TEXT.wave(state.wave), t: 1.6, tone: 'gain' };
state.events.push({ type: 'waveClear', wave: state.wave - 1 });
state.stage = endlessWave(state.wave, Math.max(1, state.power), state.dist + 6);
state.next = 0; state.boss = null; state.bossSpawned = false; state.phase = 'run';
state.repel = { guard: false, burst: false };
}
function loseTo(state, n, x, d) {
const loss = Math.min(n, state.power);
if (loss <= 0) return 0;
const g = state.guard;
if (g && (g.up || g.t > 0)) {
if (g.up) { g.up = false; g.t = g.cfg.window; g.cd = g.cfg.every; g.n++; g.flash = 0.5; state.events.push({ type: 'shieldBlock' }); floatText(state, state.x, 0.7, COLUMN_TEXT.guarded, 'gain'); fx(state, 'ring', state.x, 0.6, 0.5, { color: '120,180,255', size: 1.6 }, true); state.flash = Math.max(state.flash, 0.08); }
g.saved += loss;
return 0;
}
state.lost += loss;
state.hurt = CROWD.feel.hurt.time;
state.events.push({ type: 'hurt', loss });
setPower(state, state.power - loss);
return loss;
}
function bossMoves(state, dt) {
const b = state.boss;
if (!b || b.dead || !b.slam || state.phase === 'clear' || state.phase === 'defeat' || b.d > COLUMN.boss.engageD) return;
if (b.phases > 1 && b.phase === 1 && b.hp <= b.max / 2) {
b.phase = 2; state.shake = Math.max(state.shake, 0.4); state.flash = Math.max(state.flash, 0.15);
floatText(state, 0, Math.min(b.d, 6), COLUMN_TEXT.phase2, 'loss');
state.events.push({ type: 'bossPhase', phase: 2 });
}
if (b.atk) {
b.atk.t -= dt;
if (b.atk.t <= 0) {
if (laneAt(state.x) === b.atk.lane) {
const take = Math.min(Math.floor(state.power * b.slam.loss), state.power - 1);
if (take > 0 && loseTo(state, take)) floatText(state, state.x, 0.5, `−${formatNumber(take)}`, 'loss');
state.shake = Math.max(state.shake, 0.4);
}
fx(state, 'ring', laneX(b.atk.lane), 0.2, 0.4, { color: '255,80,90', size: 1.2 }, true);
state.events.push({ type: 'bossSlam', lane: b.atk.lane });
b.atk = null;
}
return;
}
b.atkCd -= dt;
if (b.atkCd <= 0) { b.atk = { lane: laneAt(state.x), t: b.slam.warn, warn: b.slam.warn }; b.atkCd = b.slam.every / (b.phase === 2 ? 2 : 1); state.events.push({ type: 'slamWarn', lane: b.atk.lane }); }
}
function contacts(state, dt = 0) {
const R = squadRadius(state.members), B = COLUMN.bricks, P = COLUMN.phalanx;
for (const e of state.ents) {
if (e.dead || state.power <= 0) continue;
if (e.type === 'bricks') {
while (e.head < e.n) {
const d = e.d + e.head * e.gap;
if (d > B.touchD) break;
if (bricksOpen(e) && Math.abs(state.x - e.x) < B.halfWidth + R) takeBrick(state, e, e.x, Math.max(0, d));
else if (d < B.missD) e.head++;
else break;
}
} else if (e.type === 'gates') {
if (e.used || e.d > 0) continue;
e.used = true; e.picked = rowGateIndex(e, state.x);
const g = e.gates[e.picked], [x0, x1] = gateSegment(e.gates.length, e.picked), before = state.power;
setPower(state, gateResult(before, g));
state.events.push({ type: 'gate', op: g.op, good: state.power >= before });
if (state.power > before) chargeBurst(state, COLUMN.burst.gate);
const delta = state.power - before;
const result = e.introChoice ? `${formatNumber(before)} → ${formatNumber(state.power)}` : COLUMN_TEXT.gateGain((delta < 0 ? '−' : '+') + formatNumber(Math.abs(delta)));
floatText(state, (x0 + x1) / 2, 0.8, result, delta >= 0 ? 'gain' : 'loss');
if (state.power > before) { state.flash = 0.12; fx(state, 'ring', state.x, 0, 0.45, { color: g.op === 'mul' ? '255,205,110' : '97,235,250', size: 1 }, true); } else if (state.power < before) state.shake = Math.max(state.shake, 0.2);
} else if (e.type === 'phalanx') {
let hits = 0;
const bite = e.bite ?? 1, K = COLUMN.numbers.contact;
if (K) {
for (let c = 0; c < e.cols; c++) {
if (Math.abs(e.x + phalanxColX(e.cols, c) - state.x) >= R + P.r) { while (e.front[c] < e.rows && e.d + e.front[c] * P.gapD < P.passD) e.front[c]++; continue; }
while (e.front[c] < e.rows && e.d + e.front[c] * P.gapD <= P.contactD) { e.alive[e.front[c] * e.cols + c] = 0; e.left--; e.front[c]++; hits++; }
}
if (hits) {
e.biteCap ??= Math.floor(state.power * K.cap); e.bitten ??= 0;
const want = Math.min(e.biteCap - e.bitten, hits * Math.max(1, Math.ceil(state.power * K.each)), state.power - 1);
if (want > 0) {
e.bitten += want;
const loss = loseTo(state, want);
state.shake = Math.max(state.shake, 0.15);
if (loss && state.t - e.ft > 0.15) { e.ft = state.t; floatText(state, state.x, 0.45, `−${formatNumber(loss)}`, 'loss'); }
}
fx(state, 'puff', state.x, 0.05, 0.3, { color: P.color, size: 0.07 });
}
continue;
}
for (let c = 0; c < e.cols; c++) {
const near = Math.abs(e.x + phalanxColX(e.cols, c) - state.x) < R + P.r;
while (e.front[c] < e.rows && state.power - hits * bite > 0) {
const r = e.front[c], d = e.d + r * P.gapD;
if (d > P.contactD) break;
if (near) { e.alive[r * e.cols + c] = 0; e.left--; hits++; e.front[c]++; }
else if (d < P.passD) e.front[c]++;
else break;
}
}
if (hits) {
const loss = loseTo(state, hits * bite);
state.shake = Math.max(state.shake, 0.15);
fx(state, 'puff', state.x, 0.05, 0.3, { color: P.color, size: 0.07 });
if (loss && state.t - e.ft > 0.15) { e.ft = state.t; floatText(state, state.x, 0.45, `−${formatNumber(loss)}`, 'loss'); }
}
} else if (e.type === 'hazard') {
if (e.d > 0.05 || e.d + e.len < -0.05 || Math.abs(state.x - e.x) > 0.3) continue;
e.acc = (e.acc ?? 0) + state.power * e.rate * dt;
const take = Math.min(Math.floor(e.acc), state.power - 1);
if (take > 0) { e.acc -= take; if (loseTo(state, take) && state.t - e.ft > 0.25) { e.ft = state.t; floatText(state, state.x, 0.45, `−${formatNumber(take)}`, 'loss'); } }
} else if (e.type === 'slow' || e.type === 'boost') {
if (e.d > 0.05 || e.d + e.len < -0.05 || Math.abs(state.x - e.x) > 0.3) continue;
if (e.type === 'slow') { if (!(state.mud > 0)) state.events.push({ type: 'slowIn' }); state.mud = 0.2; }
else if (!e.used) { e.used = true; state.rapid = MECH.boost.time; state.events.push({ type: 'boostIn' }); floatText(state, state.x, 0.6, COLUMN_TEXT.boost, 'gain'); fx(state, 'ring', state.x, 0, 0.45, { color: '255,214,102', size: 1.1 }, true); }
} else if (e.type === 'boss' && e.mini) {
if (e.d > COLUMN.boss.contactD) continue;
const take = Math.min(Math.ceil(e.hp), Math.floor(state.power * 0.3));
if (take > 0 && loseTo(state, take)) { floatText(state, state.x, 0.5, `−${formatNumber(take)}`, 'loss'); state.hurt = CROWD.feel.hurt.time; }
state.shake = Math.max(state.shake, 0.3);
e.dead = true;
} else if (e.type === 'boss') {
if (e.d > COLUMN.boss.contactD) continue;
const left = Math.ceil(e.hp), after = bossClash(state.power, left);
if (!(after > 0) && (COLUMN.numbers.campaign || COLUMN.numbers.endless)) {
const g = state.guard, R = state.repel;
if (g && g.up && !R.guard) { R.guard = true; g.up = false; g.cd = g.cfg.every; g.n++; g.flash = 0.5; e.d += COLUMN.boss.repel; state.events.push({ type: 'shieldBlock' }); floatText(state, state.x, 0.8, COLUMN_TEXT.repelGuard, 'gain'); fx(state, 'ring', state.x, 0.6, 0.5, { color: '120,180,255', size: 1.8 }, true); state.shake = Math.max(state.shake, 0.3); continue; }
if (!R.burst && burstReady(state)) { R.burst = true; triggerBurst(state); e.d += COLUMN.boss.repel; floatText(state, state.x, 0.8, COLUMN_TEXT.repelBurst, 'gain'); fx(state, 'ring', state.x, 0.6, 0.5, { color: '255,214,102', size: 1.8 }, true); state.shake = Math.max(state.shake, 0.3); continue; }
}
floatText(state, state.x, 0.5, `−${formatNumber(Math.min(left, state.power))}`, 'loss');
state.shake = Math.max(state.shake, 0.45); state.hurt = CROWD.feel.hurt.time;
state.lost += state.power - after;
setPower(state, after);
if (after > 0) { e.hp = 0; win(state, e); }
}
}
}
function pushOut(state) {
const C = COLUMN.barrier, R = squadRadius(state.members), lim = sideLimit(state.members);
for (const e of state.ents) {
if (e.type !== 'barrier' || e.dead || e.d > C.pushD || e.d < C.pushPast) continue;
const reach = C.halfWidth + R * 0.6;
if (Math.abs(state.x - e.x) >= reach) continue;
let dir = state.x >= e.x ? 1 : -1;
if (Math.abs(e.x + dir * reach) > lim) dir = -dir;
state.x = e.x + dir * reach;
if ((state.targetX - state.x) * dir < 0) state.targetX = state.x;
if (!e.pushed) {
e.pushed = true;
floatText(state, e.x, 0.4, COLUMN_TEXT.blocked, 'loss');
state.shake = Math.max(state.shake, 0.25);
state.events.push({ type: 'blocked', lane: e.lane });
}
}
}
export function updateColumn(state, dt) {
const s =  (state), W = COLUMN.world, C = CROWD.control, FEEL = CROWD.feel, P = COLUMN.phalanx;
s.events = [];
const real = dt;
if (s.slow > 0) { s.slow = s.slow - real > 1e-9 ? s.slow - real : 0; dt *= FEEL.evolve.slowScale; }
const BU = COLUMN.burst, bu = s.burst;
if (bu.go) { bu.go = false; s.events.push({ type: 'burstGo', form: s.form, full: bu.full, order: bu.order }); }
if (bu.cut > 0) { bu.cut = bu.cut - real > 1e-9 ? bu.cut - real : 0; dt *= BU.slowScale; if (bu.cut <= 0) { bu.t = burstCfg(s).time; s.flash = Math.max(s.flash, 0.2); s.events.push({ type: 'burstStart' }); } }
else if (bu.t > 0) { bu.t = bu.t - dt > 1e-9 ? bu.t - dt : 0; if (bu.t <= 0) s.events.push({ type: 'burstEnd' }); }
s.t += dt;
for (const f of s.fx) f.t += dt;
s.fx = s.fx.filter((f) => f.t < f.life);
s.pop.t = Math.max(0, s.pop.t - dt); s.flash = Math.max(0, s.flash - dt); s.shake = Math.max(0, s.shake - dt * 1.6);
if (s.banner.delay > 0) s.banner.delay = Math.max(0, s.banner.delay - real); else s.banner.t = Math.max(0, s.banner.t - dt);
s.recoil = Math.max(0, s.recoil - dt); s.hurt = Math.max(0, s.hurt - dt);
s.evoT = Math.max(0, s.evoT - dt); s.muzzle = Math.max(0, s.muzzle - dt);
if (s.phase === 'defeat' || s.phase === 'clear') {
bu.cut = 0; bu.t = 0;
s.hold = Math.max(0, s.hold - real);
s.banner.t = Math.max(s.banner.t, 1);
return;
}
setTarget(s, s.targetX + s.keyDir * C.keySpeed * real);
const before = s.x;
s.controlTime += real;
followLane(s, dt);
if (s.freeze) {
bankLane(s, real);
s.units[0].x = s.x;
return;
}
s.runClock += dt;
const v = W.scroll;
s.dist += v * dt;
for (const e of s.ents) {
e.d -= v * dt;
if (e.pct > 0) e.val = Math.max(1, Math.round(s.power * e.pct * INC()));
else if (e.live) prepareGateValues(e, s.power);
else if (e.type === 'gates' && !e.live && !e.used && e.d <= COLUMN.gate.liveD) for (const g of e.gates) if (g.decay > 0 && g.op === 'add' && g.val > 0) g.val = Math.max(0, g.val - (g.val0 ?? g.val) * g.decay * dt);
if (e.hit > 0) e.hit -= dt;
if (e.pop > 0) e.pop -= dt;
if (e.type === 'phalanx') {
e.d -= P.speed * dt;
if (e.sway) e.x = e.x0 + Math.sin(s.t * e.sway.speed + e.sway.phase) * e.sway.amp;
else if (e.d < P.chargeD) e.x += clamp(s.x - e.x, -P.drift * dt, P.drift * dt);
} else if (e.type === 'boss') e.d -= COLUMN.boss.speed * dt;
else if (e.type === 'gates') for (const g of e.gates) { g.hit = Math.max(0, g.hit - dt); g.pop = Math.max(0, g.pop - dt); g.flipT = Math.max(0, g.flipT - dt); }
}
for (const f of s.fx) f.d -= v * dt;
const moved = s.x;
pushOut(s);
if (moved !== s.x) s.laneVelocity = 0;
s.vx = real > 0 ? (s.x - before) / real : 0;
bankLane(s, real);
[s.lean, s.leanV] = stepLean(s.lean, s.leanV, s.vx, dt);
s.units[0].x = s.x;
spawnDue(s);
if (s.boss && !s.boss.dead && s.phase === 'run' && s.next >= s.stage.timeline.length && s.boss.d <= COLUMN.boss.engageD) { s.phase = 'boss'; s.events.push({ type: 'bossIn' }); }
s.cd -= dt;
if (COLUMN.numbers.weapons) {
const want = Math.max(weaponLevel(s.power), COLUMN.numbers.minWeapon ?? 0);
s.weaponT = Math.max(0, s.weaponT - dt);
if (want < s.weapon) { if (!COLUMN.numbers.keep) { s.weapon = want; s.burstN = 0; } }
else if (want > s.weapon && s.weaponT <= 0 && !(s.evoT > 0)) {
const lv = s.weapon + 1;
s.weapon = lv; s.burstN = 0; s.weaponT = COLUMN.numbers.weaponStep ?? 0;
s.weaponUp = { level: lv, t: 1.4 }; fx(s, 'ring', s.x, 0, 0.35, { color: WEAPONS[lv].look.glow, size: 0.7 }, true); s.events.push({ type: 'weaponUp', level: lv });
}
if (s.weaponUp && (s.weaponUp.t -= dt) <= 0) s.weaponUp = null;
}
if (s.mud > 0) s.mud = Math.max(0, s.mud - dt);
if (s.rapid > 0) s.rapid = Math.max(0, s.rapid - dt);
const rate = (bu.t > 0 ? burstCfg(s).mul : 1) * (s.mud > 0 ? MECH.slow.rate : 1) * (s.rapid > 0 ? MECH.boost.rate : 1);
if (s.cd <= 0) s.cd += fire(s) / rate;
if (s.team.mates.length) stepTeam(s, dt, rate);
stepBullets(s, dt);
if (s.phase === 'run' || s.phase === 'boss') contacts(s, dt);
bossMoves(s, dt);
s.ents = s.ents.filter((e) => !e.dead && !gone(e));
if (s.power <= 0 && s.phase !== 'clear') {
s.phase = 'defeat'; s.hold = COLUMN.holdTime.defeat;
s.banner = { text: COLUMN_TEXT.defeat, t: COLUMN.holdTime.defeat, tone: 'loss' };
s.bullets = [];
s.events.push({ type: 'defeat', stage: s.stageNo });
}
}
function gone(e) {
const tail = e.type === 'bricks' ? (e.n - 1) * e.gap : e.type === 'phalanx' ? (e.rows - 1) * COLUMN.phalanx.gapD : e.type === 'hazard' || e.type === 'slow' || e.type === 'boost' ? e.len : 0;
if (e.type === 'bricks' && e.head >= e.n) return true;
if (e.type === 'phalanx' && e.left <= 0) return true;
return e.d + tail < COLUMN.world.despawn;
}

//# sourceURL=src/column/battle.js