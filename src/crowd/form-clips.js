import { UNIT_SPRITE, applyDefaultMotion, applyUnitMotion, unitDefaultMotionSource, unitRunSource } from '@ns/src/data/assets.js';
export async function probeFormClips(fetchFn = globalThis.fetch) {
const jobs = UNIT_SPRITE.forms.map(async (_, form) => {
const src = unitRunSource(form);
if (!src || !fetchFn) return -1;
try {
const res = await fetchFn(src.motion);
if (!res.ok) return -1;
const motion = await res.json();
const clip = await fetchFn(src.file, { method: 'HEAD' });
return clip.ok && applyUnitMotion(form, motion) ? form : -1;
} catch {
return -1;
}
});
const base = probeDefaultMotion(fetchFn);
const forms = (await Promise.all(jobs)).filter((f) => f >= 0);
await base;
return forms;
}
export async function probeDefaultMotion(fetchFn = globalThis.fetch) {
const url = unitDefaultMotionSource();
if (!url || !fetchFn) return false;
try { const res = await fetchFn(url); return res.ok && applyDefaultMotion(await res.json()); } catch { return false; }
}

//# sourceURL=src/crowd/form-clips.js