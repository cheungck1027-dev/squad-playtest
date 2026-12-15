export const BAR133 = { h: 5, edge: 1, en: 2.5, gap: 1, lagHold: 0.3, lagRate: 0.9, maxK: 1.9, top: 24 };
export const barK = (W) => Math.max(1, Math.min(BAR133.maxK, W / 390));
export function barParts(hp, max, shield = 0) {
const m = Math.max(1, max), h = Math.max(0, Math.min(hp, m)), sh = Math.max(0, shield), tot = Math.max(m, h + sh);
return { hp: h / tot, sh: sh / tot, tot };
}
export function lagStep(L, cur, now, dt) {
if (!L) return { v: cur, cur, at: now };
if (cur >= L.v) { L.v = cur; L.cur = cur; L.at = now; return L; }
if (cur !== L.cur) { L.cur = cur; L.at = now; }
if (now - L.at >= BAR133.lagHold) L.v = Math.max(cur, L.v - dt * BAR133.lagRate);
return L;
}
export const PLATE137 = { pop: 0.09, hold: 0.6, fade: 0.12, holdMin: 0.15, popMin: 0.045, fadeMin: 0.06, scale0: 0.8, font: 18, h: 32, padX: 12, gem: 9, gap: 7, cut: 7, tip: 7, edge: 6, lift: 4 };
export function plateTimes(tier = 1) {
const k = Math.max(1, tier), P = PLATE137;
const pop = Math.max(P.popMin, P.pop / k), hold = Math.max(P.holdMin, P.hold / k), fade = Math.max(P.fadeMin, P.fade / k);
return { pop, hold, fade, total: pop + hold + fade };
}
export function plateAt(t, T) {
if (!(t >= 0) || t >= T.total) return null;
if (t < T.pop) { const p = t / T.pop, e = 1 - (1 - p) ** 3; return { scale: PLATE137.scale0 + (1 - PLATE137.scale0) * e, alpha: Math.min(1, p * 2) }; }
if (t < T.pop + T.hold) return { scale: 1, alpha: 1 };
return { scale: 1, alpha: 1 - (t - T.pop - T.hold) / T.fade };
}
export function platePlace({ cx, top, w, h, area, bars = [], tip = 0, pad = 3 }) {
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), x = cl(cx - w / 2, area.l, Math.max(area.l, area.r - w));
const hits = (yy, xx = x) => bars.some((B) => xx < B.r + pad && xx + w > B.l - pad && yy < B.b + pad && yy + h + tip > B.t - pad);
let y = top - tip - h;
for (let i = 0; i < 12 && y > area.t && hits(y); i++) { const B = bars.filter((q) => x < q.r + pad && x + w > q.l - pad && y < q.b + pad && y + h + tip > q.t - pad).reduce((m, q) => Math.min(m, q.t), Infinity); y = B - pad - tip - h - 0.5; }
if (y < area.t || hits(y)) {
const y0 = Math.max(area.t, y), x1 = Math.max(area.l, area.r - w), y1 = Math.max(area.t, (area.b ?? area.t) - h - tip); let best = null, bd = Infinity;
for (let yy = area.t; yy <= y1; yy += h / 4) for (let xx = area.l; xx <= x1; xx += Math.max(6, w / 8)) { const d = Math.abs(xx - x) + Math.abs(yy - y0) * 1.5; if (d < bd && !hits(yy, xx)) { bd = d; best = { x: xx, y: yy }; } }
if (best) return { x: best.x, y: best.y, tipX: cl(cx, best.x + 8, best.x + w - 8), hit: false };
y = y0;
}
return { x, y, tipX: cl(cx, x + 8, x + w - 8), hit: hits(y) };
}
export const CUTIN137 = { in: 0.12, hold: 0.38, out: 0.1, again: 0.35, x2: [0.08, 0.24, 0.08], x4: 0.25, tilt: -8, band: 0.32, mid: 0.41, dim: 0.55 };
export function cutinPlan({ tier = 1, mode = 'first', seen = false, reduced = false, skip = false } = {}) {
if (reduced || skip || mode === 'lite' || tier >= 6) return null;
if (tier >= 2 && tier < 4 && !(mode === 'first' && seen)) { const [a, b, c] = CUTIN137.x2; return { in: a, hold: b, out: c, total: a + b + c }; }
const C = CUTIN137, full = C.in + C.hold + C.out, total = tier >= 4 ? C.x4 : mode === 'first' && seen ? C.again : full, k = total / full;
return { in: C.in * k, hold: C.hold * k, out: C.out * k, total };
}
export const AUTO_LOW = { fps: 45, secs: 3, bucket: 0.5, gap: 0.25 };
export function createFpsGuard(o = AUTO_LOW) {
let q = [], cur = { n: 0, t: 0 }, fired = false;
const reset = () => { q = []; cur = { n: 0, t: 0 }; };
return {
tick(dt, on = true) {
if (fired || !on || !(dt > 0)) { if (!on) reset(); return false; }
if (dt > o.gap) { reset(); return false; }
cur.n++; cur.t += dt;
if (cur.t < o.bucket) return false;
q.push(cur); cur = { n: 0, t: 0 };
const need = Math.round(o.secs / o.bucket); while (q.length > need) q.shift();
if (q.length < need) return false;
const n = q.reduce((a, b) => a + b.n, 0), t = q.reduce((a, b) => a + b.t, 0);
if (n / t < o.fps) { fired = true; return true; }
return false;
},
reset() { reset(); fired = false; },
get fired() { return fired; },
fps() { const all = [...q, cur], n = all.reduce((a, b) => a + b.n, 0), t = all.reduce((a, b) => a + b.t, 0); return t > 0 ? n / t : 0; },
};
}
export const anchorAt = (foot, h, dir, tip) => ({ x: foot.x + (dir < 0 ? -1 : 1) * tip[0] * h, y: foot.y - tip[1] * h });
export function aimOf(dx, dy) {
const flip = dx < 0, rot = Math.atan2(dy, Math.abs(dx) || 1e-6);
return { flip, rot };
}
export const hitSide = (fromX, toX, width, k = 0.25) => (fromX < toX ? -1 : fromX > toX ? 1 : 0) * width * k;
export const FX_CAP = { hit: 1.2, skill: 2.5 };
export const capHit = (size, targetH) => Math.min(size, targetH * FX_CAP.hit);
export const capSkill = (w, colW) => Math.min(w, colW * FX_CAP.skill);
export function strikePath(from, to, facing = 1) {
const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
const away = Math.sign(dx) || Math.sign(facing) || 1;
const ux = length > 0.001 ? dx / length : away, uy = length > 0.001 ? dy / length : 0;
const { rot } = aimOf(ux, uy);
return { ux, uy, away, rot, flip: away < 0, length };
}
export function hitGroup(hits, unitOf, bodyOf, source, support) {
const list = hits.map(h => unitOf(h.id)).filter(u => u && (u.side === source.side) === support);
if (!list.length) return null;
const points = list.map(bodyOf);
const mid = key => points.reduce((sum,p) => sum + p[key], 0) / points.length;
const x = mid('x'), y = mid('y'), h = Math.max(...points.map(p => p.h));
const spread = Math.max(...points.map(p => Math.hypot(p.x - x, p.y - y)));
return { x, y, h, spread, points };
}
export function streakPose(from, to, tip, maxWidth, nativeAngle = 0) {
const a = strikePath(from, to), w = Math.min(maxWidth, Math.max(1, a.length / tip));
const inset = (tip - .5) * w;
return { x: to.x - a.ux * inset, y: to.y - a.uy * inset, w, flip: a.flip, rot: a.rot - nativeAngle };
}
export function approachX(origin, target, gap, blink, bounds, facing = 1) {
const dir = Math.sign(target - origin) || Math.sign(facing) || 1;
const behind = target + dir * gap, front = target - dir * gap;
const valid = !bounds || (behind >= bounds.l && behind <= bounds.r);
const x = blink && valid ? behind : (front - origin) * dir < 0 ? origin : front;
return { dx: x - origin, flip: (target < x) !== (facing < 0) };
}

//# sourceURL=src/formation/hud133.js