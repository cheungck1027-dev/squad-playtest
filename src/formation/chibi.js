export const CHIBI_ACTIONS = ['idle', 'attack', 'skill', 'ult', 'hit', 'down', 'win'];
const LOOP = new Set(['idle', 'win']), HOLD = new Set(['down']);
export function chibiManifestOk(M) {
if (!M || typeof M !== 'object' || !M.actions || !(M.figH > 0)) return null;
for (const n of CHIBI_ACTIONS) { const A = M.actions[n]; if (!A || !A.file || !(A.frames > 0) || !(A.cols > 0) || !Array.isArray(A.frame) || !Array.isArray(A.anchor)) return null; }
return M;
}
export function createChibi({ base = 'assets/chibi/', fetchJson = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null), loadImg } = {}) {
const sheets = {}, missing = new Set(), states = new Map();
async function load(ids) {
await Promise.all([...new Set(ids)].filter((id) => !sheets[id] && !missing.has(id)).map(async (id) => {
const M = chibiManifestOk(await fetchJson(`${base}${id}/manifest.json`));
if (!M) { missing.add(id); return; }
const ims = await Promise.all(CHIBI_ACTIONS.map((n) => loadImg(`${base}${id}/${M.actions[n].file}`)));
if (ims.some((im) => !im)) { missing.add(id); return; }
CHIBI_ACTIONS.forEach((n, i) => { M.actions[n].im = ims[i]; });
sheets[id] = M;
}));
}
const has = (u) => !!sheets[u?.id];
const stOf = (u) => { let a = states.get(u.uid); if (!a) states.set(u.uid, a = { name: 'idle', f: Math.random() * 4 }); return a; };
return {
load, has, sheets,
reset() { states.clear(); },
play(u, name) { if (!has(u) || !sheets[u.id].actions[name]) return false; const a = stOf(u); if (a.name === 'down') return true; a.name = name; a.f = 0; return true; },
current: (u) => (has(u) ? stOf(u).name : null),
downDone: (u) => { if (!has(u)) return true; const a = stOf(u), A = sheets[u.id].actions.down; return a.name === 'down' && a.f >= A.frames - 1; },
update(u, dt) {
if (!has(u)) return; const M = sheets[u.id], a = stOf(u), A = M.actions[a.name], fps = A.fps ?? M.fps ?? 12;
a.f += dt * fps;
if (a.f >= A.frames) { if (LOOP.has(a.name)) a.f %= A.frames; else if (HOLD.has(a.name)) a.f = A.frames - 1; else { a.name = 'idle'; a.f = 0; } }
},
draw(G, u, x, y, h, { flip = false, alpha = 1, flash = 0, lean = 0, scale = 1 } = {}) {
if (!has(u)) return false;
const M = sheets[u.id], a = stOf(u), A = M.actions[a.name], i = Math.max(0, Math.min(A.frames - 1, Math.floor(a.f))), [fw, fh] = A.frame, k = (h * scale) / M.figH;
const sx = (i % A.cols) * fw, sy = Math.floor(i / A.cols) * fh, dx = -A.anchor[0] * k, dy = -A.anchor[1] * k;
G.save(); G.translate(x, y); if (lean) G.rotate(lean); if (flip !== (M.faces === 'left')) G.scale(-1, 1); G.globalAlpha = alpha;
G.drawImage(A.im, sx, sy, fw, fh, dx, dy, fw * k, fh * k);
if (flash > 0.05) { G.globalCompositeOperation = 'lighter'; G.globalAlpha = alpha * flash * 0.6; G.drawImage(A.im, sx, sy, fw, fh, dx, dy, fw * k, fh * k); }
G.restore(); return true;
},
};
}

//# sourceURL=src/formation/chibi.js