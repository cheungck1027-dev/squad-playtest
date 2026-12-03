import { LINEAR, ease } from '@ns/vendor/rigby2d/curve.js';
import { lerp } from '@ns/vendor/rigby2d/math.js';
export const CHANNELS = ['rotate', 'translate', 'scale', 'shear'];
export const SPLIT_CHANNELS = ['translateX', 'translateY', 'scaleX', 'scaleY', 'shearX', 'shearY'];
export const BONE_CHANNELS = [...CHANNELS, ...SPLIT_CHANNELS, 'inherit'];
export const SLOT_CHANNELS = ['attachment', 'color', 'rgb', 'alpha', 'rgba2', 'rgb2'];
export function makeKey(time, value, curve = LINEAR) {
return { time, value, curve };
}
function copyValue(v) {
return Array.isArray(v) ? v.slice() : v;
}
function interpolate(a, b, t, curve) {
if (typeof a === 'number') return lerp(a, b, ease(curve, t, 0));
if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], ease(curve, t, i)));
return a;
}
export function sample(keys, time) {
if (!keys || keys.length === 0) return undefined;
if (time <= keys[0].time) return copyValue(keys[0].value);
const next = partitionPoint(keys, (k) => k.time <= time);
if (next >= keys.length) return copyValue(keys[keys.length - 1].value);
const a = keys[next - 1];
const b = keys[next];
const span = b.time - a.time;
const t = span > 0 ? (time - a.time) / span : 1;
return interpolate(a.value, b.value, t, a.curve);
}
const componentOf = (k, c) => (Array.isArray(k.value) ? k.value[c] : k.value);
export function sampleComponent(keys, time, c = 0) {
if (time <= keys[0].time) return componentOf(keys[0], c);
const next = partitionPoint(keys, (k) => k.time <= time);
if (next >= keys.length) return componentOf(keys[keys.length - 1], c);
const a = keys[next - 1];
const b = keys[next];
const span = b.time - a.time;
const va = componentOf(a, c);
return va + (componentOf(b, c) - va) * ease(a.curve, span > 0 ? (time - a.time) / span : 1, c);
}
export function keyIndexAt(keys, time) {
return partitionPoint(keys, (k) => k.time <= time) - 1;
}
function partitionPoint(keys, pred) {
let lo = 0;
let hi = keys.length;
while (lo < hi) {
const mid = (lo + hi) >> 1;
if (pred(keys[mid])) lo = mid + 1;
else hi = mid;
}
return lo;
}
export function setKey(keys, time, value, curve = LINEAR) {
const i = keys.findIndex((k) => Math.abs(k.time - time) < 5e-4);
if (i >= 0) {
keys[i].value = value;
return i;
}
const at = partitionPoint(keys, (k) => k.time < time);
keys.splice(at, 0, makeKey(time, value, curve));
return at;
}
export function resort(keys, index) {
let i = index;
const swap = (x, y) => ([keys[x], keys[y]] = [keys[y], keys[x]]);
while (i > 0 && keys[i - 1].time > keys[i].time) {
swap(i - 1, i);
i--;
}
while (i + 1 < keys.length && keys[i + 1].time < keys[i].time) {
swap(i + 1, i);
i++;
}
return i;
}
export function emptyBoneTimeline(bone) {
const tl = { bone };
for (const ch of BONE_CHANNELS) tl[ch] = [];
return tl;
}
export function emptySlotTimeline(slot) {
const tl = { slot };
for (const ch of SLOT_CHANNELS) tl[ch] = [];
return tl;
}
export class Animation {
constructor(name = '', duration = 0) {
this.name = name;
this.duration = duration;
this.bones = [];
this.slots = [];
this.deform = [];
this.drawOrder = [];
this.events = [];
this.ik = [];
this.extra = {};
}
boneTimeline(bone) {
return this.bones.find((t) => t.bone === bone);
}
boneTimelineMut(bone) {
let tl = this.boneTimeline(bone);
if (!tl) {
tl = emptyBoneTimeline(bone);
this.bones.push(tl);
}
return tl;
}
slotTimeline(slot) {
return this.slots.find((t) => t.slot === slot);
}
slotTimelineMut(slot) {
let tl = this.slotTimeline(slot);
if (!tl) {
tl = emptySlotTimeline(slot);
this.slots.push(tl);
}
return tl;
}
prune() {
this.bones = this.bones.filter((t) => BONE_CHANNELS.some((ch) => t[ch].length));
this.slots = this.slots.filter((t) => SLOT_CHANNELS.some((ch) => t[ch].length));
this.deform = this.deform.filter((t) => t.keys.length);
this.ik = this.ik.filter((t) => t.keys.length);
}
lastKeyTime() {
let max = 0;
const scan = (keys) => {
for (const k of keys) max = Math.max(max, k.time);
};
for (const t of this.bones) for (const ch of BONE_CHANNELS) scan(t[ch]);
for (const t of this.slots) for (const ch of SLOT_CHANNELS) scan(t[ch]);
for (const t of this.deform) scan(t.keys);
for (const t of this.ik) scan(t.keys);
scan(this.drawOrder);
scan(this.events);
return max;
}
}

//# sourceURL=vendor/rigby2d/animation.js