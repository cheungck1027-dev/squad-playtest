export const STAGES = [
{
id: 1,
name: '高架公路',
seed: 20261119,
background: 'bg-highway',
startPower: 10,
pattern: [
'gates', 'enemies', 'gates', 'enemies', 'enemies', 'gates', 'enemies', 'gates', 'enemies', 'enemies',
'gates', 'enemies', 'gates', 'enemies', 'enemies', 'gates', 'enemies', 'gates', 'enemies', 'enemies', 'boss',
],
gateGrowth: 1.3,
enemyGrowth: 1.25,
bossHp: 5000,
gatePool: [
{ op: 'add', min: 4, max: 8 },
{ op: 'mul', value: 2 },
{ op: 'sub', min: 4, max: 8 },
{ op: 'div', value: 2 },
{ op: 'add', min: 6, max: 10 },
{ op: 'div', value: 3 },
],
enemyRow: {
extraChances: [0.75, 0.5],
table: [
{ enemy: 'drone', weight: 6 },
{ enemy: 'walker', weight: 4 },
],
},
boss: 'boss',
},
];
export function getStage(n) {
const found = STAGES.find((s) => s.id === n);
if (found) return found;
const last = STAGES[STAGES.length - 1];
const { rows: _handAuthored, bossHp: _fixedBoss, ...template } = last;
return { ...template, id: n, name: `${last.name}・延伸 ${n - last.id}`, seed: `${last.seed}:${n}`, bossRatio: 6, hpScale: (last.hpScale ?? 1) * (1 + 0.1 * (n - last.id)) };
}

//# sourceURL=src/data/stages.js