import { TUNING } from '@ns/src/data/tuning.js';
import { scaleAt, screenX, screenY } from '@ns/src/battle/projection.js';
const S = TUNING.squad;
export function slotLaneOffset(slot, x) {
const [l, c, r] = slot.lane;
const k = Math.max(-1, Math.min(1, x));
return k < 0 ? l * -k + c * (1 + k) : r * k + c * (1 - k);
}
export function memberSpot(member) {
const slot = S.slots[member.index] ?? S.slots[0];
let lane = member.x + slotLaneOffset(slot, member.x), d = slot.d;
const dur = member.lungeDur || S.lungeTime;
const p = member.lunge > 0 ? 1 - Math.min(1, member.lunge / dur) : 1;
const lunge = member.lunge > 0 ? (p < 0.3 ? Math.sin((p / 0.3) * Math.PI / 2) : Math.cos(((p - 0.3) / 0.7) * Math.PI / 2)) : 0;
if (lunge > 0 && member.dashTo) {
lane += (member.dashTo.lane - lane) * lunge;
d += (member.dashTo.d - d) * lunge;
} else if (lunge > 0) {
d += S.lungeStep * lunge;
}
return { lane, d, lunge };
}
export function memberPose(view, member, flight) {
const spot = memberSpot(member);
const slot = S.slots[member.index] ?? S.slots[0];
const h = view.H * S.height * scaleAt(spot.d) * (slot.size ?? 1) * (member.char.battle.scale ?? 1);
const a = member.index === 0 && flight ? flight.air : 0;
const air = a * a * (3 - 2 * a);
let x = screenX(view, spot.lane, spot.d);
const reach = member.index === 0 ? member.char.battle.reach : undefined;
if (reach) x = Math.max(reach[0] * h, Math.min(view.W - reach[1] * h, x));
return {
x,
ground: screenY(view, spot.d),
h,
k: h / (view.H * 0.4),
lane: spot.lane, d: spot.d, lunge: spot.lunge,
air, lift: air * TUNING.flight.liftHeight * h,
};
}

//# sourceURL=src/battle/formation.js