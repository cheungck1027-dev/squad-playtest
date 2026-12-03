export const COLORS = {
cyan: '#F1DFB5',
red: '#F08A80',
gold: '#F1DFB5',
ink: '#2A2018',
panel: 'rgba(46,38,30,.78)',
};
export function slantPanel(ctx, x, y, w, h, sk, fill, stroke) {
ctx.beginPath();
const r = Math.min(h / 2, w / 2);
ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
ctx.closePath();
if (fill) { ctx.fillStyle = fill; ctx.fill(); }
if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
}
export function setFont(ctx, px, weight = 700) {
ctx.font = `600 ${px}px "PG Serif","Noto Serif TC","Songti TC","Noto Sans TC",serif`;
}
export function drawTag(ctx, x, y, txt, s, stroke) {
setFont(ctx, 22 * s, 800);
const w = ctx.measureText(txt).width + 22 * s;
slantPanel(ctx, x - w / 2, y - 15 * s, w, 28 * s, 7 * s, 'rgba(46,38,30,.82)', stroke);
ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(txt, x, y);
}

//# sourceURL=src/battle/draw.js