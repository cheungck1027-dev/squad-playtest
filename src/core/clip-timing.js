export function stepClip(mode, t, attack) {
const inside = t > attack.start && t < attack.end;
if (mode === 'attack') {
if (!inside) return { mode: 'idle', seekTo: null };
for (const [from, to] of attack.skip ?? []) if (t >= from && t < to) return { mode: 'attack', seekTo: to };
return { mode: 'attack', seekTo: null };
}
return { mode: 'idle', seekTo: inside ? attack.end : null };
}
export function triggerClip(mode, t, attack, lead) {
const from = Math.max(attack.start, attack.strike - (attack.lead ?? lead));
if (mode === 'attack' && t >= from - 0.02 && t < attack.strike) return { mode: 'attack', seekTo: null };
return { mode: 'attack', seekTo: from };
}

//# sourceURL=src/core/clip-timing.js