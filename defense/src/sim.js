// 守線射擊試玩版（062）——規則。固定時間步長（DT），唔掂畫面、唔掂瀏覽器：node --test 可以直接行。
// 用法：const s = createGame(seed); 每一步 step(s, { x, burst, pick })；畫面睇 s 同 s.events（呢一步發生咗乜）。

import { BURST, DT, ENEMIES, FIELD, GAP, HEROES, JOINS, MAX_STACK, UPGRADES, WALL, WAVES, hpScale, xpNeed } from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MUZZLE = FIELD.muzzle;

export function createGame(seed = 1) {
  let r = (seed >>> 0) || 1;
  const s = {
    t: 0, phase: 'play', seed,
    rng: () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; },
    wave: { n: 0, state: 'gap', t: 0, gap: GAP, spawned: [] },       // n = 第幾波（由 1 起計；0 = 未開始）
    enemies: [], bullets: [], orbs: [], heroes: [],
    wall: { hp: WALL.hp, max: WALL.hp, shield: 0, minFrac: 1 },
    xp: 0, level: 1, need: xpNeed(1), pending: 0, choices: null, up: {}, picks: [],
    burst: { charge: 0, t: 0, tick: 0 },
    kills: 0, combo: { n: 0, last: -9 }, boss: null, events: [], nextId: 1,
  };
  addHero(s, 'leader');
  startGap(s, 1);
  return s;
}

const lv = (s, id) => s.up[id] ?? 0;
export const stats = (s) => ({ atk: 1 + 0.12 * lv(s, 'atk'), rate: 1 + 0.1 * lv(s, 'rate'), crit: 0.12 * lv(s, 'crit'), pierce: lv(s, 'pierce'), xp: 1 + 0.2 * lv(s, 'xp') });

function addHero(s, id) {
  const c = HEROES[id];
  s.heroes.push({ id, cfg: c, x: c.x, y: FIELD.squad, cd: c.kind === 'support' ? c.interval : 0.4, buffT: 0, recoil: 0, aim: -Math.PI / 2, joinT: s.t });
  if (id !== 'leader') s.events.push({ type: 'join', id, name: c.name });
}
const hasHero = (s, id) => s.heroes.some((h) => h.id === id);

function startGap(s, n) {
  s.wave = { n, state: 'gap', t: 0, gap: GAP, spawned: WAVES[n - 1].groups.map(() => 0) };
  if (JOINS[n] && !hasHero(s, JOINS[n])) addHero(s, JOINS[n]);
  s.events.push({ type: 'wave', n, boss: !!WAVES[n - 1].boss });
}

export function spawnEnemy(s, type, x, y = -0.05) {
  const c = ENEMIES[type], hp = Math.round(c.hp * (c.boss ? 1 : hpScale(Math.max(1, s.wave.n))));
  const e = { id: s.nextId++, type, cfg: c, x, y, hp, max: hp, atkT: c.hit * 0.5, flash: 0, burn: null, burnAcc: 0, born: s.t, ph: s.rng() * 6.28, warn: false, at: false, sumT: c.summonEvery ?? 0, dashT: 0, dashCd: c.dashEvery ?? 0 };
  s.enemies.push(e);
  if (c.boss) { s.boss = e; s.events.push({ type: 'boss', id: e.id }); }
  return e;
}

function laneX(s, lane) {
  const L = FIELD.roadL + 0.03, R = FIELD.roadR - 0.03, w = R - L;
  if (lane === 'mid') return 0.5;
  if (lane === 'left') return L + s.rng() * w * 0.45;
  if (lane === 'right') return R - s.rng() * w * 0.45;
  return L + s.rng() * w;
}

function hitWall(s, amount, x) {
  let a = amount;
  if (s.wall.shield > 0) { const used = Math.min(s.wall.shield, a); s.wall.shield -= used; a -= used; }
  s.wall.hp = Math.max(0, s.wall.hp - a);
  s.wall.minFrac = Math.min(s.wall.minFrac, s.wall.hp / s.wall.max);
  s.events.push({ type: 'wallHit', amount, x });
  if (s.wall.hp <= 0 && s.phase === 'play') { s.phase = 'lost'; s.events.push({ type: 'lost' }); }
}
function healWall(s, n) { s.wall.hp = Math.min(s.wall.max, s.wall.hp + n); }

function addXp(s, v) {
  s.xp += v * stats(s).xp;
  while (s.xp >= s.need) { s.xp -= s.need; s.level++; s.need = xpNeed(s.level); s.pending++; }
}

