import { COLUMN } from '@ns/src/data/column.js';
const RAD = Math.PI / 180;
export function makeCamera(W, H, C = COLUMN.camera) {
const th = C.pitch * RAD, hp = C.heroPitch * RAD, cos = Math.cos(th), sin = Math.sin(th);
const f = (C.heroY - 0.5) * H / Math.tan(hp - th);
const unit = Math.min(W, H * C.maxAspect) * C.roadHalf;
const height = (f / unit) / (cos / Math.tan(hp) + sin);
const back = height / Math.tan(hp);
function project(x, d, up = 0) {
const z = back + d, depth = Math.max(0.05, z * cos + (height - up) * sin), k = f / depth;
return { x: W / 2 + x * k, y: H / 2 + k * ((height - up) * cos - z * sin), s: k / unit };
}
const topAngle = th - Math.atan(H / 2 / f);
return {
W, H, f, unit, height, back, project,
pitch: C.pitch, fov: 2 * Math.atan(H / 2 / f) / RAD,
pitchAt: (d, up = 0) => Math.atan2(height - up, back + d) / RAD,
topDistance: topAngle > 0 ? height / Math.tan(topAngle) - back : Infinity,
bottomDistance: height / Math.tan(th + Math.atan(H / 2 / f)) - back,
worldX: (nx) => (nx - 0.5) * W / unit,
};
}

//# sourceURL=src/column/camera.js