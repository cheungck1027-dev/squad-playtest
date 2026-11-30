// 守線射擊試玩版（062）——數值表：戰場、小隊、敵人、波數、強化。規則喺 sim.js，畫面喺 render.js。
// 座標：x 由 0（左）到 1（右）；y 由 0（戰場頂，敵人入場）向下，防線喺 FIELD.line，小隊企喺 FIELD.squad。

export const DT = 1 / 60;

export const FIELD = {
  line: 1.2,          // 防線（上緣）嘅 y
  squad: 1.5,         // 小隊腳底嘅 y
  bottom: 1.52,       // 戰場底
  minX: 0.08, maxX: 0.92,
  leaderSpeed: 1.6,   // 隊長跟手指最快每秒行幾多
  roadL: 0.2, roadR: 0.8,   // 敵人行嘅馬路（地圖中間）；小隊企喺底部廣場，成個闊度都行得
  muzzle: 0.17,       // 槍口喺腳底對上幾多（角色圖嘅頂端）
};
/**
 * 畫面比例（照統籌畀嘅目標畫面，全部係畫面高或者闊嘅幾分之幾）：
 * 敵人出生（y = 0）喺畫面高 12%（發光嘅門下面）；防線上緣喺 75%；角色腳底喺 98%；防線闊 92.6%；角色高 = 闊嘅 27.8%。
 */
export const VIEW = { spawn: 0.12, line: 0.75, feet: 0.98, wallW: 0.926, heroH: 0.278 };

export const WALL = { hp: 460, lowAt: 0.3 };

/** 經驗：升第 n 級（由 1 級升 2 級係 n = 1）要幾多。 */
export const xpNeed = (n) => 6 + n * 7;
export const MAX_STACK = 3;

// ---------- 小隊 ----------
// kind：rifle 連射打最近；shotgun 扇形近距離；sniper 單發穿透，優先打血最多；support 唔攻擊，修防線同幫隊友加攻速
export const HEROES = {
  leader: { id: 'leader', name: '隼', role: '突擊步槍', kind: 'rifle', color: '#B7A6E8', x: 0.6, mx: 0.035, movable: true, interval: 0.2, dmg: 7.5, speed: 2.4, range: 9, pierce: 0, radius: 0.012 },
  homura: { id: 'homura', name: '焰', role: '霰彈槍', kind: 'shotgun', color: '#F07A2B', x: 0.39, mx: 0.03, interval: 1.1, dmg: 10, speed: 2.0, range: 0.5, pellets: 5, spread: 0.36, pierce: 0, radius: 0.012 },
  gen: { id: 'gen', name: '弦', role: '狙擊槍', kind: 'sniper', color: '#7B4FC4', x: 0.18, mx: 0.012, interval: 1.7, dmg: 66, speed: 4.2, range: 9, pierce: 99, radius: 0.016 },
  hotaru: { id: 'hotaru', name: '螢', role: '浮燈', kind: 'support', color: '#8FCFAE', x: 0.82, interval: 6, repair: 14, buff: 1.5, buffTime: 3 },
};
/** 開場只有隊長；第幾波開始前邊個趕到。 */
export const JOINS = { 2: 'homura', 4: 'gen', 6: 'hotaru' };

/** 爆發技（隊長）：全屏掃射。charge = 儲滿要幾多（擊殺同命中會儲）；time = 掃幾耐；每 tick 一排子彈。 */
export const BURST = { need: 100, perKill: 2.2, perSecond: 0.9, time: 3, tick: 0.06, dmg: 13, pierce: 2, speed: 2.8, slowmo: 0.55, slowScale: 0.35 };

