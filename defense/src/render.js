// 守線射擊試玩版（062）——戰場畫面（Canvas 2D）同手感特效。只讀規則狀態（sim.js），唔改佢。
// 「靜圖郁起嚟」：行路 = 上下擺加左右微搖；開火 = 向後縮一下；受擊 = 閃白加擊退；死亡 = 縮細淡出散開。

import { BURST, FIELD, HEROES, TEXT, VIEW, WALL } from './data.js';
import { paintMap } from './assets.js';

const TAU = Math.PI * 2, HS = 0.21, HERO_H = VIEW.heroH;   // 佔位角色幾闊；正式角色圖幾高（× 戰場闊）。敵人幾高睇 data.js 嘅 tall

export function createRenderer(cv, assets, { reduced = false } = {}) {
  const g = cv.getContext('2d');
  let W = 1, H = 1, dpr = 1, y0 = 0, lineY = 1, feetY = 1, mapCv = null;
  // 戰場座標 → 畫面：防線以上（馬路）同防線以下（廣場）分開兩段比例，等防線同腳底啱啱落喺目標畫面嘅位置
  const X = (x) => x * W, Y = (y) => (y <= FIELD.line ? y0 + y / FIELD.line * (lineY - y0) : lineY + (y - FIELD.line) / (FIELD.squad - FIELD.line) * (feetY - lineY));
  // 特效
  const parts = [], nums = [], ghosts = [], flashes = [], rings = [], texts = [], beams = [];
  let shake = 0, wallShake = 0, flashAll = 0, time = 0, lowPulse = 0;
  const cap = (list, n) => { if (list.length > n) list.splice(0, list.length - n); };
  const spark = (x, y, n, color, sp = 1, size = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.3 + Math.random() * 0.9) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.18 + Math.random() * 0.22, color, size: (0.006 + Math.random() * 0.006) * size, grav: 0 }); } cap(parts, 500); };

  function resize(w, h, safeBottom, ratio) {
    W = w; H = h; dpr = ratio; y0 = H * VIEW.spawn; lineY = H * VIEW.line; feetY = Math.min(H * VIEW.feet, H - safeBottom - 4);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = `${w}px`; cv.style.height = `${h}px`;
    mapCv = assets.map ? null : paintMap(Math.round(w * dpr), Math.round(h * dpr), lineY * dpr);
  }

  /** 規則呢一步發生咗乜 → 特效。回傳要播嘅聲。 */
  function onEvents(s, events) {
    const sounds = [];
    for (const e of events) {
      if (e.type === 'fire') {
        flashes.push({ x: e.x, y: e.y, ang: e.ang, life: 0, max: 0.07, big: e.kind === 'sniper' || e.kind === 'shotgun' });
        if (e.kind === 'sniper') beams.push({ x: e.x, y: e.y, ang: e.ang, life: 0, max: 0.22 });
        sounds.push(e.kind === 'rifle' ? 'rifle' : e.kind === 'shotgun' ? 'shot' : e.kind === 'sniper' ? 'snipe' : 'burst');
      } else if (e.type === 'hit') {
        spark(e.x, e.y, e.crit ? 7 : 3, e.crit ? '#FFD27A' : e.kind === 'burn' ? '#FF9A4D' : '#FFF6DE', e.crit ? 1.5 : 1);
        if (e.kind !== 'burn' || Math.random() < 0.6) nums.push({ x: e.x + (Math.random() - 0.5) * 0.05, y: e.y - 0.03, text: String(e.amount), crit: e.crit, life: 0, max: e.crit ? 0.8 : 0.55, vx: (Math.random() - 0.5) * 0.12 });
        cap(nums, 70); sounds.push(e.crit ? 'crit' : 'hit');
      } else if (e.type === 'kill') {
        ghosts.push({ key: `enemy-${e.kind}`, x: e.x, y: e.y, size: e.size, tall: e.tall, life: 0, max: e.kind === 'boss' ? 1.2 : 0.32, spin: (Math.random() - 0.5) * 2 });
        spark(e.x, e.y, e.kind === 'boss' ? 60 : 9, '#CDB8FF', e.kind === 'boss' ? 3 : 1.3, e.kind === 'boss' ? 2 : 1);
        rings.push({ x: e.x, y: e.y, life: 0, max: 0.3, r: e.size * 0.9, color: '205,184,255' });
        if (e.combo >= 5 && e.combo % 5 === 0) texts.push({ text: TEXT.combo(e.combo), x: 0.5, y: 0.42, life: 0, max: 0.9, size: 0.075 });
        if (e.kind === 'boss') { shake = 1; flashAll = 0.8; }
        sounds.push('kill');
      } else if (e.type === 'wallHit') {
        wallShake = 1; shake = Math.max(shake, 0.35);
        for (let i = 0; i < 6; i++) parts.push({ x: e.x + (Math.random() - 0.5) * 0.08, y: FIELD.line, vx: (Math.random() - 0.5) * 0.6, vy: -0.3 - Math.random() * 0.5, life: 0, max: 0.5 + Math.random() * 0.3, color: '#CFC6B4', size: 0.008 + Math.random() * 0.01, grav: 2.4, sq: true });
        nums.push({ x: e.x, y: FIELD.line - 0.02, text: `-${Math.round(e.amount)}`, wall: true, life: 0, max: 0.7, vx: 0 });
        sounds.push('wall');
      } else if (e.type === 'explode') { rings.push({ x: e.x, y: e.y, life: 0, max: 0.45, r: 0.22, color: '255,150,70' }); spark(e.x, e.y, 26, '#FFB060', 2.4, 1.6); shake = Math.max(shake, 0.8); sounds.push('boom'); }
      else if (e.type === 'splash') rings.push({ x: e.x, y: e.y, life: 0, max: 0.25, r: 0.12, color: '190,150,255' });
      else if (e.type === 'heal') { rings.push({ x: e.x, y: e.y - 0.03, life: 0, max: 0.6, r: 0.16, color: '125,255,168' }); for (let i = 0; i < 10; i++) parts.push({ x: 0.1 + Math.random() * 0.8, y: FIELD.line + 0.01, vx: 0, vy: -0.25 - Math.random() * 0.2, life: 0, max: 0.7, color: '#7DFFA8', size: 0.009, grav: 0, plus: true }); sounds.push('heal'); }
      else if (e.type === 'join') { const h = HEROES[e.id]; rings.push({ x: h.x, y: FIELD.squad, life: 0, max: 0.7, r: 0.2, color: '241,223,181' }); spark(h.x, FIELD.squad, 18, '#F1DFB5', 1.6); sounds.push('join'); }
      else if (e.type === 'summon') { rings.push({ x: e.x, y: e.y, life: 0, max: 0.5, r: 0.26, color: '232,201,255' }); }
      else if (e.type === 'dash') { rings.push({ x: e.x, y: e.y, life: 0, max: 0.4, r: 0.3, color: '255,120,120' }); shake = Math.max(shake, 0.5); sounds.push('bossIn'); }
      else if (e.type === 'burst') { flashAll = 1; shake = Math.max(shake, 0.6); sounds.push('ult'); }
      else if (e.type === 'xp') sounds.push('xp');
      else if (e.type === 'boss') sounds.push('bossIn');
    }
    return sounds;
  }

  /** 腳下柔和嘅橢圓影（冇就似貼紙）。 */
  function shadow(px, py, r, a) { if (a <= 0.01) return; g.save(); g.translate(px, py); g.scale(1, 0.32); const gr = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r); gr.addColorStop(0, `rgba(18,12,26,${a})`); gr.addColorStop(1, 'rgba(18,12,26,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  function sprite(key, x, y, size, o = {}) {
    const sp = assets.sprite(key); if (!sp) return;
    const im = o.white ? sp.white : sp.img, h = o.h ? o.h * W : size * W * im.height / im.width, w = h * im.width / im.height;   // o.h = 指定畫幾高（× 闊）；冇就當 size 係闊
    g.save(); g.translate(X(x), Y(y) + (o.dy ?? 0) * W); if (o.rot) g.rotate(o.rot); g.scale(o.sx ?? 1, o.sy ?? 1); g.globalAlpha = o.alpha ?? 1;
    g.drawImage(im, -w / 2, -h * (o.anchor ?? 0.5), w, h);
    if (o.tint) { g.globalAlpha = (o.alpha ?? 1) * o.tint[1]; g.globalCompositeOperation = 'lighter'; g.drawImage(sp.white, -w / 2, -h * (o.anchor ?? 0.5), w, h); g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }

  function draw(s, dt) {
    time += dt;
    shake = Math.max(0, shake - dt * 4); wallShake = Math.max(0, wallShake - dt * 6); flashAll = Math.max(0, flashAll - dt * 2.5);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = reduced ? 0 : shake * shake * W * 0.012;
    g.save(); g.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k);
    // 地圖
    const frac = s.wall.hp / s.wall.max;
    if (assets.map) { const im = assets.map, sc = Math.max(W / im.width, H / im.height), mw = im.width * sc, mh = im.height * sc; g.drawImage(im, (W - mw) / 2, (H - mh) / 2, mw, mh); }   // 正式地圖：鋪滿成個畫面（9:16 啱啱好；長啲嘅手機左右裁走少少）
    else if (mapCv) g.drawImage(mapCv, 0, 0, W, H);
    // 電網
    if (s.up.grid) { g.fillStyle = `rgba(140,220,255,${0.08 + 0.04 * Math.sin(time * 9)})`; g.fillRect(0, Y(FIELD.line - 0.16), W, lineY - Y(FIELD.line - 0.16)); g.strokeStyle = 'rgba(160,230,255,.5)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const y = Y(FIELD.line - 0.04 - i * 0.05); g.beginPath(); for (let x = 0; x <= W; x += W / 24) g.lineTo(x, y + Math.sin(x * 0.2 + time * 14 + i) * 2); g.stroke(); } }

    // 敵人：由遠到近
    const list = [...s.enemies].sort((a, b) => a.y - b.y);
    for (const e of list) {
      const c = e.cfg, walking = !e.at, ph = time * (c.id === 'runner' ? 13 : c.boss ? 3 : 7) + e.ph;
      const bob = reduced ? 0 : Math.sin(ph) * c.size * (walking ? 0.05 : 0.02), sway = reduced ? 0 : Math.sin(ph * 0.5) * (walking ? 0.09 : 0.03);
      const lunge = e.at && c.hit ? Math.max(0, 1 - e.atkT / c.hit - 0.8) * 5 : 0;   // 攻擊防線：向前撲一下
      const born = Math.min(1, (s.t - e.born) * 3), blink = e.warn && Math.sin(time * 26) > 0;
      const eh = c.tall * W;   // 畫出嚟幾高
      shadow(X(e.x), Y(e.y) + eh * 0.45, c.tall * W * 0.36, born * 0.42);
      sprite(`enemy-${e.type}`, e.x, e.y, c.tall, { h: c.tall * (c.boss && e.dashT > 0 ? 1.08 : 1), dy: bob + lunge * c.size * 0.12, rot: sway, alpha: born, tint: e.flash > 0.05 ? ['#fff', 0.7] : blink ? ['#f00', 0.6] : e.burn ? ['#f80', 0.22] : null, sy: 1 + (walking && !reduced ? Math.sin(ph * 2) * 0.03 : 0) });
      if (e.warn) { g.strokeStyle = `rgba(255,90,60,${blink ? 0.9 : 0.35})`; g.lineWidth = 2; g.beginPath(); g.arc(X(e.x), Y(e.y), c.size * W * (0.6 + 0.1 * Math.sin(time * 26)), 0, TAU); g.stroke(); }
      if (e.burn) for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(255,${140 + i * 60},60,.8)`; g.beginPath(); g.arc(X(e.x) + Math.sin(time * 17 + i * 2 + e.ph) * c.size * W * 0.2, Y(e.y) - c.size * W * (0.1 + ((time * 2 + i * 0.5 + e.ph) % 1) * 0.4), c.size * W * 0.07, 0, TAU); g.fill(); }
      if (!c.boss && e.hp < e.max) { const bw = c.size * W * 0.8, bx = X(e.x) - bw / 2, by = Y(e.y) - eh * 0.58; g.fillStyle = 'rgba(20,14,30,.6)'; g.fillRect(bx, by, bw, 3); g.fillStyle = c.id === 'armor' ? '#9FB4FF' : '#FF8A7A'; g.fillRect(bx, by, bw * Math.max(0, e.hp / e.max), 3); }
    }
    // 死亡殘影
    for (let i = ghosts.length - 1; i >= 0; i--) { const o = ghosts[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { ghosts.splice(i, 1); continue; } sprite(o.key, o.x, o.y, o.size, { h: o.tall * (1 - p * 0.7), alpha: 1 - p, rot: o.spin * p, tint: p < 0.3 ? ['#fff', 0.8 * (1 - p / 0.3)] : null }); }
    // 經驗光點：先彈開，再飛去頂部經驗條
    for (const o of s.orbs) { const p = o.t / 0.7, ease = p < 0.3 ? 0 : ((p - 0.3) / 0.7) ** 2, x = o.x + (0.5 - o.x) * ease, y = o.y - 0.03 * Math.sin(Math.min(1, p / 0.3) * Math.PI) + (-0.1 - o.y) * ease; g.fillStyle = 'rgba(255,236,170,.95)'; g.shadowColor = '#FFE9A8'; g.shadowBlur = 8; g.beginPath(); g.arc(X(x), Y(y), W * 0.011, 0, TAU); g.fill(); g.shadowBlur = 0; }

    // 防線
    const ws = reduced ? 0 : wallShake * W * 0.012, bar = assets.sprite('barricade'), bw0 = W * VIEW.wallW, bh = bw0 * bar.img.height / bar.img.width, bx0 = (W - bw0) / 2;
    g.save(); g.translate((Math.random() - 0.5) * ws, (Math.random() - 0.5) * ws);
    g.drawImage(bar.img, bx0, lineY, bw0, bh);
    if (wallShake > 0.55) { g.globalAlpha = (wallShake - 0.55) * 1.6; g.globalCompositeOperation = 'lighter'; g.drawImage(bar.white, bx0, lineY, bw0, bh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (s.up.thorn) { g.fillStyle = '#E9E2D4'; g.strokeStyle = '#3A3340'; g.lineWidth = 1; for (let i = 0; i < 18; i++) { const x = (i + 0.5) / 18 * W; g.beginPath(); g.moveTo(x - W * 0.012, lineY + bh * 0.1); g.lineTo(x, lineY + bh * 0.1 - W * 0.03); g.lineTo(x + W * 0.012, lineY + bh * 0.1); g.closePath(); g.fill(); g.stroke(); } }
    if (s.wall.shield > 0) { g.strokeStyle = `rgba(125,255,168,${0.5 + 0.2 * Math.sin(time * 5)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(bx0, lineY + 2); g.lineTo(bx0 + bw0, lineY + 2); g.stroke(); }
    g.restore();
    // 子彈
    g.lineCap = 'round';
    for (const b of s.bullets) {
      const len = b.kind === 'snipe' ? 0.16 : b.kind === 'shard' ? 0.02 : 0.045, n = Math.hypot(b.vx, b.vy) || 1, tx = b.x - b.vx / n * len, ty = b.y - b.vy / n * len;
      g.strokeStyle = b.kind === 'snipe' ? '#C9A8FF' : b.kind === 'shot' ? '#FFB978' : b.kind === 'burst' ? '#FFF1B8' : b.kind === 'shard' ? '#FFE9A8' : '#E6F0FF';
      g.lineWidth = W * (b.kind === 'snipe' ? 0.014 : b.kind === 'shard' ? 0.006 : 0.008) * (b.r / 0.012 > 1.3 ? 1.4 : 1);
      g.beginPath(); g.moveTo(X(tx), Y(ty)); g.lineTo(X(b.x), Y(b.y)); g.stroke();
    }
    for (let i = beams.length - 1; i >= 0; i--) { const o = beams[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { beams.splice(i, 1); continue; } g.strokeStyle = `rgba(201,168,255,${0.5 * (1 - p)})`; g.lineWidth = W * 0.006; g.beginPath(); g.moveTo(X(o.x), Y(o.y)); g.lineTo(X(o.x + Math.cos(o.ang) * 2), Y(o.y + Math.sin(o.ang) * 2)); g.stroke(); }

    // 小隊
    for (const h of s.heroes) {
      const c = h.cfg, join = Math.min(1, (s.t - h.joinT) * 2.2), jy = h.id === 'leader' ? 0 : (1 - join) ** 2 * 0.2, idle = reduced ? 0 : Math.sin(time * 2.4 + h.x * 9) * 0.004;
      const rec = h.recoil, rx = -Math.cos(h.aim) * rec * 0.012, ry = -Math.sin(h.aim) * rec * 0.016;
      if (h.buffT > 0) { g.strokeStyle = `rgba(125,255,168,${0.5 + 0.3 * Math.sin(time * 12)})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X(h.x), Y(h.y), W * 0.08, W * 0.028, 0, 0, TAU); g.stroke(); }
      if (h.id === 'leader') { g.fillStyle = 'rgba(241,223,181,.5)'; g.beginPath(); g.moveTo(X(h.x) - W * 0.02, Y(h.y) + W * 0.035); g.lineTo(X(h.x) + W * 0.02, Y(h.y) + W * 0.035); g.lineTo(X(h.x), Y(h.y) + W * 0.015); g.fill(); }
      const real = !assets.sprite(`hero-${h.id}`).placeholder;
      shadow(X(h.x), Y(h.y + jy) - W * 0.008, W * 0.085, join * 0.45);
      sprite(`hero-${h.id}`, h.x + rx, h.y + jy + ry + idle, HS, { h: real ? HERO_H : 0, alpha: join, sy: 1 - rec * 0.06, sx: 1 + rec * 0.03, anchor: real ? 0.985 : 0.8 });
      if (c.kind === 'support') { const p = 1 - h.cd / c.interval, lx = X(h.x + 0.105), ly = Y(h.y) - W * 0.225 + Math.sin(time * 2.6) * W * 0.003; g.fillStyle = `rgba(125,255,168,${0.35 + 0.5 * p})`; g.shadowColor = '#7DFFA8'; g.shadowBlur = 6 + 12 * p; g.beginPath(); g.arc(lx, ly, W * 0.022, 0, TAU); g.fill(); g.shadowBlur = 0; }
    }
    // 槍口閃光
    for (let i = flashes.length - 1; i >= 0; i--) { const o = flashes[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { flashes.splice(i, 1); continue; } const r = W * (o.big ? 0.05 : 0.03) * (1 - p * 0.5); g.save(); g.translate(X(o.x), Y(o.y)); g.rotate(o.ang); g.fillStyle = `rgba(255,240,190,${1 - p})`; g.beginPath(); g.moveTo(0, -r * 0.35); g.lineTo(r * 1.6, 0); g.lineTo(0, r * 0.35); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0, r * 0.45, 0, TAU); g.fill(); g.restore(); }
    cap(flashes, 40);

    // 圈、碎片、火花
    for (let i = rings.length - 1; i >= 0; i--) { const o = rings[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { rings.splice(i, 1); continue; } g.strokeStyle = `rgba(${o.color},${1 - p})`; g.lineWidth = W * 0.01 * (1 - p) + 1; g.beginPath(); g.arc(X(o.x), Y(o.y), o.r * W * (0.25 + 0.75 * p), 0, TAU); g.stroke(); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const o = parts[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { parts.splice(i, 1); continue; }
      o.vy += o.grav * dt; o.x += o.vx * dt * 0.35; o.y += o.vy * dt * 0.35;
      g.globalAlpha = 1 - p; g.fillStyle = o.color; const r = o.size * W;
      if (o.plus) { g.fillRect(X(o.x) - r, Y(o.y) - r / 3, r * 2, r / 1.5); g.fillRect(X(o.x) - r / 3, Y(o.y) - r, r / 1.5, r * 2); } else if (o.sq) g.fillRect(X(o.x) - r, Y(o.y) - r, r * 2, r * 2); else { g.beginPath(); g.arc(X(o.x), Y(o.y), r * (1 - p * 0.5), 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    // 傷害數字
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = nums.length - 1; i >= 0; i--) {
      const o = nums[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { nums.splice(i, 1); continue; }
      const pop = p < 0.15 ? 0.6 + p / 0.15 * 0.6 : 1.2 - Math.min(0.2, (p - 0.15) * 0.6), fs = W * (o.crit ? 0.062 : o.wall ? 0.046 : 0.036) * pop;
      g.font = `800 ${fs}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; g.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      const x = X(o.x + o.vx * p), y = Y(o.y) - p * W * (o.crit ? 0.1 : 0.07);
      g.lineWidth = fs * 0.22; g.strokeStyle = 'rgba(30,20,40,.85)'; g.strokeText(o.crit ? `${o.text}!` : o.text, x, y);
      g.fillStyle = o.wall ? '#FF8A7A' : o.crit ? '#FFD23F' : '#FFFFFF'; g.fillText(o.crit ? `${o.text}!` : o.text, x, y);
    }
    g.globalAlpha = 1;
    for (let i = texts.length - 1; i >= 0; i--) { const o = texts[i]; o.life += dt; const p = o.life / o.max; if (p >= 1) { texts.splice(i, 1); continue; } const fs = W * o.size * (p < 0.15 ? 0.7 + p * 2 : 1); g.font = `700 ${fs}px "Noto Serif TC","Songti TC","PMingLiU",serif`; g.globalAlpha = p > 0.6 ? (1 - p) / 0.4 : 1; g.lineWidth = fs * 0.16; g.strokeStyle = 'rgba(60,40,20,.8)'; g.strokeText(o.text, X(o.x), Y(o.y) - p * W * 0.05); g.fillStyle = '#F6DCA0'; g.fillText(o.text, X(o.x), Y(o.y) - p * W * 0.05); }
    g.globalAlpha = 1;
    g.restore();
    // 爆發：全屏閃光
    if (flashAll > 0 && !reduced) { g.fillStyle = `rgba(255,246,222,${flashAll * 0.55})`; g.fillRect(0, 0, W, H); }
    if (s.burst.t > 0) { g.fillStyle = `rgba(255,236,170,${0.06 + 0.04 * Math.sin(time * 30)})`; g.fillRect(0, 0, W, H); }
    lowPulse = frac < WALL.lowAt ? 1 : 0;
  }

  return { resize, onEvents, draw, low: () => lowPulse, toField: (px) => px / W, counts: () => ({ parts: parts.length, nums: nums.length, ghosts: ghosts.length }), BURST };
}
