// 守線射擊試玩版（062）——主程式：迴圈、操作、介面（開始、三道門、暫停、結算）。唔接存檔、唔接主遊戲。
// 網址參數（試玩／測試用）：?auto=good|random|idle 自動玩；?speed=2；?seed=N；?safe=上,下（模擬安全區）；?mute=1。

import { BURST, DT, FIELD, MAX_STACK, TEXT, UPGRADES, WAVES, upgradeOf } from './data.js';
import { createGame, spawnEnemy, step } from './sim.js';
import { botInput } from './bot.js';
import { loadAssets } from './assets.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
if (params.has('safe')) { const [t, b] = params.get('safe').split(',').map((v) => Math.max(0, parseInt(v, 10) || 0)); document.documentElement.style.setProperty('--sat', `${t}px`); document.documentElement.style.setProperty('--sab', `${b ?? 0}px`); }

const ICONS = {
  sword: '<path d="M5 19l3-1 10-10V5h-3L5 15zM14 6l4 4"/>', bolt: '<path d="M13 3L5 13h6l-1 8 8-11h-6z"/>', star: '<path d="M12 3l2.6 5.6 6 .7-4.500 4.100 1.300 6-5.400-3.100-5.400 3.100 1.300-6L3.400 9.300l6-.7z"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6M4 7v10"/>', fork: '<path d="M12 21v-8M12 13L6 5M12 13l6-8M6 5h3M6 5v3M18 5h-3M18 5v3"/>', heart: '<path d="M12 20C6 15.800 3.500 12.700 3.500 9.500 3.500 7 5.400 5 7.800 5c1.600 0 3.100.9 4.200 2.500C13.100 5.900 14.600 5 16.200 5c2.400 0 4.300 2 4.300 4.500 0 3.200-2.500 6.300-8.500 10.500z"/>',
  orb: '<circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', burst: '<path d="M4 8h9M4 12h13M4 16h9M17 8l3 4-3 4"/>', flame: '<path d="M12 21c-3.600 0-6-2.400-6-5.600 0-2.600 1.600-4.300 3-6.100.9 1.500 1.700 2.100 2.500 2.300-.3-3 1-5.500 3-7.600.3 3.300 3.500 5.900 3.500 10.500 0 3.900-2.600 6.500-6 6.500z"/>',
  scope: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', blast: '<path d="M12 3l1.800 5.200L19 6l-2.200 5.200L22 13l-5.200 1.800L19 20l-5.200-2.200L12 23l-1.800-5.200L5 20l2.200-5.200L2 13l5.200-1.800L5 6l5.200 2.200z"/>',
  duo: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.6-3 2.600-4.500 5-4.500s4.400 1.500 5 4.500M11 19c.6-3 2.600-4.500 5-4.500s4.400 1.500 5 4.500"/>', shield: '<path d="M12 3l7 3v5c0 4.400-2.800 8-7 10-4.200-2-7-5.600-7-10V6z"/>',
  wall: '<path d="M3 6h18v12H3zM3 12h18M9 6v6M15 12v6M9 18v-6"/>', thorn: '<path d="M3 19h18M6 19l2-9 2 9M11 19l2-12 2 12M16 19l1.500-8L19 19"/>', grid: '<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/><path d="M12 9l-1.500 3h3L12 15"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', sound: '<path d="M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 10v4h3l5 4V6l-5 4zM16 9l5 6M21 9l-5 6"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] ?? ''}</svg>`;

const audio = createAudio(); audio.setMuted(params.get('mute') === '1');
const cv = $('cv'), app = $('app');
let assets, R, s = null, running = false, paused = false, speed = Math.max(1, Math.min(4, parseFloat(params.get('speed') ?? '1') || 1)), slowT = 0, acc = 0, last = 0;
let auto = params.get('auto'), doorsOpen = false, pointerX = null, wantBurst = false, shownLow = false;
const keys = new Set(), frames = [];

// ---------- 介面文字 ----------
$('stageName').textContent = TEXT.stage; $('startTitle').textContent = TEXT.stage; $('btnStart').textContent = TEXT.start; $('btnAgain').textContent = TEXT.again;
$('startHow').innerHTML = TEXT.how.map((t) => `<li>${t}</li>`).join('');
$('pause').querySelector('h2').textContent = TEXT.paused; $('btnResume').textContent = TEXT.resume; $('doors').querySelector('h2').textContent = TEXT.pick;
$('btnPause').innerHTML = svg('pause'); $('btnUlt').querySelector('span').textContent = TEXT.burst; $('cutin').querySelector('b').textContent = TEXT.burst;
const paintMute = () => { $('btnMute').innerHTML = svg(audio.muted() ? 'mute' : 'sound'); $('btnMute').setAttribute('aria-label', audio.muted() ? TEXT.sound : TEXT.mute); };
paintMute();

// ---------- 版面 ----------
function layout() {
  const sab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0;   // env() 讀唔到數值時當 0（角色腳底已經離底 2%）
  R?.resize(app.clientWidth, app.clientHeight, sab, Math.min(2, globalThis.devicePixelRatio || 1));
}
addEventListener('resize', layout);

// ---------- 橫額 ----------
const bannerQ = []; let bannerBusy = false;
function banner(text, sub = '') {
  bannerQ.push([text, sub]); if (bannerBusy) return;
  const next = () => { const b = bannerQ.shift(); if (!b) { bannerBusy = false; return; } bannerBusy = true; const el = $('banner'); el.innerHTML = `${b[0]}${b[1] ? `<small>${b[1]}</small>` : ''}`; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); setTimeout(next, reduced ? 900 : 1150); };
  next();
}

