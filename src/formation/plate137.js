import { PLATE137 as P, plateAt, platePlace, plateTimes } from '@ns/src/formation/hud133.js';
const FONT = '"PG Serif","Noto Serif TC","Songti TC",serif';
export function createPlate(V) {
let cur = null, last = null, seq = 0;
function show(uid, text, color = '#F1D58E') {
if (!text) return false;
cur = { uid, text: String(text), color: /^\d/.test(color) ? `rgb(${color})` : color, t: 0, T: plateTimes(V.tier()), w: 0, box: null, id: ++seq, at: null };
return true;
}
function update(dt) { if (cur) { cur.t += dt; if (cur.t >= cur.T.total) { last = { ...cur, box: cur.box }; cur = null; } } }
function draw(g) {
if (!cur) return;
const a = plateAt(cur.t, cur.T), at = V.where(cur.uid) ?? cur.at; if (!a || !at) return; cur.at = at;
const z = V.z(), fs = P.font * z, h = P.h * z, gem = P.gem * z, cut = P.cut * z, tip = P.tip * z;
g.save(); g.font = `700 ${fs.toFixed(1)}px ${FONT}`;
if (!cur.w) cur.w = Math.ceil(g.measureText(cur.text).width);
const w = P.padX * z * 2 + gem + P.gap * z + cur.w, ar = V.area();
cur.avoid ??= [];
for (const n of V.numbers?.() ?? []) {
if (n.alpha > .3 && !cur.avoid.some(a => a.seq === n.seq)) cur.avoid.push({ seq:n.seq, l:n.l, r:n.r, b:n.b, t:n.t - 28*z });
}
const args = { cx: at.x, top: at.top - P.lift * z, w, h, area: { l: ar.l + P.edge * z, t: ar.t, r: ar.r - P.edge * z, b: ar.b }, bars: V.bars(), tip };
let pos = platePlace(args);
if (cur.avoid.length && cur.avoid.some(n => pos.x < n.r && pos.x + w > n.l && pos.y < n.b && pos.y + h + tip > n.t)) {
const other = platePlace({ ...args, bars: args.bars.concat(cur.avoid) });
if (!other.hit) pos = other;
}
cur.box = { l: pos.x, t: pos.y, r: pos.x + w, b: pos.y + h + tip, hit: pos.hit, alpha: a.alpha, scale: a.scale, fs, text: cur.text, uid: cur.uid, id: cur.id, age: cur.t };
const ox = pos.tipX, oy = pos.y + h + tip;
g.translate(ox, oy); g.scale(a.scale, a.scale); g.translate(-ox, -oy); g.globalAlpha = a.alpha;
const x0 = pos.x, y0 = pos.y, x1 = x0 + w, y1 = y0 + h;
const path = (d) => { g.beginPath(); g.moveTo(x0 + cut + d, y0 + d); g.lineTo(x1 - d, y0 + d); g.lineTo(x1 - d, y1 - cut - d); g.lineTo(x1 - cut - d, y1 - d); g.lineTo(x0 + d, y1 - d); g.lineTo(x0 + d, y0 + cut + d); g.closePath(); };
g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6 * z; g.shadowOffsetY = 2 * z;
path(0); const bg = g.createLinearGradient(0, y0, 0, y1); bg.addColorStop(0, 'rgba(38,32,42,.96)'); bg.addColorStop(1, 'rgba(14,12,20,.96)'); g.fillStyle = bg; g.fill();
g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
{ const ga = g.globalAlpha; path(0); g.globalAlpha = ga * 0.30; g.fillStyle = cur.color; g.fill(); const fd = g.createLinearGradient(x0, 0, x1, 0); fd.addColorStop(0, 'rgba(14,12,20,0)'); fd.addColorStop(1, 'rgba(14,12,20,.9)'); g.globalAlpha = ga; g.fillStyle = fd; g.fill(); }
g.beginPath(); g.moveTo(pos.tipX - tip, y1 - 0.5); g.lineTo(pos.tipX, y1 + tip); g.lineTo(pos.tipX + tip, y1 - 0.5); g.closePath(); g.fillStyle = 'rgba(14,12,20,.96)'; g.fill();
const gold = g.createLinearGradient(x0, y0, x1, y1); gold.addColorStop(0, '#F4E2B0'); gold.addColorStop(0.5, '#C9A765'); gold.addColorStop(1, '#F1D9A0');
g.strokeStyle = gold; g.lineWidth = 1.5 * z; g.lineJoin = 'miter'; path(0.75 * z); g.stroke();
g.beginPath(); g.moveTo(pos.tipX - tip, y1); g.lineTo(pos.tipX, y1 + tip); g.lineTo(pos.tipX + tip, y1); g.stroke();
g.strokeStyle = 'rgba(201,167,101,.35)'; g.lineWidth = 1 * z; path(3 * z); g.stroke();
const gx = x0 + P.padX * z + gem / 2, gy = y0 + h / 2;
g.beginPath(); g.moveTo(gx, gy - gem * 0.62); g.lineTo(gx + gem * 0.62, gy); g.lineTo(gx, gy + gem * 0.62); g.lineTo(gx - gem * 0.62, gy); g.closePath(); g.fillStyle = cur.color; g.fill(); g.strokeStyle = 'rgba(255,250,235,.85)'; g.lineWidth = 1 * z; g.stroke();
g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#FFF6DE'; g.lineWidth = 3.5 * z; g.strokeStyle = 'rgba(8,6,12,.95)'; g.lineJoin = 'round';
const tx = gx + gem / 2 + P.gap * z; g.strokeText(cur.text, tx, gy + 0.5 * z); g.fillText(cur.text, tx, gy + 0.5 * z);
g.restore();
}
return {
show, update, draw,
clear() { cur = null; last = null; },
box: () => cur?.box ?? null,
state: () => (cur ? { uid: cur.uid, text: cur.text, t: +cur.t.toFixed(3), T: cur.T, id: cur.id, box: cur.box } : null),
last: () => (last ? { uid: last.uid, text: last.text, T: last.T, id: last.id } : null),
get seq() { return seq; },
};
}

//# sourceURL=src/formation/plate137.js