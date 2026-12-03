import { lerp, wrapDegrees } from '@ns/vendor/rigby2d/math.js';
const FIELDS = ['x', 'y', 'rotation', 'scale_x', 'scale_y', 'shear_x', 'shear_y'];
export function capturePose(doc, pose, name, bones, slots) {
const out = { name, bones: {}, slots: {} };
for (const b of bones) {
const t = pose.local[b];
out.bones[doc.bones[b].name] = Object.fromEntries(FIELDS.map((f) => [f, t[f] ?? 0]));
}
for (const s of slots) out.slots[doc.slots[s].name] = pose.attachment[s] ?? null;
return out;
}
export function poseTargets(doc, saved) {
const bones = Object.keys(saved?.bones ?? {})
.map((n) => doc.bones.findIndex((b) => b.name === n))
.filter((i) => i >= 0);
const slots = Object.keys(saved?.slots ?? {})
.map((n) => doc.slots.findIndex((s) => s.name === n))
.filter((i) => i >= 0);
return { bones, slots };
}
function transformOf(doc, saved, bone, fallback) {
const t = saved?.bones?.[doc.bones[bone].name];
return t ? { ...fallback, ...t } : fallback;
}
function blendTransform(a, b, amount) {
const out = {};
for (const f of FIELDS) {
const va = a[f] ?? 0;
const vb = b[f] ?? 0;
out[f] = f === 'rotation' ? va + wrapDegrees(vb - va) * amount : lerp(va, vb, amount);
}
return out;
}
export function blendPoses(doc, current, from, to, amount, setup = null) {
const setupOf = (bone) => setup?.bones.get(bone) ?? doc.bones[bone].setup;
const setupSlot = (slot) => (setup?.slots.has(slot) ? setup.slots.get(slot) : doc.slots[slot].attachment);
const bones = new Map();
const slots = new Map();
const a = poseTargets(doc, from);
const b = poseTargets(doc, to);
for (const bone of new Set([...a.bones, ...b.bones])) {
const base = from ? current.local[bone] : setupOf(bone);
const t0 = transformOf(doc, from, bone, base);
const t1 = transformOf(doc, to, bone, base);
bones.set(bone, blendTransform(t0, t1, amount));
}
for (const slot of new Set([...a.slots, ...b.slots])) {
const name = doc.slots[slot].name;
const start = from ? (name in from.slots ? from.slots[name] : current.attachment[slot]) : setupSlot(slot);
const end = to && name in to.slots ? to.slots[name] : start;
slots.set(slot, amount >= 0.5 ? end : start);
}
return { bones, slots };
}
export function applyAmount(doc, current, saved, amount) {
const { bones, slots } = poseTargets(doc, saved);
const out = { bones: new Map(), slots: new Map() };
for (const bone of bones) out.bones.set(bone, blendTransform(current.local[bone], transformOf(doc, saved, bone, current.local[bone]), amount));
if (amount >= 0.5) for (const slot of slots) out.slots.set(slot, saved.slots[doc.slots[slot].name]);
return out;
}
export function readPoses(list) {
if (!Array.isArray(list)) return [];
return list
.filter((p) => p && typeof p.name === 'string')
.map((p) => ({
name: p.name,
bones: Object.fromEntries(
Object.entries(p.bones ?? {})
.filter(([, t]) => t && typeof t === 'object')
.map(([n, t]) => [n, Object.fromEntries(FIELDS.map((f) => [f, typeof t[f] === 'number' && Number.isFinite(t[f]) ? t[f] : f.startsWith('scale') ? 1 : 0]))]),
),
slots: Object.fromEntries(Object.entries(p.slots ?? {}).map(([n, a]) => [n, typeof a === 'string' ? a : null])),
}));
}
export function readControllers(list) {
if (!Array.isArray(list)) return [];
return list
.filter((c) => c && typeof c.name === 'string' && typeof c.to === 'string')
.map((c) => ({ name: c.name, from: typeof c.from === 'string' ? c.from : null, to: c.to, value: typeof c.value === 'number' ? Math.min(1, Math.max(0, c.value)) : 0 }));
}

//# sourceURL=vendor/rigby2d/poses.js