function kill(s, e, quiet = false) {
  const i = s.enemies.indexOf(e); if (i < 0) return;
  s.enemies.splice(i, 1);
  if (quiet) return;
  s.kills++;
  s.combo.n = s.t - s.combo.last < 0.7 ? s.combo.n + 1 : 1; s.combo.last = s.t;
  s.orbs.push({ x: e.x, y: e.y, v: e.cfg.xp, t: 0 });
  if (lv(s, 'leech')) healWall(s, 0.8 * lv(s, 'leech'));
  if (!e.cfg.boss) s.burst.charge = Math.min(BURST.need, s.burst.charge + BURST.perKill);
  s.events.push({ type: 'kill', x: e.x, y: e.y, kind: e.type, combo: s.combo.n, size: e.cfg.size, tall: e.cfg.tall });
  if (e.cfg.boss) { s.boss = null; for (const o of [...s.enemies]) { s.events.push({ type: 'kill', x: o.x, y: o.y, kind: o.type, combo: 0, size: o.cfg.size, tall: o.cfg.tall }); kill(s, o, true); } s.phase = 'won'; s.events.push({ type: 'won' }); }
}

/** 扣血。src = { crit: 可唔可以暴擊, kb: 擊退 }；回傳實際扣咗幾多。 */
function damage(s, e, amount, src = {}) {
  if (e.hp <= 0) return 0;
  const crit = src.crit !== false && s.rng() < stats(s).crit, amt = Math.max(1, Math.round(amount * (crit ? 2 : 1)));
  e.hp -= amt; e.flash = 0.12;
  if (!e.at) e.y -= (src.kb ?? 0.006) * (e.cfg.boss ? 0.05 : e.type === 'armor' ? 0.3 : 1);
  s.events.push({ type: 'hit', x: e.x, y: e.y, amount: amt, crit, kind: src.kind ?? 'bullet' });
  if (e.hp <= 0) kill(s, e);
  return amt;
}

function shoot(s, h, x, y, ang, o) {
  s.bullets.push({ x, y, vx: Math.cos(ang) * o.speed, vy: Math.sin(ang) * o.speed, dmg: o.dmg, pierce: o.pierce, left: o.range, r: o.radius, kind: o.kind, owner: h?.id ?? 'burst', hit: new Set(), shard: !!o.shard, ang });
}

