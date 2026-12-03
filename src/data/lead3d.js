import { MODELS_READY } from '@ns/src/data/model-assets.js';
const F1 = 'arms-pose.glb';
const ARMS = { clip: 'Running forward', at: 3.0 };
const LEADER = { model: 'leader-v3.glb', run: 'run', arms: ARMS, animFrom: F1, device: null, aura: null, tall: 1 };
export const LEAD_3D = { forms: [LEADER, LEADER, LEADER, LEADER] };
export function lead3d(form) {
const forms = LEAD_3D.forms, own = forms[Math.max(0, Math.min(form, forms.length - 1))];
return { animFrom: null, arms: null, device: null, aura: null, ...(own ?? forms[0]), own: !!own };
}
export const lead3dModels = () => [...new Set(LEAD_3D.forms.filter(Boolean).flatMap((f) => [f.model, f.animFrom]).filter(Boolean))];
export const isArmTrack = (name) => /(Left|Right)(Shoulder|Arm|ForeArm|Hand)/.test(name);
export const MATE_3D = {
suzu: { model: 'suzu-v3.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '255,128,160', tall: 0.95,
devices: [] },
kiri: { model: 'kiri-v3.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '40,200,176', tall: 1.01,
devices: [{ shape: 'model', model: 'w-sword.glb', length: 0.72, grip: 0.1, left: 0.04, at: [0, 0], hold: [0.1, -0.06, 0.12], pitch: 58, radius: [0.014, 0.014], around: 0, wrap: 0.8, curl: [80, 80, 55], hands: ['r', 'l'] }],
swing: { from: 58, to: -8, time: 0.14, back: 0.35 },
coat: { below: 0.02, keep: 0.45, off: 0.06, low: 0.4, tint: { max: ['g', 70], over: [] } } },
tate: { model: 'tate-v3.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '70,120,255', tall: 1.04,
devices: [{ shape: 'model', model: 'w-spear.glb', length: 1.15, grip: 0.3, left: 0.52, at: [0, 0], hands: ['r', 'l'], hold: [0.15, -0.04, 0.05], pitch: 14, radius: [0.012, 0.012], around: 20, wrap: 0.7, curl: [80, 75, 50] }],
thrust: { dist: 0.14, time: 0.08, back: 0.3 },
coat: { below: 0.03, keep: 0.25, off: 0, tint: [{ min: ['b', 60], over: [['b', 'r', 1.5], ['b', 'g', 1.35]] }, { min: ['g', 165], over: [['r', 'b', 0.8], ['b', 'r', 0.9]], off: 0, low: 0.36, lowOff: 0.065 }] } },
akari: { model: 'akari-v3.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '255,84,140', tall: 0.99,
devices: [
{ shape: 'model', model: 'w-drone.glb', length: 0.15, grip: 0, left: 0, at: [0, 0], hands: [], hold: [0.36, 0.3, -0.02], pitch: 0, radius: [0, 0], around: 0, wrap: 0, curl: [0, 0, 0], bob: 0.025 },
],
hair: { keep: 0.2, low: 0.34, off: 0.05, tint: { min: ['r', 90], over: [['r', 'g', 1.6]] } } },
};
const NEW_3D = {
gen: { model: 'gen.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '123,79,196', tall: 1.03,
devices: [] },
hotaru: { model: 'hotaru.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '143,207,174', tall: 0.98,
devices: [
{ shape: 'model', model: 'w-lantern.glb', length: 0.15, grip: 0.5, left: 0, at: [0, 0], hands: [], hold: [-0.34, 0.12, -0.02], pitch: 0, radius: [0, 0], around: 0, wrap: 0, curl: [0, 0, 0], bob: 0.02, glow: { color: 0x7dffa8, k: 0.55, halo: 2.2 } }] },
homura: { model: 'homura.glb', run: 'run', arms: ARMS, animFrom: F1, aura: '240,122,43', tall: 1,
devices: [] },
};
for (const id of MODELS_READY) if (NEW_3D[id]) MATE_3D[id] = NEW_3D[id];
export const weaponModels = () => [...new Set([LEADER, ...Object.values(MATE_3D)].flatMap((c) => (c.devices ?? [c.device]).map((d) => d?.model)).filter(Boolean))];

//# sourceURL=src/data/lead3d.js