import { Skeleton } from '@ns/vendor/rigby2d/model.js';
import { Pose } from '@ns/vendor/rigby2d/pose.js';
const loadImage = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
export async function loadRig(base, name) {
try {
const [res, image] = await Promise.all([fetch(`${base}rig-${name}.json`), loadImage(`${base}rig-${name}.webp`)]);
if (!res.ok) return null;
return makeRig(await res.json(), image);
} catch { return null; }
}
export function makeRig(pack, image = null) {
const sk = Skeleton.fromObject(pack.skeleton), C = pack.combat ?? {};
const anims = Object.fromEntries(sk.animations.map((a) => [a.name, a]));
const bone = (n) => sk.bones.findIndex((b) => b.name === n);
const rig = { sk, image, regions: pack.regions, page: pack.page, combat: C, anims, bone,
height: C.height ?? 400, body: C.body ?? C.height ?? 400,
newPose: () => new Pose(sk),
};
return rig;
}
export function drawPose(ctx, rig, pose, x, y, scale, alpha = 1) {
const { sk, image, regions } = rig;
for (const i of pose.drawOrder) {
const att = pose.slotAttachment(sk, i); if (!att || (att.type && att.type !== 'region')) continue;
const r = regions[att.image ?? att.name]; if (!r) continue;
const m = pose.attachmentWorld(sk, i, att);
const ca = pose.color?.[i]?.[3] ?? 1; if (ca <= 0.01) continue;
ctx.save();
ctx.globalAlpha = alpha * ca;
ctx.transform(scale * m.a, -scale * m.b, -scale * m.c, scale * m.d, x + scale * m.tx, y - scale * m.ty);
ctx.drawImage(image, r[0], r[1], r[2], r[3], -att.width / 2, -att.height / 2, att.width, att.height);
ctx.restore();
}
}
export function boneAt(rig, pose, name) { const m = pose.world[rig.bone(name)]; return m ? { x: m.tx, y: m.ty } : null; }
export function createActor(rig, { t0 = Math.random() * 3 } = {}) {
const pose = rig.newPose(), A = rig.anims, sk = rig.sk;
let t = t0, fireT = 9, lean = 0, burstK = 0, burstT = 0, side = 1;
return {
pose,
fire() { fireT = 0; if (A['fire-2']) side ^= 1; },
update(dt, o = {}) {
t += dt; fireT += dt;
lean += ((o.lean ?? 0) - lean) * Math.min(1, dt * 9);
burstK += ((o.burst ? 1 : 0) - burstK) * Math.min(1, dt * 8); burstT = o.burst ? burstT + dt : 0;
pose.reset(sk);
if (A.idle) pose.apply(sk, A.idle, t % A.idle.duration, 1);
if (A.move && Math.abs(lean) > 0.01) pose.apply(sk, A.move, (lean * 0.5 + 0.5) * A.move.duration, 1, true);
if (A.burst && burstK > 0.02) pose.apply(sk, A.burst, Math.min(burstT, A.burst.duration * 0.999), burstK, false);
const F = side === 1 && A['fire-2'] ? A['fire-2'] : A.fire;
if (F && fireT < F.duration) pose.apply(sk, F, fireT, 1, true);
pose.updateWorld(sk);
},
tip: () => boneAt(rig, pose, side === 1 && A['fire-2'] && rig.combat.tip2 ? rig.combat.tip2 : (rig.combat.tip ?? 'tip')),
};
}
export function bakeRig(rig, clips, px = 220) {
const C = rig.combat, pad = C.pad ?? 0.22, scale = px / rig.height;
const cw = Math.ceil((C.width ?? rig.height * 0.8) * scale * (1 + pad * 2)), ch = Math.ceil(px * (1 + pad * 2));
const list = Object.entries(clips).filter(([n]) => rig.anims[n]), total = list.reduce((s, [, n]) => s + n, 0), cols = Math.min(total, Math.max(1, Math.floor(2048 / cw))), rows = Math.ceil(total / cols);
const sheet = document.createElement('canvas'); sheet.width = cols * cw; sheet.height = rows * ch;
const g = sheet.getContext('2d'), pose = rig.newPose(), frames = {}; let k = 0;
for (const [name, n] of list) {
const a = rig.anims[name], loop = !(C.once ?? []).includes(name);
frames[name] = { start: k, n, dur: a.duration, loop };
for (let f = 0; f < n; f++, k++) {
pose.reset(rig.sk); pose.apply(rig.sk, a, loop ? (f / n) * a.duration : (f / Math.max(1, n - 1)) * a.duration, 1); pose.updateWorld(rig.sk);
const cx = (k % cols) * cw + cw / 2, cy = Math.floor(k / cols) * ch + ch * (1 - pad * 0.5) - ch * pad * 0.5;
g.save(); g.beginPath(); g.rect((k % cols) * cw, Math.floor(k / cols) * ch, cw, ch); g.clip();
drawPose(g, rig, pose, cx, cy, scale); g.restore();
}
}
const footY = ch * (1 - pad * 0.5) - ch * pad * 0.5;
const white = document.createElement('canvas'); white.width = sheet.width; white.height = sheet.height;
const wg = white.getContext('2d'); wg.drawImage(sheet, 0, 0); wg.globalCompositeOperation = 'source-atop'; wg.fillStyle = '#fff'; wg.fillRect(0, 0, white.width, white.height);
return {
sheet, white, cell: [cw, ch], frames, total, px,
draw(ctx, name, t, x, y, h, alpha = 1, useWhite = false) {
const F = frames[name]; if (!F) return false;
const p = F.loop ? ((t % F.dur) + F.dur) % F.dur / F.dur : Math.min(0.9999, Math.max(0, t / F.dur)), f = F.start + Math.min(F.n - 1, Math.floor(p * F.n));
const s = h / px, dw = cw * s, dh = ch * s;
ctx.globalAlpha = alpha;
ctx.drawImage(useWhite ? white : sheet, (f % cols) * cw, Math.floor(f / cols) * ch, cw, ch, x - dw / 2, y - footY * s, dw, dh);
ctx.globalAlpha = 1;
return true;
},
};
}

//# sourceURL=src/defense/rig.js