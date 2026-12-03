import { roadHalfWidth, scaleAt, screenX, screenY } from '@ns/src/battle/projection.js';
export const COVER_ALPHA = 0.4;
export function gateShape(view, e) {
const s = scaleAt(e.d), laneW = roadHalfWidth(view) * (2 / 3) * s;
return { x: screenX(view, e.lane, e.d), y: screenY(view, e.d), s, laneW, hw: laneW * 0.46, h: laneW * 0.66 };
}
export function entityBox(view, e) {
if (e.type === 'gate') {
const g = gateShape(view, e);
return { x0: g.x - g.hw, x1: g.x + g.hw, y0: g.y - g.h, y1: g.y };
}
if (e.type !== 'enemy' || e.boss) return null;
const L = e.def.look, size = L.size * scaleAt(e.d) * view.u;
const x = screenX(view, e.lane, e.d), y = screenY(view, e.d);
const top = L.tagHeight !== undefined ? size * (L.tagHeight + 0.12) : size * (L.lift + 0.8);
return { x0: x - size * 0.36, x1: x + size * 0.36, y0: y - top, y1: y };
}
export function memberBox(pose) {
return { x0: pose.x - pose.h * 0.2, x1: pose.x + pose.h * 0.2, y0: pose.ground - pose.h * 0.95, y1: pose.ground };
}
const overlap = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
export function findCover(view, posed, ents) {
const members = new Set(), covered = new Set();
for (const e of ents) {
const box = entityBox(view, e);
if (!box) continue;
for (const { member, pose } of posed) {
if (member.index === 0 || pose.d >= e.d) continue;
if (!overlap(box, memberBox(pose))) continue;
covered.add(e);
if (pose.lunge <= 0) members.add(member);
}
}
return { members, ents: covered };
}

//# sourceURL=src/battle/cover.js