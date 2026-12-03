import { TUNING } from '@ns/src/data/tuning.js';
const V = TUNING.view;
export const MAX_DISTANCE = V.maxDistance;
export const MIN_DISTANCE = V.minDistance;
export function depthOf(d) {
const x = Math.max(V.minDistance, d);
return x > 0 ? x * (1 + (V.farStretch ?? 0) * x) : x;
}
export function scaleAt(d) {
return 1 / (1 + depthOf(d) / V.maxDistance * V.perspective);
}
export function distanceAtScale(s) {
const depth = (1 / Math.max(1e-6, s) - 1) * V.maxDistance / V.perspective, c = V.farStretch ?? 0;
if (depth <= 0) return depth;
return c > 0 ? (Math.sqrt(1 + 4 * c * depth) - 1) / (2 * c) : depth;
}
export function screenY(view, d) {
return view.H * (V.horizon + (V.baseline - V.horizon) * scaleAt(d));
}
export function roadHalfWidth(view) {
return view.W * 0.5;
}
export function screenX(view, lane, d) {
return view.W / 2 + lane * roadHalfWidth(view) * (2 / 3) * scaleAt(d);
}
export function horizonY(view) {
return view.H * V.horizon;
}

//# sourceURL=src/battle/projection.js