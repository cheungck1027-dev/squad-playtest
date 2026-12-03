export const BULLET_3D = {
beat: { every: 4, width: 1.4, len: 1.3, white: 0.5, flash: 1.5, recoil: 1.7 },
rows: { width: 0.07, halo: 0.12, backRow: 0.07 },
jitter: { len: 0.2, bright: 0.22, x: 0.006 },
forms: [
{ shape: 'tracer', core: '255,236,190', glow: '255,138,44', mix: 0.55, len: 0.17, width: 0.024, flat: 1, halo: 2.6, haloLen: 1.25, swing: 0, ring: false },
{ shape: 'orb', core: '225,255,248', glow: '36,226,190', mix: 0.5, len: 0.2, width: 0.05, flat: 1, halo: 1.7, haloLen: 1.05, swing: 0.05, ring: false },
{ shape: 'lance', core: '246,232,255', glow: '178,104,255', mix: 0.35, len: 0.6, width: 0.03, flat: 1, halo: 2.2, haloLen: 1.05, swing: 0, ring: true },
{ shape: 'blade', core: '255,252,238', glow: '255,204,98', mix: 0.3, len: 0.075, width: 0.12, flat: 0.3, halo: 1.25, haloLen: 2.2, swing: 0, ring: false },
],
};
export const bullet3d = (form) => BULLET_3D.forms[Math.max(0, Math.min(form, BULLET_3D.forms.length - 1))];

//# sourceURL=src/data/bullet3d.js