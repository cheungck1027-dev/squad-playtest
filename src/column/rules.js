import { WEAPONS, armOf, weaponRate } from '@ns/src/data/weapons.js';
import { applyGate } from '@ns/src/crowd/rules.js';
import { COLUMN } from '@ns/src/data/column.js';
export function salvoCount(power) {
if (!(power > 0)) return 0;
if (COLUMN.numbers.weapons) return armOf(power).count;
return Math.max(1, Math.min(COLUMN.fire.cap, Math.floor(Math.sqrt(power))));
}
export function shotDamage(power) {
if (!COLUMN.numbers.weapons || !(power > 0)) return 1;
const a = armOf(power);
return Math.max(1, Math.floor(power * a.weapon.out / (4 * weaponRate(a.weapon) * a.count)));
}
export function gateResult(power, gate) {
const after = applyGate(power, gate), cap = COLUMN.numbers.gateLoss ?? 1;
return after < power && cap < 1 ? Math.max(after, power - Math.floor(power * cap)) : after;
}
export const coverCols = (half) => Math.max(1, 1 + 2 * Math.floor((COLUMN.phalanx.r + COLUMN.fire.hitR + half) / COLUMN.phalanx.gapX + 1e-9));
export function killRate(power) {
if (!(power > 0)) return 0;
if (!COLUMN.numbers.weapons) return salvoCount(power) / COLUMN.fire.interval;
const a = armOf(power);
return weaponRate(a.weapon) * a.count * (coverCols(a.weapon.half) * a.pierce + a.chain);
}
export function salvoLayout(n) {
const F = COLUMN.fire, out = [];
for (let i = 0; i < n; i++) {
const row = Math.floor(i / F.perRow), inRow = Math.min(F.perRow, n - row * F.perRow), k = i - row * F.perRow;
out.push({ x: (k - (inRow - 1) / 2) * F.gapX, d: row * F.rowGap });
}
return out;
}
export const salvoWidth = (n) => (Math.min(n, COLUMN.fire.perRow) - 1) * COLUMN.fire.gapX;
export const laneX = (i) => COLUMN.lanes[i];
export const laneAt = (x) => Math.max(0, Math.min(COLUMN.lanes.length - 1, Math.floor(((x + 1) / 2) * COLUMN.lanes.length)));
export const phalanxColX = (cols, c) => (c - (cols - 1) / 2) * COLUMN.phalanx.gapX;
export function phalanxColAt(cols, dx) {
const c = Math.round(dx / COLUMN.phalanx.gapX + (cols - 1) / 2);
return c >= 0 && c < cols ? c : -1;
}
export function phalanxColFor(e, x, half = 0) {
const P = COLUMN.phalanx, f = (x - e.x) / P.gapX + (e.cols - 1) / 2, reach = (P.r + COLUMN.fire.hitR + half) / P.gapX;
let best = -1, bestFront = Infinity, bestOff = Infinity;
for (let c = Math.max(0, Math.ceil(f - reach)); c <= Math.min(e.cols - 1, Math.floor(f + reach)); c++) {
const front = e.front[c], off = Math.abs(c - f);
if (front >= e.rows) continue;
if (front < bestFront || (front === bestFront && off < bestOff - 1e-9)) { best = c; bestFront = front; bestOff = off; }
}
return best;
}
export function phalanxColsFor(e, x, half = 0) {
const P = COLUMN.phalanx, f = (x - e.x) / P.gapX + (e.cols - 1) / 2, reach = (P.r + COLUMN.fire.hitR + half) / P.gapX, out = [];
for (let c = Math.max(0, Math.ceil(f - reach)); c <= Math.min(e.cols - 1, Math.floor(f + reach)); c++) if (e.front[c] < e.rows) out.push(c);
return out;
}
const maxWeaponRange = Math.max(...WEAPONS.map((weapon) => weapon.range));
export function gateShotRange(range = maxWeaponRange) {
return COLUMN.numbers.campaign || COLUMN.numbers.endless ? range : Math.min(range, COLUMN.gate.shootRange);
}
export const canShootGate = (gate, d, range) => (gate.op === 'add' || gate.op === 'sub') && d > 0 && d <= gateShotRange(range);
export const bossClash = (power, bossLeft) => Math.max(0, power - Math.max(0, Math.ceil(bossLeft)));

//# sourceURL=src/column/rules.js