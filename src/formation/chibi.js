export const CHIBI_ACTIONS = ['idle', 'attack', 'skill', 'ult', 'hit', 'down', 'win'];
export const CHIBI_KEEP = ['idle', 'attack', 'hit'];
export const CHIBI_KEEP_ENEMY = ['idle', 'attack'];
export const CHIBI_LINGER = 5;
export const chibiKeep = (M) => (M?.kind === 'enemy' ? CHIBI_KEEP_ENEMY : CHIBI_KEEP);
export const CHIBI_TIME = { tail: 0.9, ultWait: 3, hitRate: 1.6, spread1: 2 };
export const ENEMY_ACTIONS = ['idle', 'attack', 'hit', 'down'], ENEMY_ALIAS = { skill: 'attack', ult: 'attack', win: 'idle' };
export function chibiManifestOk(M) {
if (!M || typeof M !== 'object' || !M.actions || !(M.figH > 0)) return null;
const enemy = M.kind === 'enemy';
for (const n of enemy ? ENEMY_ACTIONS : CHIBI_ACTIONS) { const A = M.actions[n]; if (!A || !A.file || !(A.frames > 0) || !(A.cols > 0) || !Array.isArray(A.frame) || !Array.isArray(A.anchor)) return null; }
return M;
}
export function chibiKeys(impact, n) {
const imp = (impact ?? []).filter((f) => Number.isFinite(f)); if (!imp.length || !(n > 0)) return [];
if (n === imp.length) return imp.slice();
if (n === 1) return [imp[0]];
if (imp.length === 1) return Array.from({ length: n }, (_, j) => imp[0] + (CHIBI_TIME.spread1 * j) / (n - 1));
return Array.from({ length: n }, (_, j) => { const p = (j * (imp.length - 1)) / (n - 1), i = Math.floor(p), r = p - i; return i + 1 < imp.length ? imp[i] + (imp[i + 1] - imp[i]) * r : imp[imp.length - 1]; });
}
const blobDefault = (u) => fetch(u).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
const decodeDefault = async (b, size = null) => { if (!b) return null; try { if (size) { try { return await createImageBitmap(b, { resizeWidth: size.w, resizeHeight: size.h, resizeQuality: 'medium' }); } catch {  } } return await createImageBitmap(b); } catch { return null; } };
export const CHIBI_HALF = 0.5;
export function createChibi({ base = 'assets/chibi/', fetchJson = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null), fetchBlob = blobDefault, decode = decodeDefault, half = () => false, now = () => performance.now() / 1000 } = {}) {
const sheets = {}, missing = new Set(), states = new Map(), pend = {}, linger = new Map();
const fpsOf = (M, A) => A.fps ?? M.fps ?? 12;
const loopOf = (n, A) => A.loop ?? n === 'idle';
const holdOf = (n, A) => A.hold ?? (n === 'down' || n === 'win');
function ensure(A) {
if (A.im) return Promise.resolve(A.im); if (A.busy) return A.busy; A.gone = false;
const hf = !!half();
A.busy = Promise.resolve(A.blob ??= fetchBlob(A.url)).then((b) => { A.blob = b; return b ? decode(b, hf ? sizeOf(A, CHIBI_HALF) : null) : null; }).then((im) => { A.busy = null; if (A.gone) { im?.close?.(); A.gone = false; return null; } A.im = im; A.sc = scOf(A, im); return im; });
return A.busy;
}
const fullOf = (A) => ({ w: A.cols * A.frame[0], h: Math.ceil(A.frames / A.cols) * A.frame[1] });
const sizeOf = (A, k) => { const F = fullOf(A); return { w: Math.max(1, Math.round(F.w * k)), h: Math.max(1, Math.round(F.h * k)) }; };
const scOf = (A, im) => { const F = fullOf(A), w = im?.width; return w > 0 && w < F.w * 0.9 ? w / F.w : 1; };
function rehalve() {
const jobs = [];
for (const M of Object.values(sheets)) for (const n of acts(M)) { const A = M.actions[n]; if (!A.im || (A.sc ?? 1) < 0.9 || !A.blob || A.busy) continue;
jobs.push(Promise.resolve(A.blob).then((b) => (b ? decode(b, sizeOf(A, CHIBI_HALF)) : null)).then((im) => { if (!im) return; if (!A.im) { im.close?.(); return; } const old = A.im; A.im = im; A.sc = scOf(A, im); old.close?.(); })); }
return Promise.all(jobs);
}
const acts = (M) => CHIBI_ACTIONS.filter((n) => M.actions[n]);
function drop(A) { if (A.busy) A.gone = true; if (A.im) { A.im.close?.(); A.im = null; } }
async function load(ids, only = null) {
await Promise.all([...new Set(ids)].filter((id) => !missing.has(id)).map(async (id) => {
let M = sheets[id];
if (!M) {
M = await (pend[id] ??= Promise.resolve(fetchJson(`${base}${id}/manifest.json`)).then((j) => { const m = chibiManifestOk(j); if (m) for (const [n, A] of Object.entries(m.actions)) { A.url = `${base}${id}/${A.file}`; A.name = n; } return m; }));
delete pend[id];
if (!M) { missing.add(id); return; }
}
const I = await ensure(M.actions.idle); if (!I) { missing.add(id); return; }
sheets[id] = M;
const keep = only ?? chibiKeep(M);
for (const n of acts(M)) { const A = M.actions[n]; if (!keep.includes(n) && !A.blob) A.blob = Promise.resolve(fetchBlob(A.url)).then((b) => (A.blob = b)); }
await Promise.all(keep.filter((n) => M.actions[n]).map((n) => ensure(M.actions[n])));
}));
return ids.filter((id) => sheets[id]);
}
function release(keepIds = []) {
for (const [id, M] of Object.entries(sheets)) { const on = keepIds.includes(id); for (const n of acts(M)) if (!on || !chibiKeep(M).includes(n)) drop(M.actions[n]); if (!on) { for (const n of acts(M)) M.actions[n].blob = null; delete sheets[id]; } }
states.clear();
}
const has = (u) => !!sheets[u?.id]?.actions.idle.im;
const stOf = (u) => { let a = states.get(u.uid); if (!a) states.set(u.uid, a = { id: u.id, name: 'idle', f: Math.random() * 4, rate: 0, keys: [], times: [], k: 0, t: 0, wait: 0, ev: false }); return a; };
const free = (a, M) => { if (chibiKeep(M).includes(a.name)) return; for (const b of states.values()) if (b !== a && b.id === a.id && b.name === a.name) return; if (M.kind === 'enemy') { linger.set(M.actions[a.name], { id: a.id, name: a.name, at: now() + CHIBI_LINGER }); return; } drop(M.actions[a.name]); };
function sweep() { const t = now(); for (const [A, e] of linger) { let used = false; for (const b of states.values()) if (b.id === e.id && b.name === e.name) { used = true; break; } if (used) linger.delete(A); else if (t >= e.at) { linger.delete(A); drop(A); } } }
const toIdle = (a, M) => { free(a, M); Object.assign(a, { name: 'idle', f: 0, keys: [], times: [], k: 0, ev: false }); };
function play(u, name, sync = null) {
if (!has(u)) return false; const M = sheets[u.id]; if (!M.actions[name]) name = ENEMY_ALIAS[name] ?? name; const A = M.actions[name]; if (!A) return false;
const a = stOf(u); if (a.name === 'down' && name !== 'down') return true;
if (name === 'hit' && a.queue) return true;
a.queue = null; if (sync?.after > 0) { a.queue = { name, sync: { ...sync, after: 0, at: sync.at?.map((t) => t - sync.after) }, at: a.t + sync.after }; ensure(A); return true; }
if (a.name !== name) free(a, M);
ensure(A);
const n = sync?.at?.length ?? (sync?.ev === true ? A.impact?.length ?? 0 : sync?.ev ?? 0), keys = chibiKeys(A.impact, n);
Object.assign(a, { name, f: 0, t: 0, k: 0, keys, times: sync?.at ? sync.at.slice(0, keys.length) : [], ev: !sync?.at && keys.length > 0, wait: 0, rate: sync?.dur > 0 ? A.frames / sync.dur : fpsOf(M, A) * (name === 'hit' ? CHIBI_TIME.hitRate : 1) });
return true;
}
function hit(u) { const a = states.get(u?.uid); if (!a || !a.ev || a.k >= a.keys.length) return; a.f = Math.max(a.f, a.keys[a.k]); a.k = a.keys.length; a.ev = false; a.wait = 0; }
function update(u, dt) {
if (linger.size) sweep();
if (!has(u) || !(dt > 0) || stOf(u).pin) return; const M = sheets[u.id], a = stOf(u), A = M.actions[a.name], fps = fpsOf(M, A), last = a.keys.length ? a.keys[a.keys.length - 1] : -1;
a.t += dt;
if (a.queue && a.t >= a.queue.at) { const q = a.queue, over = a.t - q.at; play(u, q.name, q.sync); if (over > 0) update(u, over); return; }
if (a.times.length) {
while (a.k < a.keys.length && a.t >= a.times[a.k]) a.k++;
if (a.k < a.keys.length) { const t0 = a.k ? a.times[a.k - 1] : 0, f0 = a.k ? a.keys[a.k - 1] : 0; a.f = f0 + (a.keys[a.k] - f0) * Math.min(1, (a.t - t0) / Math.max(1e-3, a.times[a.k] - t0)); return; }
a.f = last + (a.t - a.times[a.times.length - 1]) * Math.max(fps, (A.frames - last) / CHIBI_TIME.tail);
} else if (a.ev && a.k < a.keys.length) {
const stop = a.keys[a.k] - 0.5; a.f = Math.min(stop, a.f + dt * fps); if (a.f >= stop) { a.wait += dt; if (a.wait > CHIBI_TIME.ultWait) a.ev = false; }
return;
} else a.f += dt * (last >= 0 && a.f >= last ? Math.max(fps, (A.frames - last) / CHIBI_TIME.tail) : a.rate || fps);
if (a.f >= A.frames) { if (loopOf(a.name, A)) a.f %= A.frames; else if (holdOf(a.name, A)) a.f = A.frames - 1; else toIdle(a, M); }
}
function draw(G, u, x, y, h, { flip = false, alpha = 1, flash = 0, lean = 0, scale = 1, first = false, breathe = 1, tint = null } = {}) {
if (!has(u)) return false;
const M = sheets[u.id], a = first ? null : stOf(u);
let A = a ? M.actions[a.name] : M.actions.idle, i = a ? Math.floor(a.f) : 0;
if (!A.im) { A = M.actions.idle; i = 0; }
i = Math.max(0, Math.min(A.frames - 1, i));
const [fw, fh] = A.frame, k = (h * scale) / M.figH, c = A.sc ?? 1, sx = (i % A.cols) * fw * c, sy = Math.floor(i / A.cols) * fh * c, dx = -A.anchor[0] * k, dy = -A.anchor[1] * k;
const im = tint ? tint(A.im) : A.im;
G.save(); G.translate(x, y); if (lean) G.rotate(lean); if (breathe !== 1) G.scale(1, breathe); if (flip !== ((A.faces ?? M.faces) === 'left')) G.scale(-1, 1); G.globalAlpha = alpha;
G.drawImage(im, sx, sy, fw * c, fh * c, dx, dy, fw * k, fh * k);
if (flash > 0.05) { G.globalCompositeOperation = 'lighter'; G.globalAlpha = alpha * flash * 0.6; G.drawImage(im, sx, sy, fw * c, fh * c, dx, dy, fw * k, fh * k); }
G.restore(); return true;
}
function memory() { let b = 0; const o = {}, seen = new Set(); for (const [id, M] of Object.entries(sheets)) for (const n of acts(M)) { const im = M.actions[n].im; if (im && !seen.has(im)) { seen.add(im); const x = im.width * im.height * 4; b += x; o[`${id}/${n}`] = Math.round(x / 104857.6) / 10; } } return { mb: Math.round(b / 104857.6) / 10, list: o }; }
return {
load, release, releaseAll: () => release([]), has, sheets, missing, play, hit, update, draw, memory, rehalve,
reset() { states.clear(); },
current: (u) => (has(u) ? stOf(u).name : null),
frame: (u) => (has(u) ? { name: stOf(u).name, f: stOf(u).f, k: stOf(u).k } : null),
forget(u) { const a = states.get(u.uid); states.delete(u.uid); const M = sheets[u.id]; if (a && M) free(a, M); },
only(keepIds) { for (const [id, M] of Object.entries(sheets)) if (!keepIds.includes(id)) { for (const n of acts(M)) { drop(M.actions[n]); M.actions[n].blob = null; } delete sheets[id]; } },
pose(u, name, f = 0) { if (!has(u)) return false; if (name == null) { stOf(u).pin = false; return true; } if (!play(u, name)) return false; const a = stOf(u); a.f = f; a.pin = true; return true; },
downDone: (u) => { if (!has(u)) return true; const a = stOf(u), A = sheets[u.id].actions.down; return a.name === 'down' && a.f >= A.frames - 1; },
};
}

//# sourceURL=src/formation/chibi.js