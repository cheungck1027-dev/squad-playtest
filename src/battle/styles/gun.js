import { fireBullets, hasBulletTarget } from '@ns/src/battle/bullets.js';
import { damageEnemy, findLaneTarget, targetableEnemies } from '@ns/src/battle/combat.js';
import { addNumber, addShot } from '@ns/src/battle/effects.js';
import { TUNING } from '@ns/src/data/tuning.js';
import { allInLanes, fireInterval, fireTier, flightFireRate, shotDamage } from '@ns/src/battle/rules.js';
export const gun = {
id: 'gun',
implemented: true,
init(member) {
member.s.cd = 0;
member.s.flash = 0;
},
update(state, member, dt) {
const w = member.weapon;
const s = member.s;
const over = state.over > 0;
const from = `m${member.index}`;
const interval = fireInterval(w, over, flightFireRate(state.flight, member.index === 0));
s.cd -= dt;
if (s.cd <= 0) {
s.cd = interval;
if (member.index === 0 && !w.pierce) {
if (hasBulletTarget(state)) {
member.acts++;
s.flash = Math.min(over ? w.overFlash : w.flash, interval * 0.6);
const level = fireTier(state.power), count = TUNING.firepower.tiers[level].streams;
fireBullets(state, count, shotDamage(state.power, w, over, state.rng.next()) / count, level);
}
s.flash -= dt;
member.muzzle = s.flash > 0;
return;
}
const targets = w.pierce
? allInLanes(targetableEnemies(state), [state.lane])
: [findLaneTarget(state)].filter(Boolean);
if (targets.length) {
member.acts++;
s.flash = Math.min(over ? w.overFlash : w.flash, interval * 0.6);
const dmg = shotDamage(state.power, w, over, state.rng.next());
const jx = state.fxRng.range(-12, 12) * 3, hk = state.fxRng.range(0.7, 1.3);
const point = (t) => ({ lane: t.lane, d: t.d, jx, hk: t.def.aimHeight * hk });
addShot(state, point(targets[targets.length - 1]), member.index ? from : undefined, w.tracer);
for (const target of targets) {
if (w.pierce) addNumber(state, { ...point(target), dy: 8 }, Math.round(dmg), 'hit', false, 24);
damageEnemy(state, target, dmg);
}
} else if (w.pierce) {
s.cd = 0;
}
}
s.flash -= dt;
member.muzzle = s.flash > 0;
},
};

//# sourceURL=src/battle/styles/gun.js