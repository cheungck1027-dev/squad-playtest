import { createRng } from '@ns/src/core/rng.js';
import { getEnemy } from '@ns/src/data/enemies.js';
import { getStage } from '@ns/src/data/stages.js';
import { TUNING } from '@ns/src/data/tuning.js';
import { applyGate, gateLabel, isGoodGate } from '@ns/src/battle/rules.js';
const LANES = [-1, 0, 1];
const spawnDistance = () => TUNING.world.spawnDistance;
export function buildStageRows(def) {
const rows = def.rows ? def.rows.map((r) => structuredClone(r)) : generateRows(def);
if (!rows.length || rows[rows.length - 1].kind !== 'boss') {
throw new Error(`第 ${def.id} 關最後一排必須是首領`);
}
return rows;
}
function generateRows(def) {
const rng = createRng(def.seed);
let gateRows = 0;
const rows = def.pattern.map((kind, i) => {
if (kind === 'boss') return { kind: 'boss', enemy: def.boss, hp: 0 };
if (kind === 'gates') return { kind: 'gates', gates: rollGates(def, rng, (def.gateGrowth ?? 1) ** gateRows++) };
return { kind: 'enemies', enemies: rollEnemies(def, rng, (def.hpScale ?? 1) * (def.enemyGrowth ?? 1) ** i) };
});
let ideal = def.startPower ?? TUNING.player.startPower;
for (const row of rows) if (row.kind === 'gates') ideal = Math.max(...row.gates.map((g) => applyGate(ideal, g)));
const base = def.bossHp ?? (def.bossRatio ? ideal * def.bossRatio : getEnemy(def.boss).hp[0]);
for (const row of rows) if (row.kind === 'boss') row.hp = Math.round(base * (def.hpScale ?? 1));
return rows;
}
function rollGates(def, rng, grow = 1) {
const roll = (entry) => ({
op: entry.op,
val: entry.value !== undefined ? entry.value : Math.round(rng.int(entry.min, entry.max) * grow),
});
const safePool = def.gatePool.filter((e) => e.op !== 'sub');
const picked = [roll(rng.pick(safePool)), roll(rng.pick(def.gatePool)), roll(rng.pick(def.gatePool))];
return rng.shuffle(picked);
}
function rollEnemies(def, rng, scale = 1) {
let count = 1;
for (const p of def.enemyRow.extraChances) if (rng.chance(p)) count++;
const lanes = rng.shuffle(LANES).slice(0, Math.min(count, LANES.length));
return lanes.map((lane, i) => {
const enemy = rng.weighted(def.enemyRow.table).enemy;
const [lo, hi] = getEnemy(enemy).hp;
const k = lanes.length === LANES.length && i === 0 ? (def.hpScale ?? 1) : scale;
return { lane, enemy, hp: Math.max(1, Math.round(rng.range(lo, hi) * k)), phase: rng.range(0, 6) };
});
}
export function makeGate(gate, lane, gateRules) {
return { type: 'gate', lane, d: spawnDistance(), op: gate.op, val: gate.val, label: gateLabel(gate, gateRules), good: isGoodGate(gate), hit: 0, pop: 0, flipT: 0 };
}
export function makeEnemy(enemyId, lane, hp, phase = 0) {
const def = getEnemy(enemyId);
hp = Math.max(1, Math.round(hp ?? def.hp[0]));
return { type: 'enemy', kind: def.id, def, boss: def.role === 'boss', lane, d: spawnDistance(), hp, max: hp, hit: 0, ph: phase };
}
export function makeProjectile(lane, d, dmg, speed) {
return { type: 'projectile', lane, d, dmg, speed };
}
export function makePickup(kind, lane, d = spawnDistance()) {
return { type: 'pickup', kind, lane, d };
}
export function spawnNextRow(state, d = spawnDistance()) {
const row = state.rows[state.rowIndex];
if (!row) return null;
state.rowIndex++;
const from = state.ents.length;
if (row.kind === 'gates') {
row.gates.forEach((gate, i) => state.ents.push(makeGate(gate, LANES[i], state.gateRules)));
} else if (row.kind === 'enemies') {
for (const e of row.enemies) state.ents.push(makeEnemy(e.enemy, e.lane, e.hp, e.phase));
} else {
const boss = makeEnemy(row.enemy, 0, row.hp);
state.ents.push(boss);
state.boss = boss;
}
for (let i = from; i < state.ents.length; i++) state.ents[i].d = d;
return row;
}
export function enterStage(state, stageNo) {
loadStage(state, stageNo);
state.ents = [];
state.bullets = [];
state.boss = null;
state.zones = [];
state.power = state.stage.startPower ?? TUNING.player.startPower;
state.evo = 0; state.evoT = 0;
const gap = rowSpacing(state);
let d = TUNING.world.firstRowDistance;
for (; d < spawnDistance() && state.rows[state.rowIndex]?.kind !== 'boss'; d += gap) spawnNextRow(state, d);
state.spawnT = Math.max(0, d - spawnDistance()) / TUNING.world.approachSpeed;
}
export function loadStage(state, stageNo) {
state.stageNo = stageNo;
state.stage = getStage(stageNo);
state.rows = buildStageRows(state.stage);
state.rowIndex = 0;
}
export function rowSpacing(state) {
return state.stage.rowSpacing ?? TUNING.world.rowSpacing;
}
export function rowInterval(state) {
return rowSpacing(state) / TUNING.world.approachSpeed;
}

//# sourceURL=src/battle/spawning.js