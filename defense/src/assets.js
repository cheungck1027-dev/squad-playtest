// 守線射擊試玩版（062）——素材。正式圖（assets/ 入面：map、barricade、hero-*、enemy-*）有就用；
// 未有嘅用佔位圖：角色 = 色塊加大頭像，敵人、地圖、防線 = 程式畫。圖到咗放入 assets/ 同名檔就自動換（python tools/prep-assets.py）。
// 每種圖只有一張靜圖；另外預先整一張全白版本（受擊閃白用）。

import { ENEMIES, HEROES } from './data.js';

const loadImage = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const white = (src) => { const c = canvas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c; };
const fit = (im, size) => { const k = size / Math.max(im.width, im.height), c = canvas(Math.round(im.width * k), Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; };

/** 佔位角色：由後上方睇嘅「棋子」——角色色嘅身，圓形大頭像，一支武器。 */
function heroToken(cfg, avatar) {
  const S = 160, c = canvas(S, S), g = c.getContext('2d');
  g.fillStyle = 'rgba(30,20,40,.28)'; g.beginPath(); g.ellipse(S / 2, S * 0.86, S * 0.3, S * 0.08, 0, 0, 7); g.fill();
  g.strokeStyle = '#2B2433'; g.lineWidth = 9; g.lineCap = 'round';
  if (cfg.kind !== 'support') { g.beginPath(); g.moveTo(S * 0.66, S * 0.56); g.lineTo(S * 0.7, S * (cfg.kind === 'sniper' ? 0.04 : cfg.kind === 'shotgun' ? 0.2 : 0.12)); g.stroke(); g.strokeStyle = cfg.color; g.lineWidth = 4; g.stroke(); }
  else { g.fillStyle = '#7DFFA8'; g.shadowColor = '#7DFFA8'; g.shadowBlur = 16; g.beginPath(); g.arc(S * 0.78, S * 0.2, S * 0.07, 0, 7); g.fill(); g.shadowBlur = 0; }
  const body = g.createLinearGradient(0, S * 0.4, 0, S * 0.9); body.addColorStop(0, cfg.color); body.addColorStop(1, '#2B2433');
  g.fillStyle = body; g.beginPath(); g.roundRect(S * 0.3, S * 0.46, S * 0.4, S * 0.4, S * 0.14); g.fill();
  g.save(); g.beginPath(); g.arc(S / 2, S * 0.36, S * 0.25, 0, 7); g.closePath(); g.fillStyle = '#EDE6F2'; g.fill(); g.clip();
  if (avatar) g.drawImage(avatar, S * 0.25, S * 0.11, S * 0.5, S * 0.5);
  g.restore();
  g.lineWidth = 5; g.strokeStyle = cfg.color; g.beginPath(); g.arc(S / 2, S * 0.36, S * 0.25, 0, 7); g.stroke();
  g.lineWidth = 2; g.strokeStyle = '#F1DFB5'; g.beginPath(); g.arc(S / 2, S * 0.36, S * 0.275, 0, 7); g.stroke();
  return c;
}

/** 佔位敵人「蝕」：褪色嘅影團，發光嘅眼；每種一個輪廓。面向下方。 */
function enemyBlob(cfg) {
  const S = cfg.boss ? 320 : 160, c = canvas(S, S), g = c.getContext('2d'), m = S / 2;
  g.fillStyle = 'rgba(20,14,30,.3)'; g.beginPath(); g.ellipse(m, S * 0.88, S * 0.3, S * 0.07, 0, 0, 7); g.fill();
  const grad = g.createRadialGradient(m, S * 0.42, S * 0.05, m, S * 0.5, S * 0.46); grad.addColorStop(0, cfg.color); grad.addColorStop(1, '#17121F');
  g.fillStyle = grad; g.strokeStyle = '#120D18'; g.lineWidth = S * 0.03; g.beginPath();
  if (cfg.boss) { // 門蝕：一道會行嘅拱門，門縫係隻眼
    g.moveTo(S * 0.16, S * 0.9); g.lineTo(S * 0.16, S * 0.4); g.quadraticCurveTo(S * 0.16, S * 0.06, m, S * 0.06); g.quadraticCurveTo(S * 0.84, S * 0.06, S * 0.84, S * 0.4); g.lineTo(S * 0.84, S * 0.9);
    for (let i = 0; i < 7; i++) g.lineTo(S * (0.84 - (i + 0.5) * 0.097), S * (i % 2 ? 0.9 : 0.8));
  } else if (cfg.id === 'runner') { g.moveTo(m, S * 0.86); g.lineTo(S * 0.24, S * 0.5); g.lineTo(S * 0.34, S * 0.16); g.lineTo(m, S * 0.3); g.lineTo(S * 0.66, S * 0.16); g.lineTo(S * 0.76, S * 0.5); }
  else if (cfg.id === 'armor') { g.roundRect(S * 0.16, S * 0.14, S * 0.68, S * 0.72, S * 0.12); }
  else { for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2, rr = S * (0.33 + 0.045 * Math.sin(i * 2.3 + cfg.hp)); g[i ? 'lineTo' : 'moveTo'](m + Math.cos(a) * rr, S * 0.5 + Math.sin(a) * rr * 1.08); } }
  g.closePath(); g.fill(); g.stroke();
  if (cfg.id === 'armor') { g.strokeStyle = '#8A93B5'; g.lineWidth = S * 0.035; for (const y of [0.34, 0.56]) { g.beginPath(); g.moveTo(S * 0.22, S * y); g.lineTo(S * 0.78, S * y); g.stroke(); } }
  if (cfg.id === 'bomber') { const core = g.createRadialGradient(m, S * 0.5, 2, m, S * 0.5, S * 0.2); core.addColorStop(0, '#FFE9A8'); core.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = core; g.beginPath(); g.arc(m, S * 0.5, S * 0.2, 0, 7); g.fill(); }
  const eye = cfg.boss ? '#E8C9FF' : cfg.id === 'bomber' ? '#FFD27A' : '#BFF5FF';
  g.fillStyle = eye; g.shadowColor = eye; g.shadowBlur = S * 0.06;
  if (cfg.boss) { g.beginPath(); g.ellipse(m, S * 0.46, S * 0.05, S * 0.22, 0, 0, 7); g.fill(); }
  else for (const dx of [-0.11, 0.11]) { g.beginPath(); g.ellipse(m + S * dx, S * (cfg.id === 'runner' ? 0.56 : 0.6), S * 0.045, S * 0.03, dx > 0 ? -0.4 : 0.4, 0, 7); g.fill(); }
  return c;
}

