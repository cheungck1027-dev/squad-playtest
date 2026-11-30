// 自動試玩（062）：平衡模擬同瀏覽器 ?auto=1 用。唔係遊戲規則嘅一部分。
// 策略：good = 隊長行去最近防線嗰隻敵人對落、能量滿而敵人多就放爆發、強化揀攻擊向；idle = 唔郁、唔放爆發、淨係揀冇用嘅。

import { BURST, FIELD } from './data.js';

const PREFER = ['atk', 'rate', 'triple', 'pierce', 'crit', 'split', 'bore', 'fire', 'splash', 'duo', 'leech', 'fort', 'thorn', 'grid', 'shield', 'xp'];

export function botInput(s, policy = 'good') {
  if (s.phase === 'levelup') {
    if (policy === 'idle') { const i = s.choices.findIndex((id) => id === 'xp'); return { pick: i >= 0 ? i : s.choices.length - 1 }; }
    if (policy === 'random') return { pick: Math.floor(s.rng() * s.choices.length) };
    let best = 0; for (let i = 1; i < s.choices.length; i++) if (PREFER.indexOf(s.choices[i]) < PREFER.indexOf(s.choices[best])) best = i;
    return { pick: best };
  }
  if (policy === 'idle') return {};
  let t = null; for (const e of s.enemies) if (e.y > 0 && (!t || e.y > t.y)) t = e;
  const near = s.enemies.filter((e) => e.y > FIELD.line * 0.45).length;
  return { x: t ? t.x : 0.5, burst: s.burst.charge >= BURST.need && (near >= 8 || (s.boss && s.boss.y > 0.2)) };
}
