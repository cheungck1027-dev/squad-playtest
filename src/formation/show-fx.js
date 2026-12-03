import { table } from '@ns/src/data/characters/index.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (x) => Math.max(0, Math.min(1, x));
export const LIGHT_LAYERS = 2, LIGHT_MAX = 0.72;
export const LIGHT_BUDGET = 0.3;
export const FX_LOOK = table((c) => c.fight?.particles);
const WHITE = { c: '255,255,255', c2: '255,240,200', shapes: ['spark'], g: 300 };
export const lookOf = (id) => FX_LOOK[id] ?? WHITE;
export const FX_CAP = 60;
export const TELE = { edge: 0.75, mid: [0.14, 0.22], wave: 40, waveA: 0.35, sweep: 0.22, ring0: 0.35, ring: 0.24 };
export function createLayers(o) {
const low = () => !!o.low?.(), BASE = o.base ?? 'assets/show/';
let st = 0, meta = null, lastCov = 0, lastK = 1;
const sheets = {}, decals = {};
const plays = [], marks = [], teles = [];
const pool = Array.from({ length: 96 }, () => ({ on: false, life: 0, max: 1, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, size: 2, shape: 'spark', color: '255,255,255', rot: 0, vr: 0, wob: 0, x0: 0, y0: 0, tx: 0, ty: 0, suck: false, tag: 0 }));
let tag = 0, next = 0;
const live = (t) => { let n = 0; for (const p of pool) if (p.on && p.tag === t) n++; return n; };
function spawn(t) {
if (live(t) >= (low() ? FX_CAP / 2 : FX_CAP)) return null;
for (let i = 0; i < pool.length; i++) { const p = pool[(next + i) % pool.length]; if (!p.on) { next = (next + i + 1) % pool.length; p.on = true; p.life = 0; p.tag = t; p.suck = false; p.vr = 0; p.rot = 0; p.wob = Math.random() * TAU; p.drag = 0; return p; } }
return null;
}
const count = (n) => (low() ? Math.ceil(n / 2) : n);
const move = () => ++tag;
function charge(t, id, tx, ty, r, dur, n = 14) {
const L = lookOf(id);
for (let i = 0; i < count(n); i++) { const p = spawn(t); if (!p) return; const a = rnd(0, TAU), d = r * rnd(0.6, 1.1); Object.assign(p, { suck: true, x0: tx + Math.cos(a) * d, y0: ty + Math.sin(a) * d * 0.7, tx, ty, max: dur * rnd(0.65, 1), life: -rnd(0, dur * 0.3), size: rnd(1.6, 2.8), shape: 'firefly', color: i % 3 ? L.c : L.c2 }); p.x = p.x0; p.y = p.y0; }
}
function burst(t, id, x, y, r, n = 26) {
const L = lookOf(id);
for (let i = 0; i < count(n); i++) {
const p = spawn(t); if (!p) return; const a = rnd(-Math.PI, 0) + rnd(-0.3, 0.3), v = rnd(60, 260) * (L.float ? 0.35 : 1), shape = L.shapes[i % L.shapes.length];
Object.assign(p, { x: x + rnd(-r, r) * 0.5, y: y + rnd(-r, r) * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (L.float ? 30 : 70), g: L.float ? -14 : L.g, drag: L.float ? 0.8 : 1.6, max: rnd(0.55, 1.15) * (L.float ? 1.5 : 1), size: rnd(2.2, 4.6), shape, color: shape === 'smoke' ? '40,30,30' : i % 3 === 2 ? L.c2 : L.c, rot: rnd(0, TAU), vr: rnd(-5, 5) });
}
}
function sparks(t, id, x, y, r, n = 4, dir = 0) {
const L = lookOf(id);
for (let i = 0; i < count(n); i++) {
const p = spawn(t); if (!p) return; const a = dir ? (dir > 0 ? 0 : Math.PI) + rnd(-0.9, 0.9) : rnd(0, TAU), v = rnd(50, 170), shape = L.shapes[0] === 'wisp' || L.shapes[0] === 'firefly' ? L.shapes[0] : i % 2 ? 'spark' : L.shapes[0];
Object.assign(p, { x: x + rnd(-r, r), y: y + rnd(-r, r), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: L.float ? -10 : L.g * 0.8, drag: 2.4, max: rnd(0.25, 0.4), size: rnd(1.6, 3), shape, color: i % 2 ? L.c2 : L.c, rot: rnd(0, TAU), vr: rnd(-6, 6) });
}
}
function drawPart(G, p) {
const k = p.life / p.max, a = p.suck ? Math.min(1, k * 3) : 1 - k * k, s = p.size;
if (p.shape === 'smoke') { G.globalCompositeOperation = 'source-over'; G.fillStyle = `rgba(${p.color},${0.4 * a})`; G.beginPath(); G.arc(p.x, p.y, s * (1.6 + k * 2.4), 0, TAU); G.fill(); G.globalCompositeOperation = 'lighter'; return; }
G.fillStyle = G.strokeStyle = `rgba(${p.color},${a})`;
if (p.shape === 'spark') { const sp = Math.hypot(p.vx, p.vy) || 1, L = Math.min(14, sp * 0.04) + 2; G.lineWidth = s * 0.7; G.beginPath(); G.moveTo(p.x, p.y); G.lineTo(p.x - (p.vx / sp) * L, p.y - (p.vy / sp) * L); G.stroke(); return; }
if (p.shape === 'firefly') { G.beginPath(); G.arc(p.x, p.y, s * 0.8, 0, TAU); G.fill(); if (!low()) { G.fillStyle = `rgba(${p.color},${a * 0.22})`; G.beginPath(); G.arc(p.x, p.y, s * 2.8, 0, TAU); G.fill(); } return; }
if (p.shape === 'ring') { G.lineWidth = 1.4; G.beginPath(); G.arc(p.x, p.y, s * 1.3, 0, TAU); G.stroke(); return; }
if (p.shape === 'wisp') { G.lineWidth = s * 0.5; G.strokeStyle = `rgba(${p.color},${a * 0.6})`; G.beginPath(); G.moveTo(p.x - s * 3.4, p.y + Math.sin(p.wob) * 2); G.quadraticCurveTo(p.x, p.y - s * 1.2, p.x + s * 3.4, p.y + Math.cos(p.wob) * 2); G.stroke(); return; }
G.save(); G.translate(p.x, p.y); G.rotate(p.rot);
if (p.shape === 'feather') { G.beginPath(); G.ellipse(0, 0, s * 0.42, s * 1.5, 0, 0, TAU); G.fill(); }
else if (p.shape === 'petal') { G.beginPath(); G.ellipse(0, 0, s * 0.6, s * 1.1, 0, 0, TAU); G.fill(); }
else if (p.shape === 'hex') { G.lineWidth = 1.3; G.beginPath(); for (let i = 0; i < 6; i++) { const q = i * TAU / 6; if (i) G.lineTo(Math.cos(q) * s * 1.3, Math.sin(q) * s * 1.3); else G.moveTo(s * 1.3, 0); } G.closePath(); G.stroke(); G.globalAlpha = 0.35; G.fill(); }
else if (p.shape === 'crystal') { G.beginPath(); G.moveTo(0, -s * 1.7); G.lineTo(s * 0.7, 0); G.lineTo(0, s * 1.7); G.lineTo(-s * 0.7, 0); G.closePath(); G.fill(); }
else if (p.shape === 'star') { const q = s * 1.6, r = s * 0.45; G.beginPath(); for (let i = 0; i < 8; i++) { const d = i % 2 ? r : q, t = i * TAU / 8; if (i) G.lineTo(Math.cos(t) * d, Math.sin(t) * d); else G.moveTo(d, 0); } G.closePath(); G.fill(); }
else if (p.shape === 'moon') { G.beginPath(); G.arc(0, 0, s * 1.4, 0.4, TAU - 0.4); G.arc(s * 0.6, 0, s * 1.05, TAU - 0.75, 0.75, true); G.closePath(); G.fill(); }
else if (p.shape === 'link') { G.lineWidth = 1.3; G.beginPath(); G.ellipse(0, 0, s * 1.4, s * 0.7, 0, 0, TAU); G.stroke(); }
else if (p.shape === 'heart') { const q = s * 0.9; G.beginPath(); G.moveTo(0, q); G.bezierCurveTo(-q * 1.9, -q * 0.4, -q * 0.7, -q * 1.6, 0, -q * 0.5); G.bezierCurveTo(q * 0.7, -q * 1.6, q * 1.9, -q * 0.4, 0, q); G.fill(); }
G.restore();
}
const blobOf = (url) => fetch(url).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
const decode = async (blob) => { if (!blob) return null; try { return await createImageBitmap(blob); } catch { return null; } };
function load(index, ids) {
meta = index?.fx ?? null;
for (const id of ids) {
for (const k of ['skill', 'ult']) { const key = `${id}-${k}`; if (meta?.effects[key] && !sheets[key]) { const S = sheets[key] = { ...meta.effects[key], blob: null, im: null, busy: null, used: 0 }; blobOf(`${BASE}fx/${key}.webp`).then((b) => { S.blob = b; }); } }
if (index?.decal?.includes(id) && !decals[id]) { const D = decals[id] = { blob: null, im: null, busy: null }; blobOf(`${BASE}decal/${id}.webp`).then((b) => { D.blob = b; }); }
}
}
const inUse = (S) => plays.some((p) => p.S === S);
function prepare(key) {
const S = sheets[key]; if (!S?.blob) return false; S.used = st;
if (S.im || S.busy) return true;
const held = Object.values(sheets).filter((x) => x !== S && (x.im || x.busy));
if (held.length >= 2) { const old = held.filter((x) => x.im && !inUse(x)).sort((a, b) => a.used - b.used)[0]; if (!old) return false; old.im.close?.(); old.im = null; }
S.busy = decode(S.blob).then((im) => { S.busy = null; if (S.drop) { im?.close?.(); S.drop = false; } else S.im = im; }); return true;
}
const ready = (key) => !!sheets[key]?.im;
function prepareDecal(id) { const D = decals[id]; if (!D?.blob || D.im || D.busy || low()) return; D.busy = decode(D.blob).then((im) => { D.busy = null; D.im = im; }); }
function play(key, p) {
const S = sheets[key]; if (!S) return null; prepare(key);
const it = { S, key, hitAt: st + 1, x: 0, y: 0, w: 100, h: 0, flip: false, rot: 0, gain: 1, cap: 1, dark: false, space: 'board', ...p }; plays.push(it); return it;
}
function mark(id, x, y, w, dur) { if (low() || !decals[id]) return; prepareDecal(id); marks.push({ id, x, y, w, t0: st, dur }); if (marks.length > 2) marks.shift(); }
function tele(spec) { const it = { polys: [], rings: [], color: '255,255,255', from: st, hitAt: st + 0.3, space: 'board', dir: 1, ...spec }; teles.push(it); return it; }
function update(rdt) {
st += rdt;
for (const p of pool) {
if (!p.on) continue; p.life += rdt; if (p.life >= p.max) { p.on = false; continue; } if (p.life < 0) continue;
if (p.suck) { const k = (p.life / p.max) ** 2; p.x = p.x0 + (p.tx - p.x0) * k; p.y = p.y0 + (p.ty - p.y0) * k; continue; }
const d = Math.exp(-p.drag * rdt); p.wob += rdt * 3; p.vx = p.vx * d + Math.sin(p.wob) * 26 * rdt; p.vy = p.vy * d + p.g * rdt; p.x += p.vx * rdt; p.y += p.vy * rdt; p.rot += p.vr * rdt;
}
for (let i = plays.length - 1; i >= 0; i--) { const it = plays[i]; it.S.used = st; if (meta && (st - it.hitAt) * meta.fps + it.S.peak >= it.S.frames) plays.splice(i, 1); }
for (let i = marks.length - 1; i >= 0; i--) if (st - marks[i].t0 >= marks[i].dur) marks.splice(i, 1);
for (let i = teles.length - 1; i >= 0; i--) if (st - teles[i].hitAt >= 0.18) teles.splice(i, 1);
for (const S of Object.values(sheets)) if ((S.im || S.busy) && !inUse(S) && st - S.used > 0.25) { if (S.im) { S.im.close?.(); S.im = null; } else S.drop = true; }
for (const [id, D] of Object.entries(decals)) if (D.im && !marks.some((m) => m.id === id)) { D.im.close?.(); D.im = null; }
}
const tex = {};
function texOf(kind, color) {
const key = kind + color; if (tex[key]) return tex[key];
const [w, h] = kind === 'band' ? [64, 64] : kind === 'wave' ? [TELE.wave, 8] : [160, 160], c = document.createElement('canvas'); c.width = w; c.height = h;
const x = c.getContext('2d'), soft = color.split(',').map((v) => Math.round(+v * 0.55 + 226 * 0.45)).join(','), col = (a, cc = color) => `rgba(${cc},${a})`;
if (kind === 'band') {
const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, col(TELE.mid[1], soft)); gr.addColorStop(0.5, col(TELE.mid[0], soft)); gr.addColorStop(1, col(TELE.mid[1], soft)); x.fillStyle = gr; x.fillRect(0, 0, w, h);
x.fillStyle = col(TELE.edge); x.fillRect(0, 0, w, 2); x.fillRect(0, h - 2, w, 2);
} else if (kind === 'wave') { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, col(0, '255,255,255')); gr.addColorStop(0.5, col(TELE.waveA, '255,255,255')); gr.addColorStop(1, col(0, '255,255,255')); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
else {
const gr = x.createRadialGradient(80, 80, 0, 80, 80, 80);
if (kind === 'disc') { gr.addColorStop(0, col(0.06, soft)); gr.addColorStop(0.72, col(TELE.mid[1], soft)); gr.addColorStop(0.86, col(0.6)); gr.addColorStop(0.92, col(TELE.edge)); gr.addColorStop(1, col(0)); }
else { gr.addColorStop(0, col(0)); gr.addColorStop(0.8, col(0)); gr.addColorStop(0.9, col(TELE.edge)); gr.addColorStop(1, col(0)); }
x.fillStyle = gr; x.fillRect(0, 0, 160, 160);
}
return (tex[key] = c);
}
function drawGround(G, space = 'board') {
for (const m of marks) {
const im = decals[m.id]?.im; if (!im) continue; const k = (st - m.t0) / m.dur;
G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = 0.85 * (1 - k) * Math.min(1, (st - m.t0) / 0.12); const w = m.w / 0.8; G.drawImage(im, m.x - w / 2, m.y - w / 2, w, w); G.restore();
}
for (const t of teles) {
if (t.space !== space || st < t.from) continue;
const k = clamp((st - t.from) / Math.max(0.05, t.hitAt - t.from)), out = st > t.hitAt ? 1 - (st - t.hitAt) / 0.18 : 1, a = (0.55 + 0.45 * k) * clamp(out), q = (st - t.from) / TELE.ring;
for (const P of t.polys) {
const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), sw = (st - t.from) / TELE.sweep;
G.save(); G.beginPath(); P.forEach(([x, y], i) => (i ? G.lineTo(x, y) : G.moveTo(x, y))); G.closePath(); G.clip();
G.globalAlpha = a; G.drawImage(texOf('band', t.color), x0, y0, x1 - x0, y1 - y0);
if (sw < 1 && !low()) { const d = t.dir ?? 1, x = (d > 0 ? x0 : x1) + d * (x1 - x0) * sw; G.globalAlpha = clamp(out); G.drawImage(texOf('wave', ''), x - TELE.wave / 2, y0, TELE.wave, y1 - y0); }
G.restore();
}
for (const r of t.rings) {
const s = 1 / 0.9; G.globalAlpha = a; G.drawImage(texOf(r.hollow ? 'rim' : 'disc', t.color), r.x - r.rx * s, r.y - r.ry * s, r.rx * 2 * s, r.ry * 2 * s);
if (q < 1) { const e = (TELE.ring0 + (1 - TELE.ring0) * q) * s; G.globalAlpha = a * (1 - q) * 0.9; G.drawImage(texOf('rim', t.color), r.x - r.rx * e, r.y - r.ry * e, r.rx * 2 * e, r.ry * 2 * e); }
}
G.globalAlpha = 1;
}
}
function drawTop(G, space = 'board', extra = 0) {
const stack = new Map();
let cov = 0; const SA = Math.max(1, (G.canvas?.clientWidth || 390) * (G.canvas?.clientHeight || 844));
if (meta) for (const it of plays) { if (it.space !== space || (it.comp ?? 'lighter') !== 'lighter' || !it.S.im) continue; const f0 = (st - it.hitAt) * meta.fps + it.S.peak; if (f0 < 0 || f0 >= it.S.frames) continue; cov += Math.min(1, it.w * (it.h || it.w) / SA) * Math.min(it.cap, LIGHT_MAX) * Math.max(1, Math.min(2, it.gain ?? 1)); }
const tot = cov + extra, lk = tot > LIGHT_BUDGET ? LIGHT_BUDGET / tot : 1; lastCov = cov; lastK = lk;
for (const it of plays) {
if (it.space !== space || !meta) continue;
const add = (it.comp ?? 'lighter') === 'lighter', cell = `${Math.round(it.x / 80)},${Math.round(it.y / 80)}`;
if (add) { const n = stack.get(cell) ?? 0; if (n >= LIGHT_LAYERS) continue; stack.set(cell, n + 1); }
const f0 = (st - it.hitAt) * meta.fps + it.S.peak; if (f0 < 0 || f0 >= it.S.frames) continue;
if (it.dark) { const a = 0.35 * clamp(f0 / 2) * clamp((it.S.frames - f0) / 5), r = it.w * 0.62;  if (a > 0.01) { const gr = G.createRadialGradient(it.x, it.y, r * 0.15, it.x, it.y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); G.fillStyle = gr; G.fillRect(it.x - r, it.y - r, r * 2, r * 2); } }
const im = it.S.im; if (!im) continue;
let f = Math.floor(f0); if (low()) f -= f % 2;
const c = meta.cell, sx = (f % it.S.cols) * c, sy = Math.floor(f / it.S.cols) * c, h = it.h || it.w;
G.save(); G.globalCompositeOperation = it.comp ?? 'lighter'; G.translate(it.x, it.y); if (it.rot) G.rotate(it.rot); if (it.flip) G.scale(-1, 1);
const a1 = add ? Math.min(it.cap, LIGHT_MAX) * lk : it.cap; G.globalAlpha = a1;
G.drawImage(im, sx, sy, c, c, -it.w / 2, -h / 2, it.w, h);
if (it.gain > 1) { const a2 = add ? Math.min(Math.min(1, it.gain - 1) * it.cap, LIGHT_MAX - a1 / lk) * lk : Math.min(1, it.gain - 1) * it.cap; if (a2 > 0.01) { G.globalAlpha = a2; G.drawImage(im, sx, sy, c, c, -it.w / 2, -h / 2, it.w, h); } }
G.restore();
}
G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = lk;
for (const p of pool) if (p.on && p.life >= 0) drawPart(G, p);
G.restore();
}
function drop(space) { for (let i = plays.length - 1; i >= 0; i--) if (plays[i].space === space) plays.splice(i, 1); for (const S of Object.values(sheets)) if (S.im && !inUse(S)) { S.im.close?.(); S.im = null; }  for (let i = teles.length - 1; i >= 0; i--) if (teles[i].space === space) teles.splice(i, 1); if (space === 'domain') for (const p of pool) p.on = false; }
function clear() { plays.length = 0; marks.length = 0; teles.length = 0; for (const p of pool) p.on = false; for (const S of Object.values(sheets)) { if (S.im) { S.im.close?.(); S.im = null; } else if (S.busy) S.drop = true; } for (const D of Object.values(decals)) { D.im?.close?.(); D.im = null; } }
const memoryList = () => { const out = {}; for (const [k, S] of Object.entries(sheets)) if (S.im) out[`fx/${k}`] = Math.round(S.im.width * S.im.height * 4 / 104857.6) / 10; for (const [k, D] of Object.entries(decals)) if (D.im) out[`decal/${k}`] = Math.round(D.im.width * D.im.height * 4 / 104857.6) / 10; return out; };
const bytes = () => { let n = 0; for (const S of Object.values(sheets)) if (S.im) n += S.im.width * S.im.height * 4; for (const D of Object.values(decals)) if (D.im) n += D.im.width * D.im.height * 4; return n; };
return { load, prepare, prepareDecal, ready, move, charge, burst, sparks, play, mark, tele, update, drawGround, drawTop, drop, clear, memoryList, bytes,
get st() { return st; }, get cov() { return lastCov; }, get lk() { return lastK; }, has: (key) => !!sheets[key], count: () => pool.filter((p) => p.on).length, sheetsHeld: () => Object.values(sheets).filter((S) => S.im).length, plays, marks, teles };
}

//# sourceURL=src/formation/show-fx.js