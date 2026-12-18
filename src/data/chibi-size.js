export const CHIBI_FIG_H = 280;
export const CHIBI_SIZE = {
falcon: { bodyH: 253, headH: 67 },
suzu: { bodyH: 270, headH: 71 },
kiri: { bodyH: 268, headH: 67 },
tate: { bodyH: 245, headH: 65 },
akari: { bodyH: 278, headH: 82 },
homura: { bodyH: 271, headH: 74 },
hotaru: { bodyH: 272, headH: 76 },
gen: { bodyH: 243, headH: 64 },
};
const IDS = Object.keys(CHIBI_SIZE), mean = (f) => IDS.reduce((a, k) => a + f(CHIBI_SIZE[k], k), 0) / IDS.length;
const MB = mean((s) => s.bodyH), MH = mean((s) => s.headH), RAW = Object.fromEntries(IDS.map((k) => [k, 0.5 * MB / CHIBI_SIZE[k].bodyH + 0.5 * MH / CHIBI_SIZE[k].headH]));
const C = MB / mean((s, k) => s.bodyH * RAW[k]);
export const CHIBI_NORM = Object.fromEntries(IDS.map((k) => [k, Math.round(RAW[k] * C * 1e4) / 1e4]));
export const chibiNorm = (id) => CHIBI_NORM[id] ?? 1;
export const chibiTop = (id) => (CHIBI_SIZE[id] ? CHIBI_SIZE[id].bodyH / CHIBI_FIG_H : 1);
export const CHIBI_BAR_GAP = 0.035;

//# sourceURL=src/data/chibi-size.js