function barricade() {
  const c = canvas(900, 110), g = c.getContext('2d');
  for (let i = 0; i < 6; i++) {
    const x = 6 + i * 150, grad = g.createLinearGradient(0, 14, 0, 100); grad.addColorStop(0, '#E9E2D4'); grad.addColorStop(1, '#8D8474');
    g.fillStyle = 'rgba(20,14,30,.3)'; g.beginPath(); g.roundRect(x + 4, 22, 138, 84, 12); g.fill();
    g.fillStyle = grad; g.strokeStyle = '#3A3340'; g.lineWidth = 4; g.beginPath(); g.roundRect(x, 12, 138, 84, 12); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.roundRect(x + 8, 46, 122, 22, 4); g.clip(); g.fillStyle = '#B98D52'; g.fillRect(x, 40, 140, 34); g.fillStyle = '#2B2433'; for (let k = -1; k < 8; k++) { g.beginPath(); g.moveTo(x + k * 22, 70); g.lineTo(x + k * 22 + 12, 70); g.lineTo(x + k * 22 + 26, 44); g.lineTo(x + k * 22 + 14, 44); g.fill(); } g.restore();
  }
  return c;
}

/** 佔位地圖：黃昏嘅褪色街道——中間係路，兩邊行人路同樓影。照畫面大細畫一次。 */
export function paintMap(w, h, lineY) {
  const c = canvas(w, h), g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#5B5270'); sky.addColorStop(0.55, '#77698A'); sky.addColorStop(1, '#8E7F99');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4B4460'; g.fillRect(0, 0, w * 0.1, h); g.fillRect(w * 0.9, 0, w * 0.1, h);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) { const left = i % 2 === 0, bw = w * (0.08 + rnd() * 0.05), bh = h * (0.05 + rnd() * 0.07), y = (i >> 1) / 8 * h * 0.82; g.fillStyle = `rgba(${44 + rnd() * 20},${38 + rnd() * 16},${62 + rnd() * 20},.9)`; g.fillRect(left ? 0 : w - bw, y, bw, bh); g.fillStyle = 'rgba(255,214,150,.35)'; for (let k = 0; k < 3; k++) if (rnd() > 0.45) g.fillRect((left ? 0 : w - bw) + bw * (0.15 + k * 0.28), y + bh * 0.3, bw * 0.14, bh * 0.2); }
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = Math.max(2, w * 0.008); g.setLineDash([h * 0.035, h * 0.045]);
  for (const x of [0.37, 0.63]) { g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * x, lineY); g.stroke(); }
  g.setLineDash([]);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + rnd() * 0.04})`; g.fillRect(w * (0.1 + rnd() * 0.8), rnd() * h, w * (0.02 + rnd() * 0.06), 2); }
  const safe = g.createLinearGradient(0, lineY, 0, h); safe.addColorStop(0, 'rgba(241,223,181,.28)'); safe.addColorStop(1, 'rgba(241,223,181,.08)');
  g.fillStyle = safe; g.fillRect(0, lineY, w, h - lineY);
  const vig = g.createRadialGradient(w / 2, h * 0.55, h * 0.25, w / 2, h * 0.55, h * 0.75); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(24,16,36,.45)');
  g.fillStyle = vig; g.fillRect(0, 0, w, h);
  return c;
}

/** 載入素材。回傳 { sprite(key) → { img, white, placeholder }, map（正式地圖圖或者 null）, cutin, placeholders: [用咗佔位圖嘅鍵] }。 */
export async function loadAssets(base = 'assets/') {
  const out = { sprites: {}, placeholders: [], map: null, cutin: null };
  let have = []; try { have = await (await fetch(`${base}manifest.json`, { cache: 'no-cache' })).json(); } catch { have = []; }   // assets/manifest.json：有邊啲檔（tools/prep-assets.py 生成）
  const load = (src) => (have.includes(src.slice(base.length)) ? loadImage(src) : Promise.resolve(null));
  const put = (key, img, ph) => { out.sprites[key] = { img, white: white(img), placeholder: ph }; if (ph) out.placeholders.push(key); };
  const jobs = [];
  for (const h of Object.values(HEROES)) jobs.push((async () => { const real = await load(`${base}hero-${h.id}.webp`); if (real) return put(`hero-${h.id}`, fit(real, 400), false); put(`hero-${h.id}`, heroToken(h, await load(`${base}avatar-${h.id}.webp`)), true); })());
  for (const e of Object.values(ENEMIES)) jobs.push((async () => { const real = await load(`${base}enemy-${e.id}.webp`); if (real) put(`enemy-${e.id}`, fit(real, e.boss ? 600 : 300), false); else put(`enemy-${e.id}`, enemyBlob(e), true); })());
  jobs.push((async () => { const real = await load(`${base}barricade.webp`); if (real) put('barricade', fit(real, 1024), false); else put('barricade', barricade(), true); })());
  jobs.push((async () => { out.map = await load(`${base}map.webp`); if (!out.map) out.placeholders.push('map'); })());
  jobs.push((async () => { out.cutin = await load(`${base}cutin-leader.webp`); })());
  await Promise.all(jobs);
  out.sprite = (key) => out.sprites[key];
  return out;
}
