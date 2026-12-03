const FADE = 0.12;
export function createUnitAnim(rig, { t0 = Math.random() * 2 } = {}) {
const pose = rig.newPose(), sk = rig.sk, A = rig.anims, loops = rig.combat.loop ?? ['idle', 'win'], holds = rig.combat.hold ?? ['die'];
let base = 'idle', baseT = t0, cur = null, curT = 0, prev = null, prevT = 0, fadeT = 1, fadeK = 1;
const at = (name, t) => { const a = A[name]; if (!a) return null; return loops.includes(name) ? t % a.duration : Math.min(t, a.duration * 0.999); };
return {
pose,
play(name) {
if (!A[name]) return false;
prev = cur ?? base; prevT = cur ? curT : baseT; fadeT = 0;
if (loops.includes(name)) { base = name; baseT = 0; cur = null; } else { cur = name; curT = 0; }
return true;
},
setBase(name) { if (!A[name] || base === name) return; if (cur) { base = name; baseT = 0; } else this.play(name); },
base: () => base,
current: () => cur ?? base,
alpha: () => (cur === 'die' && curT > A.die.duration ? Math.max(0, 1 - (curT - A.die.duration) / 0.35) : 1),
done: () => cur === 'die' && curT > A.die.duration + 0.35,
update(dt) {
baseT += dt; if (cur) curT += dt; if (prev) prevT += dt; fadeT += dt;
if (cur && !holds.includes(cur) && curT >= A[cur].duration) { prev = cur; prevT = curT; cur = null; fadeT = 0; }
fadeK = Math.min(1, fadeT / FADE);
pose.reset(sk);
if (prev && fadeK < 1) pose.apply(sk, A[prev], at(prev, prevT), 1);
const now = cur ?? base, t = cur ? curT : baseT;
pose.apply(sk, A[now], at(now, t), prev && fadeK < 1 ? fadeK : 1);
if (fadeK >= 1) prev = null;
pose.updateWorld(sk);
},
tip: () => { const i = rig.bone(rig.combat.tip ?? 'tip'); const m = i >= 0 ? pose.world[i] : null; return m ? { x: m.tx, y: m.ty } : null; },
};
}

//# sourceURL=src/formation/anim.js