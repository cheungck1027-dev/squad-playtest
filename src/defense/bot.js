import { BURST, FIELD } from '@ns/src/data/defense.js';
const PREFER = ['atk', 'rate', 'triple', 'pierce', 'crit', 'split', 'twin', 'iai', 'cluster', 'bore', 'fire', 'splash', 'duo', 'leech', 'aegis', 'fort', 'thorn', 'grid', 'lamp', 'xp'];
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

//# sourceURL=src/defense/bot.js