export function sequenceFrameName(att, index) {
const s = att.sequence;
const start = s.start ?? 1;
const digits = s.digits ?? 0;
const count = Math.max(1, s.count ?? 1);
const i = Math.min(count - 1, Math.max(0, index | 0));
return `${att.image ?? att.name}${String(start + i).padStart(digits, '0')}`;
}
export function inferSequence(name, has = () => false) {
const m = /^(.*?)(\d+)$/.exec(name ?? '');
if (!m) return null;
const [, base, number] = m;
const own = Number(number);
const digits = number.length > 1 && number.startsWith('0') ? number.length : 0;
const frame = (n) => `${base}${String(n).padStart(digits, '0')}`;
const start = [0, 1].find((n) => n < own && has(frame(n))) ?? own;
let count = own - start + 1;
while (has(frame(start + count))) count++;
return { base, start, digits, count: Math.max(2, count), setup: own - start };
}
export function sequenceSetupIndex(att) {
return att.sequence?.setup ?? 0;
}
export function sequenceIndexAt(keys, time, count) {
let k = -1;
let delay = 0;
for (let i = 0; i < keys.length && (keys[i].time ?? 0) <= time; i++) {
k = i;
delay = keys[i].delay ?? delay;
}
if (k < 0) return null;
const key = keys[k];
const mode = key.mode ?? 'hold';
const index = key.index ?? 0;
if (mode === 'hold' || count <= 1) return Math.min(count - 1, Math.max(0, index));
const steps = delay > 0 ? Math.floor((time - (key.time ?? 0)) / delay + 1e-6) : 0;
const reverse = mode.endsWith('Reverse');
const base = mode.replace('Reverse', '');
let f = index + steps;
if (base === 'once') f = Math.min(f, count - 1);
else if (base === 'loop') f %= count;
else if (base === 'pingpong') {
const period = 2 * (count - 1);
f %= period;
if (f >= count) f = period - f;
}
return reverse ? count - 1 - f : f;
}

//# sourceURL=vendor/rigby2d/sequence.js