// ---------- 敵人 ----------
// hp、speed（每秒行幾多）、atk（每下打防線幾多）、hit（幾耐打一下）、xp、size（判定幾大，× 戰場闊）、tall（畫幾高，× 戰場闊——照目標畫面）
export const ENEMIES = {
  walker: { id: 'walker', name: '遊蝕', hp: 34, speed: 0.1, atk: 4, hit: 1, xp: 1, size: 0.1, tall: 0.139, color: '#6E5A8A' },
  runner: { id: 'runner', name: '疾蝕', hp: 14, speed: 0.25, atk: 3, hit: 0.7, xp: 1, size: 0.075, tall: 0.102, color: '#4FA3A0' },
  armor: { id: 'armor', name: '甲蝕', hp: 240, speed: 0.06, atk: 9, hit: 1.4, xp: 4, size: 0.14, tall: 0.176, color: '#3F4763' },
  bomber: { id: 'bomber', name: '爆蝕', hp: 46, speed: 0.14, atk: 0, hit: 0, xp: 2, size: 0.1, tall: 0.148, color: '#C2553D', boom: 26, warnAt: 0.32 },   // warnAt：離防線幾遠開始閃
  boss: { id: 'boss', name: '門蝕', hp: 6600, speed: 0.05, atk: 14, hit: 1.2, xp: 30, size: 0.3, tall: 0.306, color: '#2A2240', boss: true,
    size2: 0.2, summonEvery: 5.5, summon: ['runner', 'runner', 'runner', 'walker'], dashEvery: 9, dashTime: 0.7, dashSpeed: 0.3, holdAt: 0.5 },   // holdAt：行到呢度之後淨係靠衝刺推前
};
/** 每一波敵人血量乘幾多。 */
export const hpScale = (wave) => 1 + 0.245 * (wave - 1) + 0.07 * (wave - 1) ** 2;

// ---------- 波數 ----------
// 每波：time = 幾耐（秒）；groups = 幾組敵人，每組由 at 秒開始，每 every 秒出一隻，出 n 隻；lane = 'spread' 分散／'mid' 中間／'left'／'right'
export const GAP = 2;   // 波同波之間喘息
export const WAVES = [
  { time: 15, groups: [{ type: 'walker', n: 8, at: 0, every: 1.7 }] },
  { time: 16, groups: [{ type: 'walker', n: 9, at: 0, every: 1.6 }, { type: 'runner', n: 8, at: 5, every: 1.0 }] },
  { time: 17, groups: [{ type: 'walker', n: 12, at: 0, every: 1.3 }, { type: 'runner', n: 12, at: 3, every: 0.9 }, { type: 'armor', n: 1, at: 8, every: 1 }] },
  { time: 18, groups: [{ type: 'walker', n: 14, at: 0, every: 1.2 }, { type: 'runner', n: 16, at: 2, every: 0.8 }, { type: 'bomber', n: 3, at: 6, every: 3.5 }, { type: 'armor', n: 2, at: 9, every: 4 }] },
  { time: 18, groups: [{ type: 'walker', n: 18, at: 0, every: 0.95 }, { type: 'runner', n: 22, at: 1, every: 0.65 }, { type: 'bomber', n: 6, at: 3, every: 2.4 }, { type: 'armor', n: 3, at: 5, every: 4 }] },
  { time: 19, groups: [{ type: 'walker', n: 22, at: 0, every: 0.8 }, { type: 'runner', n: 28, at: 1, every: 0.55 }, { type: 'bomber', n: 8, at: 2, every: 2 }, { type: 'armor', n: 4, at: 4, every: 3.4 }] },
  { time: 20, groups: [{ type: 'walker', n: 26, at: 0, every: 0.72 }, { type: 'runner', n: 36, at: 0.5, every: 0.48 }, { type: 'bomber', n: 9, at: 2, every: 1.9 }, { type: 'armor', n: 6, at: 3, every: 2.7 }] },
  { time: 20, groups: [{ type: 'walker', n: 28, at: 0, every: 0.68 }, { type: 'runner', n: 40, at: 0.5, every: 0.45 }, { type: 'bomber', n: 10, at: 2, every: 1.8 }, { type: 'armor', n: 7, at: 2, every: 2.5 }] },
  { time: 0, boss: true, groups: [{ type: 'boss', n: 1, at: 0.5, every: 1, lane: 'mid' }, { type: 'walker', n: 10, at: 3, every: 2.2 }] },   // 首領波：打低首領先完
];

