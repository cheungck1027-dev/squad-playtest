import { TEXT } from '@ns/src/data/text.js';
export const ONE_SHOT_ACTIONS = new Set(['clear', 'hit', 'overdriveStart', 'laneLeft', 'laneRight', 'gate']);
const T = {
hit: 0.45,
overdriveStart: 1,
lane: 0.12,
acting: 0.3,
};
export function wantedActions(state, member) {
const out = [];
const over = state.over > 0;
if (state.banner.t > 0 && state.banner.text === TEXT.banner.stageClear) out.push('clear');
if (state.hurt > 0) out.push('hit');
if (over && state.overMax - state.over < T.overdriveStart) out.push('overdriveStart');
const dx = state.lane - member.x;
if (dx < -T.lane) out.push('laneLeft'); else if (dx > T.lane) out.push('laneRight');
if (state.flash > 0) out.push('gate');
if (member.sinceAct < T.acting) { if (over) out.push('overdriveShoot'); out.push('shoot'); }
out.push('idle');
return out;
}
export const HIT_ACTION_TIME = T.hit;
export const MOTION = {
fireHold: 0.6,
overdriveClip: (129 - 34) / 30,
landAt: 0.35,
fade: 0.18,
};
export function motionClip(state, member) {
const F = state.flight;
if (!(F.on || F.air > MOTION.landAt)) return 'run';
if (state.over > 0 && state.overMax - state.over < MOTION.overdriveClip) return 'overdrive';
return member.sinceAct < MOTION.fireHold ? 'fire' : 'glide';
}

//# sourceURL=src/battle/actions.js