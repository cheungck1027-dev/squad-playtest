export const CALL159 = { slide: 0.14, hold: 0.7, fade: 0.16, slideMin: 0.06, holdMin: 0.18, fadeMin: 0.07, h: 38, av: 34, slant: 16, padX: 12, gap: 9, font: 18, fontMin: 13, maxW: 0.74, minW: 168, lift: 6, foe: '122,30,36', foeEdge: '#E08A7A' };
export function callTimes(tier = 1) {
const k = Math.max(1, tier), C = CALL159, slide = Math.max(C.slideMin, C.slide / k), hold = Math.max(C.holdMin, C.hold / k), fade = Math.max(C.fadeMin, C.fade / k);
return { slide, hold, fade, total: slide + hold + fade };
}
export function callAt(t, T) {
if (!(t >= 0) || t >= T.total) return null;
if (t < T.slide) { const p = t / T.slide; return { in: 1 - (1 - p) ** 3, alpha: Math.min(1, p * 2.5) }; }
if (t < T.slide + T.hold) return { in: 1, alpha: 1 };
return { in: 1, alpha: 1 - (t - T.slide - T.hold) / T.fade };
}
export function callPlace({ side, textW, area, z = 1, fontK = 1 }) {
const C = CALL159, W = area.r - area.l, h = C.h * z, fixed = (C.padX * 2 + C.av + C.gap + C.slant) * z, maxW = Math.max(C.minW * z, W * C.maxW);
let k = fontK; if (fixed + textW * k > maxW) k = Math.max(C.fontMin / C.font, (maxW - fixed) / Math.max(1, textW));
const w = Math.min(maxW, Math.max(C.minW * z, fixed + textW * k)), t = area.b - C.lift * z - h, l = side === 'enemy' ? area.r - w : area.l;
return { l, t, r: l + w, b: t + h, w, h, fontK: k };
}
const FONT = '"PG Serif","Noto Serif TC","Songti TC",serif';
export function createCall(V) {
let cur = null, last = null, seq = 0;
function show(uid, text, color = '#F1D58E') {
if (!text) return false;
const u = V.unit?.(uid) ?? null, side = u?.side === 'enemy' ? 'enemy' : 'hero';
cur = { uid, text: String(text), side, color: side === 'enemy' ? `rgb(${CALL159.foe})` : /^\d/.test(color) ? `rgb(${color})` : color, t: 0, T: callTimes(V.tier()), w: 0, box: null, id: ++seq };
return true;
}
function update(dt) { if (cur) { cur.t += dt; if (cur.t >= cur.T.total) { last = { ...cur }; cur = null; } } }
function draw(g) {
if (!cur) return;
const a = callAt(cur.t, cur.T); if (!a) return;
const C = CALL159, z = V.z(), foe = cur.side === 'enemy', dir = foe ? -1 : 1;
g.save(); g.font = `700 ${(C.font * z).toFixed(1)}px ${FONT}`;
if (!cur.w) cur.w = Math.ceil(g.measureText(cur.text).width);
const P = callPlace({ side: cur.side, textW: cur.w, area: V.area(), z }), fs = C.font * z * P.fontK, sl = C.slant * z;
const off = (1 - a.in) * (P.w + sl) * -dir, x0 = P.l + off, x1 = P.r + off, y0 = P.t, y1 = P.b;
cur.box = { l: P.l, t: P.t, r: P.r, b: P.b, hit: false, alpha: a.alpha, scale: 1, in: a.in, fs, text: cur.text, uid: cur.uid, id: cur.id, age: cur.t, side: cur.side };
g.globalAlpha = a.alpha;
const path = (d = 0) => { g.beginPath(); if (!foe) { g.moveTo(x0 - 4, y0 + d); g.lineTo(x1 - d, y0 + d); g.lineTo(x1 - sl - d, y1 - d); g.lineTo(x0 - 4, y1 - d); } else { g.moveTo(x1 + 4, y0 + d); g.lineTo(x0 + d, y0 + d); g.lineTo(x0 + sl + d, y1 - d); g.lineTo(x1 + 4, y1 - d); } g.closePath(); };
g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8 * z; g.shadowOffsetY = 2 * z;
path(); const bg = g.createLinearGradient(0, y0, 0, y1); bg.addColorStop(0, 'rgba(30,26,34,.97)'); bg.addColorStop(1, 'rgba(10,9,15,.97)'); g.fillStyle = bg; g.fill();
g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
{ path(); const cl = g.createLinearGradient(foe ? x1 : x0, 0, foe ? x0 : x1, 0), ga = g.globalAlpha; g.save(); g.clip(); g.globalAlpha = ga * (foe ? 0.85 : 0.42); g.fillStyle = cur.color; g.fillRect(Math.min(x0, x1) - 4, y0, P.w + sl + 8, P.h); g.globalAlpha = ga; cl.addColorStop(0, 'rgba(10,9,15,0)'); cl.addColorStop(0.55, 'rgba(10,9,15,.55)'); cl.addColorStop(1, 'rgba(10,9,15,.94)'); g.fillStyle = cl; g.fillRect(Math.min(x0, x1) - 4, y0, P.w + sl + 8, P.h); g.restore(); }
const gold = g.createLinearGradient(x0, 0, x1, 0); if (foe) { gold.addColorStop(0, 'rgba(224,138,122,.15)'); gold.addColorStop(0.5, C.foeEdge); gold.addColorStop(1, '#F4D7B0'); } else { gold.addColorStop(0, '#F4E2B0'); gold.addColorStop(0.5, '#C9A765'); gold.addColorStop(1, 'rgba(201,167,101,.15)'); }
g.strokeStyle = gold; g.lineWidth = 1.6 * z; g.beginPath(); g.moveTo(foe ? x1 + 4 : x0 - 4, y0 + 0.8 * z); g.lineTo(foe ? x0 + 0.8 * z : x1 - 0.8 * z, y0 + 0.8 * z); g.lineTo(foe ? x0 + sl : x1 - sl, y1 - 0.8 * z); g.lineTo(foe ? x1 + 4 : x0 - 4, y1 - 0.8 * z); g.stroke();
g.strokeStyle = foe ? 'rgba(224,138,122,.3)' : 'rgba(201,167,101,.32)'; g.lineWidth = 1 * z; g.beginPath(); g.moveTo(foe ? x1 + 4 : x0 - 4, y0 + 4 * z); g.lineTo(foe ? x0 + 6 * z : x1 - 6 * z, y0 + 4 * z); g.stroke();
const av = C.av * z, ax = foe ? x1 - C.padX * z - av / 2 : x0 + C.padX * z + av / 2, ay = (y0 + y1) / 2, r = av / 2;
const dia = (rr) => { g.beginPath(); g.moveTo(ax, ay - rr); g.lineTo(ax + rr, ay); g.lineTo(ax, ay + rr); g.lineTo(ax - rr, ay); g.closePath(); };
const F = V.face?.(cur.uid) ?? null;
g.save(); dia(r * 1.12); g.fillStyle = 'rgba(8,6,12,.95)'; g.fill(); g.clip();
if (F?.img) { const [sx, sy, sw, sh] = F.crop; try { g.drawImage(F.img, sx, sy, sw, sh, ax - r * 1.12, ay - r * 1.12, av * 1.12, av * 1.12); } catch {  } }
else { g.fillStyle = cur.color; g.globalAlpha = a.alpha * 0.6; g.fillRect(ax - r * 1.2, ay - r * 1.2, av * 1.2, av * 1.2); }
g.restore();
g.strokeStyle = foe ? C.foeEdge : '#E7C78F'; g.lineWidth = 1.6 * z; dia(r * 1.12); g.stroke();
g.font = `700 ${fs.toFixed(1)}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = foe ? 'right' : 'left'; g.lineJoin = 'round';
const tx = foe ? ax - r * 1.12 - C.gap * z : ax + r * 1.12 + C.gap * z;
g.lineWidth = 3.5 * z; g.strokeStyle = 'rgba(8,6,12,.95)'; g.strokeText(cur.text, tx, ay + 0.5 * z); g.fillStyle = '#FFF6DE'; g.fillText(cur.text, tx, ay + 0.5 * z);
g.restore();
}
return {
show, update, draw,
clear() { cur = null; last = null; },
box: () => cur?.box ?? null,
state: () => (cur ? { uid: cur.uid, text: cur.text, side: cur.side, t: +cur.t.toFixed(3), T: cur.T, id: cur.id, box: cur.box } : null),
last: () => (last ? { uid: last.uid, text: last.text, side: last.side, T: last.T, id: last.id } : null),
get seq() { return seq; },
};
}

//# sourceURL=src/formation/call159.js