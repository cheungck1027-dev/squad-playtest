export const STATUS_KINDS = ['shield', 'taunt', 'atkUp', 'haste', 'mark', 'stun', 'breach', 'weaken', 'slow', 'burn'];
export const STATUS_BUFF = { shield: true, taunt: true, atkUp: true, haste: true, mark: false, stun: false, breach: false, weaken: false, slow: false, burn: false };
export const STATUS_TINT = { mark: 'gold' };
export const STATUS_SIZE = 14;
export const STATUS_MAX = 2;
export function statusOf(u, t, shieldOn = true) {
const on = {
taunt: u.taunt > t, slow: !!(u.slow && u.slow.until > t), weaken: !!(u.weaken && u.weaken.until > t), breach: !!(u.breach && u.breach.until > t), stun: u.stun > t,
burn: !!u.burn, atkUp: !!(u.atkUp && u.atkUp.until > t), mark: !!(u.mark && u.mark.until > t), haste: !!(u.haste && u.haste.until > t), shield: !!(u.side === 'hero' && u.shield && u.shield.until !== Infinity && shieldOn),
};
return STATUS_KINDS.filter((k) => on[k]);
}
const GOLD = ['#FFF1C8', '#E2B65C'], RED = ['#FFC2DA', '#C2366E'];
const GLYPH = {
shield: (g) => { g.beginPath(); g.moveTo(7, 2.3); g.lineTo(11, 3.8); g.lineTo(10.6, 7.6); g.quadraticCurveTo(9.8, 10.4, 7, 11.9); g.quadraticCurveTo(4.2, 10.4, 3.4, 7.6); g.lineTo(3, 3.8); g.closePath(); g.fill(); },
taunt: (g) => { g.beginPath(); g.moveTo(7, 2); g.lineTo(11.5, 7); g.lineTo(7, 12); g.lineTo(2.5, 7); g.closePath(); g.fill(); g.fillStyle = '#1A1420'; g.fillRect(6.3, 4.4, 1.4, 3.8); g.fillRect(6.3, 9, 1.4, 1.4); },
atkUp: (g) => { g.beginPath(); g.moveTo(7, 2); g.lineTo(10.6, 6.2); g.lineTo(8.2, 6.2); g.lineTo(8.2, 12); g.lineTo(5.8, 12); g.lineTo(5.8, 6.2); g.lineTo(3.4, 6.2); g.closePath(); g.fill(); },
stun: (g) => { for (const [x, y, r] of [[4.4, 5, 1.9], [9.6, 4.6, 1.6], [7, 9.4, 2.1]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); } },
breach: (g) => { GLYPH.shield(g); g.strokeStyle = '#1A1420'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(7.6, 2.6); g.lineTo(6, 6.4); g.lineTo(8, 7.6); g.lineTo(6.4, 11.4); g.stroke(); },
weaken: (g) => { g.beginPath(); g.moveTo(7, 12); g.lineTo(10.6, 7.8); g.lineTo(8.2, 7.8); g.lineTo(8.2, 2); g.lineTo(5.8, 2); g.lineTo(5.8, 7.8); g.lineTo(3.4, 7.8); g.closePath(); g.fill(); },
slow: (g) => { g.lineWidth = 1.6; g.beginPath(); g.arc(7, 7, 4.6, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(7, 4.2); g.lineTo(7, 7.2); g.lineTo(9.2, 8.4); g.stroke(); },
mark: (g) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 2.3 : 5.6; g.lineTo(7 + Math.cos(a) * q, 7.4 + Math.sin(a) * q); } g.closePath(); g.fill(); },
haste: (g) => { for (const x of [2.6, 7]) { g.beginPath(); g.moveTo(x, 2.6); g.lineTo(x + 4.6, 7); g.lineTo(x, 11.4); g.lineTo(x + 1.9, 11.4); g.lineTo(x + 6.3, 7); g.lineTo(x + 1.9, 2.6); g.closePath(); g.fill(); } },
burn: (g) => { g.beginPath(); g.moveTo(7, 1.8); g.quadraticCurveTo(11.6, 6.4, 10.4, 9.4); g.quadraticCurveTo(9.4, 12.2, 7, 12.2); g.quadraticCurveTo(4.6, 12.2, 3.6, 9.6); g.quadraticCurveTo(3, 7, 5.4, 5.2); g.quadraticCurveTo(5.4, 7, 6.6, 7.6); g.quadraticCurveTo(6, 4.6, 7, 1.8); g.closePath(); g.fill(); },
};
const cache = new Map();
export function statusIcon(kind, dpr = 1) {
const key = `${kind}@${dpr}`; if (cache.has(key)) return cache.get(key);
if (typeof document === 'undefined') return null;
const px = Math.ceil(STATUS_SIZE * dpr), cv = document.createElement('canvas'); cv.width = px; cv.height = px;
const g = cv.getContext('2d'), [hi, lo] = STATUS_BUFF[kind] || STATUS_TINT[kind] === 'gold' ? GOLD : RED; g.scale(px / STATUS_SIZE, px / STATUS_SIZE);
g.fillStyle = 'rgba(14,12,20,.86)'; g.beginPath(); g.arc(7, 7, 6.7, 0, Math.PI * 2); g.fill();
g.strokeStyle = lo; g.lineWidth = 1; g.beginPath(); g.arc(7, 7, 6.4, 0, Math.PI * 2); g.stroke();
g.save(); g.translate(7, 7); g.scale(0.78, 0.78); g.translate(-7, -7);
const gr = g.createLinearGradient(0, 2, 0, 12); gr.addColorStop(0, hi); gr.addColorStop(1, lo); g.fillStyle = gr; g.strokeStyle = gr; GLYPH[kind]?.(g); g.restore();
cache.set(key, cv); return cv;
}

//# sourceURL=src/formation/status-icons.js