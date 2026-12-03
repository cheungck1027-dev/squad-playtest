import { Affine, transform } from '@ns/vendor/rigby2d/math.js';
import { makeSlot } from '@ns/vendor/rigby2d/model.js';
import { Pose } from '@ns/vendor/rigby2d/pose.js';
export const DEFAULT_FOCAL = 1000;
export function readClip(c) {
if (!c || typeof c.animation !== 'string' || !c.animation) return null;
const num = (v, def, min = -Infinity) => (typeof v === 'number' && Number.isFinite(v) && v >= min ? v : def);
const out = {
animation: c.animation,
start: num(c.start, 0, 0),
in: num(c.in, 0, 0),
out: c.out === null || c.out === undefined ? null : num(c.out, null, 0),
speed: num(c.speed, 1, 0.01),
loops: Math.round(num(c.loops, 1, 0)),
blend: num(c.blend, 0.2, 0),
};
return out;
}
export function readScene(o) {
if (!o || typeof o !== 'object') return null;
const actors = (Array.isArray(o.actors) ? o.actors : [])
.filter((a) => a && typeof a.id === 'string' && typeof a.name === 'string' && typeof a.bone === 'string' && typeof a.slot === 'string')
.map((a) => ({
id: a.id,
name: a.name,
bone: a.bone,
slot: a.slot,
source: typeof a.source === 'string' ? a.source : null,
skin: typeof a.skin === 'string' && a.skin ? a.skin : null,
flip: !!a.flip,
ground: typeof a.ground === 'number' && Number.isFinite(a.ground) ? a.ground : 0,
clips: Object.fromEntries(
Object.entries(a.clips && typeof a.clips === 'object' ? a.clips : {}).map(([shot, list]) => [
shot,
(Array.isArray(list) ? list : [])
.map(readClip)
.filter(Boolean)
.sort((x, y) => x.start - y.start),
]),
),
}));
const depth = {};
for (const [bone, z] of Object.entries(o.depth && typeof o.depth === 'object' ? o.depth : {})) if (typeof z === 'number' && Number.isFinite(z) && z > -DEFAULT_FOCAL * 0.95) depth[bone] = z;
const focal = typeof o.focal === 'number' && o.focal > 0 ? o.focal : DEFAULT_FOCAL;
return { actors, depth, focal };
}
export function emptyScene() {
return { actors: [], depth: {}, focal: DEFAULT_FOCAL };
}
function unique(taken, want) {
let n = want;
for (let k = 2; taken(n); k++) n = `${want} ${k}`;
return n;
}
export function addActorToStage(stage, { id, name, source = null, at = [0, 0], ground = 0 }) {
stage.scene ??= emptyScene();
const actorName = unique((n) => stage.scene.actors.some((a) => a.name === n), name);
const bone = unique((n) => stage.bones.some((b) => b.name === n), actorName);
const slot = unique((n) => stage.slots.some((s) => s.name === n), actorName);
stage.bones.push({ name: bone, parent: 0, length: 0, setup: transform(at[0], at[1], 0), inherit: 'normal', skinRequired: false, color: 'ff8cd9ff' });
stage.slots.push(makeSlot(slot, stage.bones.length - 1, null));
const actor = { id, name: actorName, bone, slot, source, skin: null, flip: false, ground, clips: {} };
stage.scene.actors.push(actor);
return actor;
}
export function clipSpan(clip, anim) {
const end = anim ? anim.duration : 0;
const out = clip.out === null ? end : Math.min(clip.out, end || clip.out);
return [Math.min(clip.in, out), out];
}
export function clipLength(clip, anim) {
const [a, b] = clipSpan(clip, anim);
if (clip.loops === 0) return Infinity;
return ((b - a) * clip.loops) / clip.speed;
}
export function clipTime(clip, anim, t) {
const [a, b] = clipSpan(clip, anim);
const span = b - a;
const local = Math.max(0, t - clip.start) * clip.speed;
if (span <= 0) return a;
const total = clip.loops === 0 ? Infinity : span * clip.loops;
if (local >= total) return b;
const r = local % span;
return a + r;
}
export function actorStateAt(actor, actorDoc, shot, t) {
const clips = actor.clips[shot] ?? [];
let k = -1;
for (let i = 0; i < clips.length; i++) if (clips[i].start <= t + 1e-9) k = i;
if (k < 0) return null;
const anim = (c) => actorDoc.animations.find((x) => x.name === c.animation);
const cur = clips[k];
const state = { clip: cur, anim: anim(cur), time: clipTime(cur, anim(cur), t), from: null, alpha: 1 };
if (k > 0 && cur.blend > 0 && t - cur.start < cur.blend) {
const prev = clips[k - 1];
state.from = { clip: prev, anim: anim(prev), time: clipTime(prev, anim(prev), t) };
state.alpha = Math.max(0, Math.min(1, (t - cur.start) / cur.blend));
}
return state;
}
export function actorEnd(actor, actorDoc, shot) {
let end = 0;
for (const c of actor.clips[shot] ?? []) {
const len = clipLength(c, actorDoc.animations.find((x) => x.name === c.animation));
end = Math.max(end, c.start + (Number.isFinite(len) ? len : 0));
}
return end;
}
export function groundOffset(character) {
const pose = new Pose(character);
let low = Infinity;
for (const q of pose.quads(character)) for (const [, y] of q.positions) low = Math.min(low, y);
return Number.isFinite(low) ? -low : 0;
}
export function actorPlacement(stage, stagePose, actor) {
const b = stage.bones.findIndex((x) => x.name === actor.bone);
const w = b >= 0 ? stagePose.world[b].clone() : new Affine();
if (actor.flip) {
w.a = -w.a;
w.b = -w.b;
}
const g = actor.ground ?? 0;
if (g) {
w.tx += w.c * g;
w.ty += w.d * g;
}
return w;
}
export function poseActor(stage, stagePose, actor, actorDoc, shot, t, pose, physicsDelta = 0) {
if (actor.skin !== null && actorDoc.skins.some((s) => s.name === actor.skin)) actorDoc.skin = actor.skin;
pose.reset(actorDoc);
const st = actorStateAt(actor, actorDoc, shot, t);
if (st?.from?.anim) pose.apply(actorDoc, st.from.anim, st.from.time, 1);
if (st?.anim) pose.apply(actorDoc, st.anim, st.time, st.from?.anim ? st.alpha : 1);
if (!pose.placement) pose.resetPhysics();
pose.placement = actorPlacement(stage, stagePose, actor);
pose.physicsDelta = physicsDelta;
pose.updateWorld(actorDoc);
return pose;
}
export function depthFactor(z, focal = DEFAULT_FOCAL) {
return focal / (focal + z);
}
export function cameraPosition(stage, pose) {
const c = stage.bones.findIndex((b) => b.name === 'camera');
return c >= 0 ? pose.world[c].apply([0, 0]) : null;
}
export function applyParallax(stage, scene, pose, setupCamera) {
if (!scene || !Object.keys(scene.depth).length) return;
const cam = cameraPosition(stage, pose);
if (!cam || !setupCamera) return;
const dx = cam[0] - setupCamera[0];
const dy = cam[1] - setupCamera[1];
if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) return;
const desired = new Map();
for (const [name, z] of Object.entries(scene.depth)) {
const b = stage.bones.findIndex((x) => x.name === name);
if (b < 0 || !z) continue;
const k = 1 - depthFactor(z, scene.focal);
const w = pose.world[b].clone();
w.tx += dx * k;
w.ty += dy * k;
desired.set(b, w);
}
if (desired.size) pose.setWorlds(stage, desired);
}
export function setupCameraPosition(stage) {
return cameraPosition(stage, new Pose(stage));
}
export const SCENE_FORMAT = 1;
export function writeSceneManifest(scene, stageFile, actorFiles) {
return {
rigbyScene: SCENE_FORMAT,
stage: stageFile,
focal: scene.focal,
depth: { ...scene.depth },
actors: scene.actors.map((a) => ({
id: a.id,
name: a.name,
bone: a.bone,
slot: a.slot,
skeleton: actorFiles.get(a.id) ?? null,
skin: a.skin,
flip: a.flip,
ground: a.ground ?? 0,
clips: Object.fromEntries(Object.entries(a.clips).map(([shot, list]) => [shot, list.map((c) => ({ ...c }))])),
})),
};
}
export function readSceneManifest(o) {
if (!o || typeof o !== 'object' || typeof o.rigbyScene !== 'number') throw new Error('not a Rigby2D scene manifest');
if (o.rigbyScene > SCENE_FORMAT) throw new Error(`scene format ${o.rigbyScene} is newer than this runtime (${SCENE_FORMAT})`);
if (typeof o.stage !== 'string') throw new Error('the scene manifest names no stage skeleton');
const skeletons = new Map();
for (const a of Array.isArray(o.actors) ? o.actors : []) if (a && typeof a.id === 'string' && typeof a.skeleton === 'string') skeletons.set(a.id, a.skeleton);
return { stage: o.stage, skeletons, scene: readScene(o) };
}
export async function loadScene(manifest, loadSkeleton) {
const { stage: stageFile, skeletons, scene } = readSceneManifest(manifest);
const stage = await loadSkeleton(stageFile);
stage.scene = scene;
const docs = new Map();
const byFile = new Map();
for (const [id, file] of skeletons) {
if (!byFile.has(file)) byFile.set(file, await loadSkeleton(file));
docs.set(id, byFile.get(file));
}
return new ScenePlayer(stage, docs);
}
export class ScenePlayer {
constructor(stage, actorDocs) {
this.stage = stage;
this.scene = stage.scene ?? emptyScene();
this.actorDocs = actorDocs;
this.pose = new Pose(stage);
this.actorPoses = new Map(this.scene.actors.map((a) => [a.id, actorDocs.get(a.id) ? new Pose(actorDocs.get(a.id)) : null]));
this.setupCamera = setupCameraPosition(stage);
this.shot = stage.animations[0]?.name ?? null;
this.time = 0;
this.looping = false;
this.pending = 0;
}
play(shot, looping = false) {
this.shot = shot;
this.time = 0;
this.looping = looping;
for (const p of this.actorPoses.values()) p?.resetPhysics();
this.evaluate(0);
}
duration() {
const anim = this.stage.animations.find((a) => a.name === this.shot);
let end = anim?.duration ?? 0;
for (const a of this.scene.actors) if (this.actorDocs.get(a.id)) end = Math.max(end, actorEnd(a, this.actorDocs.get(a.id), this.shot));
return end;
}
update(dt) {
let t = this.time + dt;
const d = this.duration();
if (d > 0 && t > d) t = this.looping ? t % d : d;
this.time = t;
this.evaluate(dt);
}
evaluate(dt) {
const anim = this.stage.animations.find((a) => a.name === this.shot);
this.pose.reset(this.stage);
if (anim) this.pose.apply(this.stage, anim, Math.min(this.time, anim.duration), 1);
this.pose.physicsDelta = dt;
this.pose.updateWorld(this.stage);
applyParallax(this.stage, this.scene, this.pose, this.setupCamera);
for (const a of this.scene.actors) {
const doc = this.actorDocs.get(a.id);
const pose = this.actorPoses.get(a.id);
if (doc && pose) poseActor(this.stage, this.pose, a, doc, this.shot, this.time, pose, dt);
}
}
forEachLayer(drawActor) {
for (const item of sceneDrawList(this.stage, this.scene, this.pose)) {
if (!item.actor) continue;
const doc = this.actorDocs.get(item.actor.id);
const pose = this.actorPoses.get(item.actor.id);
if (doc && pose) drawActor(doc, pose, item.actor, item.tint);
}
}
}
export function sceneDrawList(stage, scene, pose) {
const bySlot = new Map((scene?.actors ?? []).map((a) => [a.slot, a]));
const out = [];
for (const i of pose.drawOrder) {
const slot = stage.slots[i];
if (!slot) continue;
const actor = bySlot.get(slot.name) ?? null;
out.push({ slot: i, actor, tint: pose.color[i] });
}
return out;
}
export function actorSlots(stage, scene) {
const out = new Map();
for (const a of scene?.actors ?? []) {
const i = stage.slots.findIndex((s) => s.name === a.slot);
if (i >= 0) out.set(i, a);
}
return out;
}

//# sourceURL=vendor/rigby2d/scene.js