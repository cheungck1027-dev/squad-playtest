export const BODY_W = { walker: 0.6, runner: 0.55, armor: 0.72, bomber: 0.9, boss: 0.55 };
export const LAYOUT = {
ref: [390, 844], xs: [36, 100, 164, 226, 290, 354], mid: 195, y0: 322, row: 66, stagger: 33, staggerE: 45, scale: [0.86, 1.12],
band: { hero: [6, 193], enemy: [197, 384], y: [290, 640] }, box: { w: 0.5, top: 0.85, foot: 0.1, art: 0.66 },
};
const L = LAYOUT, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function refX(gx) {
const xs = L.xs, i = clamp(Math.floor(gx), 0, xs.length - 2), f = gx - i;
return xs[i] + (xs[i + 1] - xs[i]) * f;
}
const tri = (gx) => (gx < 2.5 ? Math.max(0, 1 - Math.abs(gx - 1)) : Math.max(0, 1 - Math.abs(gx - 4)));
export const scaleAt = (yRef) => L.scale[0] + (L.scale[1] - L.scale[0]) * clamp((yRef - L.y0) / (L.row * 4 + L.stagger), 0, 1);
export function place(gx, gy, W, H) {
const yRef = L.y0 + gy * L.row + (gx < 2.5 ? L.stagger : L.staggerE) * tri(gx);
return { x: refX(gx) * (W / L.ref[0]), y: yRef * (H / L.ref[1]), k: scaleAt(yRef) };
}
export function nearest(px, py, W, H, cols, rows = 5) {
let best = null, bd = Infinity;
for (const x of cols) for (let y = 0; y < rows; y++) { const p = place(x, y, W, H), d = Math.hypot((p.x - px) / (W / L.ref[0]), (p.y - py) / (H / L.ref[1]) * 1.3); if (d < bd) { bd = d; best = { x, y }; } }
return bd < 44 ? best : null;
}
export function solve(items, W, H) {
const sx = W / L.ref[0], sy = H / L.ref[1], out = new Map(); let left = 0;
for (const side of ['hero', 'enemy']) {
const base = items.filter((u) => u.side === side), [bx0, bx1] = L.band[side];
const box = (u) => { const w = u.h * (u.w ?? L.box.w); return { l: u.x + u.ox - w / 2, r: u.x + u.ox + w / 2, t: u.y + u.oy - u.h * L.box.top, b: u.y + u.oy - u.h * L.box.foot }; };
const clampU = (u) => { const w = u.h * (u.w ?? L.box.w) / 2, e = u.h * Math.max(u.w ?? L.box.w, L.box.art) / 2; u.ox = clamp(u.ox, bx0 * sx + (side === 'hero' ? e : w) - u.x, bx1 * sx - (side === 'hero' ? w : e) - u.x); u.oy = clamp(u.oy, L.band.y[0] * sy - u.y, L.band.y[1] * sy - u.y); };
const count = (us) => { let n = 0; for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) { const A = box(us[i]), B = box(us[j]); if (Math.min(A.r, B.r) - Math.max(A.l, B.l) > 1 && Math.min(A.b, B.b) - Math.max(A.t, B.t) > 1) n++; } return n; };
const relax = (k) => {
const us = base.map((u, i) => ({ ...u, ox: k ? Math.sin(i * 1.7 + k * 2.1) * 9 * k : 0, oy: k ? Math.cos(i * 2.3 + k * 1.3) * 5 * k : 0 })); us.forEach(clampU);
for (let it = 0; it < 400; it++) {
let moved = false; const d = us.map(() => [0, 0]);
for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
const a = us[i], b = us[j], A = box(a), B = box(b), ox = Math.min(A.r, B.r) - Math.max(A.l, B.l), oy = Math.min(A.b, B.b) - Math.max(A.t, B.t);
if (ox <= 0.5 || oy <= 0.5) continue;
moved = true;
const sxn = Math.sign(a.x + a.ox - b.x - b.ox) || (a.y < b.y ? -1 : 1), syn = Math.sign(a.y + a.oy - b.y - b.oy) || -1;
if (ox <= oy * 1.6) { d[i][0] += sxn * (ox / 2 + 0.5); d[j][0] -= sxn * (ox / 2 + 0.5); d[i][1] += syn * 0.15 * ox; d[j][1] -= syn * 0.15 * ox; }
else { d[i][1] += syn * (oy / 2 + 0.5); d[j][1] -= syn * (oy / 2 + 0.5); }
}
if (!moved) break;
us.forEach((u, i) => { u.ox += d[i][0] * 0.6; u.oy += d[i][1] * 0.6; clampU(u); });
}
return us;
};
let best = null, bn = Infinity;
for (let k = 0; k < 8 && bn > 0; k++) { const us = relax(k), n = count(us); if (n < bn) { best = us; bn = n; } }
left += bn; for (const u of best ?? []) out.set(u.id, { x: u.ox, y: u.oy });
}
out.left = left; return out;
}

//# sourceURL=src/formation/layout.js