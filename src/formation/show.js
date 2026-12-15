import { BOARD, FORM_ENEMIES, FORM_TEXT as T } from '@ns/src/data/formation.js';
import { createLayers, lookOf } from '@ns/src/formation/show-fx.js';
import { CHARS, table } from '@ns/src/data/characters/index.js';
import { showIndex } from '@ns/src/formation/show-index.js';
import { MOVE133 } from '@ns/src/formation/feel.js';
import { FX_CAP, approachX, hitGroup, strikePath, streakPose } from '@ns/src/formation/hud133.js';
import { tintOf } from '@ns/src/formation/tint.js';
export const SHOW_TIME = { slow: 0.2, dim: 0.32, dimShort: 0.2, dimIn: 0.09, banIn: 0.12, banStay: 0.42, banStayShort: 0.26, banOut: 0.1, cross: 0.35, stop: 0.07, stopShort: 0.03, charge: 0.35, tele: 0.25, tail: 0.3, back: 0.16, ult: 2.2, ultStart: 0.15, ultCharge: 0.5, ultTele: 0.45, ultImpact: 0.9, ultHold: 0.05, ultHit: 0.75, ultNums: 0.055, ultStay: 0.3, ultOut: 0.2, totalStay: 0.45, decal: 1.5, ultDecal: 2.5 };
export const LITE = { cut: 0.35, total: 0.9, hitFreeze: 0.04 };
export const SHOW_MEM = { cap: 106 };
export const HIT_FLASH = 0.6;
export const MOVE = { dash: 0.11, front: 62, ghostGap: 0.03, ghosts: 3, ghostA: 0.45, ghostLife: 0.14, ghostCap: 12, jump: 0.15, lift: 18, step: 14, stepOut: 0.06, stepBack: 0.09, cam: 1.06, camShort: 1.03, camUlt: 1.1, camIn: 0.1, camHold: 0.16, camOut: 0.22, shake: 5, shakeUlt: 6, shakeT: 0.11 };
export const MELEE = CHARS.filter((c) => c.fight?.show?.dash).map((c) => c.id);
const SHOW_OF = table((c) => c.fight?.show);
export const LUNGE = { front: 50, out: 0.09, hold: 0.05, back: 0.12, max: 2, lean: 0.12 };
export const ULT_MOVE = { linger: 0.25, max: 1.6 }, SKILL_LINGER = 0.08;
export const RETARGET = 0.12;
export const BOARD_ULT = { comp: 'screen', cap: 0.5 };
export const LIGHT = { ring: 0.65, core: 0.75, fx: 0.85, fxTate: 0.62 };
export const WHITE = { all: 0.35, kiri: 0.25, enter: 0.35, enterT: 0.06 };
export const FX_W = 0.62;
const FALL = { skill: 'attack', ult: 'attack' };
const AREA = ['row', 'sweep', 'cleave', 'burst'];
const OUTLINE = [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]];
const VFX = ['cross', 'feather-burst'];
const TAU = Math.PI * 2, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => 1 - (1 - clamp(x)) ** 3;
export const SHOW_CSS = `
.fm .fm-hud,.fm .fm-clock,.fm .fm-log,.fm .fm-boss,.fm .fm-banner{transition:opacity .2s}
.fm.fm-showon .fm-word.on{animation:fmWord 1.4s cubic-bezier(.2,1.4,.4,1) forwards,fmWordOut .4s 1.3s forwards}
@keyframes fmWordOut{to{opacity:0}}
`;
export function createShow(V) {
const { root, FX } = V, sheets = {}, states = new Map(), seen = new Set();
let on = false, sk = null, ul = null, clock = 0, shading = false, cam = null;
const L = createLayers({ low: () => FX.low() });
if (!document.getElementById('fm-show-css')) { const st = document.createElement('style'); st.id = 'fm-show-css'; st.textContent = SHOW_CSS; document.head.appendChild(st); }
const LAZY = new Set(['skill', 'ult', 'win', 'down']), missing = new Set(), BASE = 'assets/show/';
let index = null;
const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => (im.decode ? im.decode().then(() => res(im), () => res(im)) : res(im)); im.onerror = () => res(null); im.src = src; });
const blobOf = (url) => fetch(url).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
const decode = async (blob) => { if (!blob) return null; try { return globalThis.createImageBitmap ? await createImageBitmap(blob) : await (async () => { const u = URL.createObjectURL(blob); try { return await loadImg(u); } finally { URL.revokeObjectURL(u); } })(); } catch { return null; } };
function ensure(A) { if (A) A.wantAt = clock; if (!A || A.im) return Promise.resolve(A?.im ?? null); if (!A.blob) return Promise.resolve(null); A.busy ??= decode(A.blob).then((im) => { A.im = im; A.busy = null; if (A.tint && im) A.sil = silOf(im, A.tint); return im; }); return A.busy; }
function release(A, all = false) { if (A?.im && (all || !A.keep)) { A.im.close?.(); A.im = null; if (A.sil) { A.sil.width = A.sil.height = 0; A.sil = null; } } }
function silOf(im, rgb) { const c = document.createElement('canvas'); c.width = Math.ceil(im.width / 2); c.height = Math.ceil(im.height / 2); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${rgb})`; x.fillRect(0, 0, c.width, c.height); return c; }
async function load(ids, onProgress) {
index ??= (await showIndex()) ?? { sheets: [], vfx: [], domain: [] };
L.load(index, ids);
const want = ids.filter((id) => index.enemies?.includes(id) && !missing.has(id));   let done = 0; const total = want.length * 2 + 1, step = () => onProgress?.(Math.min(1, ++done / total));
await Promise.all([
...want.map(async (id) => {
let M = sheets[id];
if (!M) {
M = await fetch(`${BASE}${id}/manifest.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
if (!M?.actions?.idle) { missing.add(id); step(); step(); return; }
for (const [name, A] of Object.entries(M.actions)) { A.url = `${BASE}${id}/${A.file}`; A.keep = !LAZY.has(name); if (M.kind === 'enemy') A.tint = FORM_ENEMIES[id]?.color; }
}
step();
const I = M.actions.idle; I.blob ??= await blobOf(I.url); await ensure(I);
if (!I.im) { missing.add(id); step(); return; }
sheets[id] = M; step();
for (const A of Object.values(M.actions)) if (A !== I) (A.blob ? Promise.resolve(A.blob) : blobOf(A.url)).then((b) => { A.blob = b; if (A.keep) ensure(A); });
}),
Promise.all([...VFX, ...ids.map((id) => `${id}-skill`)].filter((k) => index.vfx.includes(k) && !FX.sprites[`show-${k}`]).map(async (k) => { const im = await loadImg(`${BASE}vfx/${k}.webp`); if (im) FX.sprites[`show-${k}`] = im; })).then(step),
]);
return ids.filter((id) => sheets[id]);
}
const stills = {};
async function loadStills(ids) { index ??= (await showIndex()) ?? { sheets: [], vfx: [], domain: [] }; for (const id of ids) if (index.stills?.[id] && stills[id] === undefined) { stills[id] = null; loadImg(`${BASE}still-${id}.webp`).then((im) => { stills[id] = im; }); } }
function still(G, u, x, y, h, { flip = false, alpha = 1, flash = 0, lean = 0, scale = 1, breathe = 1 } = {}) {
const im = stills[u.id], S = index?.stills?.[u.id]; if (!im || !S) return false;
const k = (h * scale) / S.figH, dx = -S.anchor[0] * k, dy = -S.anchor[1] * k, ww = im.width * k, hh = im.height * k;
G.save(); G.translate(x, y); if (lean) G.rotate(lean); if (breathe !== 1) G.scale(1, breathe); if (flip !== !!index?.enemies?.includes(u.id)) G.scale(-1, 1); G.globalAlpha = alpha; G.drawImage(im, dx, dy, ww, hh);
if (flash > 0.05) { G.globalCompositeOperation = 'lighter'; G.globalAlpha = alpha * flash * HIT_FLASH; G.drawImage(im, dx, dy, ww, hh); }
G.restore(); return true;
}
function prepare(id, name) { const A = sheets[id]?.actions[name]; if (A) ensure(A); }
const memoryList = () => { const o = {}; for (const [id, M] of Object.entries(sheets)) for (const [k, A] of Object.entries(M.actions)) { if (A.im) o[`${id}/${k}`] = Math.round(A.im.width * A.im.height * 4 / 104857.6) / 10; if (A.sil) o[`${id}/${k}·邊`] = Math.round(A.sil.width * A.sil.height * 4 / 104857.6) / 10; } return Object.assign(o, L.memoryList()); };
const memory = () => { let n = 0; for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) { if (A.im) n += A.im.width * A.im.height * 4; if (A.sil) n += A.sil.width * A.sil.height * 4; } for (const s of ghosts) if (s.cv) n += s.cv.width * s.cv.height * 4; return Math.round((n + L.bytes()) / 104857.6) / 10; };
const actOf = (M, name) => { const A = M.actions[name]; if (A?.im) return A; if (A?.blob && !A.keep) { ensure(A); return A; } if (A) ensure(A); const F = M.actions[FALL[name]]; return F?.im ? F : null; };
function state(u) {
const M = on ? sheets[u.id] : null; if (!M?.actions.idle.im) return null;
let a = states.get(u.uid); if (!a) { a = { M, name: 'idle', A: M.actions.idle, f: 0, rate: 1, to: 0, hold: false, seg: 0, after: null, wait: 0, waitT: 0 }; states.set(u.uid, a); }
return a;
}
function play(a, name, { from = 0, to = null, rate = 1, hold = false, after = null, wait = 0 } = {}) {
const A = actOf(a.M, name); if (!A) return null;
if (a.A !== A && a.A !== a.M.actions.idle) release(a.A);
Object.assign(a, { name, A, f: Math.min(from, A.frames - 1), to: Math.min(to ?? A.frames - 1, A.frames - 1), rate, hold, after, wait, waitT: 0 }); return A;
}
const idle = (a) => { if (a.dead) { for (const A of Object.values(a.M.actions)) release(A, true); return a; }
if (a.A !== a.M.actions.idle) release(a.A); return Object.assign(a, { name: 'idle', A: a.M.actions.idle, f: 0, seg: 0, after: null, hold: false }); };
const fpsOf = (a, A = a.A) => A.fps ?? a.M.fps;
function tick(a, dt) {
const fps = fpsOf(a);
if (a.name === 'idle') { a.f = (a.f + dt * fps) % a.A.frames; return; }
a.f += dt * fps * a.rate;
if (a.after && a.f >= a.after.at) { a.rate = a.after.rate; a.after = null; }
if (a.f >= a.to) { if (!a.hold) idle(a); else { a.f = a.to; if (a.wait) { a.waitT += dt; if (a.waitT >= a.wait) idle(a); } } }
}
function update(u, gameDt, realDt) {
const sp = steps.get(u.uid); if (sp?.on) { sp.t += gameDt; lungeTick(u, sp); }
const a = state(u); if (!a) return;
if (!ul) tick(a, sk && !sk.short && sk.caster === u.uid ? realDt : gameDt);
}
function attack(u, e) {
const a = state(u); if (!a) return false;
const A = actOf(a.M, 'attack'); if (!A) return false;
if (MELEE.includes(u.id) && !moves.has(u.uid) && !V.fixed()) {
const t = V.unitOf(e.target); if (t) { const me = V.body(u), tb = V.body(t), d = Math.hypot(tb.x - me.x, tb.y - me.y) || 1; let st = steps.get(u.uid); if (!st) steps.set(u.uid, st = { on: false, t: 0, d: 0, vx: 0, vy: 0, kind: 'step' }); Object.assign(st, { on: true, t: 0, d: Math.max(0, e.impact - MOVE.stepOut), vx: (tb.x - me.x) / d * MOVE.step, vy: (tb.y - me.y) / d * MOVE.step * 0.5, kind: 'step', ghost: true, lean: 0 }); }
}
const fps = fpsOf(a, A), imp = A.impact ?? [], period = 1 / u.rate, lead = Math.max(0.05, e.impact);
if (imp.length >= 2) {
const mid = Math.round((imp[0] + imp[1]) / 2);
if (a.name === 'attack' && a.seg === 0 && a.f >= mid - 2) { play(a, 'attack', { from: mid, rate: ((imp[1] - mid) / fps) / lead, after: { at: imp[1], rate: 1 } }); a.seg = 1; }
else { play(a, 'attack', { to: mid, rate: (imp[0] / fps) / lead, after: { at: imp[0], rate: ((mid - imp[0]) / fps) / Math.max(0.2, period - lead) }, hold: true, wait: 0.3 }); a.seg = 0; }
} else { const at = imp[0] ?? Math.round(A.frames * 0.4); play(a, 'attack', { rate: (at / fps) / lead, after: { at, rate: 1 } }); a.seg = 0; }
return true;
}
function onHit(u, killed) {
const a = state(u); if (!a) return 0;
if (killed) { if (u.side === 'hero') { a.dead = true; for (const [n, A] of Object.entries(a.M.actions)) if (n !== 'idle' && n !== 'down') release(A, true); }  const A = a.M.actions.down?.blob ? play(a, 'down', { hold: true, wait: 0.6 }) : null;  return A ? A.frames / fpsOf(a, A) : 0; }
if (a.name === 'idle' && a.M.actions.hit?.im) play(a, 'hit', { rate: 2 });
return 0;
}
function win(u) { const a = state(u); if (!a) return false; idle(a); release(a.M.actions.attack, true); release(a.M.actions.hit, true); if (a.M.actions.win?.blob) play(a, 'win', { hold: true }); return true; }
function draw(G, u, x, y, h, { flip = false, alpha = 1, flash = 0, lean = 0, scale = 1, hue = null } = {}) {
const a = state(u); if (!a) return false;
let A = a.A, i = Math.max(0, Math.min(A.frames - 1, Math.floor(a.f)));
if (!A.im) { A = a.M.actions.idle; i = 0; }
if (FX.low() && a.name !== 'idle') i -= i % 2;
const [fw, fh] = A.frame, k = (h * scale) / a.M.figH;
if (!shading && sk && !sk.short && sk.caster === u.uid && sk.hitAt === null) {
const p = clamp(sk.t / sk.lead), r = V.geo().colW * (1.7 - 1.25 * p);
const LK = lookOf(u.id);
G.save(); G.globalCompositeOperation = 'lighter'; G.translate(x, y); G.scale(1, 0.36); G.lineWidth = 3;
for (const [rr, c] of [[r, LK.c], [r * 0.72, LK.c2]]) { G.strokeStyle = `rgba(${c},${0.25 + 0.7 * p})`; G.beginPath(); G.arc(0, 0, rr, 0, TAU); G.stroke(); }
const gr = G.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${LK.c},${0.35 * p})`); gr.addColorStop(1, `rgba(${LK.c},0)`); G.fillStyle = gr; G.beginPath(); G.arc(0, 0, r, 0, TAU); G.fill();
G.restore();
}
if (!shading && sk && sk.caster === u.uid && sk.hold > 0) { shading = true; try { V.shade(G, u, x, y, h * scale, '#FFFFFF', 0.6, 2.5); } finally { shading = false; } flash = Math.max(flash, 0.5); }
G.save(); G.translate(x, y); if (lean) G.rotate(lean); if (flip !== (a.M.faces === 'left')) G.scale(-1, 1); G.globalAlpha = alpha;
const dx = -A.anchor[0] * k, dy = -A.anchor[1] * k, sx = (i % A.cols) * fw, sy = Math.floor(i / A.cols) * fh;
const im = tintOf(A.im, hue), sil = tintOf(A.sil, hue);
if (sil && alpha > 0.3) { G.globalAlpha = alpha * 0.85; for (const [ox, oy] of OUTLINE) G.drawImage(sil, sx / 2, sy / 2, fw / 2, fh / 2, dx + ox, dy + oy, fw * k, fh * k); G.globalAlpha = alpha; }
G.drawImage(im, sx, sy, fw, fh, dx, dy, fw * k, fh * k);
if (flash > 0.05) { G.globalCompositeOperation = 'lighter'; G.globalAlpha = alpha * flash * HIT_FLASH; G.drawImage(im, sx, sy, fw, fh, dx, dy, fw * k, fh * k); }
G.restore(); return true;
}
const moves = new Map(), steps = new Map(), OFF = { dx: 0, dy: 0, lift: 0, alpha: 1, flip: false, lean: 0, sq: 1 };
const ghosts = Array.from({ length: MOVE.ghostCap }, () => ({ on: false, cv: null, x: 0, y: 0, w: 0, h: 0, t: 0, seq: 0 })); let ghostSeq = 0;
function moveStart(u, t, kind, at = null) {
const me = V.body(u), tb = at ? { x: at.x, y: at.y, h: me.h } : V.body(t), d = Math.sign(tb.x - me.x) || u.facing || 1, blink = kind === 'blink';
const half = (x, b) => b.h * (x.side === 'enemy' ? 0.5 : 0.3), need = (at ? V.geo().colW * 0.6 : half(t, tb)) + half(u, me) + 6;
const { dx, flip } = approachX(me.x, tb.x, blink ? need : Math.max(MOVE.front * .6, need), blink, V.limits?.(u), u.facing);
const m = { u, blink, flip, dx, dy: at ? tb.y - me.y : (tb.y + tb.h * 0.45) - (me.y + me.h * 0.45), phase: 'wait', t: 0, n: 0, left: null, max: 0.9 }; moves.set(u.uid, m); return m;
}
function ultMove(u, t, at = null, blink = false) {
if (!on || !u || (!t && !at) || V.calm() || !MELEE.includes(u.id)) return false;
steps.delete(u.uid); const m = moveStart(u, t, blink ? 'blink' : 'ult', at); m.phase = 'out'; m.t = 0; m.max = ULT_MOVE.max; m.ult = true; if (blink) ghost(u, 0, 0);
return true;
}
function ultMoveHit(u) { const m = u && moves.get(u.uid); if (m?.ult) m.left = ULT_MOVE.linger; }
function ghost(u, dx, dy) {
let s = null; for (const q of ghosts) { if (!q.on) { s = q; break; } if (!s || q.seq < s.seq) s = q; }
const b = V.body(u); s.cv ??= document.createElement('canvas');
shading = true; try { const d = V.snap(s.cv, u, b.h, `rgb(${lookOf(u.id).c})`); s.w = d.w; s.h = d.h; } finally { shading = false; }
s.on = true; s.seq = ++ghostSeq; s.t = 0; s.x = b.x + dx; s.y = b.y + b.h * 0.45 + dy;
}
function moveTick(rdt) {
for (const s of ghosts) if (s.on) { s.t += rdt; if (s.t >= MOVE.ghostLife) s.on = false; }
for (const [uid, m] of moves) {
m.t += rdt;
if (m.phase === 'wait') { if (m.t > 1.5) moves.delete(uid); }
else if (m.phase === 'out') {
if (!m.blink && !V.low?.()) while (m.n < MOVE.ghosts && m.t >= (m.n + 1) * MOVE.ghostGap) { const p = ease(((m.n + 1) * MOVE.ghostGap) / MOVE.dash); ghost(m.u, m.dx * p, m.dy * p); m.n++; }
if (m.t >= MOVE.dash) { m.phase = 'stay'; m.t = 0; }
} else if (m.phase === 'stay') { if (m.left !== null) { m.left -= rdt; if (m.left <= 0) { m.phase = 'back'; m.t = 0; } } else if (m.t > (m.max ?? 0.9)) { m.phase = 'back'; m.t = 0; } }
else if (m.t >= MOVE.jump) moves.delete(uid);
}
if (cam) { cam.t += rdt; if (cam.t >= MOVE.camIn + MOVE.camHold + MOVE.camOut) cam = null; }
}
function lunge(u, t, impact, span = 0) {
if (!on || !t || moves.has(u.uid) || V.calm() || (u.side === 'hero' && !MELEE.includes(u.id))) return false;
if (u.side === 'hero') { let n = 0; for (const [id, l] of steps) if (l.on && l.kind === 'lunge' && l.hero && id !== u.uid) n++; if (n >= LUNGE.max) return false; }
const me = V.body(u), tb = V.body(t), d = Math.sign(tb.x - me.x) || u.facing || 1;
const half = (x, b) => b.h * (x.side === 'enemy' ? 0.5 : 0.3);
let dx = tb.x - d * Math.max(LUNGE.front, half(t, tb) + half(u, me) + 6) - me.x; if (dx * d < 0) dx = 0;
let vy = (tb.y + tb.h * 0.45) - (me.y + me.h * 0.45); const need = half(t, tb) + half(u, me) + 6;
if (Math.abs(tb.x - me.x - dx) < need) { const sep = (tb.h + me.h) * 0.42, sg = Math.sign(vy); vy = Math.abs(vy) > sep ? vy - sg * sep : 0; }
let st = steps.get(u.uid); if (!st) steps.set(u.uid, st = {});
Object.assign(st, { on: true, kind: 'lunge', t: 0, d: Math.max(0, impact - LUNGE.out), vx: dx, vy, hold: LUNGE.hold + span, prev: null, hero: u.side === 'hero', gn: 0, lean: u.side === 'hero' ? 0 : d * LUNGE.lean, u });
return true;
}
function lungeTick(u, st) {
const q = st.t - st.d;
if (st.kind === 'step') { if (q >= MOVE.stepOut + MOVE.stepBack) st.on = false; return; }
if (st.kind === 'step2') { if (q >= MOVE133.out + st.hold + MOVE133.back) st.on = false; return; }
{ const n = st.hero ? MOVE133.ghosts : MOVE133.ghostsFoe; if (!V.low?.() && st.gn < n && q >= LUNGE.out * (st.gn + 1) / (n + 1)) { const p = ease((st.gn + 1) / (n + 1)); st.gn++; ghost(u, st.vx * p, st.vy * p); } }
if (q >= LUNGE.out + (st.hold ?? LUNGE.hold) + LUNGE.back + MOVE133.land) st.on = false;
}
function stepFwd(u, t, impact, span = 0) {
if (!on || !t || !u || moves.has(u.uid) || V.calm()) return null;
const me = V.body(u), tb = V.body(t), d = Math.sign(tb.x - me.x) || u.facing || 1, dx = d * MOVE133.step * 64 * (V.W() / 390);
let st = steps.get(u.uid); if (!st) steps.set(u.uid, st = {});
Object.assign(st, { on: true, kind: 'step2', t: 0, d: 0, vx: dx, vy: 0, hold: Math.max(0, impact + span - MOVE133.out), prev: null, lean: 0, u });
return { dx, dy: 0 };
}
function retarget(u, t) {
const st = steps.get(u.uid); if (!on || !t || !st?.on || st.kind !== 'lunge' || moves.has(u.uid)) return false;
const me = V.body(u), tb = V.body(t), q = st.t - st.d, k = q < LUNGE.out ? ease(q / LUNGE.out) : 1, cur = lungeAt(st), bx = me.x, d = Math.sign(tb.x - bx) || u.facing || 1;
const half = (x, b) => b.h * (x.side === 'enemy' ? 0.5 : 0.3), need = half(t, tb) + half(u, me) + 6;
let dx = tb.x - d * Math.max(LUNGE.front, need) - bx; if (dx * d < 0) dx = 0;
let vy = (tb.y + tb.h * 0.45) - (me.y + me.h * 0.45);
if (Math.abs(tb.x - bx - dx) < need) { const sep = (tb.h + me.h) * 0.42, sg = Math.sign(vy); vy = Math.abs(vy) > sep ? vy - sg * sep : 0; }
st.prev = { vx: cur.vx * k, vy: cur.vy * k, at: st.t }; st.vx = dx; st.vy = vy;
if (q < LUNGE.out) st.d = st.t - LUNGE.out;
return true;
}
function lungeAt(st) { if (!st.prev) return { vx: st.vx, vy: st.vy }; const p = ease(clamp((st.t - st.prev.at) / RETARGET)); return { vx: st.prev.vx + (st.vx - st.prev.vx) * p, vy: st.prev.vy + (st.vy - st.prev.vy) * p }; }
function offset(u) {
if (!on) return null;
const m = moves.get(u.uid), o = OFF; o.dx = o.dy = o.lift = o.lean = 0; o.alpha = 1; o.flip = false; o.sq = 1;
if (!m) {
const s = steps.get(u.uid); if (!s?.on) return null; o.sq = 1;
if (s.t < s.d) { if (s.kind !== 'lunge' || V.low?.()) return null; const w = clamp((s.t - (s.d - MOVE133.wind)) / MOVE133.wind); if (w <= 0) return null; o.sq = 1 - (1 - MOVE133.squash) * ease(w); return o; }
const q = s.t - s.d;
if (s.kind === 'step2') { const k2 = q < MOVE133.out ? ease(q / MOVE133.out) : q < MOVE133.out + s.hold ? 1 : 1 - clamp((q - MOVE133.out - s.hold) / MOVE133.back); o.dx = s.vx * k2; o.dy = 0; return o; }
if (s.kind === 'lunge') { const end = LUNGE.out + (s.hold ?? LUNGE.hold) + LUNGE.back; if (q >= end) { o.sq = V.low?.() ? 1 : 1 - (1 - MOVE133.landSq) * Math.sin(Math.PI * clamp((q - end) / MOVE133.land)); return o; } }
const H = s.hold ?? LUNGE.hold, k = s.kind === 'lunge' ? (q < LUNGE.out ? ease(q / LUNGE.out) : q < LUNGE.out + H ? 1 : 1 - clamp((q - LUNGE.out - H) / LUNGE.back)) : q < MOVE.stepOut ? ease(q / MOVE.stepOut) : 1 - clamp((q - MOVE.stepOut) / MOVE.stepBack);
const v = s.kind === 'lunge' ? lungeAt(s) : s; o.dx = v.vx * k; o.dy = v.vy * k; o.lean = (s.lean ?? 0) * k; return o;
}
if (m.phase === 'wait') return null;
if (m.phase === 'out') {
if (m.blink) { const h = MOVE.dash * 0.55; if (m.t < h) o.alpha = 1 - m.t / h; else { o.dx = m.dx; o.dy = m.dy; o.alpha = clamp((m.t - h) / (MOVE.dash - h)); o.flip = m.flip; } }
else { o.flip = m.flip; const p = ease(m.t / MOVE.dash); o.dx = m.dx * p; o.dy = m.dy * p; }
} else if (m.phase === 'stay') { o.dx = m.dx; o.dy = m.dy; o.flip = m.flip; }
else { const p = clamp(m.t / MOVE.jump); o.dx = m.dx * (1 - p); o.dy = m.dy * (1 - p); o.lift = MOVE.lift * 4 * p * (1 - p); }
return o;
}
function drawGhosts(G) { for (const s of ghosts) if (s.on && s.cv) { G.globalAlpha = MOVE.ghostA * (1 - s.t / MOVE.ghostLife); G.drawImage(s.cv, s.x - s.w / 2, s.y - s.h * 0.9, s.w, s.h); } G.globalAlpha = 1; }
function camStart(x, y, k) { if (!V.calm()) cam = { x: Math.max(V.W() * 0.3, Math.min(V.W() * 0.7, x)), y, k, t: 0 }; }
function camera(G) {
if (!cam) return; const t = cam.t, q = clamp((t - MOVE.camIn - MOVE.camHold) / MOVE.camOut), p = t < MOVE.camIn ? ease(t / MOVE.camIn) : 1 - q * q * (3 - 2 * q), k = 1 + (cam.k - 1) * p;
const m = V.camFit?.(k, cam.x, cam.y); if (m) { G.translate(m.cx, m.cy); G.scale(m.k, m.k); return; }
G.translate(cam.x, cam.y); G.scale(k, k); G.translate(-cam.x, -cam.y);
}
const actT = () => V.actT?.() ?? V.ruleT();
function banner(u, name) { V.plate?.(u, name); }
const quad = (x0, y0, x1, y1) => { const a = Math.max(0, Math.min(x0, x1)) - 0.5, b = Math.min(BOARD.cols - 1, Math.max(x0, x1)) + 0.5, c = Math.max(0, Math.min(y0, y1)) - 0.5, d = Math.min(BOARD.rows - 1, Math.max(y0, y1)) + 0.5; return [[a, c], [b, c], [b, d], [a, d]].map(([gx, gy]) => { const q = V.proj(gx, gy); return [q.x, q.y]; }); };
const ringAt = (gx, gy, cells) => { const q = V.proj(gx, gy), rx = V.geo().colW * q.k * cells; return { x: q.x, y: q.y, rx, ry: rx * 0.42 }; };
const edge = (dir) => (dir > 0 ? BOARD.cols - 1 : 0);
const centre = (us) => { const bs = us.map((x) => V.visible(x)); return { x: bs.reduce((m, q) => m + q.x, 0) / bs.length, y: bs.reduce((m, q) => m + q.y, 0) / bs.length }; };
function shapeOf(u, t, kind, dir) {
if (!t) return {};
if (kind === 'row') return { polys: [quad(u.x + dir, u.y, edge(dir), u.y)] };
if (kind === 'pierce') return { polys: [quad(u.x + dir, t.y, edge(dir), t.y)] };
if (kind === 'sweep') return { polys: [quad(u.x, u.y - 1, u.x + dir, u.y + 1)] };
return { rings: [ringAt(t.x, t.y, kind === 'cleave' ? 1.4 : kind === 'burst' ? 1.9 : 0.6)] };
}
function placeOf(u, t, kind, dir) {
const W = V.W(), b = V.body(t ?? u), flip = dir < 0;
const cap = V.geo().colW * FX_CAP.skill;
if (kind === 'blink') return { x: b.x, y: b.y, w: Math.min(W * 1.08, cap), gain: 1.5, flip };
if (kind === 'pierce') {
const from = V.tip(u, 'skill'), row = V.foes(u).filter(x => x.y === t.y).map(V.body);
const far = row.reduce((p,q) => (q.x-p.x)*dir > 0 ? q : p, b);
return streakPose(from, far, .88, cap);
}
if (kind === 'mend') return { x: b.x, y: b.y, w: Math.min(b.h * 2.4, W * FX_W, cap), dark: false };
const F = V.foes(u), near = (r) => F.filter((x) => Math.hypot(x.x - t.x, x.y - t.y) <= r + 0.45), ahead = (x) => (x.x - u.x) * dir;
const list = kind === 'row' ? F.filter((x) => x.y === u.y && ahead(x) > 0) : kind === 'sweep' ? F.filter((x) => ahead(x) >= 0 && ahead(x) <= 1 && Math.abs(x.y - u.y) <= 1) : kind === 'cleave' ? near(1) : kind === 'burst' ? near(1.5) : [t];
const c = centre(list.length ? list : [t]);
return { x: c.x, y: c.y, w: Math.min(W * FX_W, cap), flip, follow: true };
}
function skill(u, t, e) {
if (!on) return false;
const fixed = V.fixed(), short = e.first === false || V.speed() >= 3, K = short || fixed ? 1 : SHOW_TIME.slow, lead = e.impact / K,  a = state(u), heal = e.kind === 'mend', key = `${u.id}-skill`, dir = u.facing || 1, mv = L.move();
for (const st of states.values()) if (st !== a && st.name === 'skill') idle(st);
const big = a?.M.actions.skill, mbOf = (X) => (X.cols * X.frame[0] * X.rows * X.frame[1] * 4) / 1048576, act = big && (big.im || !big.cols || memory() + mbOf(big) <= SHOW_MEM.cap) ? 'skill' : 'attack';
if (a) { const A = actOf(a.M, act); if (A) { const fps = fpsOf(a, A), at = A.impact?.[0] ?? Math.round(A.frames * 0.45); play(a, act, { rate: (at / fps) / lead, after: { at, rate: Math.max(1, ((A.frames - 1 - at) / fps) / (short ? 0.45 : 0.9)) } }); a.seg = 0; } }
sk = { caster: u.uid, id: u.id, target: t?.uid ?? null, t: 0, lead, K, hitRule: actT() + e.impact, hitAt: null, short, heal, n: 0, focus: new Set([u.uid, t?.uid]), kind: e.kind, mv, hold: 0, paused: false, fx: null, tl: null, go: null, cam: false };
const pl = t ? placeOf(u, t, e.kind, dir) : null;
if (t && MELEE.includes(u.id) && !V.calm()) sk.go = moveStart(u, t, e.kind, pl?.follow && AREA.includes(e.kind) ? { x: pl.x, y: pl.y } : null);
if (pl && sk.go) pl.flip = (dir < 0) !== sk.go.flip;
L.drop('board'); L.prepare(key); L.prepareDecal(u.id);
if (!short) { const tp = V.tip(u, 'skill'), b = V.body(u); L.charge(mv, u.id, tp.x, tp.y, b.h * 0.95, Math.min(SHOW_TIME.charge, lead)); }
sk.tl = L.tele({ ...shapeOf(u, t, e.kind, dir), dir, color: heal ? '150,255,180' : lookOf(u.id).c, from: L.st + (short || fixed ? 0 : SHOW_TIME.tele), hitAt: L.st + lead });
if (t && L.has(key)) sk.fx = L.play(key, { hitAt: L.st + lead, comp: 'screen', cap: Math.min(.81, SHOW_OF[u.id]?.skillCap ?? LIGHT.fx), ...pl });
banner(u, T.skillName[u.id] ?? ''); V.sfx?.('burst_ready');
return true;
}
const skEnd = () => (sk.hitAt !== null ? sk.hitAt + SHOW_TIME.tail : sk.lead + 0.6);
function skillHit(e, by) {
if (!on) return;
const hit = e.hits.map((h) => ({ h, u: V.unitOf(h.id) })).filter((x) => x.u), main = hit.find((x) => x.h.id === sk?.target) ?? hit[0];
const nth = sk ? sk.n++ : 0, heal = hit.some((x) => x.h.heal), id = by?.id, mv = sk?.mv ?? 0, colW = V.geo().colW;
if (V.fixed()) V.freeze(hit.map((x) => x.h.id), LITE.hitFreeze);
if (sk) { sk.hitAt ??= sk.t; for (const x of hit) sk.focus.add(x.h.id); if (sk.tl) sk.tl.hitAt = Math.min(sk.tl.hitAt, L.st); if (sk.go && sk.go.left === null) { if (sk.go.phase === 'wait') { sk.go.phase = 'stay'; sk.go.t = 0; } sk.go.left = SKILL_LINGER + ((by?.skill?.hits ?? 1) - 1) * (by?.skill?.gap ?? 0.12); } }
let fxOk = false;
if (sk?.fx && !nth) {
fxOk = L.ready(sk.fx.key);
if (fxOk) {
sk.fx.hitAt = L.st;
const foes = hit.filter(x => x.u.side !== by?.side);
if (sk.fx.follow && foes.length) {
const c = centre(foes.map((x) => x.u));
sk.fx.x = c.x; sk.fx.y = c.y;
}
if (main && by && ['blink','bash','sweep'].includes(sk.kind)) {
const a = strikePath(V.visible(by), V.visible(main.u), by.facing);
sk.fx.flip = a.flip; sk.fx.rot = a.rot;
}
} else { const i = L.plays.indexOf(sk.fx); if (i >= 0) L.plays.splice(i, 1); sk.fx = null; }
} else if (nth && sk?.fx) fxOk = true;
const big = by && FX.sprites[`show-${by.id}-skill`] ? `show-${by.id}-skill` : 'show-cross';
if (main && heal) {
const b = V.body(main.u);
if (!fxOk && FX.sprites[big] && big !== 'show-cross') { const s0 = b.h * 2.1; FX.raw({ kind: 'draw', max: 0.6, fn: (g, k) => FX.sprite(g, big, b.x, b.y, s0 * (0.7 + 0.4 * ease(k)), s0 * (0.7 + 0.4 * ease(k)), Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.95, k * 0.5) }); }
FX.ring(b.x, b.y + b.h * 0.45, colW * 1.2, '150,255,180', { max: 0.5, width: 5, alpha: LIGHT.ring }); if (!fxOk) FX.flash(b.x, b.y, b.h * 0.9 * LIGHT.core, '190,255,200', 0.3);
L.burst(mv, id, b.x, b.y + b.h * 0.2, b.h * 0.5, 22);
} else if (main) {
const b = V.body(main.u), w = Math.min(V.W() * (nth ? 0.42 : 0.7), colW * FX_CAP.skill), rot0 = Math.random() * 0.3 - 0.15 + nth * 0.5, fy = b.y + b.h * 0.45;
if (!fxOk) FX.raw({ kind: 'draw', max: SHOW_TIME.cross, fn: (g, k) => { const s = w * (0.6 + 0.5 * ease(k)); FX.sprite(g, big, b.x, b.y, s, s, 1 - k * k, rot0 + k * 0.22); } });
if (!fxOk) FX.flash(b.x, b.y, w * (nth ? 0.3 : 0.45) * LIGHT.core, '255,246,220', 0.2);
if (!nth) {
if (!fxOk) FX.ring(b.x, fy, colW * 2.3, '255,255,255', { max: 0.42, width: 5, sq: 0.38, alpha: LIGHT.ring });
L.burst(mv, id, b.x, b.y, b.h * 0.42, 13);
const m = sk?.fx && sk.kind !== 'blink' && sk.kind !== 'bash' ? { x: sk.fx.follow ? sk.fx.x : b.x, w: colW * 2.8 } : { x: b.x, w: colW * 1.9 };
if (fxOk && !V.low?.()) L.mark(id, m.x, fy, Math.min(m.w, colW * 1.8), SHOW_TIME.decal * .58);
} else if (!fxOk) FX.ring(b.x, fy, colW * 1.1, '255,255,255', { max: 0.25, width: 3, sq: 0.38, alpha: LIGHT.ring });
}
for (const x of hit) {
if (x.h.heal) continue;
const b = V.body(x.u), s = b.h * 1.05;
if (!nth && !fxOk && SHOW_OF[by?.id]?.feather) FX.raw({ kind: 'draw', max: 0.3, fn: (g, k) => FX.sprite(g, 'show-feather-burst', b.x, b.y, s * (0.6 + 0.6 * k), s * (0.6 + 0.6 * k), (1 - k) * 0.6) });
L.sparks(mv, id, b.x, b.y, b.h * 0.22, 4);
if (!V.fixed() && !x.h.killed && by) V.push(x.h.id, strikePath(V.visible(by), V.visible(x.u), by.facing).away, nth ? .2 : .5);
}
if (heal) return;
FX.shake(nth ? MOVE.shake * 0.5 : MOVE.shake, MOVE.shakeT);
}
function hitSpark(by, x, y, dir) { if (on && by) L.sparks(0, by.id, x, y, 3, 5, dir); }
function ultPrep(u, e) {
if (!on || !u) return false;
const key = `${u.id}-ult`, ally = e?.kind === 'mend' || e?.kind === 'aegis'; L.prepare(key); L.prepareDecal(u.id);
ul = { lite: true, u, t: 0, D: ULT_MOVE.max + 0.4, impacted: false, back: true, hit: null, nums: [], ally, mv: L.move(), hold: 0, held: true, fxOk: L.has(key) };
return true;
}
function ultHitFx(u) { ultMoveHit(u); return !!(on && ul?.lite && ul.u === u && ul.fxOk); }
function liteFrame(rdt) {
ul.t += rdt; const a = state(ul.u); if (a) tick(a, rdt);
if (ul.wantFx && (L.ready(ul.wantFx.key) || ul.t - ul.wantFx.t > 0.3)) { if (L.ready(ul.wantFx.key)) L.play(ul.wantFx.key, { ...ul.wantFx.p, hitAt: L.st }); ul.wantFx = null; }
if (ul.t >= ul.D) { const a2 = state(ul.u); if (a2) idle(a2); ul = null; }
}
function liteHit(e) {
if (!ul?.lite || !ul.fxOk) return;
const u = ul.u, hit = hitGroup(e.hits, V.unitOf, V.visible, u, ul.ally);
if (!hit) return;
const origin = V.visible(u), W = V.W(), cell = V.geo().colW;
if (e.kind === 'rain') V.ray(u, hit, 'ult');
if (ul.impacted) return;
ul.impacted = true; FX.shake(MOVE.shake, MOVE.shakeT);
const key = `${u.id}-ult`;
const path = strikePath(origin, hit, u.facing);
const w = Math.min(W * .96, Math.max(cell * 2.3, hit.h * 1.48 + hit.spread * 1.45));
const p = { space: 'board', x: hit.x, y: hit.y, w, cap: BOARD_ULT.cap, comp: BOARD_ULT.comp, flip: !ul.ally && path.flip, ...SHOW_OF[u.id]?.boardFx };
if (e.kind === 'pierce') {
const from = V.tip(u, 'ult');
const far = hit.points.reduce((a,b) => Math.abs(a.x-from.x) > Math.abs(b.x-from.x) ? a : b);
Object.assign(p, streakPose(from, far, .82, W * .96, Math.PI / 4));
} else if (e.kind === 'fan') {
p.rot = path.rot;
} else if (e.kind === 'rain') {
p.w = Math.min(W * .54, hit.h * 1.32);
}
if (L.ready(key)) L.play(key, { ...p, hitAt: L.st }); else ul.wantFx = { key, p, t: ul.t };
L.burst(ul.mv, u.id, hit.x, hit.y, Math.min(w*.22, hit.h*.46), 15);
if (!V.low?.()) L.mark(u.id, hit.x, hit.y + hit.h * .43, Math.min(w,cell * 2.3), SHOW_TIME.decal * .72);
}
function ultHit(e) { if (ul?.lite && e.id === ul.u.uid) liteHit(e); return false; }
function sweep(age) { for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) if ((A.im || A.busy) && !A.keep && clock - (A.wantAt ?? 0) >= age) { let used = false; for (const st of states.values()) if (st.A === A) { used = true; A.wantAt = clock; break; } if (!used) { if (A.busy) A.busy.then(() => { let u2 = false; for (const st of states.values()) if (st.A === A) u2 = true; if (!u2) release(A); }); else release(A); } } }
function frame(rdt, dt) {
clock += dt;
sweep(1);
let hold = false;
if (sk) {
if (sk.hold > 0) { sk.hold -= rdt; hold = sk.hold > 0; }
else if (sk.hitAt === null && !sk.paused && !ul) {
const left = (sk.hitRule - actT() - V.acc()) / sk.K;
if (sk.fx) sk.fx.hitAt = L.st + Math.max(0, left); if (sk.tl) sk.tl.hitAt = L.st + Math.max(0, left);
if (sk.go?.phase === 'wait' && left <= MOVE.dash + 0.02) { sk.go.phase = 'out'; sk.go.t = 0; if (sk.go.blink) ghost(sk.go.u, 0, 0); }
if (!sk.cam && left <= MOVE.camIn + 0.02) { sk.cam = true; const tu = sk.target ? V.unitOf(sk.target) : null, c = sk.fx?.follow ? sk.fx : tu ? V.body(tu) : null; if (c) camStart(c.x, c.y, sk.short ? MOVE.camShort : MOVE.cam); }
if (left <= 0.02) { sk.paused = true; if (!V.fixed()) { sk.hold = sk.short ? SHOW_TIME.stopShort : SHOW_TIME.stop; FX.hitStop(sk.hold / V.speed()); hold = true; } }
}
if (!hold) { sk.t += rdt; if (sk.t >= skEnd() + SHOW_TIME.back) sk = null; }
}
L.update(hold ? 0 : rdt); moveTick(hold ? 0 : rdt);
if (ul) liteFrame(rdt);
}
function overlay(G) { if (sk && sk.hold > 0) { G.fillStyle = 'rgba(0,0,0,.2)'; G.fillRect(0, 0, V.W(), V.H()); } }
function begin(flag, ids = []) { on = !!flag; reset(); for (const [id, M] of Object.entries(sheets)) if (!on || !ids.includes(id)) for (const A of Object.values(M.actions)) release(A, true); else for (const A of Object.values(M.actions)) if (A.keep) ensure(A); }
function reset() { for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) release(A); states.clear(); L.clear(); sk = null; ul = null; cam = null; moves.clear(); steps.clear(); for (const s of ghosts) { s.on = false; if (s.cv) s.cv.width = s.cv.height = 0; s.cv = null; } }
return {
load, loadStills, still, hasStill: (u) => !!stills[u.id] && !!index?.stills?.[u.id], begin, reset, frame, update, prepare, memory, memoryList, canUlt: (id) => !!sheets[id] && V.cutin(), attack, skill, skillHit, hitSpark, ultHit, onHit, win, draw, overlay, ground: (G) => { if (on) { L.drawGround(G, 'board'); drawGhosts(G); } }, offset, lunge, stepFwd, retarget, ultMove, ultMoveHit, ultPrep, ultHitFx, camera, top: (G) => { if (on) L.drawTop(G, 'board', FX.cov?.() ?? 0); },  layers: L,
hasUltAtlas: u => !!(ul?.lite && ul.u === u && ul.fxOk),
get on() { return on; }, has: (u) => !!(on && sheets[u.id]?.actions.idle.im), sheets,
timeK() {  if (!sk || sk.short || V.fixed()) return 1; const e = skEnd(); return sk.t < e ? SHOW_TIME.slow : SHOW_TIME.slow + (1 - SHOW_TIME.slow) * clamp((sk.t - e) / SHOW_TIME.back); },
dim() { if (!sk) return 0; const e = skEnd(); return (sk.short ? SHOW_TIME.dimShort : SHOW_TIME.dim) * clamp(sk.t / SHOW_TIME.dimIn) * (sk.t < e ? 1 : 1 - clamp((sk.t - e) / SHOW_TIME.back)); },
focus: (u) => !!sk?.focus.has(u.uid),
state: () => ({ skill: sk ? { t: sk.t, hitAt: sk.hitAt, short: !!sk.short, caster: sk.caster, id: sk.id, kind: sk.kind, hold: sk.hold > 0 } : null, ult: ul ? { t: ul.t, impacted: ul.impacted, back: ul.back, id: ul.u.id, hold: ul.hold > 0, fxOk: ul.fxOk, lite: !!ul.lite } : null,
fx: { st: L.st, plays: L.plays.length, parts: L.count(), marks: L.marks.length, teles: L.teles.length, sheets: L.sheetsHeld() },
move: sk?.go ? sk.go.phase : null, moves: moves.size, lunges: [...steps.values()].filter((l) => l.on && l.kind === 'lunge' && l.t >= l.d).map((l) => (l.hero ? 'h' : 'e')).join(''), ghosts: ghosts.filter((s) => s.on).length, cam: cam ? cam.t : null }),
};
}

//# sourceURL=src/formation/show.js