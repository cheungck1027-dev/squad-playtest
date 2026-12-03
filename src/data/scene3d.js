export const SCENE_3D = {
backdrop: 'a',
grunt: { model: 'grunt-d.glb', yaw: 0, scale: 0.82, offsetY: 0, tris: null, tilt: 0, hop: 0.035, clip: null, poses: 0, fps: 8, tint: 0.91, glow: 0.035, glowColor: 0xffffff, rim: 0.22, rimColor: 0xffb4a8, outline: 0.013, outlineColor: 0x151a27, outlineTris: 200, outlineD: 5, pad: 0.09, padColor: 0x857b84 },
boss: { model: 'boss.glb', yaw: 0, scale: 0.62, offsetY: 0, tris: null, tilt: 7, tint: 1.1, glow: 0.25, glowColor: 0xffffff, outline: 0.006, outlineColor: 0xff5a8c, clips: { walk: null, hit: null, down: null } },
brick: { model: 'brick.glb', yaw: 0, scale: 1, offsetY: 0, tris: null, fit: 'box' },
prize: { model: 'prize.glb', yaw: 0, scale: 1, offsetY: 0, tris: null, fit: 'box' },
barrier: { model: 'barrier.glb', yaw: 0, scale: 1, offsetY: 0, tris: null, fit: 'box' },
gate: { model: 'gate.glb', yaw: 0, scale: 1, offsetY: 0, tris: null, fit: 'box' },
};
export const BACKDROPS = {
a: {
name: '黃昏',
sky: ['#d57a76', '#fbce8e', '#f99468'],
fog: 0xb0736a, fogRange: [8.5, 24],
hemi: [0xffe9da, 0x5e5068, 1.7], sun: [0xffe0bd, 2.2],
road: { asphalt: '#363c4e', dash: '#787a88', edge: null, shoulder: '#4a4a58' },
rail: 0x8f7f7c,
ruins: { towers: [0x4b4252, 0x8a5f55], deck: 0x6b5658, pillar: 0x463e4c, ground: 0x2a2c3e, neon: [] },
},
b: {
name: '夜晚',
sky: ['#01163b', '#022d60', '#1e4c91'],
fog: 0x15356a, fogRange: [8.5, 24],
hemi: [0xdde6ff, 0x3a4468, 1.7], sun: [0xe4ecff, 2.1],
road: { asphalt: '#21354f', dash: '#6f84a0', edge: '#7d90aa', shoulder: '#3d4859' },
rail: 0x566a84,
ruins: { towers: [0x0c2648, 0x26334b], deck: 0x2b3b55, pillar: 0x14294a, ground: 0x0f203b, neon: [0x35e0e8, 0xff5ad0] },
},
};
export const backdropOf = (name) => BACKDROPS[name] ?? BACKDROPS[SCENE_3D.backdrop] ?? BACKDROPS.a;
export const scene3dModels = () => [...new Set(Object.values(SCENE_3D).map((c) => c?.model).filter(Boolean))];

//# sourceURL=src/data/scene3d.js