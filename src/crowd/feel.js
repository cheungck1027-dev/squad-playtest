import { CROWD } from '@ns/src/data/crowd.js';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export function stepLean(lean, vel, vx, dt) {
const L = CROWD.feel.lean, target = clamp(vx * L.perSpeed, -L.max, L.max);
vel += ((target - lean) * L.stiffness - vel * L.damping) * dt;
return [lean + vel * dt, vel];
}
export function contactsBetween(prev, now, total, contacts) {
if (prev < 0 || prev === now || !contacts) return [];
const span = ((now - prev) % total + total) % total;
if (span > total / 2) return [];
const out = [];
for (const side of  (['left', 'right'])) {
for (const f of contacts[side] ?? []) {
const ahead = ((f - prev) % total + total) % total;
if (ahead > 0 && ahead <= span) out.push(side);
}
}
return out;
}
export function airPhase(frame, total, contacts) {
const all = [...(contacts?.left ?? []), ...(contacts?.right ?? [])].sort((a, b) => a - b);
if (all.length < 2) return 0;
let best = 1;
for (let i = 0; i < all.length; i++) {
const a = all[i], gap = ((all[(i + 1) % all.length] - a) % total + total) % total || total;
const into = ((frame - a) % total + total) % total;
if (into <= gap) best = Math.min(best, 1 - Math.abs(into / gap * 2 - 1));
}
return clamp(best, 0, 1);
}

//# sourceURL=src/crowd/feel.js