// ---------- 強化（三選一；每個最多疊 MAX_STACK 級） ----------
// group：all 通用／wall 防線／角色 id（嗰個角色喺場先會出現）。text(lv) = 升到 lv 級嘅效果說明。
export const UPGRADES = [
  { id: 'atk', group: 'all', icon: 'sword', name: '火力校準', text: (lv) => `全隊攻擊力 +${12 * lv}%` },
  { id: 'rate', group: 'all', icon: 'bolt', name: '急速裝填', text: (lv) => `全隊攻速 +${10 * lv}%` },
  { id: 'crit', group: 'all', icon: 'star', name: '弱點解析', text: (lv) => `暴擊率 +${12 * lv}%，暴擊傷害兩倍` },
  { id: 'pierce', group: 'all', icon: 'arrow', name: '穿甲彈', text: (lv) => `子彈穿透 +${lv}` },
  { id: 'split', group: 'all', icon: 'fork', name: '裂變彈頭', text: (lv) => `子彈命中後分裂出 ${lv + 1} 枚碎片（傷害四成）` },
  { id: 'leech', group: 'all', icon: 'heart', name: '戰地回收', text: (lv) => `每次擊殺修復防線 ${(0.8 * lv).toFixed(1)}` },
  { id: 'xp', group: 'all', icon: 'orb', name: '門的回響', text: (lv) => `經驗 +${20 * lv}%` },
  { id: 'triple', group: 'leader', icon: 'burst', name: '隼 · 三連點射', text: (lv) => `隼每次開火多射 ${lv} 發（多出的每發六成傷害）` },
  { id: 'fire', group: 'homura', icon: 'flame', name: '焰 · 燃燒彈', text: (lv) => `霰彈命中留火，每秒 ${7 * lv} 傷害，持續 3 秒` },
  { id: 'bore', group: 'gen', icon: 'scope', name: '弦 · 貫穿強化', text: (lv) => `狙擊傷害 +${35 * lv}%，彈道加粗` },
  { id: 'splash', group: 'gen', icon: 'blast', name: '弦 · 爆頭濺射', text: (lv) => `狙擊命中濺射周圍，傷害 ${30 * lv}%` },
  { id: 'duo', group: 'hotaru', icon: 'duo', name: '螢 · 雙人加速', text: (lv) => `浮燈同時為 ${lv + 1} 名隊友加速，持續 +${lv} 秒` },
  { id: 'shield', group: 'hotaru', icon: 'shield', name: '螢 · 護盾', text: (lv) => `每次修復附送 ${18 * lv} 點護盾（先扣護盾）` },
  { id: 'fort', group: 'wall', icon: 'wall', name: '加固防線', text: (lv) => `防線耐久上限 +${20 * lv}%，並即時修復同等數值` },
  { id: 'thorn', group: 'wall', icon: 'thorn', name: '帶刺路障', text: (lv) => `攻擊防線的敵人每下反受 ${9 * lv} 傷害` },
  { id: 'grid', group: 'wall', icon: 'grid', name: '電網', text: (lv) => `貼近防線的敵人減速 ${20 * lv}%` },
];
export const upgradeOf = (id) => UPGRADES.find((u) => u.id === id);

export const TEXT = {
  stage: '第一道門 · 褪色的街',
  how: ['拖動畫面左右移動隼，隊員會自動瞄準開火。', '擊倒「蝕」收集光點；每次升級，三道門任選一道。', '守住防線，撐過八波，擊倒首領「門蝕」。'],
  start: '開始', again: '再玩一次', win: '守住了', lose: '防線失守', wave: (n) => `第 ${n} 波`, bossWave: '首領 · 門蝕',
  join: (name) => `${name} 趕到`, pick: '三道門，選一道', burst: '爆發', time: '用時', kills: '擊倒', low: '防線最低', picked: '選過的強化', none: '未選過強化',
  combo: (n) => `${n} 連殺`, lv: (n) => `Lv ${n}`, paused: '暫停', resume: '繼續', mute: '靜音', sound: '音效',
};
