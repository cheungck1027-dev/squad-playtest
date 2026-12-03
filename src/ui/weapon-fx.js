const TAU = Math.PI * 2;
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a))})`;
function crescent(g, s, c, c2, flame, t) {
const R = s, r2 = s * 0.78;
for (const [w, col, a] of [[1.0, c2, 0.35], [0.7, c, 0.85], [0.35, '255,255,255', 0.95]]) {
g.fillStyle = rgba(col, a); g.beginPath();
g.arc(-R * 0.35, 0, R * (0.75 + w * 0.25), -1.15, 1.15);
g.arc(-R * 0.35 - R * 0.28 * w, 0, r2 * (0.75 + w * 0.25), 1.05, -1.05, true);
g.closePath(); g.fill();
}
if (flame) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, f = 0.5 + 0.5 * Math.sin(t * 30 + i * 2); g.fillStyle = rgba(c2, 0.55 * f); g.beginPath(); g.arc(-R * 0.35 + Math.cos(a) * R * 1.02 - R * 0.25 * f, Math.sin(a) * R * 1.02, R * 0.16 * (0.6 + f * 0.6), 0, TAU); g.fill(); }
}
function trail(g, len, width, col) {
const gr = g.createLinearGradient(-len, 0, 0, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(1, rgba(col, 0.7));
g.fillStyle = gr; g.beginPath(); g.moveTo(-len, 0); g.lineTo(0, -width / 2); g.lineTo(0, width / 2); g.closePath(); g.fill();
}
export function drawShot(g, look, x, y, ang, s, t = 0) {
if (!look) return;
const { fx, c, c2 } = look;
g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
if (fx === 'crescent') { trail(g, s * 2.2, s * 0.9, c); crescent(g, s, c, c2, false, t); }
else if (fx === 'flame') { trail(g, s * 1.6, s * 1.2, c2); crescent(g, s * 1.2, c, c2, true, t); }
else if (fx === 'ring') {
for (let i = 1; i <= 2; i++) { g.strokeStyle = rgba(c, 0.5 / i); g.lineWidth = s * 0.14; g.beginPath(); g.arc(-s * 0.9 * i, 0, s * (0.6 + i * 0.25), -0.9, 0.9); g.stroke(); }
g.rotate(-ang); g.scale(1, 0.55); const spin = t * 18;
g.strokeStyle = rgba(c2, 0.95); g.lineWidth = s * 0.22; g.beginPath(); g.arc(0, 0, s * 0.62, 0, TAU); g.stroke();
g.strokeStyle = rgba('255,255,255', 0.9); g.lineWidth = s * 0.08; g.beginPath(); g.arc(0, 0, s * 0.62, spin, spin + 2); g.stroke();
g.fillStyle = rgba(c2, 0.95); for (let i = 0; i < 4; i++) { const a = spin + i * TAU / 4; g.save(); g.translate(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(0, -s * 0.34); g.lineTo(s * 0.12, 0); g.lineTo(0, s * 0.1); g.closePath(); g.fill(); g.restore(); }
g.fillStyle = rgba(c, 0.35); g.beginPath(); g.arc(0, 0, s * 0.9, 0, TAU); g.fill();
} else if (fx === 'soulfire') {
for (let i = 1; i <= 4; i++) { const f = 0.6 + 0.4 * Math.sin(t * 25 + i * 1.7); g.fillStyle = rgba(c, 0.4 / i * f + 0.08); g.beginPath(); g.arc(-s * 0.7 * i, Math.sin(t * 20 + i) * s * 0.18, s * (0.55 - i * 0.09), 0, TAU); g.fill(); }
const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.1); gr.addColorStop(0, rgba('255,255,255', 1)); gr.addColorStop(0.35, rgba(c2, 0.95)); gr.addColorStop(0.7, rgba(c, 0.7)); gr.addColorStop(1, rgba(c, 0));
g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * 1.1, 0, TAU); g.fill();
g.fillStyle = rgba(c, 0.8); g.beginPath(); g.moveTo(s * 0.5, 0); g.quadraticCurveTo(-s * 0.2, -s * (0.9 + 0.2 * Math.sin(t * 30)), -s * 0.6, -s * 0.2); g.quadraticCurveTo(-s * 0.2, 0, s * 0.5, 0); g.fill();
} else if (fx === 'arrow') {
trail(g, s * 4, s * 0.7, c);
g.strokeStyle = rgba(c2, 0.95); g.lineWidth = s * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 2.2, 0); g.lineTo(s * 0.4, 0); g.stroke();
g.fillStyle = rgba('255,255,255', 0.98); g.beginPath(); g.moveTo(s * 1.1, 0); g.lineTo(s * 0.3, -s * 0.38); g.lineTo(s * 0.45, 0); g.lineTo(s * 0.3, s * 0.38); g.closePath(); g.fill();
g.strokeStyle = rgba(c2, 0.9); g.lineWidth = s * 0.1; g.stroke();
for (let i = 0; i < 3; i++) { const px = -s * (1.2 + i * 0.9), py = Math.sin(t * 17 + i * 2.1) * s * 0.4, r = s * 0.16; g.fillStyle = rgba(c2, 0.8 - i * 0.2); g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r * 0.6, py); g.lineTo(px, py + r); g.lineTo(px - r * 0.6, py); g.closePath(); g.fill(); }
} else if (fx === 'star') {
g.rotate(-ang); const spin = t * 6;
const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.2); gr.addColorStop(0, rgba(c2, 0.7)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * 1.2, 0, TAU); g.fill();
g.rotate(spin); g.fillStyle = rgba(c, 0.95); g.beginPath();
for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? s * 0.22 : s * 0.75; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
g.closePath(); g.fill(); g.fillStyle = rgba('255,255,255', 0.95); g.beginPath(); g.arc(0, 0, s * 0.18, 0, TAU); g.fill();
for (let i = 0; i < 2; i++) { const a = -spin * 2 + i * Math.PI; g.fillStyle = rgba(c2, 0.9); g.beginPath(); g.arc(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95, s * 0.13, 0, TAU); g.fill(); }
}
g.restore();
}
export function drawCast(g, look, x, y, ang, s, k) {
if (!look) return;
const { fx, c, c2 } = look, a = 1 - k;
g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
if (fx === 'crescent' || fx === 'flame' || fx === 'slash' || fx === 'lance') {
g.rotate(ang); g.strokeStyle = rgba(fx === 'flame' ? c : c2, a); g.lineWidth = s * (fx === 'flame' ? 0.4 : 0.22) * a + 1;
g.beginPath(); g.arc(-s * 0.4, 0, s * (0.9 + k * 0.4), -1.2 + k * 0.8, 1.0 + k * 0.8); g.stroke();
g.strokeStyle = rgba(fx === 'flame' ? c2 : c, a * 0.9); g.lineWidth = s * 0.1 + 1; g.stroke();
} else if (fx === 'ring') {
for (let i = 0; i < 2; i++) { const r = s * (0.4 + k * 1.2 + i * 0.35); g.strokeStyle = rgba(i ? c2 : c, a * (1 - i * 0.4)); g.lineWidth = s * 0.14 * a + 1; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
} else if (fx === 'soulfire') {
const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * (0.8 + k)); gr.addColorStop(0, rgba(c2, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * (0.8 + k), 0, TAU); g.fill();
} else if (fx === 'arrow') {
g.rotate(ang); g.scale(0.45, 1); g.strokeStyle = rgba(c2, a); g.lineWidth = s * 0.16 + 1; g.beginPath(); g.arc(0, 0, s * (0.5 + k * 0.8), 0, TAU); g.stroke();
} else if (fx === 'star') {
g.rotate(k * 2); g.strokeStyle = rgba(c2, a); g.lineWidth = s * 0.1 + 1; g.beginPath(); for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2; g.moveTo(0, 0); g.lineTo(Math.cos(b) * s * (0.6 + k), Math.sin(b) * s * (0.6 + k)); } g.stroke();
g.strokeStyle = rgba(c, a * 0.8); g.beginPath(); g.arc(0, 0, s * (0.35 + k * 0.6), 0, TAU); g.stroke();
}
g.restore();
}

//# sourceURL=src/ui/weapon-fx.js