import { WEAPON_LOOK as LOOK } from '@ns/src/data/weapon-look.js';
import { drawCast, drawShot } from '@ns/src/ui/weapon-fx.js';
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const drawP = (c, max, fn, extra = {}) => c.FX.raw({ kind: 'draw', max, fn, ...extra });
const spr = (c, g, name, x, y, w, h, a, rot = 0, flip = false) => c.FX.sprite(g, name, x, y, w, h, a, rot, flip);
function impactFlash(c, x, y, r) { c.FX.flash(x, y, r, '255,246,220', 0.22); c.FX.push(x, y, 0.07, 0.3); }
const centerOf = (c, list) => { if (!list.length) return null; const b = list.map((u) => c.body(u)); return { x: b.reduce((s, p) => s + p.x, 0) / b.length, y: b.reduce((s, p) => s + p.y, 0) / b.length }; };
export const ULT_FX = {
fan: {
cast(c, u) { const b = c.body(u); c.FX.ring(b.x, b.y + b.h * 0.45, c.geo().colW * 1.6, '120,225,255', { max: 0.5, width: 5 }); if (c.arcOk?.(u) !== false) drawP(c, 0.35, (g, k) => drawCast(g, LOOK.falcon, b.x, b.y, k * TAU, b.h * 0.55, k)); },
impact(c, u, hits) {
const m = c.tip(u), d = c.dir(u), reach = c.W * 0.62, s = c.geo().colW * 0.42;
for (let i = 0; i < 9; i++) { const a = -0.55 + i / 8 * 1.1, delay = i * 0.03, ang = d > 0 ? a : Math.PI - a;
drawP(c, 0.32 + delay, (g, k, p) => { const q = (p.life - delay) / 0.32; if (q < 0 || q > 1) return; drawShot(g, LOOK.falcon, m.x + Math.cos(ang) * reach * q, m.y + Math.sin(ang) * reach * 0.6 * q, ang, s * (1 + q * 0.3), p.life); }); }
drawP(c, 0.35, (g, k) => { g.save(); g.translate(m.x, m.y); g.scale(d, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, reach * 1.2); gr.addColorStop(0, `rgba(150,230,255,${0.6 * (1 - k)})`); gr.addColorStop(1, 'rgba(120,225,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, reach * 1.2 * (0.5 + k * 0.5), -0.55, 0.55); g.closePath(); g.fill(); g.restore(); });
for (const t of hits) { const b = c.body(t); drawP(c, 0.4, (g, k) => { if (!spr(c, g, 'slash-x-gold', b.x, b.y, b.h * 1.0, b.h * 1.0, 1 - k)) c.FX.flash(b.x, b.y, b.h * 0.5, '255,214,120', 0.01); }); c.FX.sparks(b.x, b.y, d, { n: 8, color: '150,230,255' }); }
const ctr = centerOf(c, hits); if (ctr) impactFlash(c, ctr.x, ctr.y, c.W * 0.3);
},
},
rain: {
cast(c, u) { const b = c.body(u); c.FX.flash(b.x, b.y, b.h * 0.9, '255,140,190', 0.3); for (let i = 0; i < 3; i++) setTimeout(() => c.FX.ring(b.x, b.y, b.h * (0.6 + i * 0.35), i % 2 ? '255,214,120' : '255,140,185', { max: 0.45, width: 4 }), i * 90); },
impact(c, u, hits) {
const m = c.tip(u), s = c.geo().colW * 0.2;
for (const t of hits) { const b = c.body(t);
for (let i = 0; i < 3; i++) { const delay = i * 0.04, x1 = b.x + rnd(-24, 24), y1 = b.y + rnd(-24, 24); drawP(c, 0.18 + delay, (g, k, p) => { const q = (p.life - delay) / 0.18; if (q < 0 || q > 1) return; drawShot(g, LOOK.suzu, m.x + (x1 - m.x) * q, m.y + (y1 - m.y) * q, Math.atan2(y1 - m.y, x1 - m.x), s, p.life); }); }
setTimeout(() => { c.FX.ring(b.x, b.y, b.h * 0.45, '255,150,200', { max: 0.3, width: 3 }); c.FX.stars(b.x, b.y, { color: '255,214,120', r: 22, n: 6 }); }, 180);
}
},
},
dash: {
cast(c) { c.FX.darken(0.55, 0.45); },
impact(c, u, hits) {
const ctr = centerOf(c, hits) ?? c.body(u), w = c.W * 0.78, d = c.dir(u);
drawP(c, 0.42, (g, k) => {
const a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
if (!spr(c, g, 'slash-teal', ctr.x, ctr.y, w, w, a, 0.2, d < 0)) {
g.save(); g.translate(ctr.x, ctr.y); g.scale(d, 0.55); g.globalCompositeOperation = 'lighter';
for (const [lw, col] of [[22, '60,230,200'], [9, '230,255,250']]) { g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = lw * (1 - k * 0.5); g.beginPath(); g.arc(-w * 0.15, 0, w * 0.45, -1.2 + k * 0.4, 1.1 + k * 0.4); g.stroke(); }
g.restore();
}
});
for (const t of hits) {
const b = c.body(t);
drawP(c, 0.5, (g, k) => { const a = k < 0.6 ? 1 : (1 - k) / 0.4; if (!spr(c, g, 'slash-x-gold', b.x, b.y, b.h * 1.1, b.h * 1.1, a)) { g.strokeStyle = `rgba(230,255,250,${a})`; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x - b.h * 0.35, b.y - b.h * 0.35); g.lineTo(b.x + b.h * 0.35, b.y + b.h * 0.35); g.moveTo(b.x + b.h * 0.35, b.y - b.h * 0.35); g.lineTo(b.x - b.h * 0.35, b.y + b.h * 0.35); g.stroke(); } });
setTimeout(() => c.FX.explode(b.x, b.y, b.h * 0.45, { color: '120,240,220', ring: '200,255,245', smoke: false, n: 8 }), 220);
}
impactFlash(c, ctr.x, ctr.y, c.W * 0.35);
},
},
aegis: {
cast(c, u) { const b = c.body(u), y = b.y + b.h * 0.45; for (let i = 0; i < 3; i++) setTimeout(() => c.FX.ring(b.x, y, c.W * (0.35 + i * 0.12), '120,170,255', { max: 0.55, width: 6 - i, sq: 0.4 }), i * 90); c.FX.shake(c.geo().colW * 0.1, 0.25); c.FX.sparks(b.x, y, 1, { n: 8, color: '180,210,255' }); c.FX.sparks(b.x, y, -1, { n: 8, color: '180,210,255' }); },
impact(c, u, hits, mates) { for (const m of mates) { const b = c.body(m); c.FX.flash(b.x, b.y, b.h * 0.7, '140,190,255', 0.3); drawP(c, 0.6, (g, k) => { spr(c, g, 'shield-hex', b.x, b.y + b.h * 0.05, b.h * 1.3, b.h * 1.3, 1 - k * 0.7) || c.FX.ring(b.x, b.y, b.h * 0.6, '140,190,255', { max: 0.01 }); }); } },
},
bombard: {
cast(c, u) {
const m = c.tip(u), L = LOOK.akari; c.FX.flash(m.x, m.y, 40, L.c2, 0.3);
const G = c.geo();
for (let i = 0; i < 14; i++) { const gx = rnd(2.6, 5.6), gy = rnd(-0.3, 4.3), p = c.proj(gx, gy), delay = 0.1 + i * 0.04;
drawP(c, 0.5 + delay, (g, k, pp) => { const t = (pp.life - delay) / 0.5; if (t < 0 || t > 1) return; const x = m.x + (p.x - m.x) * t, y = m.y + (p.y - m.y) * t - Math.sin(t * Math.PI) * G.colW * 2.2, vy = (p.y - m.y) - Math.cos(t * Math.PI) * Math.PI * G.colW * 2.2; drawShot(g, L, x, y, Math.atan2(vy, p.x - m.x), G.colW * 0.17, pp.life); });
setTimeout(() => c.FX.explode(p.x, p.y - 10, G.colW * 0.5, { n: 6, color: L.c, ring: L.c2, smoke: false }), (0.5 + delay) * 1000); }
},
impact(c, u, hits) {
const L = LOOK.akari;
for (const t of hits) { const b = c.body(t), y = b.y + b.h * 0.45; c.FX.explode(b.x, b.y, b.h * 0.5, { color: L.c, ring: L.c2, smoke: false, n: 10 }); c.FX.rise(b.x, b.y, b.h * 0.3, { n: 6, color: L.c2, h: 50 }); c.FX.ring(b.x, y, c.geo().colW * 0.8, '140,200,255', { max: 3, width: 2, sq: 0.4, fill: true, grow: false }); }
c.FX.shake(c.geo().colW * 0.12, 0.3); const ctr = centerOf(c, hits); if (ctr) c.FX.push(ctr.x, ctr.y, 0.06, 0.3);
},
},
pierce: {
cast(c, u) { const m = c.tip(u); drawP(c, 0.32, (g, k) => { const r = 6 + k * 26, gr = g.createRadialGradient(m.x, m.y, 0, m.x, m.y, r); gr.addColorStop(0, 'rgba(240,252,255,1)'); gr.addColorStop(0.5, 'rgba(190,240,255,.8)'); gr.addColorStop(1, 'rgba(165,120,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(m.x, m.y, r, 0, TAU); g.fill(); }); c.FX.rise(m.x, m.y, 20, { n: 8, color: '190,240,255', h: 40 }); },
impact(c, u, hits) {
const m = c.tip(u), d = c.dir(u), y = c.body(hits[0] ?? u).y, x1 = d > 0 ? c.W + 40 : -40, ang = Math.atan2(y - m.y, x1 - m.x);
drawP(c, 0.6, (g, k) => {
const a = k < 0.5 ? 1 : (1 - k) / 0.5, th = c.geo().colW * 0.8 * (k < 0.1 ? k / 0.1 : 1), q = Math.min(1, k / 0.25);
g.save(); g.globalCompositeOperation = 'lighter';
for (const [w, col] of [[th, '150,100,255'], [th * 0.45, '190,240,255'], [th * 0.12, '255,255,255']]) { g.strokeStyle = `rgba(${col},${a * 0.85})`; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x + (x1 - m.x) * q, m.y + (y - m.y) * q); g.stroke(); }
g.restore();
if (q < 1) drawShot(g, LOOK.gen, m.x + (x1 - m.x) * q, m.y + (y - m.y) * q, ang, c.geo().colW * 0.55, k);
});
for (const t of hits) { const b = c.body(t); c.FX.sparks(b.x, b.y, d, { n: 10, color: '190,240,255', speed: 320 }); c.FX.flash(b.x, b.y, b.h * 0.6, '200,170,255', 0.2); }
c.FX.shake(c.geo().colW * 0.14, 0.3); impactFlash(c, (m.x + x1) / 2, y, c.W * 0.25);
},
},
mend: {
cast(c, u) { const b = c.body(u); c.FX.flash(b.x, b.y - b.h * 0.3, b.h, '170,255,200', 0.35); c.FX.rise(b.x, b.y, b.h * 0.4, { n: 14, color: '170,255,200', h: 90 }); drawP(c, 0.6, (g, k) => drawCast(g, LOOK.hotaru, b.x, b.y - b.h * 0.55, 0, b.h * 0.4, k)); },
impact(c, u, hits, mates) {
for (const m of mates) {
const b = c.body(m);
drawP(c, 0.9, (g, k) => { const a = k < 0.2 ? k / 0.2 : (1 - k) / 0.8;
if (!spr(c, g, 'pillar-heal', b.x, b.y - b.h * 0.05, b.h * 1.2, b.h * 1.5, a)) { const gr = g.createLinearGradient(0, b.y - b.h, 0, b.y + b.h * 0.5); gr.addColorStop(0, 'rgba(160,255,200,0)'); gr.addColorStop(0.7, `rgba(160,255,200,${0.5 * a})`); gr.addColorStop(1, 'rgba(160,255,200,0)'); g.fillStyle = gr; g.fillRect(b.x - b.h * 0.22, b.y - b.h, b.h * 0.44, b.h * 1.5); }
spr(c, g, 'swirl-heal', b.x, b.y, b.h * 1.3, b.h * 0.9, a * 0.9, k * 3); });
c.FX.rise(b.x, b.y + b.h * 0.3, b.h * 0.3, { n: 8, color: '170,255,200', h: 70 });
}
},
},
front: {
cast(c, u) { const b = c.body(u); c.FX.raw({ kind: 'smoke', x: b.x, y: b.y + b.h * 0.45, vx: 0, vy: -10, max: 0.6, r: b.h * 0.4 }); },
impact(c, u, hits) {
const b = c.body(u), d = c.dir(u), G = c.geo();
for (let j = 0; j < 2; j++) { const delay = j * 0.08, sgn = j ? -1 : 1; drawP(c, 0.35 + delay, (g, k, p) => { const q = (p.life - delay) / 0.35; if (q < 0 || q > 1) return; g.save(); g.globalAlpha = 1 - q * 0.6; drawShot(g, LOOK.homura, b.x + d * G.colW * (0.6 + q * 3.2), b.y + sgn * G.colW * 0.25, d > 0 ? sgn * 0.25 : Math.PI - sgn * 0.25, G.colW * (0.7 + q * 0.4), p.life); g.restore(); }); }
for (let i = 0; i < 12; i++) { const dist = G.colW * (0.8 + (i % 4) * 0.8), a = rnd(-0.5, 0.5), x = b.x + d * Math.cos(a) * dist * 1.3, y = b.y + b.h * 0.3 + Math.sin(a) * dist * 0.5;
setTimeout(() => { c.FX.explode(x, y, G.colW * rnd(0.7, 1.1), { color: '255,110,40', ring: '255,160,80', n: 8 }); drawP(c, 0.5, (g, k) => { spr(c, g, 'explosion-fire', x, y - 10, G.colW * 1.6, G.colW * 1.6, 1 - k); }); c.FX.ring(x, y + 10, G.colW * 0.5, '40,20,10', { max: 2.5, width: 1, sq: 0.4, fill: true, grow: false }); }, 120 + i * 35); }
drawP(c, 0.4, (g, k) => { g.save(); g.translate(b.x, b.y + b.h * 0.2); g.scale(d, 0.6); const R = G.colW * 4.8, gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, `rgba(255,230,150,${0.9 * (1 - k)})`); gr.addColorStop(0.6, `rgba(255,110,30,${0.6 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * (0.4 + k * 0.6), -0.6, 0.6); g.closePath(); g.fill(); g.restore(); });
c.FX.shake(G.colW * 0.2, 0.35); impactFlash(c, b.x + d * G.colW * 1.5, b.y, c.W * 0.3);
},
},
dawn: {
cast(c, u) { const b = c.body(u); c.FX.flash(b.x, b.y - b.h * 0.3, b.h, '255,226,150', 0.32); c.FX.ring(b.x, b.y + b.h * 0.45, c.geo().colW * 1.4, '255,214,120', { max: 0.5, width: 4, sq: 0.4 }); c.FX.rise(b.x, b.y, b.h * 0.4, { n: 12, color: '255,226,150', h: 90 }); },
impact(c, u, hits, mates, e) {
const n = e?.n ?? 0, H = c.H;
for (const t of hits) {
const b = c.body(t), w = b.h * (0.55 - n * 0.06), foot = b.y + b.h * 0.45;
drawP(c, 0.55, (g, k) => {
const a = k < 0.12 ? k / 0.12 : (1 - k) / 0.88, top = Math.min(-20, b.y - H), ww = w * (1 - k * 0.35);
g.save(); g.globalCompositeOperation = 'lighter';
for (const [f, col, al] of [[1, '255,186,80', 0.4], [0.42, '255,226,160', 0.5], [0.12, '255,250,235', 0.7]]) { const gr = g.createLinearGradient(0, top, 0, foot); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.55, `rgba(${col},${al * a * 0.7})`); gr.addColorStop(1, `rgba(${col},${al * a})`); g.fillStyle = gr; g.fillRect(b.x - ww * f / 2, top, ww * f, foot - top); }
g.restore();
});
c.FX.ring(b.x, foot, b.h * 0.55, '255,214,120', { max: 0.45, width: 3, sq: 0.4 }); c.FX.stars(b.x, b.y, { color: '255,232,160', r: 18, n: 6 });
if (!n) c.FX.sparks(b.x, b.y, 1, { n: 6, color: '255,250,230' }), c.FX.sparks(b.x, b.y, -1, { n: 6, color: '255,250,230' });
}
if (!n) for (const m of mates) { const b = c.body(m); c.FX.flash(b.x, b.y, b.h * 0.6, '255,214,120', 0.28); c.FX.rise(b.x, b.y + b.h * 0.3, b.h * 0.25, { n: 5, color: '255,226,150', h: 60 }); }
const ctr = centerOf(c, hits); if (ctr && n >= 2) { impactFlash(c, ctr.x, ctr.y, c.W * 0.32); c.FX.shake(c.geo().colW * 0.14, 0.3); }
},
},
execute: {
cast(c, u) { const b = c.body(u); c.FX.darken(0.4, 0.35); c.FX.flash(b.x, b.y, b.h * 0.8, '150,110,230', 0.3); c.FX.raw({ kind: 'smoke', x: b.x, y: b.y + b.h * 0.4, vx: 0, vy: -12, max: 0.5, r: b.h * 0.35 }); },
impact(c, u, hits, mates, e) {
const n = e?.n ?? 0, me = c.body(u), rot = [0.55, -0.55, 0.05][n % 3];
for (const t of hits) {
const b = c.body(t), from = Math.sign(b.x - me.x) || c.dir(u) || 1, side = (n === 1 ? -1 : 1) * from, sx = b.x - side * c.geo().colW * 1.6,  sy = b.y - b.h * (0.3 - n * 0.25), len = b.h * 1.5;
drawP(c, 0.28, (g, k) => { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const q = Math.min(1, k / 0.5), x = sx + (b.x - sx) * q, y = sy + (b.y - sy) * q; for (const [lw, col] of [[b.h * 0.22, '110,70,190'], [b.h * 0.07, '235,220,255']]) { const gr = g.createLinearGradient(sx, sy, x, y); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${0.7 * (1 - k)})`); g.strokeStyle = gr; g.lineWidth = lw; g.beginPath(); g.moveTo(sx, sy); g.lineTo(x, y); g.stroke(); } g.restore(); });
drawP(c, 0.42, (g, k) => {
const a = k < 0.2 ? 1 : (1 - k) / 0.8;
if (spr(c, g, 'slash-violet', b.x, b.y, len, len, a, rot, from < 0)) return;
g.save(); g.translate(b.x, b.y); g.rotate(rot); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
for (const [lw, col] of [[11, '140,90,230'], [4, '240,228,255']]) { g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = lw * (1 - k * 0.5); g.beginPath(); g.moveTo(-len / 2 * (0.4 + k * 0.6), 0); g.lineTo(len / 2 * (0.4 + k * 0.6), 0); g.stroke(); }
g.restore();
});
c.FX.sparks(b.x, b.y, side, { n: 8, color: '205,184,255' }); c.FX.flash(b.x, b.y, b.h * 0.45, '170,130,255', 0.2);
if (n >= 2) { impactFlash(c, b.x, b.y, c.W * 0.28); c.FX.shake(c.geo().colW * 0.14, 0.3); }
}
if (!hits.length && me) c.FX.flash(me.x, me.y, me.h * 0.5, '170,130,255', 0.2);
},
},
};
export const ENEMY_FX = {
boom(c, u) { const b = c.body(u), y = b.y + b.h * 0.4, G = c.geo(); c.FX.explode(b.x, b.y, G.colW * 0.9, { color: '255,80,50', ring: '255,60,60', n: 14 }); c.FX.ring(b.x, y, G.colW * 1.8, '255,70,70', { max: 0.5, width: 6, sq: 0.45 }); c.FX.shake(G.colW * 0.1, 0.2); },
summon(c, by, x, y) {
const p = c.proj(x, y), G = c.geo();
drawP(c, 0.9, (g, k) => { const a = k < 0.2 ? k / 0.2 : (1 - k) / 0.8; if (!spr(c, g, 'circle-summon', p.x, p.y, G.colW * 1.5, G.colW * 0.75, a)) c.FX.ring(p.x, p.y, G.colW * 0.6, '255,80,80', { max: 0.01 }); });
if (by) { const b = c.body(by); c.FX.flash(b.x, b.y - b.h * 0.3, b.h * 0.9, '120,255,230', 0.5); }
c.FX.rise(p.x, p.y, G.colW * 0.3, { n: 8, color: '255,120,120', h: 60 });
},
charge(c, u) { const b = c.body(u); for (let i = 0; i < 5; i++) c.FX.raw({ kind: 'smoke', x: b.x - c.dir(u) * i * 14, y: b.y + b.h * 0.45, vx: -c.dir(u) * 20, vy: -15, max: 0.6, r: b.h * 0.25 }); },
};

//# sourceURL=src/formation/ults.js