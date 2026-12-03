export const ENEMIES = {
drone: {
id: 'drone', role: 'grunt', asset: 'enemy-drone',
hp: [2, 4],
aimHeight: 0.1, boomScale: 1,
look: { size: 170, widthMul: 1, lift: 0.45, bobAmp: 8, bobSpeed: 5, hitFilter: 'brightness(2)', tagHeight: 1.25, blockSize: [0.8, 0.7] },
},
walker: {
id: 'walker', role: 'grunt', asset: 'enemy-walker', ground: true,
hp: [4, 8],
aimHeight: 0.1, boomScale: 1,
look: { size: 250, widthMul: 1, lift: 0, bobAmp: 8, bobSpeed: 5, hitFilter: 'brightness(2)', tagHeight: 1.05, blockSize: [0.8, 0.7] },
},
boss: {
id: 'boss', role: 'boss', asset: 'boss-01',
hp: [300, 300],
aimHeight: 0.36, boomScale: 3,
look: { size: 520, widthMul: 1.5, lift: 0.5, bobAmp: 6, bobSpeed: 2, hitFilter: 'brightness(1.25)', tagHeight: 1.22, blockSize: [1.4, 0.6] },
},
};
export function getEnemy(id) {
const e = ENEMIES[id];
if (!e) throw new Error(`未知敵人：${id}`);
return e;
}

//# sourceURL=src/data/enemies.js