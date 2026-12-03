import { CROWD } from '@ns/src/data/crowd.js';
const V = CROWD.view;
export const scaleAt = (d) => (d > 0 ? 1 / (1 + V.perspective * d) : 1);
export const unitPx = (view) => view.W * V.roadHalf;
export function project(view, x, d) {
const s = scaleAt(d), px = unitPx(view);
return { x: view.W / 2 + x * px * s, y: view.H * V.squadY - d * px * s, s };
}
export const worldX = (nx) => (nx - 0.5) / V.roadHalf;
export function topDistance(view) {
const k = (view.H * V.squadY) / unitPx(view);
return k / (1 - V.perspective * k);
}

//# sourceURL=src/crowd/view.js