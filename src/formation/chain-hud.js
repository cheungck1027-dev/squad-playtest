export const CHAIN_HOLD = 0.6;
export const CHAIN_FADE_MS = 180;
export function chainHud(s, hold = -1) {
const V = s?.chainShow, live = !!(s?.fixed && V && V.n >= 2 && s.t <= V.until + 1e-6);
return { on: live || !!(s?.fixed && s.phase === 'fight' && s.t <= hold), n: live ? V.n : 0 };
}

//# sourceURL=src/formation/chain-hud.js