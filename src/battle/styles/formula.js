import { GATE_OPS } from '@ns/src/data/gates.js';
import { targetableEnemies } from '@ns/src/battle/combat.js';
import { addNumber, addRing } from '@ns/src/battle/effects.js';
import { crossedLine, divideHp } from '@ns/src/battle/rules.js';
export const formula = {
id: 'formula',
implemented: true,
init(member) {
member.s.cd = 1;
},
update(state, member, dt) {
const P = member.style.params, s = member.s;
const enemies = targetableEnemies(state);
for (const z of state.zones) {
if (z.k !== 'array') continue;
for (const e of enemies) {
if (e.lane !== z.lane || (e.boss && !z.affectsBoss) || !crossedLine(e.pd ?? e.d, e.d, z.d)) continue;
const next = divideHp(e.hp, z.divisor);
if (next === e.hp) continue;
e.hp = next;
e.hit = 0.12;
const at = { lane: e.lane, d: e.d, hk: e.def.aimHeight };
addRing(state, { lane: e.lane, d: e.d }, member.char.battle.glow, 0.8);
addNumber(state, { ...at, dy: 20 }, GATE_OPS.div.symbol + z.divisor, 'formula', false, 34);
}
}
s.cd = Math.max(0, s.cd - dt);
if (s.cd > 0) return;
const incoming = enemies.some((e) => e.lane === state.lane && e.d > P.distance && (!e.boss || P.affectsBoss));
if (!incoming) return;
s.cd = P.interval;
member.lunge = member.lungeDur = 0.25;
member.dashTo = null;
member.acts++;
state.zones.push({ k: 'array', lane: state.lane, d: P.distance, t: 0, life: P.duration, divisor: P.divisor, affectsBoss: P.affectsBoss, asset: P.asset });
},
};

//# sourceURL=src/battle/styles/formula.js