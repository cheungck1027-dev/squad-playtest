import { COLUMN } from '@ns/src/data/column.js';
const RAD = Math.PI / 180;
export const LEAD_BODY = 0.15 * COLUMN.camera.heroScale;
export const CHASE_CAMERA = { ...COLUMN.camera, pitch: 16, heroPitch: 34.43, heroY: 0.82 };
export const HERO_3D = { body: 0.205, choices: [6, 7, 8, 9, 11, 18, 20, 22, 25] };
export function heroBody(param) {
const n = Number(param);
return param !== null && param !== undefined && param !== '' && HERO_3D.choices.includes(n) ? n / 100 : HERO_3D.body;
}
export function salvoOf(shots, now, d, fire) {
const born = now - (d - fire.startD) / fire.speed;
for (let i = shots.length - 1; i >= 0; i--) {
if (shots[i].t <= born + 0.02) return { shot: shots[i], row: Math.max(0, Math.min(shots[i].rows - 1, Math.round((born - shots[i].t) * fire.speed / fire.rowGap))) };
}
return { shot: null, row: 0 };
}
export function bodyExtent(samples) {
const mid = (arr) => { const a = arr.slice().sort((x, y) => x - y), n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
return { height: mid(samples.map((s) => s.max - s.min)), base: mid(samples.map((s) => s.min)) };
}
export function camera3d(cam) {
return { fov: cam.fov, aspect: cam.W / cam.H, position: [0, cam.height, cam.back], pitch: cam.pitch * RAD };
}
export function worldHeight(cam, frac) {
const base = cam.project(0, 0).y, want = frac * cam.H;
let lo = 0, hi = cam.height * 0.95;
for (let i = 0; i < 40; i++) {
const mid = (lo + hi) / 2;
if (base - cam.project(0, 0, mid).y < want) lo = mid; else hi = mid;
}
return (lo + hi) / 2;
}
export function decimate(positions, uvs, indices, cell) {
const n = positions.length / 3, map = new Map(), remap = new Uint32Array(n);
const sum = [], count = [], uv = [];
for (let i = 0; i < n; i++) {
const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
const ix = Math.round(x / cell), iy = Math.round(y / cell), iz = Math.round(z / cell);
const key = Math.abs(ix) < 65536 && Math.abs(iy) < 65536 && Math.abs(iz) < 65536 ? ((ix + 65536) * 131072 + (iy + 65536)) * 131072 + (iz + 65536) : `${ix},${iy},${iz}`;
let id = map.get(key);
if (id === undefined) {
id = count.length; map.set(key, id);
sum.push(0, 0, 0); count.push(0); uv.push(uvs ? uvs[i * 2] : 0, uvs ? uvs[i * 2 + 1] : 0);
}
sum[id * 3] += x; sum[id * 3 + 1] += y; sum[id * 3 + 2] += z; count[id]++;
remap[i] = id;
}
const outPos = new Float32Array(count.length * 3);
for (let i = 0; i < count.length; i++) for (let k = 0; k < 3; k++) outPos[i * 3 + k] = sum[i * 3 + k] / count[i];
const tris = indices ? indices.length / 3 : n / 3, seen = new Set(), out = [];
for (let t = 0; t < tris; t++) {
const a = remap[indices ? indices[t * 3] : t * 3], b = remap[indices ? indices[t * 3 + 1] : t * 3 + 1], c = remap[indices ? indices[t * 3 + 2] : t * 3 + 2];
if (a === b || b === c || a === c) continue;
const lo = Math.min(a, b, c), hi = Math.max(a, b, c), key = `${lo},${a + b + c - lo - hi},${hi}`;
if (seen.has(key)) continue;
seen.add(key); out.push(a, b, c);
}
return { positions: outPos, uvs: new Float32Array(uv), indices: new Uint32Array(out) };
}
export function decimateTo(positions, uvs, indices, target, size) {
const tris = (indices ? indices.length : positions.length / 3) / 3;
if (!(target > 0) || tris <= target) return { positions, uvs, indices, cell: 0, triangles: tris };
let lo = size * 0.004, hi = size * 0.5, best = null, bestCell = hi;
for (let i = 0; i < 9; i++) {
const cell = Math.sqrt(lo * hi), out = decimate(positions, uvs, indices, cell);
if (out.indices.length / 3 <= target) { best = out; bestCell = cell; hi = cell; } else lo = cell;
}
best ??= decimate(positions, uvs, indices, hi);
return { ...best, cell: bestCell, triangles: best.indices.length / 3 };
}
export function makeFpsMeter(windowSec = 5) {
const ring = [];
let now = 0;
return {
frame(dtMs) {
if (!(dtMs > 0) || dtMs > 1000) return;
now += dtMs; ring.push([now, dtMs]);
while (ring.length && ring[0][0] <= now - windowSec * 1000) ring.shift();
},
read() {
let n = 0, sum = 0, worst = 0;
for (const [t, dt] of ring) { if (dt > worst) worst = dt; if (t > now - 1000) { n++; sum += dt; } }
return { fps: sum > 0 ? n * 1000 / sum : 0, worstMs: worst };
},
};
}
export function makeQualityGuard({ levels, below = 45, hold = 3 }) {
let level = 0, bad = 0, acc = 0, n = 0;
return {
get level() { return level; },
frame(dtMs) {
if (!(dtMs > 0) || dtMs > 500) { acc = 0; n = 0; bad = 0; return false; }
acc += dtMs; n++;
if (acc < 1000) return false;
bad = n * 1000 / acc < below ? bad + 1 : 0;
acc = 0; n = 0;
if (bad < hold || level >= levels - 1) return false;
level++; bad = 0;
return true;
},
};
}

//# sourceURL=src/column/view3d.js