// ---------- 三道門 ----------
function showDoors(choices) {
  doorsOpen = true; const row = $('doors').querySelector('.row'); row.replaceChildren();
  choices.forEach((id, i) => {
    const u = upgradeOf(id), lv = s.up[id] ?? 0, d = document.createElement('button'); d.type = 'button'; d.className = 'door'; d.style.setProperty('--i', String(i)); d.dataset.door = id;
    d.innerHTML = `<span class="ic">${svg(u.icon)}</span><b>${u.name}</b><p>${u.text(lv + 1)}</p><span class="pips">${Array.from({ length: MAX_STACK }, (_, k) => `<i class="${k < lv ? 'on' : k === lv ? 'new' : ''}"></i>`).join('')}</span><em>${TEXT.lv(lv + 1)}</em>`;
    d.addEventListener('click', () => pickDoor(i));
    row.append(d);
  });
  $('doors').classList.add('show'); $('doors').hidden = false; audio.play('levelup');
}
let picking = false;
function pickDoor(i) {
  if (!doorsOpen || picking || !s.choices?.[i]) return; picking = true;
  const doors = [...$('doors').querySelectorAll('.door')]; doors.forEach((d, k) => d.classList.add(k === i ? 'open' : 'shut'));
  audio.play('door');
  setTimeout(() => { picking = false; doorsOpen = false; $('doors').classList.remove('show'); $('doors').hidden = true; feed(step(s, { pick: i })); }, reduced || auto ? 160 : 620);
}

