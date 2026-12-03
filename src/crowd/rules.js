import { formatNumber } from '@ns/src/core/format.js';
import { CROWD } from '@ns/src/data/crowd.js';
export const evolutionLevel = (power) => CROWD.evolution.thresholds.filter((t) => power >= t).length;
export const formOf = (level) => CROWD.evolution.forms[Math.max(0, Math.min(level, CROWD.evolution.forms.length - 1))];
export const bulletDamage = (power) => CROWD.fire.damageBase * Math.max(1, power) ** CROWD.fire.damagePower;
export function squadRadius(members) {
const S = CROWD.squad, n = Math.max(1, Math.min(members, S.drawCap));
return S.baseRadius + S.spacing * Math.sqrt(n - 1);
}
export function slotOffset(i) {
const S = CROWD.squad, r = S.spacing * Math.sqrt(i), a = i * 2.39996323;
return { x: r * Math.cos(a), d: r * Math.sin(a) * S.depthSquash };
}
export function applyGate(power, gate) {
if (gate.op === 'add') return power + gate.val;
if (gate.op === 'sub') return Math.max(0, power - gate.val);
if (gate.op === 'mul') return Math.round(power * gate.val);
return power > 0 ? Math.max(1, Math.floor(power / gate.val)) : 0;
}
export const isGoodGate = (g) => g.op === 'add' || g.op === 'mul';
export const gateLabel = (g) => ({ add: '+', sub: '−', mul: '×', div: '÷' })[g.op] + (g.op === 'add' || g.op === 'sub' ? formatNumber(g.val) : g.val);
export const gateSegment = (n, i) => [-1 + (2 * i) / n, -1 + (2 * (i + 1)) / n];
export const gateIndexAt = (n, x) => Math.max(0, Math.min(n - 1, Math.floor(((x + 1) / 2) * n)));
export function canShootGate(gate, d) {
return (gate.op === 'add' || gate.op === 'sub') && d > 0 && d <= CROWD.gate.shootRange;
}
export function shootGate(gate, by = 1) {
if (gate.op === 'add') return { op: 'add', val: gate.val + by, flipped: false };
const val = gate.val - by;
return val <= 0 ? { op: 'add', val: 0, flipped: true } : { op: 'sub', val, flipped: false };
}

//# sourceURL=src/crowd/rules.js