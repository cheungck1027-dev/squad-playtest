import { TEXT } from '@ns/src/data/text.js';
import { TUNING } from '@ns/src/data/tuning.js';
import { addBoom, addDebris } from '@ns/src/battle/effects.js';
import { gainSync, isDefeated } from '@ns/src/battle/rules.js';
import { enterStage } from '@ns/src/battle/spawning.js';
export function targetableEnemies(state) {
const out = [];
for (const e of state.ents) {
if (e.type === 'enemy' && !e.dead && e.hp > 0 && e.d < TUNING.world.targetDistance) out.push(e);
}
return out;
}
export function findLaneTarget(state) {
let best = null;
for (const e of targetableEnemies(state)) {
if ((e.boss || e.lane === state.lane) && (!best || e.d < best.d)) best = e;
}
return best;
}
export function damageEnemy(state, target, dmg, heavy) {
target.hp -= dmg;
target.hit = TUNING.feedback.hitFlash;
state.sync = gainSync(state.sync, TUNING.sync.perHit);
const at = { lane: target.lane, d: target.d, hk: target.def.aimHeight };
if (heavy) {
target.stagger = TUNING.feedback.staggerTime;
target.staggerDir = heavy.dir || 1;
addDebris(state, at, 5, heavy.dir || 1, state.fxRng.next());
}
if (!isDefeated(target)) return false;
addDebris(state, at, 8, 0, state.fxRng.next());
addBoom(state, { lane: target.lane, d: target.d, hk: 0.08 }, target.def.boomScale);
if (target === state.boss) clearStage(state);
return true;
}
export function clearStage(state) {
state.events.push({ type: 'stageClear', stage: state.stageNo });
state.banner = { text: TEXT.banner.stageClear, t: TUNING.feedback.bannerTime, tone: 'info' };
enterStage(state, state.stageNo + 1);
}

//# sourceURL=src/battle/combat.js