// ---------- 規則事件 → 介面 ----------
function feed(state) {
  const ev = state.events; if (!ev.length) return;
  for (const name of R.onEvents(state, ev)) audio.play(name);
  for (const e of ev) {
    if (e.type === 'wave') { banner(e.boss ? TEXT.bossWave : TEXT.wave(e.n)); audio.play('wave'); }
    else if (e.type === 'join') banner(TEXT.join(e.name));
    else if (e.type === 'levelup') showDoors(e.choices);
    else if (e.type === 'burst') { if (!reduced) slowT = BURST.slowmo; const c = $('cutin'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
    else if (e.type === 'won' || e.type === 'lost') setTimeout(() => finish(e.type), e.type === 'won' ? 1400 : 700);
  }
}

function hud() {
  const t = Math.floor(s.t); $('clock').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('waveNo').textContent = `${Math.min(s.wave.n, WAVES.length)} / ${WAVES.length}`;
  $('lvText').textContent = TEXT.lv(s.level); $('xpFill').style.width = `${Math.min(100, s.xp / s.need * 100)}%`;
  const u = $('btnUlt'), p = s.burst.t > 0 ? s.burst.t / BURST.time * 100 : s.burst.charge / BURST.need * 100; u.querySelector('i').style.setProperty('--p', p.toFixed(1)); u.classList.toggle('ready', s.burst.charge >= BURST.need && s.burst.t <= 0);
  const wf = s.wall.hp / s.wall.max, wb = $('wallBar'); wb.querySelector('b').style.width = `${Math.max(0, wf * 100)}%`; wb.querySelector('u').style.width = `${Math.min(100, s.wall.shield / s.wall.max * 100)}%`; wb.classList.toggle('low', wf < 0.3); wb.classList.toggle('mid', wf >= 0.3 && wf < 0.6); $('wallNum').textContent = `${Math.round(wf * 100)}%`;
  const b = $('bossBar'); b.hidden = !s.boss; if (s.boss) b.querySelector('b').style.width = `${Math.max(0, s.boss.hp / s.boss.max * 100)}%`;
  const low = R.low() > 0 && s.phase === 'play'; $('edge').classList.toggle('on', low); if (low) audio.play('alarm');
}

function finish(kind) {
  running = false; audio.play(kind === 'won' ? 'win' : 'lose');
  $('endTitle').textContent = kind === 'won' ? TEXT.win : TEXT.lose;
  const t = Math.floor(s.t);
  $('endStats').innerHTML = [[TEXT.time, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`], [TEXT.kills, s.kills], [TEXT.low, `${Math.round(s.wall.minFrac * 100)}%`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const got = UPGRADES.filter((u) => s.up[u.id]);
  $('endPicks').innerHTML = got.length ? got.map((u) => `<span>${svg(u.icon)}${u.name} ${TEXT.lv(s.up[u.id])}</span>`).join('') : `<span>${TEXT.none}</span>`;
  $('end').dataset.result = kind; $('end').hidden = false; $('end').classList.add('show'); $('edge').classList.remove('on');
}

function start() {
  audio.unlock(); audio.play('click');
  s = createGame(parseInt(params.get('seed') ?? '', 10) || (Date.now() % 100000) + 1);
  running = true; paused = false; acc = 0; slowT = 0; doorsOpen = false; picking = false; pointerX = null; wantBurst = false; bannerQ.length = 0;
  for (const id of ['start', 'end', 'doors', 'pause']) { $(id).classList.remove('show'); $(id).hidden = true; }
  $('hud').hidden = false; layout(); feed(s);
}

// ---------- 操作 ----------
const fieldX = (ev) => (ev.clientX - cv.getBoundingClientRect().left) / cv.getBoundingClientRect().width;
cv.addEventListener('pointerdown', (ev) => { audio.unlock(); pointerX = fieldX(ev); try { cv.setPointerCapture(ev.pointerId); } catch { /* 冇都得 */ } });
cv.addEventListener('pointermove', (ev) => { if (pointerX !== null && (ev.buttons || ev.pointerType === 'touch')) pointerX = fieldX(ev); });
const release = () => { pointerX = null; }; cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
$('btnUlt').addEventListener('click', () => { audio.unlock(); wantBurst = true; });
$('btnStart').addEventListener('click', start); $('btnAgain').addEventListener('click', start);
$('btnMute').addEventListener('click', () => { audio.unlock(); audio.setMuted(!audio.muted()); paintMute(); });
$('btnSpeed').addEventListener('click', () => { speed = speed >= 2 ? 1 : speed + 0.5; $('btnSpeed').textContent = `×${speed}`; audio.play('click'); });
$('btnSpeed').textContent = `×${speed}`;
const setPaused = (on) => { if (!running || doorsOpen) return; paused = on; $('pause').hidden = !on; $('pause').classList.toggle('show', on); };
$('btnPause').addEventListener('click', () => setPaused(true)); $('btnResume').addEventListener('click', () => setPaused(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
addEventListener('keydown', (ev) => { keys.add(ev.key); if (ev.key === ' ') { wantBurst = true; ev.preventDefault(); } if (doorsOpen && ['1', '2', '3'].includes(ev.key)) pickDoor(Number(ev.key) - 1); if (ev.key === 'Escape') setPaused(!paused); });
addEventListener('keyup', (ev) => keys.delete(ev.key));

function input() {
  if (auto) { const i = botInput(s, auto); return i; }
  let x = pointerX;
  if (x === null && (keys.has('ArrowLeft') || keys.has('ArrowRight') || keys.has('a') || keys.has('d'))) x = s.heroes[0].x + ((keys.has('ArrowRight') || keys.has('d')) ? 0.2 : -0.2);
  const b = wantBurst; wantBurst = false;
  return { x, burst: b };
}

// ---------- 迴圈 ----------
function frame(now) {
  requestAnimationFrame(frame);
  const real = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  frames.push(real * 1000); if (frames.length > 180) frames.shift();
  if (!s) return;
  if (running && !paused) {
    if (s.phase === 'levelup') { if (auto && doorsOpen && !picking) pickDoor(botInput(s, auto).pick); }
    else {
      const slow = slowT > 0 ? BURST.slowScale : 1; slowT = Math.max(0, slowT - real);
      acc += real * speed * slow; let n = 0;
      while (acc >= DT && n++ < 12 && s.phase === 'play') { acc -= DT; feed(step(s, input())); }
      if (n >= 12) acc = 0;
    }
    hud();
  }
  R.draw(s, running && !paused && s.phase !== 'levelup' ? real * speed * (slowT > 0 ? BURST.slowScale : 1) : paused ? 0 : real * 0.25);
}

(async () => {
  assets = await loadAssets();
  R = createRenderer(cv, assets, { reduced });
  if (assets.cutin) $('cutin').querySelector('img').src = assets.cutin.src;
  layout();
  s = createGame(1); s.phase = 'idle';   // 開始畫面後面先畫個空戰場
  requestAnimationFrame((t) => { last = t; frame(t); });
  // 試玩／測試用嘅掣（唔影響遊戲）
  globalThis.__def = {
    state: () => s, assets: () => ({ placeholders: assets.placeholders }), start, setAuto: (p) => { auto = p || null; }, setSpeed: (v) => { speed = v; $('btnSpeed').textContent = `×${v}`; },
    perf: () => { const a = frames.slice(-120); return { avg: a.reduce((x, y) => x + y, 0) / a.length, worst: Math.max(...a), enemies: s.enemies.length, fx: R.counts() }; },
    stress: (n = 150) => { for (let i = 0; i < n; i++) spawnEnemy(s, ['walker', 'runner', 'armor'][i % 3], 0.08 + Math.random() * 0.84, Math.random() * FIELD.line * 0.8); return s.enemies.length; },
    result: () => ({ phase: s.phase, time: s.t, low: s.wall.minFrac, kills: s.kills, level: s.level, wave: s.wave.n, picks: s.picks }),
  };
  if (auto) start();
})();
