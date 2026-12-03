export function clipMuzzle(def, time, w, h) {
const frames = def?.muzzleFrames;
if (!frames || time === null || !Number.isFinite(time)) return null;
const n = frames.length, i = ((Math.floor(time * (def.fps ?? 30) + 1e-6) % n) + n) % n;
const [mx, my] = frames[i], box = def.box;
return [((mx - box.x) / box.w - 0.5) * w, ((my - box.y) / box.h - 1) * h];
}
export const stillMuzzle = (m, h) => [m[0] * h, -m[1] * h];
export function placeMuzzle(p, t) {
const sx = p[0] + t.skew * p[1], sy = t.sy * p[1];
const c = Math.cos(t.rot), s = Math.sin(t.rot);
return [t.x + sx * c - sy * s, t.y + sx * s + sy * c];
}

//# sourceURL=src/battle/muzzle.js