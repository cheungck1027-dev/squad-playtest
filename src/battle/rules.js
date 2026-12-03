import { GATE_OPS } from '@ns/src/data/gates.js';
import { TUNING } from '@ns/src/data/tuning.js';
export function clampPower(power) {
return Math.max(0, Math.round(power));
}
const tidy = (n) => Math.round(n * 1e4) / 1e4;
export const GATE_RULE_EFFECTS = {
mulGateBonus: (g, rule) => { if (g.op === 'mul') g.val = tidy(g.val + rule.value); },
addGateBonus: (g, rule) => { if (g.op === 'add') g.val = Math.round(g.val * (1 + rule.value)); },
subGateCostScale: (g, rule) => { if (g.op === 'sub') g.val = Math.max(1, Math.round(g.val * rule.value)); },
divGateCostScale: (g, rule) => { if (g.op === 'div') g.costScale *= rule.value; },
};
export function effectiveGate(gate, gateRules = []) {
const g = { op: gate.op, val: gate.val, costScale: 1 };
for (const rule of gateRules) GATE_RULE_EFFECTS[rule?.type]?.(g, rule);
return g;
}
export function gateLabel(gate, gateRules = []) {
const g = effectiveGate(gate, gateRules);
const shown = g.op === 'add' || g.op === 'sub' ? Math.round(g.val) : +g.val.toFixed(2);
return GATE_OPS[g.op].symbol + String(shown);
}
export function isGoodGate(gate) {
return GATE_OPS[gate.op].good;
}
export function applyGate(power, gate, ctx = {}) {
const { overdrive = false, gateRules = [], gateBoost = TUNING.overdrive.gateBoost } = ctx;
const g = effectiveGate(gate, gateRules);
const k = overdrive ? gateBoost : 1;
switch (g.op) {
case 'add': return clampPower(power + Math.round(g.val * k));
case 'mul': return clampPower(power * (1 + (g.val - 1) * k));
case 'sub': return clampPower(power - Math.round(g.val));
case 'div': {
const loss = power - Math.max(Math.min(1, power), Math.floor(power / g.val));
return clampPower(power - Math.round(loss * g.costScale));
}
default: throw new Error(`未知門運算：${g.op}`);
}
}
export function isShootableGate(gate) {
return gate.op === 'add' || gate.op === 'sub';
}
export function shootGate(gate) {
let { op, val } = gate, flipped = false;
if (op === 'add') val += 1;
else if (op === 'sub') {
val -= 1;
if (val <= 0) { op = 'add'; val = 0; flipped = true; }
}
return { op, val, flipped };
}
export function contactLossScale(passives = []) {
let k = 1;
for (const p of passives) if (p?.contactLossScale !== undefined) k *= p.contactLossScale;
return k;
}
export function contactLoss(enemyHp, lossScale = 1) {
return Math.round(Math.ceil(Math.max(0, enemyHp - 1e-9)) * lossScale);
}
export function applyContact(power, enemyHp, lossScale = 1) {
return clampPower(power - contactLoss(enemyHp, lossScale));
}
export function isDefeatedPlayer(power) {
return power <= 0;
}
export function fireTier(power, tiers = TUNING.firepower.tiers) {
let level = 0;
for (let i = 0; i < tiers.length; i++) if (power >= tiers[i].at) level = i;
return level;
}
export function evolutionLevel(power, thresholds = TUNING.evolution.thresholds) {
let level = 0;
for (const at of thresholds) if (power >= at) level++;
return level;
}
export function shotDamage(power, weapon, overdrive, roll) {
const [lo, hi] = weapon.spread;
const base = overdrive ? weapon.overDamage : weapon.damage;
return Math.max(0, power * base * (lo + (hi - lo) * roll));
}
export function strikeDamage(power, share, spread = [1, 1], roll = 0.5) {
const [lo, hi] = spread;
return Math.max(1, Math.round(power * share * (lo + (hi - lo) * roll)));
}
export function divideHp(hp, divisor) {
return Math.max(1, Math.ceil(hp / divisor));
}
export function pushedDistance(d, push, maxDistance) {
return Math.min(maxDistance, d + Math.max(0, push));
}
export function crossedLine(prevD, d, lineD) {
return prevD > lineD && d <= lineD;
}
const ALL_LANES = [-1, 0, 1];
export function lanesWithin(lane, reach) {
return ALL_LANES.filter((l) => Math.abs(l - lane) <= reach);
}
export function otherLanes(lane) {
return ALL_LANES.filter((l) => l !== lane);
}
export function frontTargets(enemies, lanes, range) {
const best = new Map();
for (const e of enemies) {
if (e.d > range) continue;
const key = e.boss ? 'boss' : e.lane;
if (!e.boss && !lanes.includes(e.lane)) continue;
const cur = best.get(key);
if (!cur || e.d < cur.d) best.set(key, e);
}
return [...best.values()].sort((a, b) => a.d - b.d);
}
export function nearestInLanes(enemies, lanes, range = Infinity) {
let best = null;
for (const e of enemies) {
if (e.d > range || !(e.boss || lanes.includes(e.lane))) continue;
if (!best || e.d < best.d) best = e;
}
return best;
}
export function allInLanes(enemies, lanes) {
return enemies.filter((e) => e.boss || lanes.includes(e.lane)).sort((a, b) => a.d - b.d);
}
export function isDefeated(target) {
return target.hp <= 0;
}
export function gainSync(sync, amount) {
return Math.min(1, sync + amount);
}
export function overdriveDuration(gateRules = [], base = TUNING.overdrive.duration) {
let total = base;
for (const rule of gateRules) if (rule?.type === 'overdriveExtend') total += rule.value;
return total;
}
export function canOverdrive(sync, over) {
return sync >= 1 && over <= 0;
}
export function startOverdrive(s, duration) {
if (!canOverdrive(s.sync, s.over)) return { sync: s.sync, over: s.over, started: false };
return { sync: 0, over: duration, started: true };
}
export function tickOverdrive(over, dt) {
return Math.max(0, over - dt);
}
export function tickFlight(flight, dt, overdrive, liftTime = TUNING.flight.liftTime) {
const time = Math.max(0, flight.time - dt);
const on = time > 0 || overdrive;
const air = Math.max(0, Math.min(1, flight.air + (on ? dt : -dt) / liftTime));
return { time, on, air };
}
export function collectFlightCore(flight, duration = TUNING.flight.duration) {
return { time: Math.max(flight.time, duration), max: duration };
}
export function isAirborne(flight) {
return flight.on || flight.air > 0.5;
}
export function contactApplies(enemyDef, airborne) {
return !(airborne && enemyDef.ground === true);
}
export function fireInterval(weapon, overdrive, rateMul = 1) {
return (overdrive ? weapon.overInterval : weapon.interval) / rateMul;
}
export function flightFireRate(flight, isLeader, mul = TUNING.flight.fireRateMul) {
return isLeader && flight.time > 0 ? mul : 1;
}

//# sourceURL=src/battle/rules.js