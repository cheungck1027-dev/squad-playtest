import { createRng } from '@ns/src/core/rng.js';
import { DEFAULT_SQUAD, MAX_SQUAD, getCharacter } from '@ns/src/data/characters.js';
import { getStage } from '@ns/src/data/stages.js';
import { STYLES } from '@ns/src/data/styles.js';
import { TUNING } from '@ns/src/data/tuning.js';
import { contactLossScale } from '@ns/src/battle/rules.js';
import { enterStage } from '@ns/src/battle/spawning.js';
import { getStyleBehavior } from '@ns/src/battle/styles/index.js';
export function createMember(charId, index = 0) {
const char = getCharacter(charId);
const style = STYLES[char.style];
if (!style) throw new Error(`角色 ${charId} 使用了未知的戰鬥風格：${char.style}`);
const weapon = char.weapon ? style.weapons?.[char.weapon] ?? null : null;
if (char.weapon && !weapon) throw new Error(`戰鬥風格 ${style.id} 沒有 ${char.weapon} 這種武器`);
const member = { char, style, weapon, behavior: getStyleBehavior(style.id), s: {}, muzzle: false, index, x: 0, lunge: 0, lungeDur: 0, dashTo: null, sinceAct: 99, acts: 0, seenActs: 0 };
member.behavior.init(member);
return member;
}
export function createBattle({ stageNo = 1, squad = DEFAULT_SQUAD, seed, fullSquad = TUNING.squad.enabled } = {}) {
const stage = getStage(stageNo);
if (!squad.length || squad.length > MAX_SQUAD) throw new Error(`小隊要有 1 至 ${MAX_SQUAD} 人`);
if (new Set(squad).size !== squad.length) throw new Error('小隊中不可以有重複的角色');
const members = (fullSquad ? squad : squad.slice(0, 1)).map((id, i) => createMember(id, i));
const rng = createRng(seed ?? `battle:${stage.seed}`);
const pickRng = rng.fork('pickup');
const state = {
t: 0, scroll: 0,
lane: 0, x: 0,
power: stage.startPower ?? TUNING.player.startPower,
evo: 0, evoT: 0, pop: { t: 0, tone: 'gain' },
sync: 0, over: 0, overMax: TUNING.overdrive.duration,
flight: { time: 0, max: TUNING.flight.duration, on: false, air: 0, nextCore: pickRng.range(...TUNING.flight.firstCore) },
ents: [], boss: null, bullets: [],
fx: [], nums: [], zones: [],
shake: 0, flash: 0, hurt: 0,
banner: { text: '', t: 0, tone: 'info' },
stageNo, stage, rows: [], rowIndex: 0, spawnT: 0,
squad: members, leader: members[0],
gateRules: members.map((m) => m.char.gateRule),
contactScale: contactLossScale(members.map((m) => m.style.passive)),
rng, fxRng: rng.fork('fx'), pickRng,
events: [],
};
enterStage(state, stageNo);
return state;
}

//# sourceURL=src/battle/state.js