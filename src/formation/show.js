import { BOARD, FORM_ENEMIES, FORM_TEXT as T } from '@ns/src/data/formation.js';
import { createLayers, lookOf } from '@ns/src/formation/show-fx.js';
import { CHARS, table } from '@ns/src/data/characters/index.js';
import { showIndex } from '@ns/src/formation/show-index.js';
import { MOVE133 } from '@ns/src/formation/feel.js';
import { tintOf } from '@ns/src/formation/tint.js';
export const ULT_TOTAL_STAY = 1.2;
export const SHOW_TIME = { slow: 0.2, dim: 0.32, dimShort: 0.2, dimIn: 0.09, banIn: 0.12, banStay: 0.42, banStayShort: 0.26, banOut: 0.1, cross: 0.35, stop: 0.07, stopShort: 0.03, charge: 0.35, tele: 0.25, tail: 0.3, back: 0.16, ult: 2.2, ultStart: 0.15, ultCharge: 0.5, ultTele: 0.45, ultImpact: 0.9, ultHold: 0.05, ultHit: 0.75, ultNums: 0.055, ultStay: 0.3, ultOut: 0.2, totalStay: 0.45, decal: 1.5, ultDecal: 2.5 };
export const LITE = { cut: 0.35, total: 0.9, hitFreeze: 0.04 };
export const SHOW_MEM = { cap: 106 };
export const HIT_FLASH = 0.6;
export const MOVE = { dash: 0.11, front: 62, ghostGap: 0.03, ghosts: 3, ghostA: 0.45, ghostLife: 0.14, ghostCap: 12, jump: 0.15, lift: 18, step: 14, stepOut: 0.06, stepBack: 0.09, cam: 1.06, camShort: 1.03, camUlt: 1.1, camIn: 0.1, camHold: 0.16, camOut: 0.22, shake: 5, shakeUlt: 6, shakeT: 0.11 };
export const MELEE = CHARS.filter((c) => c.fight?.show?.dash).map((c) => c.id);
const SHOW_OF = table((c) => c.fight?.show);
export const LUNGE = { front: 50, out: 0.09, hold: 0.05, back: 0.12, max: 2, lean: 0.12 };
export const RETARGET = 0.12;
export const BOARD_ULT = { comp: 'screen', cap: 0.5 };
export const WARM = { at: 85, every: 0.25 };
export const DOMAIN = { tint: 0.5, hit: 0.85, hitT: 0.07, fx: 0.65, band: 104, stroke: 3, nameIn: 0.14, name0: 1.35 };
export const LIGHT = { ring: 0.65, core: 0.75, fx: 0.85, fxTate: 0.62 };
export const WHITE = { all: 0.35, kiri: 0.25, enter: 0.35, enterT: 0.06 };
export const FX_W = 0.62;
const FALL = { skill: 'attack', ult: 'attack' };
const OUTLINE = [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]];
const VFX = ['cross', 'crescent', 'feather-burst'];
const TAU = Math.PI * 2, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => 1 - (1 - clamp(x)) ** 3;
export const SHOW_CSS = `
.fm-sb{position:absolute;left:0;bottom:calc(var(--fm-sab) + 25%);width:80%;height:clamp(66px,19cqw,86px);z-index:6;pointer-events:none;opacity:0;transform:translateX(-120px);
  clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%);background:linear-gradient(90deg,rgba(16,20,28,.96),rgba(16,20,28,.9) 62%,rgba(16,20,28,.7))}
.fm-sb::before{content:"";position:absolute;inset:0;border-top:1.5px solid rgba(224,198,148,.9);border-bottom:1.5px solid rgba(224,198,148,.9);background:linear-gradient(90deg,rgba(240,214,150,.16),rgba(240,214,150,0) 55%)}
.fm-sb::after{content:"";position:absolute;right:13px;top:-10%;width:2px;height:120%;background:rgba(224,198,148,.9);transform:rotate(19deg)}
.fm-sb img{position:absolute;left:0;top:0;width:38%;height:100%;object-fit:cover;object-position:50% 9%;-webkit-mask-image:linear-gradient(90deg,#000 62%,transparent);mask-image:linear-gradient(90deg,#000 62%,transparent)}
.fm-sb div{position:absolute;left:36%;right:38px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:1px}
.fm-sb small{font:700 11px var(--fm-sans);letter-spacing:.32em;color:rgba(245,239,230,.82)}
.fm-sb b{font:900 clamp(26px,8.6cqw,38px)/1.1 var(--fm-serif);letter-spacing:.1em;white-space:nowrap;transform:skewX(-8deg);transform-origin:0 100%;background:linear-gradient(180deg,#FFFDF6 10%,#F3E6C4 55%,#D9BE86);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(240,214,150,.55)) drop-shadow(1px 2px 0 rgba(8,6,12,.9))}
.fm-sb.sm{width:52%;height:clamp(34px,10cqw,44px);bottom:calc(var(--fm-sab) + 21%)}.fm-sb.sm small{display:none}.fm-sb.sm b{font-size:clamp(17px,5.2cqw,23px)}.fm-sb.sm img{width:30%}.fm-sb.sm div{left:30%}
.fm-total.heal b{background:linear-gradient(180deg,#F4FFF6,#9FF0B4 45%,#3FBF6A);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 10px rgba(120,240,160,.7)) drop-shadow(2px 3px 0 rgba(6,20,10,.9))}
.fm-total{position:absolute;right:16px;top:calc(var(--fm-sat) + 150px);z-index:6;display:flex;flex-direction:column;align-items:flex-end;gap:2px;padding:5px 10px 6px 14px;border-radius:8px;background:rgba(10,12,20,.55);pointer-events:none;opacity:0;transition:opacity .18s}
.fm-total.on{opacity:1}
.fm.fm-dom .fm-total{right:auto;left:16px;align-items:flex-start;padding:5px 14px 6px 10px}
.fm.fm-dom .fm-total b{transform-origin:0 70%}
.fm.fm-dom .fm-coach{opacity:0!important}
.fm-total small{font:900 12px var(--fm-serif);letter-spacing:.2em;color:#FFFFFF;text-shadow:0 1px 2px #000}
.fm-total b{text-align:right;transform-origin:100% 70%;font:900 clamp(26px,8cqw,34px)/1 var(--fm-serif);font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#FFFDF6,#F6DE9A 45%,#D9A93C);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(240,200,110,.75)) drop-shadow(2px 3px 0 rgba(20,10,6,.9))}
.fm-skip{position:absolute;left:0;right:0;bottom:calc(var(--fm-sab) + 18px);z-index:6;text-align:center;font:700 12px var(--fm-sans);letter-spacing:.2em;color:rgba(255,255,255,.75);text-shadow:0 1px 3px #000;pointer-events:none;opacity:0;transition:opacity .25s}
.fm.fm-dom .fm-skip{opacity:1}
.fm .fm-hud,.fm .fm-clock,.fm .fm-log,.fm .fm-boss,.fm .fm-banner{transition:opacity .2s}
.fm.fm-dom .fm-hud,.fm.fm-dom .fm-clock,.fm.fm-dom .fm-log,.fm.fm-dom .fm-boss,.fm.fm-dom .fm-banner,.fm.fm-dom .fm-title{opacity:0!important}
.fm.fm-showon .fm-word.on{animation:fmWord 1.4s cubic-bezier(.2,1.4,.4,1) forwards,fmWordOut .4s 1.3s forwards}
@keyframes fmWordOut{to{opacity:0}}
`;
export function createShow(V) {
const { root, FX } = V, sheets = {}, img = {}, states = new Map(), seen = new Set();
const ultSeen = new Set(); let lastDomain = null; const DOMAIN_GAP = 15;
let totOff = true, on = false, sk = null, ul = null, tot = null, clock = 0, feathers = [], shading = false, whiteT = 0, whiteA = 0.4, cam = null, banAnim = null, nameTex = null, bandTex = null;
const L = createLayers({ low: () => FX.low() });
if (!document.getElementById('fm-show-css')) { const st = document.createElement('style'); st.id = 'fm-show-css'; st.textContent = SHOW_CSS; document.head.appendChild(st); }
root.insertAdjacentHTML('beforeend', `<div class="fm-sb"><div><small></small><b></b></div></div><div class="fm-total"><small>${T.total}</small><b>0</b></div><div class="fm-skip">${T.showSkip}</div>`);
const elBan = root.querySelector('.fm-sb'), elTot = root.querySelector('.fm-total'), elNum = elTot.querySelector('b'), elLab = elTot.querySelector('small');
const LAZY = new Set(['skill', 'ult', 'win', 'down']), missing = new Set(), BASE = 'assets/show/';
let index = null; const domBlob = {};
const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => (im.decode ? im.decode().then(() => res(im), () => res(im)) : res(im)); im.onerror = () => res(null); im.src = src; });
const blobOf = (url) => fetch(url).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
const decode = async (blob) => { if (!blob) return null; try { return globalThis.createImageBitmap ? await createImageBitmap(blob) : await (async () => { const u = URL.createObjectURL(blob); try { return await loadImg(u); } finally { URL.revokeObjectURL(u); } })(); } catch { return null; } };
function ensure(A) { if (A) A.wantAt = clock; if (!A || A.im) return Promise.resolve(A?.im ?? null); if (!A.blob) return Promise.resolve(null); A.busy ??= decode(A.blob).then((im) => { A.im = im; A.busy = null; if (A.tint && im) A.sil = silOf(im, A.tint); return im; }); return A.busy; }
function release(A, all = false) { if (A?.im && (all || !A.keep)) { A.im.close?.(); A.im = null; if (A.sil) { A.sil.width = A.sil.height = 0; A.sil = null; } } }
function silOf(im, rgb) { const c = document.createElement('canvas'); c.width = Math.ceil(im.width / 2); c.height = Math.ceil(im.height / 2); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${rgb})`; x.fillRect(0, 0, c.width, c.height); return c; }
async function load(ids, onProgress) {
index ??= (await showIndex()) ?? { sheets: [], vfx: [], domain: [] };
L.load(index, ids);
const want = ids.filter((id) => (index.sheets.includes(id) || index.enemies?.includes(id)) && !missing.has(id));  let done = 0; const total = want.length * 2 + 1, step = () => onProgress?.(Math.min(1, ++done / total));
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
if (index.domain.includes(id)) domBlob[id] ??= blobOf(`${BASE}domain-${id}.webp`);
for (const A of Object.values(M.actions)) if (A !== I) (A.blob ? Promise.resolve(A.blob) : blobOf(A.url)).then((b) => { A.blob = b; if (A.keep) ensure(A); });
}),
Promise.all([...VFX, ...ids.flatMap((id) => [`${id}-skill`, `${id}-ult`])].filter((k) => index.vfx.includes(k) && !FX.sprites[`show-${k}`]).map(async (k) => { const im = await loadImg(`${BASE}vfx/${k}.webp`); if (im) FX.sprites[`show-${k}`] = im; })).then(step),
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
function prepare(id, name) {
const A = sheets[id]?.actions[name]; if (A) ensure(A);
if (name === 'ult' && domBlob[id] && img[`domain-${id}`] == null) { img[`domain-${id}`] = false;  Promise.resolve(domBlob[id]).then(decode).then((im) => { if ((ul?.u.id === id && !ul.back) || warmId === id) img[`domain-${id}`] = im; else { im?.close?.(); img[`domain-${id}`] = null; } }); }
}
let warmId = null, warmAt = 0;
const domainNext = (id) => !V.fixed() || !(V.ultMode() === 'lite' || V.speed() >= 3 || (V.ultMode() === 'first' && (ultSeen.has(id) || (lastDomain !== null && V.ruleT() - lastDomain < DOMAIN_GAP))));
function warm() {
if (!on || (ul && !ul.back) || clock - warmAt < WARM.every) return; warmAt = clock;
let best = null; for (const u of V.units?.() ?? []) if (u.side === 'hero' && u.alive && u.energy >= WARM.at && domBlob[u.id] && sheets[u.id] && (!best || u.energy > best.energy) && domainNext(u.id)) best = u;
const id = best?.id ?? null;
if (!id) return;
if (warmId && warmId !== id) { const k = `domain-${warmId}`; img[k]?.close?.(); img[k] = null; warmId = null; }
warmId = id; prepareDomain(id);
}
function warmFirst(ids) { const id = ids.find((x) => domBlob[x] && sheets[x] && sheets[x].kind !== 'enemy'); if (id) { warmId = id; prepareDomain(id); } }
let upCv = null;
function upload(im) { try { if (!im || !globalThis.document) return; upCv ??= Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); const d = Math.min(2, globalThis.devicePixelRatio || 1), k = Math.max(V.W() / im.width, V.H() / im.height) * d, x = upCv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(im, 0, 0, im.width * k, im.height * k); } catch {  } }
function prepareDomain(id) { const k = `domain-${id}`; if (img[k] != null) return; img[k] = false; Promise.resolve(domBlob[id]).then(decode).then((im) => { if (warmId === id || (ul?.u.id === id && !ul.back)) { img[k] = im; upload(im); } else { im?.close?.(); img[k] = null; } }); }
const memoryList = () => { const o = {}; for (const [id, M] of Object.entries(sheets)) for (const [k, A] of Object.entries(M.actions)) { if (A.im) o[`${id}/${k}`] = Math.round(A.im.width * A.im.height * 4 / 104857.6) / 10; if (A.sil) o[`${id}/${k}·邊`] = Math.round(A.sil.width * A.sil.height * 4 / 104857.6) / 10; } for (const [k, im] of Object.entries(img)) if (im) o[k] = Math.round(im.width * im.height * 4 / 104857.6) / 10; return Object.assign(o, L.memoryList()); };
const memory = () => { let n = 0; for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) { if (A.im) n += A.im.width * A.im.height * 4; if (A.sil) n += A.sil.width * A.sil.height * 4; } for (const im of Object.values(img)) if (im) n += im.width * im.height * 4; for (const s of ghosts) if (s.cv) n += s.cv.width * s.cv.height * 4; if (nameTex) n += nameTex.c.width * nameTex.c.height * 4; return Math.round((n + L.bytes()) / 104857.6) / 10; };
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
if (!shading && ((sk && sk.caster === u.uid && sk.hold > 0) || (ul && ul.u === u && ul.hold > 0))) { shading = true; try { V.shade(G, u, x, y, h * scale, '#FFFFFF', 0.6, 2.5); } finally { shading = false; } flash = Math.max(flash, 0.5); }
G.save(); G.translate(x, y); if (lean) G.rotate(lean); if (flip !== (a.M.faces === 'left')) G.scale(-1, 1); G.globalAlpha = alpha;
const dx = -A.anchor[0] * k, dy = -A.anchor[1] * k, sx = (i % A.cols) * fw, sy = Math.floor(i / A.cols) * fh;
const im = tintOf(A.im, hue), sil = tintOf(A.sil, hue);
if (sil && alpha > 0.3) { G.globalAlpha = alpha * 0.85; for (const [ox, oy] of OUTLINE) G.drawImage(sil, sx / 2, sy / 2, fw / 2, fh / 2, dx + ox, dy + oy, fw * k, fh * k); G.globalAlpha = alpha; }
G.drawImage(im, sx, sy, fw, fh, dx, dy, fw * k, fh * k);
if (flash > 0.05) { G.globalCompositeOperation = 'lighter'; G.globalAlpha = alpha * flash * HIT_FLASH; G.drawImage(im, sx, sy, fw, fh, dx, dy, fw * k, fh * k); }
G.restore(); return true;
}
function totalAdd(n, heal = false) {
if (totOff) return;
if (!tot) { tot = { v: 0, shown: 0, hideAt: null, pop: false }; elLab.textContent = heal ? T.totalHeal : T.ultTotal; elTot.classList.toggle('heal', heal); elTot.classList.remove('on'); }
if (n > 0) { if (!tot.v) { tot.shown = Math.max(1, Math.round(n * 0.4)); elNum.textContent = String(tot.shown); elTot.classList.add('on'); } tot.v += n; tot.pop = true; }
tot.hideAt = null;
}
function totalEnd() { if (tot) tot.hideAt = clock + (tot.v ? ULT_TOTAL_STAY / V.speed() : 0); }
const moves = new Map(), steps = new Map(), OFF = { dx: 0, dy: 0, lift: 0, alpha: 1, flip: false, lean: 0, sq: 1 };
const ghosts = Array.from({ length: MOVE.ghostCap }, () => ({ on: false, cv: null, x: 0, y: 0, w: 0, h: 0, t: 0, seq: 0 })); let ghostSeq = 0;
function moveStart(u, t, kind) {
const me = V.body(u), tb = V.body(t), d = Math.sign(tb.x - me.x) || u.facing || 1, blink = kind === 'blink';
let dx = blink ? tb.x + d * MOVE.front * 0.8 - me.x : tb.x - d * MOVE.front - me.x; if (!blink && dx * d < 0) dx = 0;
const m = { u, blink, dx, dy: (tb.y + tb.h * 0.45) - (me.y + me.h * 0.45), phase: 'wait', t: 0, n: 0, left: null }; moves.set(u.uid, m); return m;
}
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
if (!m.blink) while (m.n < MOVE.ghosts && m.t >= (m.n + 1) * MOVE.ghostGap) { const p = ease(((m.n + 1) * MOVE.ghostGap) / MOVE.dash); ghost(m.u, m.dx * p, m.dy * p); m.n++; }
if (m.t >= MOVE.dash) { m.phase = 'stay'; m.t = 0; }
} else if (m.phase === 'stay') { if (m.left !== null) { m.left -= rdt; if (m.left <= 0) { m.phase = 'back'; m.t = 0; } } else if (m.t > 0.9) { m.phase = 'back'; m.t = 0; } }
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
const m = moves.get(u.uid), o = OFF; o.dx = o.dy = o.lift = o.lean = 0; o.alpha = 1; o.flip = false;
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
if (m.blink) { const h = MOVE.dash * 0.55; if (m.t < h) o.alpha = 1 - m.t / h; else { o.dx = m.dx; o.dy = m.dy; o.alpha = clamp((m.t - h) / (MOVE.dash - h)); o.flip = true; } }
else { const p = ease(m.t / MOVE.dash); o.dx = m.dx * p; o.dy = m.dy * p; }
} else if (m.phase === 'stay') { o.dx = m.dx; o.dy = m.dy; o.flip = m.blink; }
else { const p = clamp(m.t / MOVE.jump); o.dx = m.dx * (1 - p); o.dy = m.dy * (1 - p); o.lift = MOVE.lift * 4 * p * (1 - p); }
return o;
}
function drawGhosts(G) { for (const s of ghosts) if (s.on && s.cv) { G.globalAlpha = MOVE.ghostA * (1 - s.t / MOVE.ghostLife); G.drawImage(s.cv, s.x - s.w / 2, s.y - s.h * 0.9, s.w, s.h); } G.globalAlpha = 1; }
function camStart(x, y, k) { if (!V.calm()) cam = { x: Math.max(V.W() * 0.3, Math.min(V.W() * 0.7, x)), y, k, t: 0 }; }
function camera(G) {
if (!cam) return; const t = cam.t, q = clamp((t - MOVE.camIn - MOVE.camHold) / MOVE.camOut), p = t < MOVE.camIn ? ease(t / MOVE.camIn) : 1 - q * q * (3 - 2 * q), k = 1 + (cam.k - 1) * p;
G.translate(cam.x, cam.y); G.scale(k, k); G.translate(-cam.x, -cam.y);
}
function banner(u, name, short = false) {
elBan.classList.toggle('sm', short);
{ const src = V.portraitOf(u.id); let im = elBan.querySelector('img'); if (!src) im?.remove(); else { if (!im) { im = document.createElement('img'); im.alt = ''; elBan.prepend(im); } im.src = src; } }  elBan.querySelector('small').textContent = V.nameOf(u); elBan.querySelector('b').textContent = name;
const a = SHOW_TIME.banIn, s = short ? SHOW_TIME.banStayShort : SHOW_TIME.banStay, D = a + s + SHOW_TIME.banOut, far = { opacity: 0, transform: 'translateX(-120px)' }, here = { opacity: 1, transform: 'translateX(0)' };
banAnim?.cancel(); banAnim = elBan.animate?.([{ ...far, easing: 'ease-out' }, { ...here, offset: a / D }, { ...here, offset: (a + s) / D, easing: 'ease-in' }, far], { duration: (D * 1000) / V.speed() }) ?? null;
{ const A = banAnim, off = () => { if (banAnim === A) elBan.classList.remove('live'); }; if (A) { elBan.classList.add('live'); A.onfinish = off; A.oncancel = off; } }
}
const quad = (x0, y0, x1, y1) => { const a = Math.max(0, Math.min(x0, x1)) - 0.5, b = Math.min(BOARD.cols - 1, Math.max(x0, x1)) + 0.5, c = Math.max(0, Math.min(y0, y1)) - 0.5, d = Math.min(BOARD.rows - 1, Math.max(y0, y1)) + 0.5; return [[a, c], [b, c], [b, d], [a, d]].map(([gx, gy]) => { const q = V.proj(gx, gy); return [q.x, q.y]; }); };
const ringAt = (gx, gy, cells) => { const q = V.proj(gx, gy), rx = V.geo().colW * q.k * cells; return { x: q.x, y: q.y, rx, ry: rx * 0.42 }; };
const edge = (dir) => (dir > 0 ? BOARD.cols - 1 : 0);
const centre = (us) => { const bs = us.map((x) => V.body(x)); return { x: bs.reduce((m, q) => m + q.x, 0) / bs.length, y: bs.reduce((m, q) => m + q.y, 0) / bs.length }; };
function shapeOf(u, t, kind, dir) {
if (!t) return {};
if (kind === 'row') return { polys: [quad(u.x + dir, u.y, edge(dir), u.y)] };
if (kind === 'pierce') return { polys: [quad(u.x + dir, t.y, edge(dir), t.y)] };
if (kind === 'sweep') return { polys: [quad(u.x, u.y - 1, u.x + dir, u.y + 1)] };
return { rings: [ringAt(t.x, t.y, kind === 'cleave' ? 1.4 : kind === 'burst' ? 1.9 : 0.6)] };
}
function placeOf(u, t, kind, dir) {
const W = V.W(), b = V.body(t ?? u), me = V.body(u), flip = dir < 0;
if (kind === 'blink') return { x: W / 2, y: b.y, w: W * 1.08, gain: 1.5, flip };
if (kind === 'pierce') { const xs = V.proj(u.x, t.y).x, w = Math.max(V.geo().colW * 3.2, dir > 0 ? W * 1.02 - xs : xs + W * 0.02); return { x: xs + dir * w / 2, y: b.y, w, flip }; }
if (kind === 'mend') return { x: b.x, y: b.y, w: Math.min(b.h * 2.4, W * FX_W), dark: false };
const F = V.foes(u), near = (r) => F.filter((x) => Math.hypot(x.x - t.x, x.y - t.y) <= r + 0.45), ahead = (x) => (x.x - u.x) * dir;
const list = kind === 'row' ? F.filter((x) => x.y === u.y && ahead(x) > 0) : kind === 'sweep' ? F.filter((x) => ahead(x) >= 0 && ahead(x) <= 1 && Math.abs(x.y - u.y) <= 1) : kind === 'cleave' ? near(1) : kind === 'burst' ? near(1.5) : [t];
const c = centre(list.length ? list : [t]);
return { x: c.x, y: c.y, w: W * FX_W, flip, follow: true };
}
function skill(u, t, e) {
if (!on || (ul && !ul.back)) return false;
const fixed = V.fixed(), short = e.first === false || V.speed() >= 3, K = short || fixed ? 1 : SHOW_TIME.slow, lead = e.impact / K,  a = state(u), heal = e.kind === 'mend', key = `${u.id}-skill`, dir = u.facing || 1, mv = L.move();
for (const st of states.values()) if (st !== a && st.name === 'skill') idle(st);
const big = a?.M.actions.skill, mbOf = (X) => (X.cols * X.frame[0] * X.rows * X.frame[1] * 4) / 1048576, act = big && (big.im || !big.cols || memory() + mbOf(big) <= SHOW_MEM.cap) ? 'skill' : 'attack';
if (a) { const A = actOf(a.M, act); if (A) { const fps = fpsOf(a, A), at = A.impact?.[0] ?? Math.round(A.frames * 0.45); play(a, act, { rate: (at / fps) / lead, after: { at, rate: Math.max(1, ((A.frames - 1 - at) / fps) / (short ? 0.45 : 0.9)) } }); a.seg = 0; } }
sk = { caster: u.uid, id: u.id, target: t?.uid ?? null, t: 0, lead, K, hitRule: V.ruleT() + e.impact, hitAt: null, short, heal, n: 0, focus: new Set([u.uid, t?.uid]), kind: e.kind, mv, hold: 0, paused: false, fx: null, tl: null, go: null, cam: false };
if (t && MELEE.includes(u.id)) sk.go = moveStart(u, t, e.kind);
L.drop('board'); L.prepare(key); L.prepareDecal(u.id);
if (!short) { const tp = V.tip(u), b = V.body(u); L.charge(mv, u.id, tp.x, tp.y, b.h * 0.95, Math.min(SHOW_TIME.charge, lead)); }
sk.tl = L.tele({ ...shapeOf(u, t, e.kind, dir), dir, color: heal ? '150,255,180' : lookOf(u.id).c, from: L.st + (short || fixed ? 0 : SHOW_TIME.tele), hitAt: L.st + lead });
if (t && L.has(key)) sk.fx = L.play(key, { hitAt: L.st + lead, cap: SHOW_OF[u.id]?.skillCap ?? LIGHT.fx, ...placeOf(u, t, e.kind, dir) });
banner(u, T.skillName[u.id] ?? '', short); V.sfx?.('burst_ready'); tot = null; totOff = true; elTot.classList.remove('on');
return true;
}
const skEnd = () => (sk.hitAt !== null ? sk.hitAt + SHOW_TIME.tail : sk.lead + 0.6);
function skillHit(e, by) {
if (!on) return;
const hit = e.hits.map((h) => ({ h, u: V.unitOf(h.id) })).filter((x) => x.u), main = hit.find((x) => x.h.id === sk?.target) ?? hit[0];
const nth = sk ? sk.n++ : 0, heal = hit.some((x) => x.h.heal), id = by?.id, mv = sk?.mv ?? 0, colW = V.geo().colW;
if (V.fixed()) V.freeze(hit.map((x) => x.h.id), LITE.hitFreeze);
if (sk) { sk.hitAt ??= sk.t; for (const x of hit) sk.focus.add(x.h.id); if (sk.tl) sk.tl.hitAt = Math.min(sk.tl.hitAt, L.st); if (sk.go && sk.go.left === null) sk.go.left = 0.08; }
let fxOk = false;
if (sk?.fx && !nth) {
fxOk = L.ready(sk.fx.key);
if (fxOk) { sk.fx.hitAt = L.st; const foes = hit.filter((x) => !x.h.heal); if (sk.fx.follow && foes.length) { const c = centre(foes.map((x) => x.u)); sk.fx.x = c.x; sk.fx.y = c.y; } } else { L.plays.splice(L.plays.indexOf(sk.fx), 1); sk.fx = null; }
} else if (nth && sk?.fx) fxOk = true;
const big = by && FX.sprites[`show-${by.id}-skill`] ? `show-${by.id}-skill` : 'show-cross';
if (main && heal) {
const b = V.body(main.u);
if (!fxOk && FX.sprites[big] && big !== 'show-cross') { const s0 = b.h * 2.1; FX.raw({ kind: 'draw', max: 0.6, fn: (g, k) => FX.sprite(g, big, b.x, b.y, s0 * (0.7 + 0.4 * ease(k)), s0 * (0.7 + 0.4 * ease(k)), Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.95, k * 0.5) }); }
FX.ring(b.x, b.y + b.h * 0.45, colW * 1.2, '150,255,180', { max: 0.5, width: 5, alpha: LIGHT.ring }); if (!fxOk) FX.flash(b.x, b.y, b.h * 0.9 * LIGHT.core, '190,255,200', 0.3);
L.burst(mv, id, b.x, b.y + b.h * 0.2, b.h * 0.5, 22); L.mark(id, b.x, b.y + b.h * 0.45, colW * 1.9, SHOW_TIME.decal);
} else if (main) {
const b = V.body(main.u), w = V.W() * (nth ? 0.42 : 0.7), rot0 = Math.random() * 0.3 - 0.15 + nth * 0.5, fy = b.y + b.h * 0.45;
if (!fxOk) FX.raw({ kind: 'draw', max: SHOW_TIME.cross, fn: (g, k) => { const s = w * (0.6 + 0.5 * ease(k)); FX.sprite(g, big, b.x, b.y, s, s, 1 - k * k, rot0 + k * 0.22); } });
if (!fxOk) FX.flash(b.x, b.y, w * (nth ? 0.3 : 0.45) * LIGHT.core, '255,246,220', 0.2);
if (!nth) {
if (!(sk?.fx?.gain > 1)) FX.ring(b.x, fy, colW * 2.3, '255,255,255', { max: 0.42, width: 5, sq: 0.38, alpha: LIGHT.ring });
L.burst(mv, id, b.x, b.y, b.h * 0.5, 26);
const m = sk?.fx && sk.kind !== 'blink' && sk.kind !== 'bash' ? { x: sk.fx.follow ? sk.fx.x : b.x, w: colW * 2.8 } : { x: b.x, w: colW * 1.9 };
L.mark(id, m.x, fy, m.w, SHOW_TIME.decal);
if (!V.calm()) { whiteT = clock + 0.034; whiteA = WHITE[id] ?? WHITE.all; }
} else FX.ring(b.x, fy, colW * 1.1, '255,255,255', { max: 0.25, width: 3, sq: 0.38, alpha: LIGHT.ring });
}
for (const x of hit) {
if (x.h.heal) { totalAdd(x.h.heal, true); continue; }
const b = V.body(x.u), s = b.h * 1.05;
if (!nth && !fxOk && SHOW_OF[by?.id]?.feather) FX.raw({ kind: 'draw', max: 0.3, fn: (g, k) => FX.sprite(g, 'show-feather-burst', b.x, b.y, s * (0.6 + 0.6 * k), s * (0.6 + 0.6 * k), (1 - k) * 0.6) });
L.sparks(mv, id, b.x, b.y, b.h * 0.22, 4);
if (!x.h.killed) V.push(x.h.id, by ? (x.u.x >= by.x ? 1 : -1) : 1, nth ? 0.2 : 0.5);
totalAdd((x.h.dmg || 0) + (x.h.absorbed || 0));
}
if (heal) return;
FX.shake(nth ? MOVE.shake * 0.5 : MOVE.shake, MOVE.shakeT);
}
function hitSpark(by, x, y, dir) { if (on && by) L.sparks(0, by.id, x, y, 3, 5, dir); }
const SLOTS = [[0.72, 0.50], [0.85, 0.69], [0.66, 0.88], [0.90, 0.33], [0.56, 0.62], [0.92, 0.9]];
let impacting = false;
function ult(u, e) {
if (impacting) return 'busy';
const a = state(u); if (!a) return false;
const mode = V.ultMode(), lite = V.fixed() && (mode === 'lite' || V.speed() >= 3 || (mode === 'first' && (ultSeen.has(u.id) || (lastDomain !== null && V.ruleT() - lastDomain < DOMAIN_GAP))));
if (!lite) lastDomain = V.ruleT();
ultSeen.add(u.id);
if (lite) return liteUlt(u, e, a);
sk = null; moves.clear(); banAnim?.cancel(); idle(a); for (const st of states.values()) if (st !== a && (st.name === 'skill' || st.name === 'ult')) idle(st);
if (ul && !ul.back && ul.u !== u) { L.drop('domain'); for (const n of ul.nums) if (!n.done && n.count) { n.done = true; } }
sweep(0); for (const k of Object.keys(img)) if (k !== `domain-${u.id}` && img[k]) { img[k].close?.(); img[k] = null; }
const ally = e?.kind === 'mend' || e?.kind === 'aegis', key = `${u.id}-ult`, mv = L.move(), W = V.W(), H = V.H();
ul = { u, t: 0, D: SHOW_TIME.ult, started: false, impacted: false, impT: 0, back: false, hit: null, ally, heal: e?.kind === 'mend', foes: (ally ? V.mates(u).filter((m) => m !== u) : V.foes(u)).slice(0, SLOTS.length), nums: [], mv, hold: 0, held: false, fx: null, tl: null, fxOk: false, tint: `rgb(${lookOf(u.id).c.split(',').map((v) => Math.round(+v * 0.2)).join(',')})` };
prepare(u.id, 'ult');
{ const b = V.body(u); camStart(b.x, b.y, MOVE.camUlt); }
L.drop('board'); L.drop('domain'); L.prepare(key); L.prepareDecal(u.id);
for (const M of Object.values(sheets)) for (const [n, A] of Object.entries(M.actions)) if (n === 'hit' || (M.kind === 'enemy' && n === 'attack')) release(A, true);
{
const uf = SHOW_OF[u.id]?.ultFx, cx = W * 0.34, cy = H * 0.74, ch = V.unitH() * 1.6, col = ally ? (ul.heal ? '150,255,180' : '150,200,255') : lookOf(u.id).c, pts = ul.foes.map((_, i) => slot(i)), mid = domMid();
L.charge(mv, u.id, cx + ch * 0.2, cy - ch * 0.62, ch * 1.1, SHOW_TIME.ultCharge, 18);
const shape = ally ? { rings: pts.map((q) => ({ x: q.x, y: q.y, rx: V.unitH() * 0.42, ry: V.unitH() * 0.16 })) }
: pts.length ? { rings: [...pts.map((q) => ({ x: q.x, y: q.y, rx: V.unitH() * 0.5, ry: V.unitH() * 0.18 })), { x: mid.x, y: mid.y - H * 0.03, hollow: true, rx: Math.max(W * 0.3, (Math.max(...pts.map((q) => q.x)) - Math.min(...pts.map((q) => q.x))) / 2 + W * 0.16), ry: (Math.max(...pts.map((q) => q.y)) - Math.min(...pts.map((q) => q.y))) / 2 + H * 0.1 }] } : {};
ul.tl = L.tele({ ...shape, color: col, space: 'domain', from: L.st + SHOW_TIME.ultTele, hitAt: L.st + SHOW_TIME.ultImpact });
if (L.has(key)) ul.fx = L.play(key, { space: 'domain', cap: DOMAIN.fx, hitAt: L.st + SHOW_TIME.ultImpact, ...(uf ? { x: uf.x == null ? mid.x : W * uf.x, y: H * uf.y, w: (uf.wBy === 'H' ? H : W) * uf.w, ...(uf.comp ? { comp: uf.comp } : {}), ...(uf.cap ? { cap: uf.cap } : {}), ...(uf.dark ? { dark: true } : {}) }
: ally ? { x: W * 0.56, y: H * 0.66, w: W * 1.12 } : { x: mid.x - W * 0.06, y: mid.y - H * 0.05, w: W * 1.2, dark: true }) });
}
feathers = Array.from({ length: FX.low() ? 22 : 46 }, () => ({ x: Math.random(), y: Math.random() * 1.2, v: 0.12 + Math.random() * 0.22, s: 3 + Math.random() * 6, r: Math.random() * TAU, w: 1 + Math.random() * 2, gold: Math.random() < 0.4 }));
root.classList.add('fm-dom'); V.duck?.(true); tot = null; totOff = false; elTot.classList.remove('on'); if (!ally || ul.heal) totalAdd(0, ul.heal);
return true;
}
function liteUlt(u, e, a) {
sk = null; moves.clear(); banAnim?.cancel(); idle(a); for (const st of states.values()) if (st !== a && (st.name === 'skill' || st.name === 'ult')) idle(st);
if (ul && !ul.back) { L.drop('domain'); root.classList.remove('fm-dom'); V.duck?.(false); nameTex = null; } sweep(0);
const key = `${u.id}-ult`, ally = e?.kind === 'mend' || e?.kind === 'aegis'; L.prepare(key); L.prepareDecal(u.id);
ul = { lite: true, u, t: 0, D: LITE.total, impacted: false, back: true, hit: null, nums: [], ally, mv: L.move(), hold: 0, held: true, fxOk: false };
{ const A = a.M.actions.attack; if (A?.im) { const fps = fpsOf(a, A), at = A.impact?.[A.impact.length - 1] ?? Math.round(A.frames * 0.6); play(a, 'attack', { rate: (at / fps) / LITE.cut, after: { at, rate: 1 } }); } }
{ const b = V.body(u); camStart(b.x, b.y, MOVE.cam); L.charge(ul.mv, u.id, b.x, b.y - b.h * 0.2, b.h, LITE.cut, 12); }
V.liteCut?.(u); tot = null; totOff = true; elTot.classList.remove('on');
return true;
}
function liteFrame(rdt) {
ul.t += rdt; const a = state(ul.u); if (a) tick(a, rdt);
if (ul.wantFx && (L.ready(ul.wantFx.key) || ul.t - ul.wantFx.t > 0.3)) { if (L.ready(ul.wantFx.key)) L.play(ul.wantFx.key, { ...ul.wantFx.p, hitAt: L.st }); ul.wantFx = null; }
if (ul.t >= ul.D) { const a2 = state(ul.u); if (a2) idle(a2); ul = null; }
}
function liteHit() {
if (!ul?.lite || ul.impacted) return; {
ul.impacted = true; FX.shake(MOVE.shake, MOVE.shakeT);
const us = (ul.ally ? V.mates(ul.u) : V.foes(ul.u)).map((x) => V.body(x)), W = V.W(), H = V.H();
const c = us.length ? { x: us.reduce((m, b) => m + b.x, 0) / us.length, y: us.reduce((m, b) => m + b.y, 0) / us.length } : { x: W * 0.72, y: H * 0.55 };
const key = `${ul.u.id}-ult`, p = { space: 'board', x: c.x, y: c.y, w: W * 1.15, cap: BOARD_ULT.cap, comp: BOARD_ULT.comp, flip: ul.ally ? false : (ul.u.facing || 1) < 0, ...(SHOW_OF[ul.u.id]?.boardFx ?? {}) };
if (L.ready(key)) L.play(key, { ...p, hitAt: L.st }); else ul.wantFx = { key, p, t: ul.t };
FX.ring(c.x, c.y + H * 0.05, W * 0.6, '255,255,255', { max: 0.45, width: 5, sq: 0.36, alpha: LIGHT.ring }); L.burst(ul.mv, ul.u.id, c.x, c.y, W * 0.25, 24);
if (us.length) L.mark(ul.u.id, c.x, c.y + H * 0.06, V.geo().colW * 3.2, SHOW_TIME.decal);
}
}
const domMid = () => (ul.foes.length ? ul.foes.map((_, i) => slot(i)).reduce((m, s2) => ({ x: m.x + s2.x / ul.foes.length, y: m.y + s2.y / ul.foes.length }), { x: 0, y: 0 }) : { x: V.W() * 0.72, y: V.H() * 0.6 });
function ultImpact() {
ul.impacted = true; ul.impT = ul.t;
impacting = true; try { V.stepOnce(); } finally { impacting = false; }
FX.shake(MOVE.shakeUlt, MOVE.shakeT);
{
const mid = ul.ally ? { x: V.W() * 0.56, y: V.H() * 0.72 } : domMid(), id = ul.u.id;
ul.fxOk = !!ul.fx && L.ready(ul.fx.key); if (ul.fx) { if (ul.fxOk) ul.fx.hitAt = L.st; else { L.plays.splice(L.plays.indexOf(ul.fx), 1); ul.fx = null; } }
if (ul.tl) ul.tl.hitAt = Math.min(ul.tl.hitAt, L.st);
FX.ring(mid.x, mid.y + V.H() * 0.06, V.W() * 0.75, '255,255,255', { max: 0.55, width: 6, sq: 0.36, alpha: LIGHT.ring });
L.burst(ul.mv, id, mid.x, mid.y, V.W() * 0.3, 30);
}
for (const h of ul.hit?.hits ?? []) {
const i = ul.foes.findIndex((f) => f.uid === h.id); if (i < 0) continue;
{ const q = slot(i); L.sparks(ul.mv, ul.u.id, q.x, q.y - V.heightOf(ul.foes[i]) * 0.5, V.unitH() * 0.2, 4); }
if (ul.ally) { const v = h.heal || h.shield || 0; if (v) ul.nums.push({ j: 0, at: ul.t + 0.15 + i * 0.08, v, i, kind: h.heal ? 'heal' : 'shield', text: `+${v}`, count: !!h.heal, done: false }); continue; }
const v = (h.dmg || 0) + (h.absorbed || 0); if (!v) continue;
const cut = [0.14, 0.17, 0.2, 0.22], parts = cut.map((c) => Math.max(1, Math.round(v * c * (0.85 + Math.random() * 0.3)))); parts.push(Math.max(1, v - parts.reduce((x, y) => x + y, 0)));
const fix = v - parts.reduce((x, y) => x + y, 0); parts[4] += fix;
parts.forEach((p, j) => ul.nums.push({ j, at: ul.t + 0.1 + j * SHOW_TIME.ultNums, v: p, i, kind: !h.dmg ? 'shield' : h.crit && j === 4 ? 'crit' : 'ult', label: h.crit && j === 4 ? T.crit : '', count: true, done: false }));
}
ul.D = Math.max(ul.nums.reduce((m, n) => Math.max(m, n.at), ul.t + 0.1), ul.skipped ? 0 : ul.t + SHOW_TIME.ultHit) + (ul.skipped ? 0.1 : SHOW_TIME.ultStay) + SHOW_TIME.ultOut;
}
const ALLY = [[0.66, 0.84], [0.86, 0.78], [0.74, 0.66], [0.92, 0.6], [0.6, 0.7], [0.9, 0.9]];
const slot = (i) => { const S = ul?.ally ? ALLY : SLOTS; return { x: V.W() * S[i][0], y: V.H() * S[i][1] }; };
function ultHit(e) { if (ul?.lite && e.id === ul.u.uid) { liteHit(); return false; } if (!ul || ul.back || e.id !== ul.u.uid) return false; ul.hit = e; return true; }
function tap() {
if (!ul || ul.back || ul.lite) return false;
if (!ul.impacted) { ul.t = SHOW_TIME.ultImpact; ul.skipped = true; ul.held = true; ul.hold = 0; }
else ul.D = Math.min(ul.D, ul.t + SHOW_TIME.ultOut + 0.05);
return true;
}
function sweep(age) { for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) if ((A.im || A.busy) && !A.keep && clock - (A.wantAt ?? 0) >= age) { let used = false; for (const st of states.values()) if (st.A === A) { used = true; A.wantAt = clock; break; } if (!used) { if (A.busy) A.busy.then(() => { let u2 = false; for (const st of states.values()) if (st.A === A) u2 = true; if (!u2) release(A); }); else release(A); } } }
function frame(rdt, dt) {
clock += dt; warm();
sweep(1);
if (tot) {
if (tot.pop) { tot.pop = false; elNum.animate?.([{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 90 / V.fxSpeed(), easing: 'ease-out' }); }
if (tot.shown < tot.v) { tot.shown = Math.min(tot.v, tot.shown + Math.max(1, (tot.v - tot.shown) * Math.min(1, dt * 16))); elNum.textContent = String(Math.round(tot.shown)); }
if (tot.hideAt !== null && clock >= tot.hideAt && tot.shown >= tot.v) { elTot.classList.remove('on'); tot = null; }
}
let hold = false;
if (sk) {
if (sk.hold > 0) { sk.hold -= rdt; hold = sk.hold > 0; }
else if (sk.hitAt === null && !sk.paused && !ul) {
const left = (sk.hitRule - V.ruleT() - V.acc()) / sk.K;
if (sk.fx) sk.fx.hitAt = L.st + Math.max(0, left); if (sk.tl) sk.tl.hitAt = L.st + Math.max(0, left);
if (sk.go?.phase === 'wait' && left <= MOVE.dash + 0.02) { sk.go.phase = 'out'; sk.go.t = 0; }
if (!sk.cam && left <= MOVE.camIn + 0.02) { sk.cam = true; const tu = sk.target ? V.unitOf(sk.target) : null, c = sk.fx?.follow ? sk.fx : tu ? V.body(tu) : null; if (c) camStart(c.x, c.y, sk.short ? MOVE.camShort : MOVE.cam); }
if (left <= 0.02) { sk.paused = true; if (!V.fixed()) { sk.hold = sk.short ? SHOW_TIME.stopShort : SHOW_TIME.stop; FX.hitStop(sk.hold / V.speed()); hold = true; } }
}
if (!hold) { sk.t += rdt; if (sk.t >= skEnd() + SHOW_TIME.back) { sk = null; totalEnd(); } }
}
if (ul?.lite) { L.update(hold ? 0 : rdt); moveTick(hold ? 0 : rdt); liteFrame(rdt); return; }
if (ul && ul.hold > 0) { ul.hold -= rdt; hold = hold || ul.hold > 0; }
else if (ul && !ul.held && ul.t + rdt >= SHOW_TIME.ultImpact - 0.05) { ul.held = true; ul.hold = SHOW_TIME.ultHold; hold = true; }
L.update(hold ? 0 : rdt); moveTick(hold ? 0 : rdt);
if (!ul || (ul.hold > 0)) return;
ul.t += rdt; const a = state(ul.u);
if (!ul.started && ul.t >= SHOW_TIME.ultStart) {
ul.started = true;
const A = actOf(a.M, 'ult'), fps = fpsOf(a, A), at = A.impact?.[A.impact.length - 1] ?? Math.round(A.frames * 0.6);
const left = Math.max(0.4, ul.D - SHOW_TIME.ultOut - SHOW_TIME.ultImpact - 0.1);
play(a, 'ult', { rate: (at / fps) / (SHOW_TIME.ultImpact - SHOW_TIME.ultStart), after: { at, rate: Math.max(1, ((A.frames - 1 - at) / fps) / left) }, hold: true }); ul.at = at;
}
if (!ul.impacted && ul.t >= SHOW_TIME.ultImpact) { if (ul.skipped && ul.at !== undefined) a.f = Math.max(a.f, ul.at); ultImpact(); }
tick(a, rdt);
for (const n of ul.nums) if (!n.done && ul.t >= n.at && !ul.back) { n.done = true; const p = slot(n.i), h = V.heightOf(ul.foes[n.i]); FX.number(p.x, p.y - h * 0.55, n.text ?? String(n.v), { kind: n.kind, label: n.label, key: `dom${n.i}` }); if (n.count) totalAdd(n.v, ul.heal); }
if (!ul.back && ul.t >= ul.D - SHOW_TIME.ultOut / 2) {
ul.back = true; root.classList.remove('fm-dom'); V.duck?.(false); idle(a); L.drop('domain'); nameTex = null;
for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) if (A.keep && !A.im) ensure(A);
{
const bs = (ul.hit?.hits ?? []).map((h) => V.unitOf(h.id)).filter(Boolean).map((x) => V.body(x));
if (bs.length) L.mark(ul.u.id, bs.reduce((m, b) => m + b.x, 0) / bs.length, bs.reduce((m, b) => m + b.y + b.h * 0.45, 0) / bs.length, V.geo().colW * 3.6, SHOW_TIME.ultDecal);
}
for (const n of ul.nums) if (!n.done) { n.done = true; if (n.count) totalAdd(n.v, ul.heal); }
{ const k = `domain-${ul.u.id}`; img[k]?.close?.(); img[k] = null; }
if (ul.hit) V.applyHits(ul.hit, true);
totalEnd();
}
if (ul.t >= ul.D) ul = null;
}
function drawDomain(G, dt) {
const W = V.W(), H = V.H(), t = ul.t, im = img[`domain-${ul.u.id}`], z = 1 + 0.06 * clamp(t / SHOW_TIME.ult);
if (im) { const k = Math.max(W / im.width, H / im.height) * z, iw = im.width * k, ih = im.height * k; G.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih); }
else { const gr = G.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0B1030'); gr.addColorStop(1, '#2A2E66'); G.fillStyle = gr; G.fillRect(0, 0, W, H); }
{ const gr = G.createLinearGradient(0, H * 0.45, 0, H); gr.addColorStop(0, 'rgba(8,10,26,0)'); gr.addColorStop(1, 'rgba(8,10,26,.6)'); G.fillStyle = gr; G.fillRect(0, 0, W, H); }
G.save(); G.globalCompositeOperation = 'lighter';
for (const f of feathers) {
f.y -= f.v * dt * V.fxSpeed(); f.r += dt * f.w; if (f.y < -0.05) { f.y = 1.05; f.x = Math.random(); }
const x = (f.x + Math.sin(f.r) * 0.03) * W, y = f.y * H;
G.save(); G.translate(x, y); G.rotate(f.r * 0.6); G.fillStyle = f.gold ? 'rgba(255,226,160,.75)' : 'rgba(255,255,255,.8)'; G.beginPath(); G.ellipse(0, 0, f.s * 0.32, f.s, 0, 0, TAU); G.fill(); G.restore();
}
G.restore();
L.drawGround(G, 'domain');
const since = ul.impacted ? t - ul.impT : -1;
ul.foes.forEach((f, i) => {
const p = slot(i), h = V.heightOf(f), sh = since >= 0 && since < 0.3 && !V.calm() ? Math.sin(since * 70 + i) * 5 * (1 - since / 0.3) : 0;
if (ul.ally) { V.paint(G, f, p.x, p.y, h); if (since >= 0 && since < 0.5) V.shade(G, f, p.x, p.y, h, ul.heal ? '#B4FFC8' : '#BFE0FF', 0.6 * (1 - since / 0.5)); return; }
V.paint(G, f, p.x + sh, p.y, h);
if (since >= 0 && since < DOMAIN.hitT) V.shade(G, f, p.x + sh, p.y, h, '#FFFFFF', DOMAIN.hit); else V.shade(G, f, p.x + sh, p.y, h, ul.tint, DOMAIN.tint);
});
const cx = W * 0.34, cy = H * 0.74, ch = V.unitH() * 1.6;
G.save(); G.translate(cx, cy); G.scale(1, 0.3); const sh = G.createRadialGradient(0, 0, 0, 0, 0, ch * 0.45); sh.addColorStop(0, 'rgba(6,8,20,.55)'); sh.addColorStop(1, 'rgba(6,8,20,0)'); G.fillStyle = sh; G.beginPath(); G.arc(0, 0, ch * 0.45, 0, TAU); G.fill(); G.restore();
if (!ul.impacted) {
const LK = lookOf(ul.u.id), p = clamp(t / SHOW_TIME.ultCharge), r = ch * (0.95 - 0.6 * p);
G.save(); G.globalCompositeOperation = 'lighter'; G.translate(cx, cy); G.scale(1, 0.32); G.lineWidth = 4;
for (const [rr, c] of [[r, LK.c], [r * 0.7, LK.c2]]) { G.strokeStyle = `rgba(${c},${0.25 + 0.7 * p})`; G.beginPath(); G.arc(0, 0, rr, 0, TAU); G.stroke(); }
G.restore();
}
G.save(); G.globalCompositeOperation = 'lighter'; const gl = G.createRadialGradient(cx, cy - ch * 0.5, 0, cx, cy - ch * 0.5, ch * 0.8); gl.addColorStop(0, 'rgba(160,230,255,.28)'); gl.addColorStop(1, 'rgba(160,230,255,0)'); G.fillStyle = gl; G.fillRect(cx - ch, cy - ch * 1.4, ch * 2, ch * 1.8); G.restore();
draw(G, ul.u, cx, cy, ch, { flip: false });
domFallback(G, since); L.drawTop(G, 'domain');
const N = t > 0.2 ? nameOf(ul.u.id) : null;
if (N) {
const p = (t - 0.2) / DOMAIN.nameIn, s = DOMAIN.name0 - (DOMAIN.name0 - 1) * ease(p), hh = H * 0.42;
G.save(); G.translate(W * 0.84, H * 0.33); G.globalAlpha = clamp(p * 2);
G.rotate(0.1); G.drawImage(band(), -DOMAIN.band / 2, -hh * 0.66, DOMAIN.band, hh * 1.32); G.rotate(-0.1);
G.scale(s, s); G.drawImage(N.c, -N.c.width * N.k / 2, -N.c.height * N.k / 2, N.c.width * N.k, N.c.height * N.k); G.restore();
}
}
function nameOf(id) {
const nm = FX.sprites[`name-${id}`]; if (!nm) return null; if (nameTex?.id === id) return nameTex;
const k = (V.H() * 0.42) / nm.height, r = DOMAIN.stroke / k, pad = Math.ceil(r) + 2, c = document.createElement('canvas'), d = document.createElement('canvas');
c.width = d.width = nm.width + pad * 2; c.height = d.height = nm.height + pad * 2;
const x = d.getContext('2d'); x.drawImage(nm, pad, pad); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0B0D14'; x.fillRect(0, 0, d.width, d.height);
const y = c.getContext('2d'); for (let i = 0; i < 12; i++) y.drawImage(d, Math.cos(i * TAU / 12) * r, Math.sin(i * TAU / 12) * r); y.drawImage(nm, pad, pad);
d.width = d.height = 0; return (nameTex = { id, c, k });
}
function band() {
if (bandTex) return bandTex; const c = document.createElement('canvas'); c.width = 8; c.height = 256;
const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(8,10,18,0)'); gr.addColorStop(0.16, 'rgba(8,10,18,.72)'); gr.addColorStop(0.84, 'rgba(8,10,18,.72)'); gr.addColorStop(1, 'rgba(8,10,18,0)'); x.fillStyle = gr; x.fillRect(0, 0, 8, 256);
return (bandTex = c);
}
function domFallback(G, since) {
const W = V.W(), H = V.H();
if (since >= 0 && !ul.fxOk) {
const own = FX.sprites[`show-${ul.u.id}-ult`] ? `show-${ul.u.id}-ult` : null, mid = ul.foes.length ? ul.foes.map((_, i) => slot(i)).reduce((m, s2) => ({ x: m.x + s2.x / ul.foes.length, y: m.y + s2.y / ul.foes.length }), { x: 0, y: 0 }) : { x: W * 0.72, y: H * 0.6 };
if (ul.ally) {
const q = since / 1.1; if (own && q < 1) { const s = W * (0.9 + 0.5 * ease(Math.min(1, q * 2))); FX.sprite(G, own, W * 0.56, H * 0.66, s, s, Math.sin(Math.min(1, q * 1.15) * Math.PI) ** 0.6, q * 0.25); }
return;
}
if (own && !SHOW_OF[ul.u.id]?.ownUlt) {
if (since < 0.7) { G.fillStyle = `rgba(6,8,22,${0.5 * (1 - since / 0.7)})`; G.fillRect(0, 0, W, H); }
const q = since / 0.75; if (q < 1) { const s = W * (0.7 + 1.0 * ease(q)); FX.sprite(G, own, mid.x - W * 0.1, mid.y - H * 0.05, s, s, q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4, -0.08 + q * 0.12); }
return;
}
const p = since / 0.3;
if (since < 0.7) { G.fillStyle = `rgba(6,8,22,${0.5 * (1 - since / 0.7)})`; G.fillRect(0, 0, W, H); }
if (p < 1.6) { const e = ease(Math.min(1, p)), s = W * (1.5 + 0.5 * e), x = W * (0.0 + 0.62 * e), y = H * (0.78 - 0.3 * e) - Math.sin(e * Math.PI) * H * 0.05, a = p < 1 ? 1 : 1 - (p - 1) / 0.6; FX.sprite(G, FX.sprites[`show-${ul.u.id}-ult`] ? `show-${ul.u.id}-ult` : 'show-crescent', x, y, s, s, a, -0.12 + 0.18 * e); }
const q = (since - 0.1) / 0.55, c = ul.foes.length ? ul.foes.map((_, i) => slot(i)).reduce((m, s2) => ({ x: m.x + s2.x / ul.foes.length, y: m.y + s2.y / ul.foes.length }), { x: 0, y: 0 }) : { x: W * 0.75, y: H * 0.6 };
if (q > 0 && q < 1) { const s = W * (0.7 + 0.6 * ease(q)); FX.sprite(G, 'show-feather-burst', c.x, c.y - H * 0.06, s, s, (1 - q * q) * 0.8, q * 0.3); }
}
}
function overlay(G) {
if ((sk && sk.hold > 0) || (ul && ul.hold > 0)) { G.fillStyle = 'rgba(0,0,0,.2)'; G.fillRect(0, 0, V.W(), V.H()); }
const calm = V.calm();
let a = clock < whiteT ? whiteA : 0;
if (ul && !ul.lite) {
const t = ul.t, o = SHOW_TIME.ultOut, D = ul.D, k = calm ? 0.5 : 1;
a = Math.max(a, (t < WHITE.enterT ? WHITE.enter * (1 - t / WHITE.enterT) : 0) * k);
if (ul.impacted && !calm && t - ul.impT < 0.034 * V.speed()) a = Math.max(a, WHITE.all);
if (t > D - o) { const h = o / 2, d = 0.85 * (t < D - h ? (t - (D - o)) / h : 1 - (t - (D - h)) / h); G.fillStyle = `rgba(8,10,18,${clamp(d)})`; G.fillRect(0, 0, V.W(), V.H()); }
}
if (a > 0.01) { G.fillStyle = `rgba(255,253,246,${clamp(a)})`; G.fillRect(0, 0, V.W(), V.H()); }
}
function begin(flag, ids = []) { on = !!flag; reset(); for (const [id, M] of Object.entries(sheets)) if (!on || !ids.includes(id)) for (const A of Object.values(M.actions)) release(A, true); else for (const A of Object.values(M.actions)) if (A.keep) ensure(A); if (on) warmFirst(ids); }
function reset() { ultSeen.clear(); lastDomain = null; warmId = null; for (const M of Object.values(sheets)) for (const A of Object.values(M.actions)) release(A); for (const k of Object.keys(img)) { img[k]?.close?.(); img[k] = null; } states.clear(); L.clear(); whiteT = 0; sk = null; ul = null; tot = null; cam = null; nameTex = null; moves.clear(); steps.clear(); for (const s of ghosts) { s.on = false; if (s.cv) s.cv.width = s.cv.height = 0; s.cv = null; } elTot.classList.remove('on'); banAnim?.cancel(); root.classList.remove('fm-dom'); }
return {
load, loadStills, still, hasStill: (u) => !!stills[u.id] && !!index?.stills?.[u.id], begin, reset, frame, update, prepare, memory, memoryList, canUlt: (id) => !!sheets[id] && V.cutin(), attack, skill, skillHit, hitSpark, ult, ultHit, onHit, win, tap, draw, drawDomain, overlay, ground: (G) => { if (on) { L.drawGround(G, 'board'); drawGhosts(G); } }, offset, lunge, stepFwd, retarget, camera, top: (G) => { if (on) L.drawTop(G, 'board', FX.cov?.() ?? 0); },  layers: L,
get on() { return on; }, has: (u) => !!(on && sheets[u.id]?.actions.idle.im), sheets,
timeK() {  if (!sk || sk.short || V.fixed()) return 1; const e = skEnd(); return sk.t < e ? SHOW_TIME.slow : SHOW_TIME.slow + (1 - SHOW_TIME.slow) * clamp((sk.t - e) / SHOW_TIME.back); },
dim() { if (!sk) return 0; const e = skEnd(); return (sk.short ? SHOW_TIME.dimShort : SHOW_TIME.dim) * clamp(sk.t / SHOW_TIME.dimIn) * (sk.t < e ? 1 : 1 - clamp((sk.t - e) / SHOW_TIME.back)); },
focus: (u) => !!sk?.focus.has(u.uid),
banBox: () => (banAnim?.playState === 'running' ? elBan.getBoundingClientRect() : null),
busy: () => !!ul && !ul.back, domain: () => !!ul && !ul.back && !ul.lite && ul.t >= 0.15,
state: () => ({ skill: sk ? { t: sk.t, hitAt: sk.hitAt, short: !!sk.short, caster: sk.caster, id: sk.id, kind: sk.kind, hold: sk.hold > 0 } : null, ult: ul ? { t: ul.t, impacted: ul.impacted, back: ul.back, id: ul.u.id, hold: ul.hold > 0, fxOk: ul.fxOk, lite: !!ul.lite } : null, total: tot ? tot.v : null,
fx: { st: L.st, plays: L.plays.length, parts: L.count(), marks: L.marks.length, teles: L.teles.length, sheets: L.sheetsHeld() },
move: sk?.go ? sk.go.phase : null, moves: moves.size, lunges: [...steps.values()].filter((l) => l.on && l.kind === 'lunge' && l.t >= l.d).map((l) => (l.hero ? 'h' : 'e')).join(''), ghosts: ghosts.filter((s) => s.on).length, cam: cam ? cam.t : null, totalOn: elTot.classList.contains('on') }),
};
}

//# sourceURL=src/formation/show.js