function nearest(s, x, y, maxD = Infinity) {
  let best = null, bd = maxD;
  for (const e of s.enemies) { if (e.y < 0) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
  return best;
}

function fireHero(s, h) {
  const c = h.cfg, st = stats(s), mx = h.x + (c.mx ?? 0), my = h.y - MUZZLE;
  if (c.kind === 'rifle') {
    const t = nearest(s, mx, my); if (!t) return false;
    const a = Math.atan2(t.y - my, t.x - mx), n = 1 + lv(s, 'triple');
    for (let k = 0; k < n; k++) shoot(s, h, mx, my, a + (k - (n - 1) / 2) * 0.07, { speed: c.speed, dmg: c.dmg * st.atk * (k === 0 ? 1 : 0.6), pierce: c.pierce + st.pierce, range: c.range, radius: c.radius, kind: 'rifle' });
    h.aim = a;
  } else if (c.kind === 'shotgun') {
    const t = nearest(s, mx, my, c.range + 0.06); if (!t) return false;
    const a = Math.atan2(t.y - my, t.x - mx);
    for (let k = 0; k < c.pellets; k++) shoot(s, h, mx, my, a + (k / (c.pellets - 1) - 0.5) * c.spread, { speed: c.speed, dmg: c.dmg * st.atk, pierce: c.pierce + st.pierce, range: c.range, radius: c.radius, kind: 'shot' });
    h.aim = a;
  } else if (c.kind === 'sniper') {
    let t = null; for (const e of s.enemies) if (e.y > 0.02 && (!t || e.hp > t.hp)) t = e;
    if (!t) return false;
    const a = Math.atan2(t.y - my, t.x - mx), b = lv(s, 'bore');
    shoot(s, h, mx, my, a, { speed: c.speed, dmg: c.dmg * st.atk * (1 + 0.35 * b), pierce: c.pierce, range: c.range, radius: c.radius * (1 + 0.3 * b), kind: 'snipe' });
    h.aim = a;
  }
  h.recoil = 1;
  s.events.push({ type: 'fire', id: h.id, x: mx, y: my, ang: h.aim, kind: c.kind });
  return true;
}

function support(s, h) {
  const c = h.cfg, d = lv(s, 'duo');
  healWall(s, c.repair);
  if (lv(s, 'shield')) s.wall.shield = Math.min(s.wall.max * 0.4, s.wall.shield + 18 * lv(s, 'shield'));
  const mates = s.heroes.filter((o) => o.cfg.kind !== 'support').sort((a, b) => a.buffT - b.buffT || (a.id === 'leader' ? -1 : 1)).slice(0, 1 + d);
  for (const m of mates) m.buffT = c.buffTime + d;
  s.events.push({ type: 'heal', x: h.x, y: h.y, amount: c.repair, to: mates.map((m) => m.id) });
}

function rollChoices(s) {
  const pool = UPGRADES.filter((u) => lv(s, u.id) < MAX_STACK && (u.group === 'all' || u.group === 'wall' || hasHero(s, u.group)));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(s.rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 3).map((u) => u.id);
}

export function applyPick(s, id) {
  if (lv(s, id) >= MAX_STACK) return false;
  s.up[id] = lv(s, id) + 1; s.picks.push(id);
  if (id === 'fort') { const add = WALL.hp * 0.2; s.wall.max += add; healWall(s, add); }
  s.events.push({ type: 'pick', id, lv: s.up[id] });
  return true;
}

/**
 * 行一步（DT 秒）。input：x = 隊長要去嘅位置（0–1；null = 唔郁）、burst = 撳咗爆發、pick = 三選一揀第幾個（0–2）。
 * 升級揀門嗰陣時間停住，淨係等 pick。
 */
export function step(s, input = {}) {
  s.events.length = 0;
  if (s.phase === 'levelup') {
    const id = s.choices?.[input.pick];
    if (id === undefined) return s;
    applyPick(s, id); s.pending--; s.choices = null; s.phase = 'play';
    if (s.pending > 0) openDoors(s);
    return s;
  }
  if (s.phase !== 'play') return s;
  const dt = DT; s.t += dt;
  const st = stats(s), lead = s.heroes[0];

  // 隊長跟手指
  if (typeof input.x === 'number') { const to = clamp(input.x, FIELD.minX, FIELD.maxX), d = to - lead.x, m = FIELD.leaderSpeed * dt; lead.x += Math.abs(d) <= m ? d : Math.sign(d) * m; }

  // 波數
  const W = s.wave, cfg = WAVES[W.n - 1];
  if (W.state === 'gap') { W.gap -= dt; if (W.gap <= 0) { W.state = 'run'; W.t = 0; } }
  else {
    W.t += dt;
    cfg.groups.forEach((g, i) => { while (W.spawned[i] < g.n && W.t >= g.at + W.spawned[i] * g.every) { spawnEnemy(s, g.type, laneX(s, g.lane)); W.spawned[i]++; } });
    if (!cfg.boss && W.t >= cfg.time && W.n < WAVES.length) startGap(s, W.n + 1);
  }

  // 爆發技
  const B = s.burst;
  if (B.t <= 0) B.charge = Math.min(BURST.need, B.charge + BURST.perSecond * dt);
  if (input.burst && B.t <= 0 && B.charge >= BURST.need) { B.t = BURST.time; B.tick = 0; B.charge = 0; s.events.push({ type: 'burst' }); }
  if (B.t > 0) {
    B.t -= dt; B.tick -= dt;
    if (B.tick <= 0) {
      B.tick += BURST.tick;
      const k = 1 - B.t / BURST.time, a = -Math.PI / 2 + Math.sin(k * Math.PI * 3) * 1.05;   // 左右掃三轉
      for (const off of [-0.16, 0, 0.16]) shoot(s, null, lead.x + lead.cfg.mx, lead.y - MUZZLE, a + off, { speed: BURST.speed, dmg: BURST.dmg * st.atk, pierce: BURST.pierce + st.pierce, range: 9, radius: 0.014, kind: 'burst' });
      s.events.push({ type: 'fire', id: 'leader', x: lead.x + lead.cfg.mx, y: lead.y - MUZZLE, ang: a, kind: 'burst' });
      lead.recoil = 1; lead.aim = a;
    }
  }

  // 小隊開火
  for (const h of s.heroes) {
    h.recoil = Math.max(0, h.recoil - dt * 7);
    const haste = h.buffT > 0 ? HEROES.hotaru.buff : 1; h.buffT = Math.max(0, h.buffT - dt);
    if (h.cfg.kind === 'support') { h.cd -= dt; if (h.cd <= 0) { h.cd += h.cfg.interval; support(s, h); } continue; }
    if (h === lead && B.t > 0) continue;   // 爆發期間隊長淨係掃射
    h.cd -= dt * st.rate * haste;
    if (h.cd <= 0) { if (fireHero(s, h)) h.cd += h.cfg.interval; else h.cd = 0; }
  }

  // 子彈
  for (let i = s.bullets.length - 1; i >= 0; i--) {
    const b = s.bullets[i], sp = Math.hypot(b.vx, b.vy) * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.left -= sp;
    let gone = b.left <= 0 || b.y < -0.1 || b.y > FIELD.bottom || b.x < -0.1 || b.x > 1.1;
    if (!gone) for (const e of s.enemies) {
      if (b.hit.has(e.id) || e.hp <= 0) continue;
      if (Math.hypot(e.x - b.x, e.y - b.y) > b.r + e.cfg.size * 0.42) continue;
      b.hit.add(e.id);
      const ex = e.x, ey = e.y;
      damage(s, e, b.dmg, { kind: b.kind, kb: b.kind === 'snipe' ? 0.02 : b.kind === 'shot' ? 0.012 : 0.006 });
      if (b.kind === 'shot' && lv(s, 'fire') && e.hp > 0) e.burn = { dps: 7 * lv(s, 'fire'), t: 3 };
      if (b.kind === 'snipe' && lv(s, 'splash')) { for (const o of [...s.enemies]) if (o !== e && Math.hypot(o.x - ex, o.y - ey) < 0.12) damage(s, o, b.dmg * 0.3 * lv(s, 'splash'), { kind: 'splash', crit: false }); s.events.push({ type: 'splash', x: ex, y: ey }); }
      if (!b.shard && lv(s, 'split') && b.kind !== 'snipe') { const n = lv(s, 'split') + 1; for (let k = 0; k < n; k++) { const a = b.ang + (k - (n - 1) / 2) * 0.7 + (n === 1 ? 0.5 : 0); s.bullets.push({ x: ex, y: ey, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, dmg: b.dmg * 0.4, pierce: 0, left: 0.32, r: 0.01, kind: 'shard', owner: b.owner, hit: new Set([e.id]), shard: true, ang: a }); } b.shard = true; }
      if (b.pierce-- <= 0) { gone = true; break; }
      if (s.phase !== 'play') break;
    }
    if (gone) s.bullets.splice(i, 1);
    if (s.phase !== 'play') break;
  }

  // 敵人
  if (s.phase === 'play') for (const e of [...s.enemies]) {
    const c = e.cfg, stop = FIELD.line - c.size * 0.35;
    e.flash = Math.max(0, e.flash - dt);
    if (e.burn) { e.burn.t -= dt; e.burnAcc += e.burn.dps * dt; if (e.burnAcc >= e.burn.dps * 0.5) { const a = e.burnAcc; e.burnAcc = 0; damage(s, e, a, { kind: 'burn', crit: false, kb: 0 }); } if (e.burn && e.burn.t <= 0) e.burn = null; if (e.hp <= 0) continue; }
    let sp = c.speed * (FIELD.line - e.y < 0.16 ? 1 - 0.2 * lv(s, 'grid') : 1);
    if (c.boss) {
      e.sumT -= dt; if (e.sumT <= 0) { e.sumT = c.summonEvery; for (const t of c.summon) spawnEnemy(s, t, clamp(e.x + (s.rng() - 0.5) * 0.5, FIELD.roadL + 0.03, FIELD.roadR - 0.03), e.y + 0.08); s.events.push({ type: 'summon', x: e.x, y: e.y }); }
      if (e.dashT > 0) { e.dashT -= dt; sp = c.dashSpeed; }
      else { e.dashCd -= dt; if (e.dashCd <= 0 && e.y < stop) { e.dashCd = c.dashEvery; e.dashT = c.dashTime; s.events.push({ type: 'dash', x: e.x, y: e.y }); } if (e.y >= c.holdAt) sp = 0; }
    }
    if (e.y < stop) { e.y = Math.min(stop, e.y + sp * dt); e.at = false; }
    else {
      e.at = true;
      if (c.boom) { hitWall(s, c.boom, e.x); s.events.push({ type: 'explode', x: e.x, y: e.y }); kill(s, e, true); continue; }
      e.atkT -= dt;
      if (e.atkT <= 0) { e.atkT = c.hit; hitWall(s, c.atk, e.x); if (lv(s, 'thorn')) damage(s, e, 9 * lv(s, 'thorn'), { kind: 'thorn', crit: false, kb: 0 }); }
    }
    if (c.boom) e.warn = FIELD.line - e.y < c.warnAt;
    if (s.phase !== 'play') break;
  }

  // 經驗光點：飛一陣先入帳
  for (let i = s.orbs.length - 1; i >= 0; i--) { const o = s.orbs[i]; o.t += dt; if (o.t >= 0.7) { s.orbs.splice(i, 1); addXp(s, o.v); s.events.push({ type: 'xp' }); } }
  if (s.pending > 0 && s.phase === 'play') openDoors(s);
  return s;
}

function openDoors(s) {
  const c = rollChoices(s);
  if (!c.length) { s.pending = 0; healWall(s, s.wall.max * 0.1); return; }   // 全部強化滿晒：改為修防線
  s.choices = c; s.phase = 'levelup'; s.events.push({ type: 'levelup', level: s.level, choices: c });
}

/** 成關理論上幾耐（唔計首領戰同揀門停住嘅時間）。 */
export const scheduleLength = () => WAVES.reduce((t, w) => t + GAP + w.time, 0);
