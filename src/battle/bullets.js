import { TEXT } from '@ns/src/data/text.js';
import { TUNING } from '@ns/src/data/tuning.js';
import { damageEnemy } from '@ns/src/battle/combat.js';
import { addNumber, addRing } from '@ns/src/battle/effects.js';
import { distanceAtScale, scaleAt } from '@ns/src/battle/projection.js';
import { gateLabel, isGoodGate, isShootableGate, shootGate } from '@ns/src/battle/rules.js';
function shootable(e, lane) {
if (e.dead || e.d < TUNING.world.minTargetDistance) return false;
if (e.type === 'enemy') return e.hp > 0 && (e.boss || e.lane === lane);
return e.type === 'gate' && e.lane === lane && TUNING.gateShoot.enabled && isShootableGate(e);
}
export function hasBulletTarget(state) {
return state.ents.some((e) => shootable(e, state.lane) && e.d < TUNING.world.targetDistance);
}
export function fireBullets(state, count, dmgEach, tier) {
for (let i = 0; i < count; i++) {
const d = TUNING.world.minTargetDistance;
state.bullets.push({ lane: state.lane, x0: state.x, u: 1 - scaleAt(d), d, k: i - (count - 1) / 2, dmg: dmgEach, tier });
}
}
export function stepBullets(state, dt) {
const B = TUNING.bullets, flying = state.bullets;
for (const b of flying) {
if (state.bullets !== flying) return;
b.u += B.speed * dt;
b.d = distanceAtScale(1 - b.u);
let hit = null;
for (const e of state.ents) if (shootable(e, b.lane) && e.d <= b.d && (!hit || e.d < hit.d)) hit = e;
if (hit) {
b.gone = true;
state.fx.push({ k: 'spark', at: { lane: b.lane, d: hit.d, jx: b.k * TUNING.firepower.streamGap, hk: B.aimHeight }, tier: b.tier, t: 0, life: B.sparkLife });
if (hit.type === 'gate') hitGate(state, hit);
else damageEnemy(state, hit, b.dmg);
} else if (b.d > TUNING.world.targetDistance || b.u >= 0.98) {
b.gone = true;
}
}
state.bullets = state.bullets.filter((b) => !b.gone);
}
export function hitGate(state, gate) {
const G = TUNING.gateShoot;
const next = shootGate(gate);
gate.op = next.op; gate.val = next.val;
gate.label = gateLabel(gate, state.gateRules);
gate.good = isGoodGate(gate);
gate.hit = G.hitTime;
gate.pop = G.popTime;
if (next.flipped) {
gate.flipT = G.flipTime;
addRing(state, { lane: gate.lane, d: gate.d, hk: 0.05 }, '70,235,170', 1.8);
addNumber(state, { lane: gate.lane, d: gate.d, hk: 0.13 }, TEXT.float.gateFlip, 'gain', false, 30);
}
}

//# sourceURL=src/battle/bullets.js