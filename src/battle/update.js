import { TEXT } from '@ns/src/data/text.js';
import { TUNING } from '@ns/src/data/tuning.js';
import { HIT_ACTION_TIME } from '@ns/src/battle/actions.js';
import { addNumber, addRing, ageEffects } from '@ns/src/battle/effects.js';
import { stepBullets } from '@ns/src/battle/bullets.js';
import { clearStage } from '@ns/src/battle/combat.js';
import {
applyContact, applyGate, collectFlightCore, contactApplies, contactLoss, evolutionLevel, fireTier, gainSync, isAirborne,
isDefeated, isDefeatedPlayer, overdriveDuration, startOverdrive, tickFlight, tickOverdrive,
} from '@ns/src/battle/rules.js';
import { enterStage, makePickup, rowInterval, spawnNextRow } from '@ns/src/battle/spawning.js';
const { world: WORLD, feedback: F } = TUNING;
const SLOTS = TUNING.squad.slots;
export function updateBattle(state, dt) {
state.events.length = 0;
state.t += dt;
Object.assign(state.flight, tickFlight(state.flight, dt, TUNING.flight.enabled && state.over > 0));
state.scroll += (state.boss ? WORLD.bossPhaseApproachSpeed : WORLD.approachSpeed) * dt;
state.x += (state.lane - state.x) * Math.min(1, dt * TUNING.player.laneFollow);
for (const m of state.squad) {
const follow = m.index === 0 ? TUNING.player.laneFollow : SLOTS[m.index]?.follow ?? TUNING.player.laneFollow;
m.x += (state.lane - m.x) * Math.min(1, dt * follow);
m.lunge = Math.max(0, m.lunge - dt);
m.sinceAct += dt;
}
if (!state.boss) {
state.spawnT -= dt;
if (state.spawnT <= 0) {
const row = spawnNextRow(state);
state.spawnT = rowInterval(state) * (state.rows[state.rowIndex]?.kind === 'boss' ? WORLD.bossGap : 1);
if (row?.kind === 'boss') {
state.banner = { text: TEXT.banner.bossWarning, t: F.bannerTime, tone: 'alert' };
state.events.push({ type: 'bossSpawn', stage: state.stageNo });
}
}
}
state.flight.nextCore -= dt;
const half = rowInterval(state) / 2;
if (TUNING.flight.enabled && state.flight.nextCore <= 0 && (state.boss || (state.spawnT <= half && state.spawnT > half - dt))) {
state.ents.push(makePickup('flightCore', state.pickRng.pick([-1, 0, 1])));
state.flight.nextCore = state.pickRng.range(...TUNING.flight.coreInterval);
}
const drift = state.boss ? WORLD.bossPhaseApproachSpeed : WORLD.approachSpeed;
for (const e of state.ents) {
e.pd = e.d;
if (e.type === 'enemy' && e.def.approachSpeed !== undefined) {
e.d = Math.max(e.def.holdDistance ?? 0, e.d - e.def.approachSpeed * dt);
} else {
e.d -= (e.type === 'projectile' ? e.speed : drift) * dt;
}
if (e.type === 'gate') { e.hit = Math.max(0, e.hit - dt); e.pop = Math.max(0, e.pop - dt); e.flipT = Math.max(0, e.flipT - dt); }
if (e.type === 'enemy' && e.hit > 0) e.hit -= dt;
if (e.type === 'enemy' && e.stagger > 0) e.stagger -= dt;
if (e.d <= 0 && !e.dead) {
e.dead = true;
if (e.lane !== state.lane && !e.boss) continue;
if (e.type === 'gate') passGate(state, e);
else if (e.type === 'projectile') takeLoss(state, e.dmg);
else if (e.type === 'pickup') collectPickup(state, e);
else hitByEnemy(state, e);
}
}
const bossArrived = state.boss?.dead === true;
state.ents = state.ents.filter((e) => !e.dead && !(e.type === 'enemy' && isDefeated(e)));
if (isDefeatedPlayer(state.power)) { defeat(state); return; }
if (bossArrived) { clearStage(state); return; }
stepBullets(state, dt);
state.ents = state.ents.filter((e) => !(e.type === 'enemy' && isDefeated(e)));
for (const member of state.squad) {
member.behavior.update(state, member, dt);
if (member.acts !== member.seenActs) { member.seenActs = member.acts; member.sinceAct = 0; }
}
state.over = tickOverdrive(state.over, dt);
for (const z of state.zones) z.t += dt;
state.zones = state.zones.filter((z) => z.t < z.life);
ageEffects(state, dt);
state.shake = Math.max(0, state.shake - dt);
state.hurt = Math.max(0, state.hurt - dt);
state.flash = Math.max(0, state.flash - dt);
state.banner.t = Math.max(0, state.banner.t - dt);
state.evoT = Math.max(0, state.evoT - dt);
state.pop.t = Math.max(0, state.pop.t - dt);
}
function passGate(state, gate) {
const before = state.power;
state.power = applyGate(before, gate, { overdrive: state.over > 0, gateRules: state.gateRules });
const up = state.power >= before;
addNumber(state, { leaderX: state.x }, (up ? '+' : '−') + Math.abs(state.power - before), up ? 'gain' : 'loss', true);
state.pop = { t: TUNING.headNumber.popTime, tone: up ? 'gain' : 'loss' };
state.flash = F.gateFlash;
state.sync = gainSync(state.sync, TUNING.sync.perGate);
if (fireTier(state.power) > fireTier(before)) addRing(state, { lane: state.lane, d: 0, hk: 0.2 }, TUNING.firepower.tiers[fireTier(state.power)].color, 1.3);
const level = evolutionLevel(state.power);
if (level > state.evo) {
state.evo = level;
state.evoT = TUNING.evolution.showTime;
state.banner = { text: TEXT.banner.evolve, t: TUNING.evolution.showTime, tone: 'info' };
addRing(state, { lane: state.lane, d: 0, hk: 0.18 }, TUNING.evolution.colors[level] ?? '255,255,255', 2.4);
state.events.push({ type: 'evolve', level });
}
}
function hitByEnemy(state, enemy) {
if (!contactApplies(enemy.def, isAirborne(state.flight))) return;
takeLoss(state, contactLoss(enemy.hp, state.contactScale));
}
function collectPickup(state, pickup) {
if (pickup.kind === 'flightCore') {
Object.assign(state.flight, collectFlightCore(state.flight));
addRing(state, { lane: state.lane, d: 0, hk: 0.16 }, '95,240,255', 1.6);
}
state.events.push({ type: 'pickup', kind: pickup.kind });
}
function takeLoss(state, loss) {
if (loss <= 0) return;
state.power = applyContact(state.power, loss);
state.shake = F.contactShake;
state.hurt = HIT_ACTION_TIME;
state.pop = { t: TUNING.headNumber.popTime, tone: 'loss' };
addNumber(state, { leaderX: state.x }, '−' + loss, 'loss', true);
}
function defeat(state) {
state.events.push({ type: 'defeat', stage: state.stageNo });
state.banner = { text: TEXT.banner.defeat, t: F.bannerTime, tone: 'alert' };
state.sync = 0; state.over = 0;
Object.assign(state.flight, { time: 0, on: false, air: 0 });
enterStage(state, state.stageNo);
}
export function setLane(state, lane) {
state.lane = Math.max(-1, Math.min(1, Math.round(lane)));
}
export function shiftLane(state, delta) {
setLane(state, state.lane + delta);
}
export function triggerOverdrive(state) {
const duration = overdriveDuration(state.gateRules);
const next = startOverdrive(state, duration);
if (!next.started) return false;
state.sync = next.sync;
state.over = next.over;
state.overMax = duration;
state.banner = { text: TEXT.banner.overdrive, t: F.overdriveBannerTime, tone: 'info' };
return true;
}

//# sourceURL=src/battle/update.js