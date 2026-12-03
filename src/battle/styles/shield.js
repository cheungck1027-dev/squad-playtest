import { TUNING } from '@ns/src/data/tuning.js';
import { damageEnemy, targetableEnemies } from '@ns/src/battle/combat.js';
import { addNumber, addRing } from '@ns/src/battle/effects.js';
import { nearestInLanes, pushedDistance, strikeDamage } from '@ns/src/battle/rules.js';
export const shield = {
id: 'shield',
implemented: true,
init(member) {
member.s.cd = member.style.params.ramInterval * 0.5;
},
update(state, member, dt) {
const P = member.style.params, s = member.s;
s.cd = Math.max(0, s.cd - dt);
if (s.cd > 0) return;
const target = nearestInLanes(targetableEnemies(state), [state.lane], P.ramRange);
if (!target) return;
s.cd = P.ramInterval;
member.lunge = member.lungeDur = TUNING.squad.lungeTime;
member.dashTo = { lane: target.lane, d: Math.max(1.2, Math.min(target.d - TUNING.squad.dashGap, P.ramDash)) };
member.acts++;
const dmg = strikeDamage(state.power, P.ramDamage, P.spread, state.rng.next());
addRing(state, { lane: target.lane, d: target.d, hk: target.def.aimHeight * 0.5 }, member.char.battle.glow, target.boss ? 2 : 1);
addNumber(state, { lane: target.lane, d: target.d, hk: target.def.aimHeight, dy: 14 }, dmg, 'ram', false, 28);
const killed = damageEnemy(state, target, dmg, { dir: state.fxRng.chance(0.5) ? 1 : -1 });
if (!killed) target.d = pushedDistance(target.d, target.boss ? P.ramPushBoss : P.ramPush, TUNING.world.targetDistance);
},
};

//# sourceURL=src/battle/styles/shield.js