const TAU = Math.PI * 2;
export const FLASH_A = 0.35, FLASH_BIG = 0.06;
import { NUM133, NUM159 } from '@ns/src/formation/feel.js';
const T_ADV = '克制', T_CRIT = '暴擊';
export const NUM_MERGE = { merge: 0.15, kinds: ['dmg', 'hurt'], push: 3 };
export const NUM_STACK = { line: 1.08, gapX: 18, tries: 8, pad: 2, box: 0.8, faded: 0.3, steps: 8 }  ;
export const NUM = { gap: 0.055, dx: 26, dy: 22, life: 0.52, fade: 0.14, rise: 34, size: 18, crit: 28, pop: 1.45, popT: 0.095, cap: 12 };
const rnd = (a, b) => a + Math.random() * (b - a);
export const NATIVE_LEFT = new Set(['slash-teal', 'slash-teal-b', 'slash-violet', 'slash-violet-b']);
export function spriteFacing(name, rot = 0, flip = false) { const x = Math.cos(rot) * (flip ? -1 : 1), y = Math.sin(rot); return { x, y, mirrored: NATIVE_LEFT.has(name) }; }
export function createFx(o = {}) {
const cap = o.cap ?? 300, parts = [], stacks = new Map(), sprites = {};
const nums = Array.from({ length: NUM.cap }, () => ({ on: false, x: 0, y: 0, text: '', kind: 'dmg', label: '', life: 0, seq: 0, el: 0, key: null, born: 0 }));
let numSeq = 0, critGrad = null, numClock = 0;
let lightK = 1, inDraw = false, covAcc = 0, covLast = 0;
let shakeT = 0, shakeDur = 0, shakePow = 0, stopT = 0, cam = null, dim = null;
const low = () => !!o.low?.();
function add(p) { const max = low() ? cap / 2 : cap; while (parts.length >= max) parts.shift(); p.life = 0; parts.push(p); return p; }
function sparks(x, y, dir, { n = 8, color = '255,236,170', speed = 260, size = 2.2, spread = 0.9, life = 0.32, gravity = 500 } = {}) {
for (let i = 0; i < (low() ? Math.ceil(n / 2) : n); i++) {
const a = (dir >= 0 ? 0 : Math.PI) + rnd(-spread, spread) - 0.25 * Math.sign(dir || 1), v = speed * rnd(0.45, 1.1);
add({ kind: 'streak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: gravity, max: life * rnd(0.6, 1.1), size, color, drag: 2.2 });
}
}
function stars(x, y, { n = 5, color = '255,240,190', r = 10 } = {}) {
add({ kind: 'flash', x, y, max: 0.1, r, color });
for (let i = 0; i < (low() ? 2 : n); i++) { const a = rnd(0, TAU), v = rnd(60, 180); add({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, max: rnd(0.15, 0.3), size: rnd(1.2, 2.4), color, drag: 3 }); }
}
function slashHit(x, y, dir, r, { color = '255,250,235', big = false } = {}) {
sparks(x, y, dir, { n: big ? 14 : 8, color: '255,230,160', speed: big ? 340 : 240 });
}
function explode(x, y, r, { color = '255,150,60', ring = '255,190,120', smoke = true, n = 10 } = {}) {
add({ kind: 'flash', x, y, max: 0.18, r: r * 0.9, color: '255,245,220' });
add({ kind: 'ball', x, y, max: 0.38, r, color });
add({ kind: 'ring', x, y, max: 0.4, r: r * 1.5, color: ring, width: 4, sq: 0.5 });
if (smoke && !low()) for (let i = 0; i < 4; i++) add({ kind: 'smoke', x: x + rnd(-r, r) * 0.4, y: y + rnd(-r, r) * 0.2, vx: rnd(-20, 20), vy: rnd(-50, -20), max: rnd(0.6, 0.9), r: r * rnd(0.5, 0.8) });
for (let i = 0; i < (low() ? Math.ceil(n / 2) : n); i++) { const a = rnd(0, TAU), v = rnd(120, 320) * (r / 30); add({ kind: 'streak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 600, max: rnd(0.25, 0.5), size: 2, color: '255,210,120', drag: 1.5 }); }
}
function ring(x, y, r, color, { max = 0.45, width = 3, sq = 0.45, fill = false, grow = true, alpha = 1 } = {}) { return add({ kind: 'ring', x, y, max, r, color, width, sq, fill, grow, alpha }); }
function flash(x, y, r, color = '255,250,235', max = 0.16) { return add({ kind: 'flash', x, y, max: r >= 80 ? Math.min(max, FLASH_BIG) : max, r, color }); }
function rise(x, y, w, { n = 10, color = '150,255,180', h = 80, size = 2.4, life = 0.9 } = {}) {
for (let i = 0; i < (low() ? Math.ceil(n / 2) : n); i++) add({ kind: 'dot', x: x + rnd(-w, w), y: y + rnd(-6, 6), vx: rnd(-10, 10), vy: -rnd(h * 0.6, h * 1.4), g: 0, max: life * rnd(0.6, 1.1), size: size * rnd(0.7, 1.3), color, drag: 0.6, glow: true });
}
const raw = (p) => add(p);
const sums = new Map();
const stag = new Map();
function stagger(s) {
s.cutAt = null; s.ax = 0; s.cov = 0; if (!o.big?.() || s.total) return;
const K = o.numK?.() ?? 1, k = s.key ?? s.sum ?? '', n = stag.get(k) ?? 0; if (stag.size > 240) stag.clear(); stag.set(k, n + 1);
const side = n % 2 ? 1 : -1; s.x += side * NUM159.dx * (n ? 1 : NUM159.first) * K; s.ax = side * NUM159.arc * K;
if (s.key != null) { const L = nums.filter((q) => q.on && q !== s && q.key === s.key && q.cutAt == null && !q.total).sort((a, b) => a.seq - b.seq); for (let i = 0; i <= L.length - NUM159.cap; i++) L[i].cutAt = numClock + Math.max(0, -s.life); }
}
function free() { let s = null; for (const q of nums) { if (!q.on) { s = q; break; } if (!s || q.seq < s.seq) s = q; } return s; }
function put(x, y, text, kind, el, key, ec, wait = 0) { const s = free(); Object.assign(s, { on: true, seq: ++numSeq, sum: null, val: 0, mark: '', x, y, text, kind, label: '', life: -wait, el, key, born: numClock + wait, ec, total: false, mergeAt: null, cutAt: null, ax: 0, cov: 0 }); return s; }
function number(x, y, text, { kind = 'dmg', key = null, label = '', delay = 0, el = 0, sum = null, add = 0, mark = '', last = false, ec = null } = {}) {
if (o.big?.() && o.project) ({ x, y } = o.project(x, y));
if (sum && o.big?.()) {
const K = o.numK?.() ?? 1; let st = sums.get(sum); if (!st) { sums.set(sum, st = { tot: 0, crit: false, n: 0, x, y, kind }); const probe = { x, y, text: String(add), kind, life: 0, key, el }; numStack(probe); st.y = probe.y; }
st.tot += add; if (kind === 'crit') st.crit = true; if (kind === 'shield' && st.kind !== 'shield') {  } else if (kind !== 'crit') st.kind = kind;
const q = put(st.x, st.y - st.n * NUM133.dy * K, String(add), kind, el, key, ec); stagger(q); numStack(q); q.sum = sum; st.n++;
if (last) { for (const p of nums) if (p.on && p.sum === sum) p.mergeAt = numClock; const t = put(st.x, st.y - (st.n - 1) * NUM133.dy * K * 0.5, String(st.tot), st.crit ? 'crit' : st.kind, el, null, ec, NUM133.merge); t.total = true; numStack(t, sum); sums.delete(sum); }
return;
}
if (sum) {
for (const q of nums) if (q.on && q.sum === sum) { q.val += add; if (kind === 'crit' || (q.kind === 'shield' && kind !== 'shield')) q.kind = kind; q.text = q.kind === 'crit' ? `${q.val}${q.mark}` : String(q.val); if (q.life > 0.06) q.life = 0.06; return; }
text = kind === 'crit' ? `${add}${mark}` : String(add);
}
let n = 0, wait = delay;
if (key && !wait && !sum && NUM_MERGE.kinds.includes(kind) && /^\d+$/.test(text)) for (const q of nums) if (q.on && !q.sum && q.life > 0 && q.key === key && q.kind === kind && q.el === el && numClock + wait - q.born <= NUM_MERGE.merge && /^\d+$/.test(q.text)) { q.text = String(Number(q.text) + Number(text)); q.born = numClock + wait; if (q.life > 0.06) q.life = 0.06; return; }
if (key) { const st = stacks.get(key); if (st && st.t > 0) { n = st.n + 1; wait = Math.max(wait, st.next); } stacks.set(key, { n, t: wait + 0.35, next: wait + NUM.gap }); }
let s = null; for (const q of nums) { if (!q.on) { s = q; break; } if (!s || q.seq < s.seq) s = q; }
s.ec = ec; s.total = false; s.mergeAt = null; s.on = true; s.seq = ++numSeq; s.sum = sum; s.val = add; s.mark = mark; s.x = x + (n && !o.big?.() ? rnd(-NUM.dx, NUM.dx) : 0); s.y = y - (n % 6) * (o.big?.() ? numLine() : NUM.dy); s.text = text; s.kind = kind; s.label = label; s.life = -wait; s.el = el; s.key = key; s.born = numClock + wait;
stagger(s); if (o.big?.()) numStack(s);
else for (let i = 0; i < NUM_MERGE.push && numHit(s); i++) s.y -= NUM.dy;
}
const badgeSize = (q) => Math.round(Math.max(12, numH(q) * (q.kind === 'crit' ? .42 : .51)));
const numW = (q) => {
if (!o.big?.()) return q.text.length * (q.kind === 'crit' ? NUM.crit : NUM.size) * .62;
const glyphs = q.text.replace(/[^\x00-\x7f]/g, '00').length;
const label = (q.kind === 'crit' ? 2 : 0) + (q.el > 0 ? 2 : 0);
return Math.max(glyphs * numH(q) * .62, label * badgeSize(q) + (label > 2 ? 4 : 0));
};
const numY = (q) => q.y - (q.life > 0 ? (1 - (1 - Math.min(1, q.life / NUM.life)) ** 2) * NUM.rise * (o.big?.() ? o.numK?.() ?? 1 : 1) : 0);
const numH = (q) => (q.kind === 'crit' ? NUM133.crit : q.kind === 'ult' ? NUM133.ult : q.el > 0 && ['dmg', 'hurt'].includes(q.kind) ? NUM133.adv : ['heal', 'shield', 'energy'].includes(q.kind) ? NUM133.heal : NUM133.size) * (q.total ? NUM133.total : 1) * (o.numK?.() ?? 1);
const numBoxH = (q) => numH(q) * (q.kind === 'crit' || q.el > 0 ? .94 : NUM_STACK.box) + (q.kind === 'crit' || q.el > 0 ? badgeSize(q) : 0);
const numYat = (q, dt = 0) => { const t = q.life + dt, life = q.total ? NUM.life * 1.6 : NUM.life; return q.y - (t > 0 ? (1 - (1 - Math.min(1, t / life)) ** 2) * NUM.rise * (o.numK?.() ?? 1) : 0); };
function numStack(s, own = null) {
const K = o.numK?.() ?? 1, pad = NUM_STACK.pad * K, wait = Math.max(0, -s.life), hs = numBoxH(s), lifeOf = (q) => (q.total ? NUM.life * 1.6 : NUM.life), Ls = lifeOf(s);
const up = (t) => (1 - (1 - Math.min(1, t / Ls)) ** 2) * NUM.rise * K;
const area = o.numArea?.(), ceiling = area ? area.b - 4 * K : Infinity;
const floor = area ? Math.min(ceiling, area.t + hs + NUM.rise * K + 5 * K) : (o.numTop?.() ?? -1e9) + hs + pad;
if (area) {
const half = Math.min((area.r - area.l) / 2, (numW(s) / 2 + 4 * K) * (s.total || s.kind === 'crit' ? NUM133.pop : 1));
s.x = Math.max(area.l + half, Math.min(area.r - half, s.x));
}
s.y = Math.max(floor, Math.min(ceiling, s.y));
const y0 = s.y;
const pass = (dir) => {
for (let i = 0; i < NUM_STACK.tries; i++) {
let lim = null;
for (const q of nums) {
if (q === s || !q.on || (own && q.sum === own)) continue; if (Math.abs(q.x - s.x) >= (numW(q) + numW(s)) / 2 + NUM_STACK.gapX * K) continue;
const rem = lifeOf(q) - NUM.fade * NUM_STACK.faded - (q.life + wait); if (rem <= 0) continue;
const T = Math.min(rem, Ls), hq = numBoxH(q); let hit = false, need = dir < 0 ? Infinity : -Infinity;
for (let k = 0; k <= NUM_STACK.steps; k++) { const t = T * k / NUM_STACK.steps, yq = numYat(q, wait + t), ys = s.y - up(t); if (ys - hs < yq + pad && yq - hq - pad < ys) hit = true; need = dir < 0 ? Math.min(need, yq - hq + up(t) - pad) : Math.max(need, yq + up(t) + hs + pad); }
if (hit) lim = lim === null ? need : dir < 0 ? Math.min(lim, need) : Math.max(lim, need);
}
if (lim === null) return true;
if (dir < 0 ? lim - 0.5 < floor : lim + 0.5 > ceiling) return false;
s.y = lim + 0.5 * dir;
}
return false;
};
if (!pass(-1)) { s.y = Math.max(y0, floor); if (!pass(1)) {  } }
}
const numLine = () => NUM133.size * (o.numK?.() ?? 1) * NUM_STACK.line;
function numHit(s, all = false) { const ys = numY(s), lh = all ? numLine() * 0.98 : NUM.size * 0.95; for (const q of nums) { if (q === s || !q.on || (!all && q.key != null && q.key === s.key)) continue; if (Math.abs(q.x - s.x) < (numW(q) + numW(s)) / 2 + (all ? NUM_STACK.gapX * (o.numK?.() ?? 1) : 0) && Math.abs(numY(q) - ys) < lh) return true; } return false; }
const numBoxes = () => nums.filter((q) => q.on && q.life >= 0).map((q) => { const w = numW(q), h = o.big?.() ? numBoxH(q) : NUM.size * NUM_STACK.box, y = o.big?.() ? numYat(q) : numY(q); return { l: q.x - w / 2, r: q.x + w / 2, t: y - h, b: y, seq: q.seq, key: q.key, text: q.text, kind: q.kind, part: !!q.sum && !q.total, total: !!q.total, merging: q.mergeAt != null, alpha: (() => { const life = q.total ? NUM.life * 1.6 : NUM.life; return +(Math.max(0, Math.min(1, (life - q.life) / NUM.fade)) * (q.cutAt != null && numClock >= q.cutAt ? Math.max(0, 1 - (numClock - q.cutAt) / NUM159.cut) : 1)).toFixed(2); })() }; });
function shake(pow, dur) { if (o.shake && !o.shake()) return; if (pow >= shakePow * (shakeT / (shakeDur || 1))) { shakePow = pow; shakeDur = dur; shakeT = dur; } }
function hitStop(sec) { stopT = Math.max(stopT, sec); }
function push(x, y, k = 0.07, dur = 0.3) { if (o.shake && !o.shake()) k *= 0.5; cam = { x, y, k, t: 0, dur }; }
function darken(a, dur) { dim = { a, t: 0, dur }; }
function update(dt, numDt = dt) {
if (stopT > 0) stopT = Math.max(0, stopT - dt);
if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
if (cam) { cam.t += dt; if (cam.t >= cam.dur) cam = null; }
if (dim) { dim.t += dt; if (dim.t >= dim.dur) dim = null; }
const ndt = numDt * (o.speed?.() ?? 1);
for (const st of stacks.values()) { st.t -= ndt; st.next = Math.max(0, st.next - ndt); }
for (let i = parts.length - 1; i >= 0; i--) {
const p = parts[i]; p.life += dt; if (p.life >= p.max) { parts.splice(i, 1); continue; }
if (p.vx !== undefined) { const d = Math.exp(-(p.drag ?? 0) * dt); p.vx *= d; p.vy = p.vy * d + (p.g ?? 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
if (p.vr) p.rot = (p.rot ?? 0) + p.vr * dt;
}
numClock += ndt;
if (o.barsOf && o.big?.()) for (const n of nums) { if (!n.on || n.life < 0 || n.key == null || n.cutAt != null) continue; const w = numW(n) / 2, y = numYat(n), hh = numBoxH(n); if ((o.barsOf(n.key) ?? []).some((b) => n.x - w < b.r && n.x + w > b.l && y - hh < b.b && y > b.t)) { n.cov = (n.cov ?? 0) + numDt; if (n.cov >= NUM159.cover) n.cutAt = numClock; } }
for (const n of nums) if (n.on) { n.life += ndt; if (n.life >= (n.total ? NUM.life * 1.6 : NUM.life)) n.on = false; }
}
function apply(g, W, H) {
if (cam) { const p = cam.t / cam.dur, k = 1 + cam.k * Math.sin(Math.min(1, p) * Math.PI) ** 0.8; g.translate(cam.x, cam.y); g.scale(k, k); g.translate(-cam.x, -cam.y); }
if (shakeT > 0) { const k = shakePow * (shakeT / shakeDur); g.translate((Math.random() * 2 - 1) * k, (Math.random() * 2 - 1) * k * 0.7); }
}
function draw(g, lk = 1) {
const lowQ = low(); lightK = lk; inDraw = true; covAcc = 0; g.globalAlpha = lk;
for (const p of parts) {
const k = p.life / p.max, a = p.fade === false ? 1 : 1 - k;
if (p.kind === 'smoke') { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(60,50,60,${0.35 * a})`; g.beginPath(); g.arc(p.x, p.y, p.r * (0.6 + k * 0.8), 0, TAU); g.fill(); continue; }
g.globalCompositeOperation = 'lighter';
if (p.kind === 'streak') { const sp = Math.hypot(p.vx, p.vy) || 1, L = Math.min(16, sp * 0.035); g.strokeStyle = `rgba(${p.color},${a})`; g.lineWidth = p.size; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - (p.vx / sp) * L, p.y - (p.vy / sp) * L); g.stroke(); }
else if (p.kind === 'dot') { g.fillStyle = `rgba(${p.color},${a})`; g.beginPath(); g.arc(p.x, p.y, p.size, 0, TAU); g.fill(); if (p.glow && !lowQ) { g.fillStyle = `rgba(${p.color},${a * 0.25})`; g.beginPath(); g.arc(p.x, p.y, p.size * 3, 0, TAU); g.fill(); } }
else if (p.kind === 'flash') { if (lowQ && p.r > 80) continue; const a = Math.min(FLASH_A, 1 - k), r = p.r * (0.6 + k * 0.6); covAcc += r * r * 3.14 * a; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(${p.color},${a})`); gr.addColorStop(1, `rgba(${p.color},0)`); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); }
else if (p.kind === 'ball') { const r = p.r * (0.4 + 0.8 * Math.sqrt(k)); covAcc += r * r * 3.14 * a; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(255,240,200,${a})`); gr.addColorStop(0.4, `rgba(${p.color},${a * 0.9})`); gr.addColorStop(1, `rgba(${p.color},0)`); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); }
else if (p.kind === 'ring') { if (p.at) { const q = p.at(); if (q) { p.x = q.x; p.y = q.y; } else if (p.max - p.life > 0.2) p.max = p.life + 0.2; }  const r = p.r * (p.grow === false ? 1 : 0.25 + 0.75 * (1 - (1 - k) ** 2)); g.save(); g.translate(p.x, p.y); g.scale(1, p.sq ?? 0.5); if (p.fill) { g.fillStyle = `rgba(${p.color},${0.28 * a})`; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } g.strokeStyle = `rgba(${p.color},${a * (p.alpha ?? 1)})`; g.lineWidth = (p.width ?? 3) * (1 - k * 0.6) / (p.sq ?? 0.5) * 0.6; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore(); }
else if (p.kind === 'draw') { p.fn(g, k, p); g.globalAlpha = lk; }
}
g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
inDraw = false; lightK = 1; covLast = covAcc / Math.max(1, (g.canvas?.clientWidth || 390) * (g.canvas?.clientHeight || 844));
}
const BURST = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.2; return [Math.cos(a), Math.sin(a), i % 2 ? 0.62 : 1]; });
function drawBurst(g, fs, k) {
const r0 = fs * (0.55 + 0.35 * k), r1 = fs * (0.9 + 0.55 * k); g.save(); g.translate(0, -fs * 0.36); g.globalAlpha *= 1 - k; g.strokeStyle = '#F6D271'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
for (const [c, s, m] of BURST) { g.moveTo(c * r0, s * r0 * 0.7); g.lineTo(c * r1 * m, s * r1 * m * 0.7); } g.stroke(); g.restore();
}
function drawNums(g) {
g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
for (const n of nums) {
if (!n.on || n.life < 0) continue;
if (o.big?.()) { drawBig(g, n); continue; }
const t = n.life, p = t / NUM.life, crit = n.kind === 'crit', fs = (crit ? NUM.crit : n.kind === 'ult' ? 21 : NUM.size) * (n.el < 0 ? 0.9 : 1);
const pop = crit ? (t < NUM.popT ? NUM.pop - (NUM.pop - 1) * (1 - (1 - t / NUM.popT) ** 2) : 1) : t < 0.06 ? 0.75 + 0.25 * (t / 0.06) : 1;
const col = { dmg: '#FFFFFF', hurt: '#FFB0A0', heal: '#8BF09B', shield: '#9FD8FF', ult: '#FFE27A', energy: '#CDB8FF' }[n.kind] ?? '#FFF';
g.save(); g.translate(n.x, n.y - (1 - (1 - p) ** 2) * NUM.rise); g.scale(pop, pop); g.globalAlpha = t > NUM.life - NUM.fade ? (NUM.life - t) / NUM.fade : 1;
if (crit && t < 0.22) drawBurst(g, fs, t / 0.22);
g.font = `${crit ? 'italic ' : ''}900 ${fs}px "Noto Sans TC","PingFang TC",sans-serif`; g.lineWidth = crit ? 7 : 5; g.strokeStyle = crit ? '#3A1A08' : 'rgba(18,14,24,.92)'; g.strokeText(n.text, 0, 0);
if (crit) { if (!critGrad || critGrad.g !== g) { const gr = g.createLinearGradient(0, -NUM.crit * 0.86, 0, 0); gr.addColorStop(0, '#FFF8D8'); gr.addColorStop(0.45, '#F6D271'); gr.addColorStop(1, '#C98A1E'); critGrad = { g, gr }; } g.fillStyle = critGrad.gr; } else g.fillStyle = col;
if (n.el < 0) g.fillStyle = '#8FA6C8';
g.fillText(n.text, 0, 0);
if (n.el > 0 && t < 0.42) { const w = g.measureText(n.text).width; g.font = '800 11px "Noto Sans TC",sans-serif'; g.textAlign = 'right'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(30,18,4,.9)'; g.strokeText(T_ADV, -w / 2 + 2, -fs * 0.78); g.fillStyle = '#FFE27A'; g.fillText(T_ADV, -w / 2 + 2, -fs * 0.78); g.textAlign = 'center'; }
if (n.label) { g.font = '800 12px "Noto Sans TC",sans-serif'; g.lineWidth = 4; g.strokeText(n.label, 0, -fs * 0.94); g.fillStyle = '#FFE9A8'; g.fillText(n.label, 0, -fs * 0.94); }
g.restore();
}
g.globalAlpha = 1;
}
function drawBig(g, n) {
const K = o.numK?.() ?? 1, t = n.life, life = n.total ? NUM.life * 1.6 : NUM.life, p = Math.min(1, t / life), crit = n.kind === 'crit';
if (t >= life) { n.on = false; return; }
let a = t > life - NUM.fade ? (life - t) / NUM.fade : 1;
if (n.mergeAt != null) { const m = (numClock - n.mergeAt) / NUM133.merge; if (m >= 1) { n.on = false; return; } a *= 1 - m; }
if (n.cutAt != null && numClock >= n.cutAt) { const m = (numClock - n.cutAt) / NUM159.cut; if (m >= 1) { n.on = false; return; } a *= 1 - m; }
const advN = n.el > 0 && ['dmg', 'hurt'].includes(n.kind), base = crit ? NUM133.crit : n.kind === 'ult' ? NUM133.ult : ['heal', 'shield', 'energy'].includes(n.kind) ? NUM133.heal : advN ? NUM133.adv : NUM133.size, fs = base * K * (n.total ? NUM133.total : 1) * (n.el < 0 ? 0.9 : 1);
const pt = n.total || crit ? NUM133.popT : 0.06, pop = t < pt ? (n.total || crit ? NUM133.pop - (NUM133.pop - 1) * (1 - (1 - t / pt) ** 2) : 0.75 + 0.25 * (t / pt)) : 1;
let nx = n.x + (n.ax ?? 0) * Math.sin(p * Math.PI / 2); { const ar = o.numArea?.(); if (ar) { const hw = numW(n) / 2 + 2 * K; nx = Math.max(ar.l + hw, Math.min(ar.r - hw, nx)); } }
g.save(); g.translate(nx, n.y - (1 - (1 - p) ** 2) * NUM.rise * K); g.scale(pop, pop); g.globalAlpha = a;
if (crit && t < 0.22) drawBurst(g, fs, t / 0.22);
g.font = `${crit ? 'italic ' : ''}900 ${Math.round(fs)}px "Noto Sans TC","PingFang TC",sans-serif`; g.lineWidth = crit ? Math.max(4, fs * 0.2) : advN ? Math.max(3.4, fs * 0.2) : Math.max(2.6, fs * 0.16); g.strokeStyle = n.kind === 'hurt' ? 'rgba(40,6,6,.92)' : crit ? '#3A0C06' : '#14100C'; g.strokeText(n.text, 0, 0);
let fill;
if (n.kind === 'heal') fill = '#8BF09B'; else if (n.kind === 'shield') fill = '#9FD8FF'; else if (n.kind === 'energy') fill = '#CDB8FF'; else if (n.kind === 'hurt') fill = '#FFB0A0';
else if (crit) { const gr = g.createLinearGradient(0, -fs * 0.86, 0, 0); gr.addColorStop(0, NUM159.crit[0]); gr.addColorStop(0.45, NUM159.crit[1]); gr.addColorStop(1, NUM159.crit[2]); fill = gr; }
else if (n.el < 0) fill = '#8FA6C8'; else if (advN) fill = NUM159.adv;
else fill = n.kind === 'ult' ? '#FFE27A' : NUM159.cream;
g.fillStyle = fill; g.fillText(n.text, 0, 0);
const adv = n.el > 0 && t < .42;
if (crit || adv) {
const f = badgeSize(n), gap = (crit && adv) ? f + 2 : 0;
g.font = `900 ${f}px "Noto Sans TC",sans-serif`;
g.lineWidth = Math.max(3, f * .26); g.strokeStyle = '#24111a';
const badge = (text, x, color) => {
g.strokeText(text, x, -fs * .95);
g.fillStyle = color; g.fillText(text, x, -fs * .95);
};
if (crit) badge(T_CRIT, gap, '#ffb578');
if (adv) badge(T_ADV, -gap, n.ec ?? '#FFE27A');
}
g.restore();
}
function drawDim(g, W, H) { if (!dim) return; const p = dim.t / dim.dur, a = dim.a * (p < 0.2 ? p / 0.2 : p > 0.7 ? (1 - p) / 0.3 : 1); g.fillStyle = `rgba(8,4,16,${a})`; g.fillRect(0, 0, W, H); }
function sprite(g, name, x, y, w, h, alpha = 1, rot = 0, flip = false) {
const im = sprites[name]; if (!im) return false;
g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(alpha, 0.72) * lightK; if (inDraw) covAcc += Math.abs(w * h) * Math.min(alpha, 0.72); g.translate(x, y); if (flip) g.scale(-1, 1); g.rotate(rot); if (NATIVE_LEFT.has(name)) g.scale(-1, 1);   g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); return true;
}
function clear() { parts.length = 0; for (const n of nums) n.on = false; stacks.clear(); sums.clear(); shakeT = 0; stopT = 0; cam = null; dim = null; }
return { sparks, stars, slashHit, explode, ring, flash, rise, raw, number, shake, hitStop, push, darken, update, apply, draw, drawNums, numBoxes, drawDim, sprite, sprites, clear,
stopped: () => stopT > 0, count: () => parts.length, cov: () => covLast, low, nums };
}

//# sourceURL=src/formation/fx.js