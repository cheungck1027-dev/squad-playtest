const __u=new URL("src/column/render3d.js",document.baseURI).href;
import * as THREE from '@ns/vendor/three/three.module.js';
import { GLTFLoader } from '@ns/vendor/three/addons/loaders/GLTFLoader.js';
import { COLORS, setFont, slantPanel } from '@ns/src/battle/draw.js';
import { formatNumber } from '@ns/src/core/format.js';
import { BAD, GOOD, drawCutin, drawFx, drawHud, gateSignal } from '@ns/src/crowd/render.js';
import { formOf, gateSegment } from '@ns/src/crowd/rules.js';
import { BULLET_3D, bullet3d } from '@ns/src/data/bullet3d.js';
import { burstOf, COLUMN, COLUMN_TEXT } from '@ns/src/data/column.js';
import { TEXT } from '@ns/src/data/text.js';
import { unitCutinKey } from '@ns/src/data/assets.js';
import { CHAIN_STAGES, ROSTER, rosterOf } from '@ns/src/data/characters.js';
import { CROWD } from '@ns/src/data/crowd.js';
import { MATE_3D, isArmTrack, lead3d, weaponModels } from '@ns/src/data/lead3d.js';
import { SCENE_3D, backdropOf } from '@ns/src/data/scene3d.js';
import { WEAPONS } from '@ns/src/data/weapons.js';
import { makeCamera } from '@ns/src/column/camera.js';
import { createSheetLead } from '@ns/src/column/sheet-lead.js';
import { tracerSegment } from '@ns/src/column/lane-motion.js';
import { MARKER_GAP, MARKER_SIDE, routeLandmark } from '@ns/src/column/landmarks.js';
import { STREET_LIGHTS, STREET_REPEAT, STREET_STEEL } from '@ns/src/column/street-fixtures.js';
import { drawColumnGateLabel, drawDamageLabels, drawResult, drawSalvoTag, label } from '@ns/src/column/render.js';
import { phalanxColX } from '@ns/src/column/rules.js';
import { CHASE_CAMERA, bodyExtent, camera3d, decimateTo, heroBody, makeFpsMeter, makeQualityGuard, salvoOf, worldHeight } from '@ns/src/column/view3d.js';
const MODELS = new URL('../../assets/models/', __u);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const V3 = {
far: 13,
maxEnemies: 1500,
maxBricks: 260,
maxPrizes: 60,
maxBullets: 420,
maxGates: 28,
maxWalls: 6,
maxPads: 8,
maxBeams: 48,
pixelRatios: [2, 1.5, 1.25, 1],
};
const rgb = (str) => { const [r, g, b] = str.split(',').map(Number); return new THREE.Color(r / 255, g / 255, b / 255); };
function toonRamp() {
const t = new THREE.DataTexture(new Uint8Array([165, 165, 165, 255, 222, 222, 222, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
return t;
}
function outlineMaterial(color, thickness) {
const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: true });
m.onBeforeCompile = (shader) => {
shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${thickness.toFixed(5)};`);
};
return m;
}
const ROAD_HALF = 1.15;
function seeded(seed) {
let a = seed >>> 0;
return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function roadTexture(look) {
const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
const g = c.getContext('2d'), X = (x) => ((x + ROAD_HALF) / (ROAD_HALF * 2)) * N, rnd = seeded(7);
g.fillStyle = look.asphalt; g.fillRect(0, 0, N, N);
for (let i = 0; i < 2600; i++) {
g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)';
g.fillRect(rnd() * N, rnd() * N, 1 + rnd() * 2, 1 + rnd() * 2);
}
for (let i = 0; i < 75; i++) {
const x = rnd()*N, y = rnd()*N;
g.fillStyle = i % 3 ? 'rgba(206,194,166,.06)' : 'rgba(8,14,25,.16)';
g.fillRect(x,y,.5+rnd()*1.3,10+rnd()*64);
}
for (const side of [-1,1]) {
const edge=X(side*.99), wash=g.createLinearGradient(edge,0,X(side*.28),0);
wash.addColorStop(0,'rgba(13,15,27,.47)'); wash.addColorStop(1,'rgba(17,18,26,0)');
g.fillStyle=wash; g.fillRect(Math.min(edge,X(side*.28)),0,Math.abs(edge-X(side*.28)),N);
for(let i=0;i<5;i++){
let x=X(side*(.54+rnd()*.45)), y=rnd()*N;
g.beginPath(); g.moveTo(x,y);
for(let j=0;j<6;j++){x+=(rnd()-.5)*18;y+=4+rnd()*8;g.lineTo(x,y);}
g.strokeStyle='rgba(12,16,24,.48)';g.lineWidth=.8+rnd();g.stroke();
}
}
if (look.shoulder) { g.fillStyle = look.shoulder; g.fillRect(0, 0, X(-1.045), N); g.fillRect(X(1.045), 0, N - X(1.045), N); }
for (const side of [-1, 1]) {
const edge = X(side * 1.08);
g.strokeStyle = '#191f29'; g.lineWidth = 2; g.beginPath();
g.moveTo(edge, 0); g.lineTo(edge, N); g.stroke();
g.fillStyle = '#d1ad71';
for (const y of [N * .16, N * .22]) {
g.beginPath(); g.moveTo(edge - 6, y); g.lineTo(edge + 6, y - side * 5);
g.lineTo(edge + 6, y + 3 - side * 5); g.lineTo(edge - 6, y + 3); g.fill();
}
g.fillStyle = '#252d37'; g.fillRect(X(side * .90) - 4, N * .74, 8, 18);
g.fillStyle = '#917f64'; g.fillRect(X(side * .90) - 2, N * .74 + 3, 4, 7);
}
if (look.edge) { g.fillStyle = look.edge; g.fillRect(X(-1.02) - 3, 0, 6, N); g.fillRect(X(1.02) - 3, 0, 6, N); }
g.fillStyle = look.dash;
for (const x of [-1 / 3, 1 / 3]) g.fillRect(X(x) - 3, N * 0.08, 6, N * 0.44);
for (const [offset, color] of [[0, 'rgba(11,17,26,.65)'], [2.5, 'rgba(197,176,153,.25)']]) {
g.beginPath();
g.moveTo(X(-1.04), N*.65 + offset);
g.lineTo(X(-.32), N*.67 + offset);
g.lineTo(X(.30), N*.64 + offset);
g.lineTo(X(1.04), N*.67 + offset);
g.lineWidth = 2; g.strokeStyle = color; g.stroke();
}
const t = new THREE.CanvasTexture(c);
t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
return t;
}
function skyTexture(colors) {
const c = document.createElement('canvas'); c.width = 4; c.height = 256;
const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
gr.addColorStop(0, colors[0]); gr.addColorStop(0.3, colors[1]); gr.addColorStop(0.5, colors[2]); gr.addColorStop(1, colors[2]);
g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
return t;
}
function towerTexture() {
const c = document.createElement('canvas'); c.width = 64; c.height = 256;
const g = c.getContext('2d'), rnd = seeded(23);
g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256);
for (let r = 0; r < 20; r++) {
if (rnd() < 0.12) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, r * 12.8 + 2, 64, 9); continue; }
for (let k = 0; k < 4; k++) { if (rnd() < 0.2) continue; g.fillStyle = `rgba(0,0,0,${0.28 + rnd() * 0.25})`; g.fillRect(4 + k * 15, r * 12.8 + 3, 10, 7); }
}
g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 64, 3);
const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
return t;
}
function hologram() {
const c = document.createElement('canvas'); c.width = c.height = 128;
const g = c.getContext('2d'), fill = g.createLinearGradient(0,0,0,128);
fill.addColorStop(0,'rgba(128,175,190,.46)'); fill.addColorStop(.35,'rgba(23,45,60,.75)');
fill.addColorStop(.72,'rgba(36,69,82,.72)'); fill.addColorStop(1,'rgba(255,255,255,.86)');
g.fillStyle = fill; g.fillRect(0,0,128,128);
g.fillStyle = 'rgba(215,255,255,.13)';
for (let row=0;row<128;row+=6) g.fillRect(0,row,128,1);
g.strokeStyle='rgba(255,255,255,.94)'; g.lineWidth=2;
for (const x of [1,-1]) for (const y of [1,-1]) {
g.save(); g.translate(x>0?9:119,y>0?9:119); g.scale(x,y);
g.beginPath(); g.moveTo(13,0); g.lineTo(0,0); g.lineTo(0,11); g.stroke(); g.restore();
}
const texture=new THREE.CanvasTexture(c); texture.colorSpace=THREE.SRGBColorSpace; return texture;
}
function gateField() {
const canvas=document.createElement('canvas'); canvas.width=192; canvas.height=128;
const g=canvas.getContext('2d'), light=g.createLinearGradient(0,0,0,128);
light.addColorStop(0,'rgba(236,248,255,.76)'); light.addColorStop(.12,'rgba(255,255,255,.31)');
light.addColorStop(.46,'rgba(200,236,255,.12)'); light.addColorStop(.78,'rgba(241,248,255,.29)');
light.addColorStop(1,'rgba(255,255,255,.9)'); g.fillStyle=light; g.fillRect(0,0,192,128);
g.fillStyle='#fff';
for (const side of [0,1]) {
g.save(); g.translate(side?192:0,0); g.scale(side?-1:1,1);
g.beginPath(); g.moveTo(0,0);g.lineTo(43,0);g.lineTo(32,7);g.lineTo(9,7);
g.lineTo(9,24);g.lineTo(0,35);g.fill();
g.beginPath();g.moveTo(0,128);g.lineTo(38,128);g.lineTo(26,120);g.lineTo(7,120);
g.lineTo(7,93);g.lineTo(0,104);g.fill();
for(let y=41;y<87;y+=11) g.fillRect(3,y,5,3);
g.restore();
}
const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace; return texture;
}
function glowTexture(ring) {
const c = document.createElement('canvas'); c.width = c.height = 128;
const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
if (ring) { gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,.1)'); gr.addColorStop(0.78, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
return t;
}
export function createColumnRenderer3D(canvas, assets, opts = {}) {
const ctx = canvas.getContext('2d');
const view =  ({ W: 540, H: 960, u: 1, dpr: 1, cam: makeCamera(540, 960, CHASE_CAMERA), unitScale: COLUMN.camera.heroScale });
const perf = { sum: 0, n: 0, max: 0 };
const meter = makeFpsMeter(5), guard = makeQualityGuard({ levels: V3.pixelRatios.length, below: 45, hold: 3 });
let started = false, lastDraw = 0;
const glCanvas = document.createElement('canvas');
glCanvas.id = 'c3d';
const attributes = { alpha: true, depth: true, stencil: true, antialias: true, powerPreference: 'high-performance' };
const context = glCanvas.getContext('webgl2', attributes) || glCanvas.getContext('webgl', attributes) ||
glCanvas.getContext('experimental-webgl', attributes);
if (!context) throw new Error('WebGL unavailable');
const gl = new THREE.WebGLRenderer({ canvas: glCanvas, context, ...attributes, alpha: false });
canvas.parentNode.insertBefore(glCanvas, canvas);
Object.assign(canvas.style, { position: 'absolute', top: '0', left: '50%', transform: 'translateX(-50%)', background: 'transparent' });
const BD = backdropOf(opts.scene);
gl.setClearColor(BD.fog);
const scene = new THREE.Scene();
let paintedLead = null;
const sheetEmitter = { muzzle: new THREE.Vector3() };
scene.background = skyTexture(BD.sky);
let skyline;
const skyMap = { value: scene.background }, skyMatrix = { value: scene.background.matrix };
const skyViewport = new THREE.Vector2(1, 1);
function frameSky() {
if (!skyline) return;
const skyHeight = .42;
const canyonY = view.cam.project(0, 36).y / view.H;
const top = canyonY - .84 * skyHeight;
const horizontal = Math.min(1, (view.W / view.H) / (1.5 * skyHeight));
skyline.repeat.set(horizontal, 1 / skyHeight);
skyline.offset.set((1 - horizontal) / 2, 1 + (top - 1) / skyHeight);
skyline.updateMatrix();
}
if (BD === backdropOf('a')) {
new THREE.TextureLoader().load('assets/chapters/battle-dusk.webp', (texture) => {
skyline = texture; skyline.colorSpace = THREE.SRGBColorSpace;
frameSky();
scene.background = skyMap.value = skyline;
skyMatrix.value = skyline.matrix;
});
}
scene.fog = new THREE.Fog(BD.fog, BD.fogRange[0], BD.fogRange[1]);
const camera = new THREE.PerspectiveCamera(45, 9 / 16, 0.1, 60);
camera.rotation.order = 'YXZ';
scene.add(new THREE.HemisphereLight(BD.hemi[0], BD.hemi[1], BD.hemi[2]));
const sun = new THREE.DirectionalLight(BD.sun[0], BD.sun[1]);
sun.position.set(-2.5, 6, 3.5);
scene.add(sun);
const rim = new THREE.DirectionalLight(BD === backdropOf('a') ? 0xffab68 : 0xabcaff, 2.25);
rim.position.set(2.7, 3.1, -4.8); scene.add(rim);
const muzzleLight = new THREE.PointLight(0xffcd84, 0, 1.1, 2);
scene.add(muzzleLight);
const ramp = toonRamp();
const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: ramp, ...o });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
const roadTex = roadTexture(BD.road), ROAD_FROM = 3, ROAD_TO = -27, TILE = 2, SPAN = ROAD_FROM - ROAD_TO;
const deckEnd = -51, deckLength = ROAD_FROM - deckEnd, deckCentre = (ROAD_FROM + deckEnd) / 2;
roadTex.repeat.set(1, deckLength / TILE);
const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_HALF * 2, deckLength), new THREE.MeshLambertMaterial({ map: roadTex }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0, deckCentre);
scene.add(road);
const slab = new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF * 2 + 0.3, 0.7, deckLength), toon({ color: BD.ruins.pillar }));
slab.position.set(0, -0.36, deckCentre); scene.add(slab);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(58, deckLength + 10), new THREE.MeshLambertMaterial({ color: BD.ruins.ground }));
ground.rotation.x = -Math.PI / 2; ground.position.set(0, -3.6, deckCentre); scene.add(ground);
const RAIL_N = SPAN * 2;
const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.2, 0.965), toon({ color: BD.rail }), RAIL_N);
const ruinList = { towers: [], plain: [], neon: [] };
{
const rnd = seeded(41), DEG = Math.PI / 180, cA = new THREE.Color(BD.ruins.towers[0]), cB = new THREE.Color(BD.ruins.towers[1]);
const item = (list, x, y, z, sx, sy, sz, rx, ry, rz, color) => { const o = { x, y, z, s: new THREE.Vector3(sx, sy, sz), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), color: new THREE.Color(color) }; list.push(o); return o; };
for (const side of [-1, 1]) {
for (let i = 0; i < 9; i++) {
const off = rnd() * 2.3, x = side * (2.35 + off), w = 0.85 + rnd() * 0.9, dp = 0.85 + rnd() * 0.9, top = -.55 + rnd() * 1.2 + off * .95;
const lean = (off > 1 && rnd() < 0.35 ? 1 : -1) * side * (1 + rnd() * 9) * DEG, color = cA.clone().lerp(cB, rnd());
const t = item(ruinList.towers, x, top - 3.5, (i + rnd() * 0.7) * SPAN / 9, w, 7, dp, (rnd() - 0.5) * 16 * DEG, (rnd() - 0.5) * 30 * DEG, lean, color.lerp(new THREE.Color(0xc6a99f), .54));
if (BD.ruins.neon.length && rnd() < 0.7) {
const front = rnd() < 0.5, upright = rnd() < 0.6, len = 0.35 + rnd() * 0.5;
const local = front ? new THREE.Vector3((rnd() - 0.5) * w * 0.5, 3.5 - 0.3 - rnd() * 0.8, dp / 2 + 0.012) : new THREE.Vector3(-side * (w / 2 + 0.012), 3.5 - 0.3 - rnd() * 0.8, (rnd() - 0.5) * dp * 0.5);
const o = item(ruinList.neon, 0, 0, 0, front ? (upright ? 0.045 : len) : 0.02, upright ? len : 0.045, front ? 0.02 : (upright ? 0.045 : len), 0, 0, 0, BD.ruins.neon[Math.floor(rnd() * BD.ruins.neon.length)]);
o.q.copy(t.q); o.of = t; o.d = local.applyQuaternion(t.q);
}
}
for (let i = 0; i < 5; i++) {
const w = 1.4 + rnd() * 1.8;
item(ruinList.plain, side * (1.9 + w / 2 + rnd() * 2.2), -2.2 - rnd() * 1.2 - 2, (i + rnd() * 0.8) * SPAN / 5, w, 4, 1.4 + rnd() * 2, 0, (rnd() - 0.5) * 20 * DEG, (rnd() - 0.5) * 8 * DEG, cA.clone().lerp(cB, rnd() * 0.5).multiplyScalar(0.8));
}
for (let i = 0; i < 3; i++) {
const yaw = side * (22 + rnd() * 40) * DEG, x = side * (2.7 + rnd() * 1.3), y = -0.75 - rnd() * 0.8, z = (i + 0.2 + rnd() * 0.6) * SPAN / 3, broken = rnd() < 0.45;
item(ruinList.plain, x, y, z, 0.8, 0.13, 3.4, broken ? (0.12 + rnd() * 0.2) : 0, yaw, 0, BD.ruins.deck);
for (const k of [-1, 1]) {
item(ruinList.plain, x + Math.cos(yaw) * 0.36 * k, y + 0.1, z - Math.sin(yaw) * 0.36 * k, 0.07, 0.12, 3.4, broken ? 0.2 : 0, yaw, 0, new THREE.Color(BD.rail).multiplyScalar(0.85));
item(ruinList.plain, x + Math.sin(yaw) * 1.05 * k, y - 1.6, z + Math.cos(yaw) * 1.05 * k, 0.24, 3.1, 0.24, 0, yaw, 0, BD.ruins.pillar);
}
}
for (let i = 0; i < 9; i++) {
const sz = 0.18 + rnd() * 0.4;
item(ruinList.plain, side * (1.75 + rnd() * 2.6), -1.6 - rnd() * 1.3, rnd() * SPAN, sz * (1 + rnd()), sz * 0.6, sz * (1 + rnd()), rnd() * 3, rnd() * 3, rnd() * 3, new THREE.Color(BD.ruins.deck).multiplyScalar(0.7 + rnd() * 0.4));
}
}
}
const wallMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: towerTexture() }), roofMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
new THREE.TextureLoader().load('assets/chapters/ruin-facade.webp', tex => {
tex.colorSpace = THREE.SRGBColorSpace; tex.wrapT = THREE.RepeatWrapping; tex.repeat.y = 4;
const fallback = wallMat.map; wallMat.map = tex; wallMat.needsUpdate = true; fallback.dispose();
});
const ruins = {
towers: new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat], ruinList.towers.length),
plain: new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), roofMat, ruinList.plain.length),
neon: new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), Math.max(1, ruinList.neon.length)),
};
for (const k in ruins) { ruinList[k].forEach((o, i) => ruins[k].setColorAt(i, o.color)); ruins[k].frustumCulled = false; ruins[k].count = ruinList[k].length; scene.add(ruins[k]); }
rails.frustumCulled = false; scene.add(rails);
function scrollBackdrop(dist) {
const zOf = (z0) => ROAD_FROM - SPAN + (((z0 + dist) % SPAN) + SPAN) % SPAN;
for (let i = 0; i < RAIL_N; i++) { M.makeTranslation((i % 2 ? 1 : -1) * (ROAD_HALF + 0.075), 0.1, zOf(i >> 1)); rails.setMatrixAt(i, M); }
rails.instanceMatrix.needsUpdate = true;
for (const k in ruins) {
const list = ruinList[k];
for (let i = 0; i < list.length; i++) {
const o = list[i];
if (o.of) P.set(o.of.x + o.d.x, o.of.y + o.d.y, zOf(o.of.z) + o.d.z); else P.set(o.x, o.y, zOf(o.z));
ruins[k].setMatrixAt(i, M.compose(P, o.q, o.s));
}
ruins[k].instanceMatrix.needsUpdate = true;
}
}
scrollBackdrop(0);
const fixtures = new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshLambertMaterial(), STREET_STEEL.length*5);
const lampGlass = new THREE.InstancedMesh(new THREE.PlaneGeometry(.20,.07),
new THREE.MeshBasicMaterial({color:0xffc17e,map:glowTexture(false),transparent:true,blending:THREE.AdditiveBlending,
opacity:.75,depthWrite:false}),STREET_LIGHTS.length*5);
lampGlass.material.onBeforeCompile = shader => {
shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', `#include <fog_fragment>
      #ifdef USE_FOG
        gl_FragColor.a *= 1.0-smoothstep(12.0,30.0,vFogDepth);
      #endif`);
};
{
const along = new THREE.Vector3(), vertical = new THREE.Vector3(0,1,0);
let index = 0;
for (let row=-1; row<4; row++) for (const b of STREET_STEEL) {
along.set(b.x2-b.x1,b.y2-b.y1,b.z1-b.z2);
S.set(b.width,along.length(),b.depth);
Q.setFromUnitVectors(vertical,along.normalize());
P.set((b.x1+b.x2)/2,(b.y1+b.y2)/2,-row*STREET_REPEAT-(b.z1+b.z2)/2);
fixtures.setMatrixAt(index,M.compose(P,Q,S));
fixtures.setColorAt(index++,C.set(b.color));
}
fixtures.frustumCulled=false;
scene.add(fixtures);
let light=0;
for (let row=-1; row<4; row++) for (const [x,y,z] of STREET_LIGHTS) {
lampGlass.setMatrixAt(light++,M.makeTranslation(x,y,-row*STREET_REPEAT-z+.051));
}
lampGlass.frustumCulled=false;
fixtures.add(lampGlass);
}
const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), 48);
marks.frustumCulled = false; scene.add(marks);
for (const mat of [road.material, slab.material, ground.material, rails.material, wallMat, roofMat, ruins.neon.material, marks.material, fixtures.material]) {
mat.onBeforeCompile = shader => {
shader.uniforms.uSky = skyMap;
shader.uniforms.uSkyMatrix = skyMatrix;
shader.uniforms.uSkyViewport = { value: skyViewport };
shader.fragmentShader = 'uniform sampler2D uSky; uniform mat3 uSkyMatrix; uniform vec2 uSkyViewport;\n' + shader.fragmentShader.replace('#include <fog_fragment>', `#include <fog_fragment>
        #ifdef USE_FOG
          if (vFogDepth > 12.0) {
            vec2 uv = (uSkyMatrix * vec3(gl_FragCoord.xy / uSkyViewport, 1.0)).xy;
            vec3 skyColor = linearToOutputTexel(texture2D(uSky, uv)).rgb;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, skyColor, smoothstep(12.0, 32.0, vFogDepth));
          }
        #endif`);
};
}
let markProfile;
function scrollLandmarks(s) {
const profile = routeLandmark(s);
if (markProfile !== profile) {
let i = 0;
for (let row = 0; row < 6; row++) for (const side of [-1, 1]) {
for (const [offset, y, width, height, depth] of profile.blocks) {
M.makeScale(width, height, depth);
M.setPosition(side * MARKER_SIDE + offset, .15 + y + height / 2, -row * MARKER_GAP - depth / 2);
marks.setMatrixAt(i, M);
marks.setColorAt(i++, C.set(height <= .06 ? profile.light : '#4a4247'));
}
}
marks.count = i; marks.instanceMatrix.needsUpdate = true;
marks.instanceColor.needsUpdate = true; markProfile = profile;
if (!opts.scene) {
scene.fog.color.set(profile.fog);
rails.material.color.set(profile.rail);
}
}
marks.position.z = s.dist % MARKER_GAP;
}
const GATE_HEIGHT = .57;
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const bricks = new THREE.InstancedMesh(unitBox, new THREE.MeshBasicMaterial({ map: hologram(), transparent: true, depthWrite: false }), V3.maxBricks);
const prizes = new THREE.InstancedMesh(unitBox, toon({ color: 0xffffff }), V3.maxPrizes);
const walls = new THREE.InstancedMesh(unitBox, toon({ color: 0xffffff }), V3.maxWalls * 2);
const gates = new THREE.InstancedMesh(unitBox, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, depthWrite: false }), V3.maxGates);
const panels = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gateField(), transparent: true, depthWrite: false, fog:false, side: THREE.DoubleSide }), V3.maxGates);
const gateFrames = new THREE.InstancedMesh(unitBox, new THREE.MeshBasicMaterial({ color: 0xffffff, fog:false }), V3.maxGates * 4);
const capsule = new THREE.CapsuleGeometry(0.5, 1, 2, 6); capsule.rotateX(Math.PI / 2); capsule.scale(1, 1, 0.5);
const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg).rotateX(-Math.PI / 2);
const bladeGeo = (() => {
const pos = [], idx = [], N = 10;
for (let i = 0; i <= N; i++) {
const a = (i / N - 0.5) * 2.5, x = Math.sin(a) / Math.sin(1.25) * 0.5, front = -Math.cos(a), back = -Math.cos(a) * 0.45 + 0.12 * (1 - Math.abs(i / N - 0.5) * 2);
pos.push(x, 0, front, x, 0, Math.min(back, front + 0.75));
if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
}
const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, 0, -(b.min.z + b.max.z) / 2); g.scale(1, 1, 1 / (b.max.z - b.min.z));
return g;
})();
const bulletGeo = {
tracer: lathe([[0,-.5],[.14,-.32],[.30,.08],[.5,.37],[.28,.47],[0,.5]],8),
orb: lathe([[0, -0.5], [0.1, -0.32], [0.26, -0.05], [0.44, 0.18], [0.5, 0.3], [0.4, 0.44], [0, 0.5]], 8),
lance: lathe([[0, -0.5], [0.16, -0.44], [0.2, 0.18], [0.5, 0.26], [0.3, 0.38], [0, 0.5]], 5),
blade: bladeGeo,
};
const bulletCore = {};
for (const k in bulletGeo) bulletCore[k] = new THREE.InstancedMesh(bulletGeo[k], new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side: k === 'blade' ? THREE.DoubleSide : THREE.FrontSide }), V3.maxBullets);
const forwardAxis = new THREE.Vector3(0, 0, 1), trailAxis = new THREE.Vector3();
const bulletMeshes = Object.values(bulletCore), bulletCount = {};
const bulletGlow = new THREE.InstancedMesh(capsule, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), V3.maxBullets);
const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), V3.maxBeams * 2);
const blob = new THREE.CircleGeometry(0.5, 20); blob.rotateX(-Math.PI / 2);
const shadows = new THREE.InstancedMesh(blob, new THREE.MeshBasicMaterial({ color: 0x0a0c16, map: glowTexture(false), transparent: true, opacity: 0.56, depthWrite: false }), V3.maxEnemies + 4);
const padGeo = new THREE.PlaneGeometry(1, 1); padGeo.rotateX(-Math.PI / 2);
const projectorLight = new THREE.InstancedMesh(padGeo, new THREE.MeshBasicMaterial({
map: glowTexture(false), transparent: true, opacity: .78, depthWrite: false, blending: THREE.AdditiveBlending
}), V3.maxGates);
const pads = new THREE.InstancedMesh(padGeo, new THREE.MeshBasicMaterial({ color: SCENE_3D.grunt.padColor ?? 0xffffff, transparent: true, opacity: SCENE_3D.grunt.pad ?? 0, depthWrite: false }), V3.maxPads);
for (const m of [pads, bricks, prizes, walls, gates, panels, projectorLight, gateFrames, ...bulletMeshes, bulletGlow, beams, shadows]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
for (const m of [bricks, prizes, walls, gates, panels, projectorLight, gateFrames, ...bulletMeshes, bulletGlow, beams]) m.setColorAt(0, C.set(0xffffff));
const fireCanvas = document.createElement('canvas'); fireCanvas.width = fireCanvas.height = 128;
const fire = fireCanvas.getContext('2d'), bloom = fire.createRadialGradient(64,64,1,64,64,62);
bloom.addColorStop(0,'#fffcdf'); bloom.addColorStop(.16,'#ffe7a8'); bloom.addColorStop(.4,'#ffc16f85'); bloom.addColorStop(1,'#ffb56800');
fire.fillStyle=bloom; fire.fillRect(0,0,128,128);
fire.translate(64,64); fire.fillStyle='#fff4ce'; fire.beginPath();
for(let i=0;i<16;i++){const a=i*Math.PI/8, r=i%2?5:(i%4?27:49);fire.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
fire.closePath(); fire.fill();
const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(fireCanvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
scene.add(flash);
const fadeTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 64, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const crestTex = (n) => {
const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = '#fff'; x.shadowBlur = 10;
for (let i = 0; i < n; i++) { const y = 96 - i * 20, w = 34 - i * 6; x.lineWidth = 7 - i; x.beginPath(); x.moveTo(64 - w, y); x.lineTo(64, y - 16); x.lineTo(64 + w, y); x.stroke(); }
const top = 96 - n * 20 - 4; x.beginPath(); x.moveTo(64, top - 14); x.lineTo(73, top); x.lineTo(64, top + 14); x.lineTo(55, top); x.closePath(); x.fill();
if (n >= 3) { x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 58, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); x.beginPath(); x.arc(64, 64, 58, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); }
const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
};
const addFx = (o) => { o.visible = false; o.frustumCulled = false; scene.add(o); return o; }, fxMat = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide, ...o });
const formFx = {
halo: addFx(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fxMat({ map: glowTexture(true) }))),
glow: addFx(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(false), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))),
crest: addFx(new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }))),
crests: [null, crestTex(1), crestTex(2), crestTex(3)],
sparks: Array.from({ length: 6 }, () => addFx(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(false), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })))),
};
formFx.halo.rotation.x = -Math.PI / 2;
let plantSpear = null;
const models =  ({ leads: {}, lead: null, boss: null, enemies: null, report: {} });
const triCount = (geo) => (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
const firstMesh = (root) => { let m = null; root.traverse((o) => { if (!m && o.isMesh) m = o; }); return m; };
const loader = new GLTFLoader();
const gltfs = new Map();
const progress = new Map();
let onProgress = () => {};
const fetchGltf = (file) => {
progress.set(file, { loaded: 0, total: 0, done: false });
return loader.loadAsync(new URL(file, MODELS).href, (ev) => { const p = progress.get(file); p.loaded = ev.loaded; if (ev.lengthComputable) p.total = ev.total; onProgress(); })
.then((g) => { progress.get(file).done = true; onProgress(); return g; });
};
const boneMap = (root) => { const m = new Map(); root.traverse((o) => { if (o.isBone) m.set(o.name, o); }); return m; };
const loadGltf = (file) => {
if (!gltfs.has(file)) gltfs.set(file, fetchGltf(file).then((g) => {
g.userData.bones = boneMap(g.scene);
g.userData.rest = new Map([...g.userData.bones].map(([n, bone]) => [n, bone.quaternion.clone()]));
return g;
}));
return gltfs.get(file);
};
const findClip = (clips, name) => clips.find((c) => c.name === name) ?? clips.find((c) => c.name.startsWith(name)) ?? null;
const isArmBone = (name) => isArmTrack(`${name}.quaternion`);
function borrowArmPose(from, clip, at, to) {
const pose = new Map();
for (const tr of clip.tracks) if (isArmTrack(tr.name) && /\.quaternion$/.test(tr.name)) pose.set(tr.name.replace(/\.quaternion$/, ''), new THREE.Quaternion().fromArray(tr.createInterpolant().evaluate(at)));
const out = new Map(), I = new THREE.Quaternion();
const walk = (boneS, restS, poseS, boneT, restT, poseT) => {
for (const childT of boneT.children) {
if (!childT.isBone || !isArmBone(childT.name)) continue;
const childS = boneS?.children.find((c) => c.name === childT.name), rT = restT.clone().multiply(to.userData.rest.get(childT.name));
let pT = rT, rS = null, pS = null;
if (childS && pose.has(childS.name)) {
rS = restS.clone().multiply(from.userData.rest.get(childS.name));
pS = poseS.clone().multiply(pose.get(childS.name));
pT = pS.clone().multiply(rS.clone().invert()).multiply(rT);
}
out.set(childT.name, poseT.clone().invert().multiply(pT));
walk(childS ?? null, rS ?? restS, pS ?? poseS, childT, rT, pT);
}
};
const top = (g) => [...g.userData.bones.values()].find((bone) => /Spine2$/.test(bone.name));
if (top(from) && top(to)) walk(top(from), I, I, top(to), I.clone(), I.clone());
return out;
}
function composeRun(run, arms, borrowed) {
const tracks = [];
let fixed = 0;
for (const tr of run.tracks) {
const isQ = /\.quaternion$/.test(tr.name);
if (borrowed && !isQ) continue;
const q = arms && isQ ? arms.get(tr.name.replace(/\.quaternion$/, '')) : null;
if (q) { const v = q.toArray(); tracks.push(new tr.constructor(tr.name, [0, run.duration], v.concat(v))); fixed++; continue; }
const out = tr.clone();
if (/Hips\.position$/.test(out.name)) for (let i = 0; i < out.values.length; i += 3) { out.values[i] = out.values[0]; out.values[i + 2] = out.values[2]; }
tracks.push(out);
}
return { clip: new THREE.AnimationClip('lead-run', run.duration, tracks), fixed };
}
const weaponParts = new Map();
const loadWeapon = (file) => loadGltf(file).then((g) => {
if (weaponParts.has(file)) return;
const src = firstMesh(g.scene), mat = toon({ map: src.material.map ?? null, side: THREE.DoubleSide });
if (mat.map) gl.initTexture(mat.map);
src.material.dispose?.();
weaponParts.set(file, { geo: src.geometry, mat, tris: triCount(src.geometry) });
(models.report.weapons ??= {})[file] = triCount(src.geometry);
});
function buildDevice(d, H) {
const u = d.length * H, grp = new THREE.Group(), inner = new THREE.Group();
const part = d.model ? weaponParts.get(d.model) : null;
if (part) {
let mat = part.mat;
if (d.glow && typeof d.glow === 'object') { mat = part.mat.clone(); mat.emissive = new THREE.Color(d.glow.color); mat.emissiveMap = mat.map; mat.emissiveIntensity = d.glow.k ?? 0.5; }
const m = new THREE.Mesh(part.geo, mat); m.frustumCulled = false;
if (d.glow && typeof d.glow === 'object' && d.glow.halo) { const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(false), color: d.glow.color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.scale.setScalar(u * d.glow.halo); halo.position.set(0, 0, u * 0.5); inner.add(halo); }
m.scale.setScalar(u); m.position.set((d.at?.[0] ?? 0) * u, (d.at?.[1] ?? 0) * u, 0); m.rotation.z = (d.roll ?? 0) * Math.PI / 180;
inner.add(m);
const muzzle = new THREE.Object3D(); muzzle.position.set((d.at?.[0] ?? 0) * u, (d.at?.[1] ?? 0) * u, u); inner.add(muzzle);
inner.position.z = -d.grip * u; grp.add(inner);
return { grp, muzzle };
}
const body = toon({ color: d.body }), dark = toon({ color: d.barrel }), glow = new THREE.MeshBasicMaterial({ color: d.mark, fog: false });
const add = (geo, mat, y, z, x = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.frustumCulled = false; inner.add(m); return m; };
const along = (geo) => geo.rotateX(Math.PI / 2);
const cyl = (r0, r1, z0, z1, mat, seg = 10) => add(along(new THREE.CylinderGeometry(r1 * u, r0 * u, (z1 - z0) * u, seg)), mat, 0, (z0 + z1) / 2 * u);
const box = (w, h, z0, z1, mat, y = 0) => add(new THREE.BoxGeometry(w * u, h * u, (z1 - z0) * u), mat, y * u, (z0 + z1) / 2 * u);
if (d.shape === 'pistol') {
box(0.24, 0.3, 0.12, 1, body); box(0.2, 0.62, 0, 0.3, dark, -0.36);
box(0.27, 0.07, 0.45, 0.95, glow, 0.02); box(0.08, 0.33, 0.45, 0.95, glow); cyl(0.07, 0.07, 0.96, 1, glow, 8);
} else if (d.shape === 'smg') {
box(0.2, 0.26, 0.12, 0.8, body); box(0.14, 0.16, 0, 0.14, dark, 0.02); box(0.16, 0.46, 0.2, 0.36, dark, -0.3); box(0.13, 0.52, 0.46, 0.6, dark, -0.34);
cyl(0.05, 0.05, 0.8, 1, dark, 8); box(0.23, 0.06, 0.42, 0.78, glow, 0.03); box(0.07, 0.29, 0.42, 0.78, glow); cyl(0.058, 0.058, 0.97, 1, glow, 8);
} else if (d.shape === 'shield') {
box(0.62, 1, 0.04, 0.1, body, -0.12); box(0.5, 0.86, 0.1, 0.13, dark, -0.12);
for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.035 * u, 1.02 * u, 0.09 * u), glow, -0.12 * u, 0.075 * u, sx * 0.31 * u);
for (const sy of [-1, 1]) add(new THREE.BoxGeometry(0.64 * u, 0.035 * u, 0.09 * u), glow, (-0.12 + sy * 0.5) * u, 0.075 * u);
add(new THREE.BoxGeometry(0.05 * u, 0.7 * u, 0.02 * u), glow, -0.12 * u, 0.135 * u); add(new THREE.BoxGeometry(0.05 * u, 0.7 * u, 0.02 * u), glow, -0.12 * u, 0.035 * u);
} else if (d.shape === 'launcher') {
cyl(0.1, 0.1, 0, 0.9, dark, 12); cyl(0.115, 0.115, 0.06, 0.14, glow, 12); cyl(0.115, 0.115, 0.62, 0.7, glow, 12);
cyl(0.11, 0.135, 0.86, 1, body, 12); cyl(0.12, 0.12, 0.985, 1, glow, 12); box(0.2, 0.12, 0.2, 0.56, body, 0.02);
box(0.07, 0.07, 0.3, 0.52, dark, 0.15); box(0.08, 0.3, 0.38, 0.46, dark, -0.2);
} else if (d.shape === 'drone') {
add(new THREE.SphereGeometry(0.5 * u, 14, 10), body, 0, 0.5 * u);
add(new THREE.SphereGeometry(0.2 * u, 10, 8), glow, 0.04 * u, 0.93 * u); add(new THREE.TorusGeometry(0.27 * u, 0.045 * u, 6, 16), dark, 0.04 * u, 0.9 * u);
add(new THREE.SphereGeometry(0.16 * u, 8, 6), glow, -0.02 * u, 0.06 * u);
add(new THREE.CylinderGeometry(0.02 * u, 0.02 * u, 0.4 * u, 5), dark, 0.62 * u, 0.5 * u);
for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.3 * u, 0.05 * u, 0.3 * u), dark, 0, 0.5 * u, sx * 0.6 * u);
} else if (d.shape === 'katana') {
cyl(0.02, 0.02, 0, 0.23, dark, 6); box(0.085, 0.03, 0.23, 0.25, dark);
box(0.012, 0.055, 0.25, 0.97, body); box(0.012, 0.03, 0.97, 1, body, -0.012);
box(0.016, 0.014, 0.27, 0.96, glow, 0.03);
} else if (d.shape === 'cannon') {
cyl(0.062, 0.062, 0, 0.05, dark, 8); cyl(0.052, 0.052, 0.05, 0.78, dark, 8);
box(0.12, 0.085, 0.24, 0.74, body);
box(0.128, 0.05, 0.36, 0.5, glow); box(0.128, 0.05, 0.55, 0.69, glow);
box(0.05, 0.112, 0.36, 0.5, glow); box(0.05, 0.112, 0.55, 0.69, glow);
cyl(0.06, 0.06, 0.78, 0.97, dark, 12); cyl(0.064, 0.064, 0.97, 1, glow, 12);
} else if (d.shape === 'lance') {
cyl(0.001, 0.036, 0, 0.04, dark, 6); cyl(0.036, 0.024, 0.04, 0.08, dark, 6);
cyl(0.024, 0.024, 0.06, 0.68, body, 6);
cyl(0.03, 0.03, 0.3, 0.34, dark, 6);
cyl(0.028, 0.068, 0.66, 0.78, glow, 4); cyl(0.068, 0.001, 0.78, 1, glow, 4);
for (const side of [-1, 1]) for (const flat of [0, 1]) {
const fin = flat ? box(0.036, 0.014, 0.62, 0.86, dark) : box(0.014, 0.036, 0.62, 0.86, dark, side * 0.07);
if (flat) fin.position.x = side * 0.07 * u; else fin.rotation.x = -side * 0.2;
}
} else if (d.shape === 'staff') {
cyl(0.001, 0.03, 0, 0.06, dark, 8); cyl(0.03, 0.018, 0.06, 0.1, dark, 8);
cyl(0.019, 0.019, 0.08, 0.7, body, 8);
for (const z of [0.12, 0.4, 0.66]) cyl(0.03, 0.03, z, z + 0.03, dark, 8);
cyl(0.02, 0.046, 0.7, 0.76, dark, 10);
const orb = add(new THREE.SphereGeometry(0.082 * u, 14, 10), body, 0, 0.84 * u); orb.scale.z = 1.2;
add(new THREE.OctahedronGeometry(0.058 * u), glow, 0, 0.84 * u).scale.set(1.5, 1.5, 2);
const ring = add(new THREE.TorusGeometry(0.125 * u, 0.016 * u, 6, 22), dark, 0, 0.83 * u); ring.rotation.set(1.15, 0.5, 0);
add(new THREE.OctahedronGeometry(0.04 * u), glow, 0, 0.98 * u).scale.set(1, 1.6, 1.6);
} else {
add(along(new THREE.CylinderGeometry(0.047 * u, 0.082 * u, 0.23 * u, 6)).scale(0.56, 1, 1), body, -0.018 * u, 0.115 * u);
box(0.056, 0.08, 0.215, 0.685, body);
box(0.042, 0.045, 0.38, 0.48, body, 0.06);
cyl(0.034, 0.03, 0.68, 0.72, dark); cyl(0.021, 0.021, 0.7, 1, dark);
box(0.062, 0.02, 0.5, 0.66, glow);
box(0.02, 0.086, 0.5, 0.66, glow);
cyl(0.026, 0.026, 0.97, 1, glow);
}
const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0, u); inner.add(muzzle);
inner.position.z = -d.grip * u;
grp.add(inner);
return { grp, muzzle };
}
function fixHandWeights(mesh) {
const si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight;
const kind = mesh.skeleton.bones.map((b) => (/(Left|Right)Hand/.test(b.name) ? 1 : /Hips$|UpLeg$|Leg$/.test(b.name) ? 2 : 0));
let fixed = 0;
for (let i = 0; i < si.count; i++) {
let hand = 0, low = -1, lowW = 0;
for (let k = 0; k < 4; k++) {
const w = sw.getComponent(i, k), t = kind[si.getComponent(i, k)];
if (t === 1) hand += w; else if (t === 2 && w > lowW) { low = k; lowW = w; }
}
if (hand <= 0 || low < 0) continue;
for (let k = 0; k < 4; k++) if (kind[si.getComponent(i, k)] === 1) sw.setComponent(i, k, 0);
sw.setComponent(i, low, lowW + hand);
fixed++;
}
if (fixed) sw.needsUpdate = true;
return fixed;
}
const tintOk = (tint, r, g, b) => { const c = { r, g, b }; return (!tint.min || c[tint.min[0]] > tint.min[1]) && (!tint.max || c[tint.max[0]] < tint.max[1]) && (tint.over ?? []).every(([p, q, k]) => c[p] > c[q] * k); };
function fixCoat(mesh, opt, root) {
if (!opt.tint) return 0;
const geo = mesh.geometry, pos = geo.attributes.position, uv = geo.attributes.uv, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, bones = mesh.skeleton.bones;
const img = mesh.material.map?.image, hips = bones.findIndex((b) => /Hips$/.test(b.name));
if (!img || !uv || hips < 0 || !globalThis.document) return 0;
const N = 256, cv = globalThis.document.createElement('canvas'); cv.width = cv.height = N;
const c2 = cv.getContext('2d', { willReadFrequently: true });
let px; try { c2.drawImage(img, 0, 0, N, N); px = c2.getImageData(0, 0, N, N).data; } catch { return 0; }
root.updateMatrixWorld(true);
const leg = bones.map((b) => /(UpLeg|Leg|Foot|ToeBase|Toe_End)$/.test(b.name)), at = (re) => { const b = bones.find((o) => re.test(o.name)); return b ? new THREE.Vector3().setFromMatrixPosition(b.matrixWorld) : null; };
const hipP = at(/Hips$/), segs = [];
for (const side of ['Left', 'Right']) { const a = at(new RegExp(`${side}UpLeg$`)), b = at(new RegExp(`${side}Leg$`)), c = at(new RegExp(`${side}Foot$`)); if (a && b && c) segs.push([a, b], [b, c]); const d = at(new RegExp(`${side}ToeBase$`)), e = at(new RegExp(`${side}Toe_End$`)); if (c && d) segs.push([c, d]); if (d && e) segs.push([d, e]); }
if (!hipP || !segs.length) return 0;
let top = -Infinity, low = Infinity; const v = new THREE.Vector3(), q = new THREE.Vector3(), ab = new THREE.Vector3();
for (let i = 0; i < pos.count; i += 7) { v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld); if (v.y > top) top = v.y; if (v.y < low) low = v.y; }
const H = top - low, yMax = hipP.y - opt.below * H, far = (opt.off ?? 0.03) * H;
const tints = Array.isArray(opt.tint) ? opt.tint : [opt.tint];
const dist = (p) => { let best = Infinity; for (const [a, b] of segs) { ab.subVectors(b, a); const t = clamp(q.subVectors(p, a).dot(ab) / ab.lengthSq(), 0, 1), d = q.copy(a).addScaledVector(ab, t).distanceTo(p); if (d < best) best = d; } return best; };
let fixed = 0;
for (let i = 0; i < pos.count; i++) {
let legW = 0; for (let k = 0; k < 4; k++) if (leg[si.getComponent(i, k)]) legW += sw.getComponent(i, k);
if (legW <= 0.02) continue;
v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
if (v.y > yMax || (opt.low && v.y < hipP.y - opt.low * H)) continue;
const o = (Math.min(N - 1, Math.max(0, Math.floor(uv.getY(i) * N))) * N + Math.min(N - 1, Math.max(0, Math.floor(uv.getX(i) * N)))) * 4, r = px[o], g = px[o + 1], b = px[o + 2];
const hit = tints.find((tn) => tintOk(tn, r, g, b));
if (!hit || dist(v) < (hit.off !== undefined ? hit.off * H : far)) continue;
if (hit.low && v.y < hipP.y - hit.low * H && dist(v) < (hit.lowOff ?? Infinity) * H) continue;
let slot = -1, moved = 0, minW = Infinity, minK = -1;
for (let k = 0; k < 4; k++) {
const bi = si.getComponent(i, k), w = sw.getComponent(i, k);
if (bi === hips && w > 0) slot = k;
if (leg[bi]) { const keep = w * opt.keep; moved += w - keep; sw.setComponent(i, k, keep); if (keep < minW) { minW = keep; minK = k; } }
}
if (slot >= 0) sw.setComponent(i, slot, sw.getComponent(i, slot) + moved);
else { si.setComponent(i, minK, hips); sw.setComponent(i, minK, moved + minW); }
fixed++;
}
if (fixed) { sw.needsUpdate = true; si.needsUpdate = true; }
return fixed;
}
function fixHair(mesh, opt, root) {
if (!opt.tint && opt.back === undefined) return 0;
const geo = mesh.geometry, pos = geo.attributes.position, uv = geo.attributes.uv, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, bones = mesh.skeleton.bones;
const img = mesh.material.map?.image, hips = bones.findIndex((b) => /Hips$/.test(b.name)), chest = bones.findIndex((b) => /Spine2$/.test(b.name));
if (!img || !uv || hips < 0 || chest < 0 || !globalThis.document) return 0;
const N = 256, cv = globalThis.document.createElement('canvas'); cv.width = cv.height = N;
const c2 = cv.getContext('2d', { willReadFrequently: true });
let px; try { c2.drawImage(img, 0, 0, N, N); px = c2.getImageData(0, 0, N, N).data; } catch { return 0; }
root.updateMatrixWorld(true);
const limb = bones.map((b) => /(Shoulder|Arm|ForeArm|Hand\w*|UpLeg|Leg|Foot|ToeBase|Toe_End)$/.test(b.name)), at = (re) => { const b = bones.find((o) => re.test(o.name)); return b ? new THREE.Vector3().setFromMatrixPosition(b.matrixWorld) : null; };
const hipP = at(/Hips$/), segs = [];
for (const side of ['Left', 'Right']) { const a = at(new RegExp(`${side}Arm$`)), b = at(new RegExp(`${side}ForeArm$`)), c = at(new RegExp(`${side}Hand$`)); if (a && b && c) segs.push([a, b], [b, c]); }
for (const side of ['Left', 'Right']) { const a = at(new RegExp(`${side}UpLeg$`)), b = at(new RegExp(`${side}Leg$`)), c = at(new RegExp(`${side}Foot$`)); if (a && b && c) segs.push([a, b], [b, c]); }
if (!hipP || !segs.length) return 0;
let top = -Infinity, low = Infinity; const v = new THREE.Vector3(), q = new THREE.Vector3(), ab = new THREE.Vector3();
for (let i = 0; i < pos.count; i += 7) { v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld); if (v.y > top) top = v.y; if (v.y < low) low = v.y; }
const H = top - low, far = (opt.off ?? 0.045) * H;
const dist = (p) => { let best = Infinity; for (const [a, b] of segs) { ab.subVectors(b, a); const t = clamp(q.subVectors(p, a).dot(ab) / ab.lengthSq(), 0, 1), d = q.copy(a).addScaledVector(ab, t).distanceTo(p); if (d < best) best = d; } return best; };
let fixed = 0;
for (let i = 0; i < pos.count; i++) {
let limbW = 0; for (let k = 0; k < 4; k++) if (limb[si.getComponent(i, k)]) limbW += sw.getComponent(i, k);
if (limbW <= 0.02) continue;
const o = (Math.min(N - 1, Math.max(0, Math.floor(uv.getY(i) * N))) * N + Math.min(N - 1, Math.max(0, Math.floor(uv.getX(i) * N)))) * 4, r = px[o], g = px[o + 1], b = px[o + 2];
if (opt.tint && !tintOk(opt.tint, r, g, b)) continue;
v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
if (opt.back !== undefined && v.z > hipP.z - opt.back * H) continue;
if (dist(v) < far * (v.y < hipP.y ? opt.leg ?? 1.5 : 1)) continue;
if (opt.low && v.y < hipP.y - opt.low * H) continue;
const to = v.y >= hipP.y ? chest : hips;
let slot = -1, moved = 0, minW = Infinity, minK = -1;
for (let k = 0; k < 4; k++) {
const bi = si.getComponent(i, k), w = sw.getComponent(i, k);
if (bi === to && w > 0) slot = k;
if (limb[bi]) { const keep = w * opt.keep; moved += w - keep; sw.setComponent(i, k, keep); if (keep < minW) { minW = keep; minK = k; } }
}
if (slot >= 0) sw.setComponent(i, slot, sw.getComponent(i, slot) + moved);
else { si.setComponent(i, minK, to); sw.setComponent(i, minK, moved + minW); }
fixed++;
}
if (fixed) { sw.needsUpdate = true; si.needsUpdate = true; }
return fixed;
}
async function loadLead(cfg) {
const g = await loadGltf(cfg.model), from = cfg.animFrom ? await loadGltf(cfg.animFrom) : g;
await Promise.all((cfg.devices ?? [cfg.device]).map((d) => (d?.model ? loadWeapon(d.model).catch((err) => console.error(`武器模型載入失敗：${d.model}`, err)) : null)));
const mesh = firstMesh(g.scene), reweighted = fixHandWeights(mesh), own = findClip(g.animations, cfg.run) ?? g.animations[0] ?? null, run = own ?? findClip(from.animations, cfg.run) ?? from.animations[0] ?? null;
const armsClip = cfg.arms ? findClip(from.animations, cfg.arms.clip) : null;
const arms = armsClip ? borrowArmPose(from, armsClip, cfg.arms.at, g) : null;
const bone = (re) => mesh.skeleton.bones.find((b) => re.test(b.name)) ?? null;
g.scene.updateMatrixWorld(true);
const side = (s, k) => {
const h = { arm: bone(new RegExp(`${s}Arm$`)), fore: bone(new RegExp(`${s}ForeArm$`)), hand: bone(new RegExp(`${s}Hand$`)), mid: bone(new RegExp(`${s}HandMiddle1$`)), frame: null, palm: null, scale: 1 };
const idx = bone(new RegExp(`${s}HandIndex1$`)), pinky = bone(new RegExp(`${s}HandPinky1$`));
if (!h.hand || !h.mid || !idx || !pinky) return h;
const f = h.mid.position.clone().normalize(), n = new THREE.Vector3().crossVectors(f, idx.position.clone().sub(pinky.position)).normalize();
if (!k) n.negate();
const c = new THREE.Vector3().crossVectors(f, n);
h.frame = new THREE.Matrix4().makeBasis(f, n, c);
h.palm = h.mid.position.clone().addScaledVector(n, h.mid.position.length() * 0.2);
h.scale = h.hand.matrixWorld.getMaxScaleOnAxis();
const curl = (cfg.devices?.[0] ?? cfg.device)?.curl;
if (arms && curl) {
const rest = (b) => g.userData.rest.get(b.name), bend = (b, chain, axis, deg) => {
const local = axis.clone().applyQuaternion(chain.clone().invert());
arms.set(b.name, rest(b).clone().multiply(new THREE.Quaternion().setFromAxisAngle(local, deg * Math.PI / 180)));
};
for (const finger of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) {
const chain = new THREE.Quaternion();
let axis = c, amount = 1;
for (let j = 1; j <= 3; j++) {
const b = bone(new RegExp(`${s}Hand${finger}${j}$`));
if (!b) break;
if (finger === 'Thumb' && j === 1) { const t2 = bone(new RegExp(`${s}HandThumb2$`)), d = (t2 ? t2.position.clone().applyQuaternion(rest(b)) : b.position.clone()).normalize(); axis = new THREE.Vector3().crossVectors(d, n).normalize(); amount = 0.5; }
chain.multiply(rest(b));
bend(b, chain, axis, curl[j - 1] * amount * (finger === 'Pinky' ? 1.1 : 1) * (k ? 0.9 : 1));
}
}
}
return h;
};
const coatFixed = opts.noCoat ? 0 : (cfg.coat ? fixCoat(mesh, cfg.coat, g.scene) : 0) + (cfg.hair ? fixHair(mesh, cfg.hair, g.scene) : 0);
const hands = { r: side('Right', 0), l: side('Left', 1), chest: bone(/Spine2$/) };
const made = run ? composeRun(run, arms, !own) : null, clip = made?.clip ?? null;
const mixer = new THREE.AnimationMixer(g.scene);
if (clip) mixer.clipAction(clip).play();
const samples = [], dur = clip?.duration ?? 0, pos = mesh.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 6000));
for (let k = 0; k < 12; k++) {
mixer.setTime(dur * k / 12);
g.scene.updateMatrixWorld(true);
mesh.skeleton.update();
let lo = Infinity, hi = -Infinity;
for (let i = 0; i < pos.count; i += step) { mesh.getVertexPosition(i, P).applyMatrix4(mesh.matrixWorld); if (P.y < lo) lo = P.y; if (P.y > hi) hi = P.y; }
samples.push({ min: lo, max: hi });
}
const hips = bone(/Hips$/) ?? mesh.skeleton.bones[0];
P.setFromMatrixPosition(hips.matrixWorld);
const cx = P.x, cz = P.z, ext = bodyExtent(samples), h = ext.height;
mixer.setTime(0);
g.scene.position.set(-cx, -ext.base, -cz);
const old = mesh.material;
mesh.material = new THREE.MeshStandardMaterial({ map: old.map, roughness: .92, metalness: .015 });
for (const k of ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) { const t = old[k]; if (t && t !== old.map) { t.source?.data?.close?.(); t.dispose(); } }
old.dispose();
if (mesh.material.map) gl.initTexture(mesh.material.map);
mesh.frustumCulled = false;
const root = new THREE.Group(), turn = new THREE.Group();
turn.rotation.y = Math.PI;
turn.add(g.scene); root.add(turn); root.visible = false; scene.add(root);
const devices = [];
if (hands.chest && hands.r.hand && hands.l.hand) for (const dc of cfg.devices ?? (cfg.device ? [cfg.device] : [])) { const d = { ...buildDevice(dc, h), cfg: dc, tip: new THREE.Vector3(), pitchAdd: 0, push: 0 }; g.scene.add(d.grp); devices.push(d); }
const device = devices[0] ?? null;
return {
root, turn, mixer, mesh, height: h, clip: dur || 1, container: g.scene, hands, device, devices, coatFixed, muzzle: new THREE.Vector3(), gap: [0, 0],
report: { file: cfg.model, triangles: triCount(mesh.geometry), simplified: false, clips: g.animations.map((c) => c.name.slice(0, 40)), run: run?.name ?? null, armsFrom: armsClip ? `${cfg.animFrom ?? cfg.model}: ${armsClip.name.slice(0, 20)}… @ ${cfg.arms.at}s` : null, armTracksFixed: made?.fixed ?? 0, reweighted, device: cfg.device?.shape ?? null },
};
}
const pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), ax = new THREE.Vector3();
const qa = new THREE.Quaternion(), qp = new THREE.Quaternion(), qw = new THREE.Quaternion();
function turnWorld(bone, q) {
bone.parent.getWorldQuaternion(qp);
bone.quaternion.premultiply(qw.copy(qp).invert().multiply(q).multiply(qp));
bone.updateWorldMatrix(false, true);
}
function reach(a, b, c, target) {
pa.setFromMatrixPosition(a.matrixWorld); pb.setFromMatrixPosition(b.matrixWorld); pc.setFromMatrixPosition(c.matrixWorld);
const lab = pa.distanceTo(pb), lcb = pb.distanceTo(pc), lat = clamp(pa.distanceTo(target), (lab + lcb) * 0.15, (lab + lcb) * 0.995), ang = (x) => Math.acos(clamp(x, -1, 1));
v1.subVectors(pc, pa).normalize(); v2.subVectors(pb, pa).normalize();
const ab0 = ang(v1.dot(v2));
ax.crossVectors(v1, v2);
if (ax.lengthSq() < 1e-8) ax.set(0, 1, 0); else ax.normalize();
const bc0 = ang(v1.subVectors(pa, pb).normalize().dot(v2.subVectors(pc, pb).normalize()));
const ab1 = ang((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat)), bc1 = ang((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb));
turnWorld(a, qa.setFromAxisAngle(ax, ab1 - ab0));
turnWorld(b, qa.setFromAxisAngle(ax, bc1 - bc0));
pc.setFromMatrixPosition(c.matrixWorld);
turnWorld(a, qa.setFromUnitVectors(v1.subVectors(pc, pa).normalize(), v2.subVectors(target, pa).normalize()));
}
const VA = new THREE.Vector3(), VB = new THREE.Vector3(), VC = new THREE.Vector3(), VD = new THREE.Vector3(), VN = new THREE.Vector3(), VF = new THREE.Vector3(), VT = new THREE.Vector3(), FWD = new THREE.Vector3(0, 0, 1);
const QD = new THREE.Quaternion(), QT = new THREE.Quaternion(), MB = new THREE.Matrix4(), MI = new THREE.Matrix4();
function placeDevice(L) { for (let n = 0; n < L.devices.length; n++) placeOne(L, L.devices[n], n === 0); }
function placeOne(L, D, first) {
const c = D.cfg, H = L.height, u = c.length * H, k = L.root.scale.x, around = c.around * Math.PI / 180;
L.root.updateMatrixWorld(true);
L.container.worldToLocal(VA.setFromMatrixPosition(L.hands.chest.matrixWorld));
VA.x -= c.hold[0] * H; VA.y += c.hold[1] * H + (c.bob ? Math.sin(globalThis.performance.now() / 1000 * 2.6) * c.bob * H : 0); VA.z += (c.hold[2] + D.push) * H;
const pitch = (c.pitch + D.pitchAdd) * Math.PI / 180, dir = VB.set(0, Math.sin(pitch), Math.cos(pitch)).normalize();
D.grp.quaternion.setFromUnitVectors(FWD, dir);
D.grp.position.copy(VA);
D.grp.updateMatrixWorld(true);
D.muzzle.getWorldPosition(D.tip);
if (first) L.muzzle.copy(D.tip);
D.grp.getWorldQuaternion(QD);
const hs = c.hands ?? ['r', 'l'], sides = hs.map((key) => [L.hands[key], key === 'l' && hs.length > 1 ? (c.left - c.grip) * u : 0, key === 'l' ? 1 : 0]);
for (let n = 0; n < sides.length; n++) {
const [h, along, i] = sides[n], out = i ? 1 : -1;
if (!h.arm || !h.fore) continue;
VD.set(out * Math.sin(around), -Math.cos(around), 0).applyQuaternion(QD);
VC.copy(VA).addScaledVector(dir, along); L.container.localToWorld(VC).addScaledVector(VD, c.radius[i] * H * k);
if (!h.frame) { reach(h.arm, h.fore, h.hand, VC); continue; }
reach(h.arm, h.fore, h.hand, VC);
VN.copy(VD).negate();
VT.set(-out * Math.cos(around), -Math.sin(around), 0).applyQuaternion(QD);
VF.setFromMatrixPosition(h.hand.matrixWorld).sub(pb.setFromMatrixPosition(h.fore.matrixWorld)).normalize();
VF.lerp(VT, c.wrap).addScaledVector(VN, -VF.dot(VN)).normalize();
MB.makeBasis(VF, VN, VT.crossVectors(VF, VN));
QT.setFromRotationMatrix(MB.multiply(MI.copy(h.frame).transpose()));
const s = h.scale * k;
reach(h.arm, h.fore, h.hand, VT.copy(h.palm).multiplyScalar(s).applyQuaternion(QT).negate().add(VC));
h.hand.parent.getWorldQuaternion(qp);
h.hand.quaternion.copy(qp.invert().multiply(QT));
h.hand.updateWorldMatrix(false, true);
L.gap[i] = h.hand.localToWorld(VT.copy(h.palm)).distanceTo(VC) / (H * k);
}
}
const leadFor = (form) => models.leads[lead3d(form).model] ?? models.leads[lead3d(0).model] ?? null;
async function loadProp(name, mesh) {
const cfg = SCENE_3D[name];
if (!cfg?.model) return;
const g = await loadGltf(cfg.model), src = firstMesh(g.scene);
g.scene.updateMatrixWorld(true);
let geo = src.geometry.clone().applyMatrix4(src.matrixWorld).rotateY((cfg.yaw ?? 0) * Math.PI / 180);
for (const k of ['skinIndex', 'skinWeight']) geo.deleteAttribute(k);
geo.computeBoundingBox();
const sz = geo.boundingBox.getSize(new THREE.Vector3()), ctr = geo.boundingBox.getCenter(new THREE.Vector3()), before = triCount(geo);
geo.translate(-ctr.x, -ctr.y, -ctr.z);
const low = decimateTo(geo.attributes.position.array, geo.attributes.uv?.array ?? null, geo.index?.array ?? null, cfg.tris, Math.max(sz.x, sz.y, sz.z));
if (low.cell) {
geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(low.positions, 3));
geo.setAttribute('uv', new THREE.BufferAttribute(low.uvs, 2));
geo.setIndex(new THREE.BufferAttribute(low.indices, 1));
}
if (low.cell || !geo.attributes.normal) geo.computeVertexNormals();
if (cfg.fit === 'width') geo.scale(1 / sz.x, 1 / sz.x, 1 / sz.x); else geo.scale(1 / sz.x, 1 / sz.y, 1 / sz.z);
mesh.geometry = geo;
mesh.material = toon({ map: src.material.map ?? null, color: 0xffffff });
mesh.userData.model = { fit: cfg.fit ?? 'box', hy: sz.y / sz.x, scale: cfg.scale ?? 1, offsetY: cfg.offsetY ?? 0 };
models.report[name] = { file: cfg.model, triangles: before, simplifiedTo: triCount(geo), fit: cfg.fit ?? 'box' };
}
async function loadGrunt(cfg) {
const g = await loadGltf(cfg.model), mesh = firstMesh(g.scene), src = mesh.geometry, n = src.attributes.position.count;
g.scene.updateMatrixWorld(true);
const clip = mesh.isSkinnedMesh && cfg.poses > 0 ? (cfg.clip ? findClip(g.animations, cfg.clip) : g.animations[0]) ?? null : null;
const mixer = clip ? new THREE.AnimationMixer(g.scene) : null;
if (mixer) mixer.clipAction(clip).play();
const shots = [];
for (let k = 0; k < (clip ? cfg.poses : 1); k++) {
const pos = new Float32Array(n * 3);
if (mixer) { mixer.setTime(clip.duration * k / cfg.poses); g.scene.updateMatrixWorld(true); mesh.skeleton.update(); }
for (let i = 0; i < n; i++) { if (mixer) mesh.getVertexPosition(i, P); else P.fromBufferAttribute(src.attributes.position, i); P.applyMatrix4(mesh.matrixWorld).toArray(pos, i * 3); }
shots.push(pos);
}
let lo = Infinity, hi = -Infinity, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
for (let i = 0; i < n * 3; i += 3) { const x = shots[0][i], y = shots[0][i + 1], z = shots[0][i + 2]; if (y < lo) lo = y; if (y > hi) hi = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
const height = hi - lo, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, map = mesh.material.map ?? null;
const mat = toon({ map, color: new THREE.Color().setScalar(cfg.tint ?? 1), emissive: cfg.glowColor ?? 0xffffff, emissiveMap: map, emissiveIntensity: cfg.glow ?? 0 });
if (cfg.rim > 0) {
const rc = new THREE.Color(cfg.rimColor ?? 0xffffff).multiplyScalar(cfg.rim);
mat.onBeforeCompile = (shader) => {
shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += vec3(${rc.r.toFixed(4)}, ${rc.g.toFixed(4)}, ${rc.b.toFixed(4)}) * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.5);
#include <opaque_fragment>`);
};
}
const lineMat = cfg.outline > 0 ? outlineMaterial(cfg.outlineColor ?? 0x10131f, cfg.outline * height) : null;
let cell = 0, hullTris = 0;
const insts = shots.map((pos) => {
for (let i = 0; i < n * 3; i += 3) { pos[i] -= cx; pos[i + 1] -= lo; pos[i + 2] -= cz; }
const low = decimateTo(pos, src.attributes.uv?.array ?? null, src.index?.array ?? null, cfg.tris, height);
cell ||= low.cell;
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(low.positions, 3));
if (low.uvs) geo.setAttribute('uv', new THREE.BufferAttribute(low.uvs, 2));
if (low.indices) geo.setIndex(new THREE.BufferAttribute(low.indices, 1));
geo.computeVertexNormals();
const inst = new THREE.InstancedMesh(geo, mat, V3.maxEnemies);
inst.frustumCulled = false; inst.count = 0;
inst.setColorAt(0, C.set(0xffffff)); inst.instanceColor.array.fill(1);
scene.add(inst);
if (lineMat) {
let hull = geo;
const lowHull = cfg.outlineTris ? decimateTo(low.positions, null, low.indices, cfg.outlineTris, height) : null;
if (lowHull?.cell) { hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.BufferAttribute(lowHull.positions, 3)); hull.setIndex(new THREE.BufferAttribute(lowHull.indices, 1)); hull.computeVertexNormals(); }
hullTris = triCount(hull);
const line = new THREE.InstancedMesh(hull, lineMat, V3.maxEnemies);
line.frustumCulled = false; line.count = 0;
scene.add(line); inst.userData.line = line;
}
return inst;
});
models.enemies = { insts, height, cfg, counts: insts.map(() => 0), lineCounts: insts.map(() => 0) };
models.report.enemy = { file: cfg.model, triangles: triCount(src), simplifiedTo: triCount(insts[0].geometry), simplified: cell > 0, cell: +(cell / height).toFixed(4), poses: insts.length, clip: clip?.name ?? null, outline: !!lineMat, outlineTriangles: hullTris };
}
async function loadBoss(cfg) {
const g = await loadGltf(cfg.model), mesh = firstMesh(g.scene);
g.scene.updateMatrixWorld(true);
if (mesh.isSkinnedMesh) { mesh.skeleton.update(); mesh.computeBoundingBox(); }
const before = triCount(mesh.geometry);
if (!mesh.isSkinnedMesh && cfg.tris) {
const src = mesh.geometry, low = decimateTo(src.attributes.position.array, src.attributes.uv?.array ?? null, src.index?.array ?? null, cfg.tris, new THREE.Box3().setFromBufferAttribute(src.attributes.position).getSize(P).length());
if (low.cell) {
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(low.positions, 3));
geo.setAttribute('uv', new THREE.BufferAttribute(low.uvs, 2));
geo.setIndex(new THREE.BufferAttribute(low.indices, 1));
geo.computeVertexNormals();
mesh.geometry = geo;
}
}
if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
const box = new THREE.Box3().setFromObject(g.scene);
mesh.geometry.computeBoundingBox();
const geoH = mesh.geometry.boundingBox.max.y - mesh.geometry.boundingBox.min.y, map = mesh.material.map ?? null;
g.scene.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
mesh.material = toon({ map, color: new THREE.Color().setScalar(cfg.tint ?? 1), emissive: cfg.glowColor ?? 0xffffff, emissiveMap: map, emissiveIntensity: cfg.glow ?? 0 });
mesh.frustumCulled = false;
if (cfg.outline > 0) {
const mat = outlineMaterial(cfg.outlineColor ?? 0x10131f, cfg.outline * geoH), line = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, mat) : new THREE.Mesh(mesh.geometry, mat);
if (mesh.isSkinnedMesh) line.bind(mesh.skeleton, mesh.bindMatrix);
line.frustumCulled = false;
mesh.parent.add(line);
}
const root = new THREE.Group(), turn = new THREE.Group();
turn.rotation.y = (cfg.yaw ?? 0) * Math.PI / 180;
turn.add(g.scene); root.add(turn); root.visible = false; scene.add(root);
const act = {}, mixer = g.animations.length ? new THREE.AnimationMixer(g.scene) : null;
for (const k of ['walk', 'hit', 'down']) {
const clip = mixer && cfg.clips?.[k] ? findClip(g.animations, cfg.clips[k]) : null;
if (!clip) continue;
act[k] = mixer.clipAction(clip);
if (k !== 'walk') { act[k].setLoop(THREE.LoopOnce, 1); act[k].clampWhenFinished = k === 'down'; }
}
if (mixer) mixer.addEventListener('finished', (ev) => { if (ev.action === act.hit) { act.hit.stop(); act.walk?.setEffectiveWeight(1); } });
act.walk?.play();
models.boss = { root, mesh, height: box.max.y - box.min.y, cfg, mixer, act, down: false };
models.report.boss = { file: cfg.model, triangles: before, simplifiedTo: triCount(mesh.geometry), simplified: triCount(mesh.geometry) < before, clips: Object.keys(act) };
}
let leadLoadMs = 0, startMs = 0;
const loadT0 = globalThis.performance.now(), since = () => Math.round(globalThis.performance.now() - loadT0);
const leadCfgs = CROWD.evolution.forms.map((_, f) => lead3d(f)).filter((cfg, i, all) => cfg.own && all.findIndex((o) => o.model === cfg.model) === i);
const firstModels = new Set([lead3d(0).model, lead3d(opts.startForm ?? 0).model]);
const addLead = (cfg) => loadLead(cfg).then((lead) => {
models.leads[cfg.model] = lead;
models.lead ??= lead;
lead.warm = 2;
(models.report.leads ??= []).push({ ...lead.report, readyMs: since() });
models.report.lead = models.lead.report;
leadLoadMs = since();
});
const first = [
...leadCfgs.filter((cfg) => firstModels.has(cfg.model)).map(addLead),
loadGrunt(SCENE_3D.grunt),
loadProp('prize', prizes), loadProp('barrier', walls),
];
let lateP = null, lateDone = false;
const loadLate = () => (lateP ??= ready.catch(() => {}).then(() => {
paintedLead = opts.paintedLead ? createSheetLead(scene, view) : null;
return Promise.allSettled([loadBoss(SCENE_3D.boss), ...(paintedLead ? [paintedLead.ready] : [])]);
}).then((rs) => {
for (const r of rs) if (r.status === 'rejected') console.error('3D 延後載入失敗', r.reason);
if (models.boss) { models.boss.root.visible = true; try { gl.compile(scene, camera); } catch {  } models.boss.root.visible = false; }
lateDone = true;
}));
const firstFiles = [...progress.keys()];
const loadFraction = () => {
let got = 0, all = 0;
for (const f of firstFiles) { const p = progress.get(f), total = p.total || Math.max(p.loaded, 2e6); got += p.done ? total : Math.min(p.loaded, total); all += total; }
return all ? got / all : 1;
};
const bitmaps = new Map(), overlayAssets = { get: (key) => bitmaps.get(key) ?? assets.get(key) }, warmQueue = [];
assets.ready().then(() => {
for (let f = 0; f < CROWD.evolution.forms.length; f++) {
const key = unitCutinKey(f), im = key ? assets.get(key) : null;
if (!im?.ok) continue;
if (!globalThis.createImageBitmap) { warmQueue.push(f); continue; }
globalThis.createImageBitmap(im.img).then((bm) => { bitmaps.set(key, { ok: true, img: bm, src: im.src, settled: true }); }).catch(() => {}).then(() => warmQueue.push(f));
}
});
function warmCutin() {
if (!warmQueue.length) return;
const f = warmQueue.shift(), T = CROWD.evolution.showTime;
ctx.save();
ctx.translate(24 * view.u, 16 * view.u); ctx.scale(0.03, 0.03);
drawCutin(ctx, view, { evoT: T * 0.5, form: f }, overlayAssets);
drawCutin(ctx, view, { evoT: T * 0.1, form: f }, overlayAssets);
ctx.restore();
}
function prewarm() {
const inst = [pads, bricks, prizes, walls, gates, panels, projectorLight, gateFrames, ...bulletMeshes, bulletGlow, beams, shadows, ...(models.enemies?.insts ?? []), ...(models.enemies?.insts ?? []).map((m) => m.userData.line).filter(Boolean)];
for (const m of inst) { M.makeScale(0.001, 0.001, 0.001); M.setPosition(0, -5, 0); m.setMatrixAt(0, M); m.instanceMatrix.needsUpdate = true; m.count = 1; }
for (const k in models.leads) models.leads[k].root.visible = true;
if (models.boss) models.boss.root.visible = true;
flash.visible = true;
try { gl.compile(scene, camera); gl.render(scene, camera); } catch (err) { console.error('3D 預熱失敗', err); }
for (const m of inst) m.count = 0;
for (const k in models.leads) models.leads[k].root.visible = false;
if (models.boss) models.boss.root.visible = false;
flash.visible = false;
}
const ready = Promise.allSettled(first).then((results) => {
startMs = since();
prewarm();
const bad = results.find((r) => r.status === 'rejected');
if (bad) throw bad.reason;
});
const allReady = ready.catch(() => {}).then(async () => {
for (const cfg of leadCfgs) {
if (firstModels.has(cfg.model)) continue;
try { await addLead(cfg); } catch (err) { console.error(`3D 模型載入失敗：${cfg.model}`, err); }
}
models.report.allMs = since();
});
const mateModels = {}, mateImgs = {}, MATE_PHASE = { suzu: [0.37, 1.07], kiri: [0.71, 0.96], tate: [0.15, 0.93], akari: [0.55, 1.1] };
const mateLooks = Object.fromEntries(ROSTER.filter((r) => r.battle).flatMap((r) => [[r.id, r.battle.look], ...(r.battle.drone ? [[`${r.id}:drone`, r.battle.drone.look]] : [])]).map(([k, look]) => [k, { ...look, coreC: rgb(look.core), glowC: rgb(look.glow) }]));
const shellMeshes = Array.from({ length: 6 }, () => { const g = new THREE.Group(), core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe6f2, fog: false })), halo = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff5aaa, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(core, halo); g.visible = false; g.frustumCulled = false; scene.add(g); return g; });
const guardGeo = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true, Math.PI - 0.62, 1.24);
const guardWall = new THREE.Mesh(guardGeo, new THREE.MeshBasicMaterial({ color: 0x3f6cff, map: fadeTex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
const guardEdge = new THREE.LineSegments(new THREE.EdgesGeometry(guardGeo), new THREE.LineBasicMaterial({ color: 0x9cc4ff, transparent: true, opacity: 0.9, fog: false }));
guardWall.add(guardEdge); guardWall.visible = false; guardWall.frustumCulled = false; guardEdge.frustumCulled = false; scene.add(guardWall);
function mateModel(id) {
if (!(id in mateModels)) {
mateModels[id] = null;
const cfg = MATE_3D[id];
if (cfg) loadLead(cfg).then((m) => { m.mixer.setTime(m.clip * (MATE_PHASE[id]?.[0] ?? 0.5)); m.cfg = cfg; mateModels[id] = m; (models.report.mates ??= {})[id] = { ...m.report, coatFixed: m.coatFixed, readyMs: since() }; })
.catch((err) => console.error(`隊員模型載入失敗：${id}`, err));
if (globalThis.Image) { const im = new globalThis.Image(); im.src = rosterOf(id).bust(); mateImgs[id] = im; }
}
return mateModels[id];
}
if (opts.mates?.length) allReady.then(() => { for (const id of opts.mates) mateModel(id); });
const size = { lead: 1, painted: 1, enemy: 1, boss: 1 }, HERO = heroBody(opts.hero ?? (opts.paintedLead ? 20 : null));
function resize() {
const r = glCanvas.getBoundingClientRect();
view.dpr = Math.min(2, globalThis.devicePixelRatio || 1);
view.W = Math.max(270, r.width);
view.H = Math.max(480, r.height);
view.u = view.W / 540;
canvas.width = view.W * view.dpr; canvas.height = view.H * view.dpr;
canvas.style.width = `${view.W}px`; canvas.style.height = `${view.H}px`;
view.cam = makeCamera(view.W, view.H, CHASE_CAMERA);
frameSky();
const ql = opts.quality?.() ?? 'high';
view.glRatio = Math.min(globalThis.devicePixelRatio || 1, opts.pixelRatio || (ql === 'low' ? 1 : ql === 'mid' ? Math.min(1.5, V3.pixelRatios[guard.level]) : V3.pixelRatios[guard.level]));
gl.setPixelRatio(view.glRatio);
gl.setSize(view.W, view.H, false);
gl.getDrawingBufferSize(skyViewport);
const c3 = camera3d(view.cam);
camera.fov = c3.fov; camera.aspect = c3.aspect;
camera.position.set(...c3.position);
camera.rotation.set(-c3.pitch, 0, 0);
camera.updateProjectionMatrix();
size.lead = worldHeight(view.cam, HERO);
size.painted = HERO * view.H / view.cam.unit;
size.enemy = worldHeight(view.cam, COLUMN.phalanx.size);
size.boss = worldHeight(view.cam, COLUMN.boss.size);
drawLoading();
}
function drawLoading() {
if (started) return;
const { W, H, u, dpr } = view, k = loadFraction(), bw = W * 0.56, bh = 8 * u, bx = (W - bw) / 2, by = H * 0.56;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.fillStyle = '#12162a'; ctx.fillRect(0, 0, W, H);
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
setFont(ctx, 40 * u, 800); ctx.fillStyle = '#fff'; ctx.fillText(TEXT.title, W / 2, H * 0.43);
setFont(ctx, 15 * u, 700); ctx.fillStyle = '#6ff2e6'; ctx.fillText(TEXT.subtitle, W / 2, H * 0.43 + 38 * u);
ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(bx, by, bw, bh);
ctx.fillStyle = '#6ff2e6'; ctx.fillRect(bx, by, bw * k, bh);
setFont(ctx, 15 * u, 700); ctx.fillStyle = '#cfd6ea'; ctx.fillText(`載入中 ${Math.round(k * 100)}%`, W / 2, by + 30 * u);
}
onProgress = drawLoading;
let lastT = 0, instBase = null, close = null;
const formColor = (form) => (formOf(form).color ? rgb(formOf(form).color) : null);
const bulletLooks = BULLET_3D.forms.map((b) => ({ ...b, coreC: rgb(b.core), glowC: rgb(b.glow) })), bulletLook = (form) => bulletLooks[Math.max(0, Math.min(form, bulletLooks.length - 1))];
const weaponLooks = WEAPONS.map((w) => ({ swing: 0, ring: w.look.hit === 'ring', ...w.look, coreC: rgb(w.look.core), glowC: rgb(w.look.glow), accentC: w.look.accent ? rgb(w.look.accent) : null }));
const lookNow = (s) => (COLUMN.numbers.weapons ? weaponLooks[Math.max(0, Math.min(s.weapon ?? 0, weaponLooks.length - 1))] : bulletLook(s.form));
const shots = []; let shotN = 0, lastMuzzle = 0, lastShotT = -1;
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }, NO_SHOT = { shot: null, row: 0 };
function setBox(mesh, i, x, y, z, sx, sy, sz, color) {
M.makeScale(sx, sy, sz); M.setPosition(x, y, z);
mesh.setMatrixAt(i, M);
if (color) mesh.setColorAt(i, color);
}
function put(mesh, i, x, y0, z, sx, sy, sz, color, tint) {
const m = mesh.userData.model;
if (!m) setBox(mesh, i, x, y0 + sy / 2, z, sx, sy, sz, color);
else if (m.fit === 'width') setBox(mesh, i, x, y0 + m.hy * sx * m.scale * (0.5 + m.offsetY), z, sx * m.scale, sx * m.scale, sx * m.scale, tint);
else setBox(mesh, i, x, y0 + sy * m.scale * (0.5 + m.offsetY), z, sx * m.scale, sy * m.scale, sz * m.scale, tint);
}
const MINI = 0.55;
const ELITE = { scale: 1.55, tint: [0.72, 0.45, 1.5] };
const WHITE = new THREE.Color(1, 1, 1), DIM = new THREE.Color(0.55, 0.55, 0.55), FLASH = new THREE.Color(1.9, 1.9, 1.9);
const SPIN = (Number(opts.spin) || 0) * Math.PI / 180;
function drawScene(s) {
const W3 = COLUMN.world, far = V3.far;
const dt = clamp(s.t - lastT, 0, 0.1); lastT = s.t;
roadTex.offset.y = (s.dist / TILE) % 1;
scrollBackdrop(s.dist);
scrollLandmarks(s);
fixtures.position.z = s.dist % STREET_REPEAT;
let nShadow = 0;
const lowQ = (opts.quality?.() ?? 'high') === 'low';
const shadow = (x, z, r) => { if (lowQ || nShadow >= shadows.instanceMatrix.count) return; M.makeScale(r, 1, r * 0.8); M.setPosition(x, 0.01, z); shadows.setMatrixAt(nShadow++, M); };
if (s.t < lastShotT) { shots.length = 0; lastMuzzle = 0; }
if (s.muzzle > lastMuzzle + 1e-6 && s.power > 0) { shots.push({ t: s.t, n: shotN++, rows: Math.max(1, Math.ceil((s.salvo || 1) / COLUMN.fire.perRow)) }); lastShotT = s.t; if (shots.length > 10) shots.shift(); }
lastMuzzle = s.muzzle;
const BEAT = BULLET_3D.beat, onBeat = shots.length > 0 && shots[shots.length - 1].n % BEAT.every === 0;
const model = leadFor(s.form), cfg = lead3d(s.form);
const useSheet = paintedLead?.available && !close;
const L = model ?? (useSheet ? sheetEmitter : null);
paintedLead?.hide();
for (const k in models.leads) {
const o = models.leads[k];
o.root.visible = o === model && !useSheet && s.power > 0;
if (o !== model && o.warm > 0) { o.warm--; o.root.visible = true; o.root.scale.setScalar(1e-4); o.root.position.set(0, -3, 0); }
}
if (model) { models.lead = model; model.warm = 0; }
if (useSheet) {
paintedLead.pose(s, L, size.painted, camera);
} else if (model) {
if (!s.freeze) L.mixer.update(dt * 1.25);
L.root.scale.setScalar(size.lead / L.height * (cfg.tall ?? 1));
L.turn.rotation.y = Math.PI + SPIN;
L.root.position.set(s.x, 0, 0);
L.root.rotation.z = close ? 0 : -clamp(s.lean, -CROWD.feel.lean.max, CROWD.feel.lean.max) * (Math.PI / 18) / CROWD.feel.lean.max;
L.root.rotation.x = s.recoil > 0 ? 0.06 * (onBeat ? BEAT.recoil : 1) * s.recoil / CROWD.feel.recoil.time : 0;
placeDevice(L);
if (!L.device) L.muzzle.set(s.x + size.lead * 0.1, size.lead * 0.62, -size.lead * 0.42);
L.mesh.material.emissive.set(0xff3030);
L.mesh.material.emissiveIntensity = s.hurt > 0 ? 0.55 : 0;
}
if (L) {
const fc = cfg.aura ? rgb(cfg.aura) : formColor(s.form);
shadow(s.x, 0, size.lead * .34);
const fm = Math.min(3, s.form), fxOn = !!fc && fm >= 1 && s.power > 0, hL = size.lead, lowFx = (opts.quality?.() ?? 'high') === 'low';
const rankUp = fxOn && s.evoT > 0;
formFx.glow.visible = fxOn && s.muzzle > 0;
formFx.crest.visible = rankUp; formFx.halo.visible = rankUp && fm >= 3;
for (let n = 0; n < formFx.sparks.length; n++) formFx.sparks[n].visible = rankUp && fm >= 3 && !lowFx;
if (fxOn) {
const pulse = 0.5 + 0.5 * Math.sin(s.t * 4);
formFx.glow.material.color.copy(fc); formFx.glow.material.opacity = .28; const gs = hL * (.12 + .025 * fm) * (1 + .08 * pulse); formFx.glow.scale.set(gs, gs, 1);
formFx.glow.position.copy(L.muzzle); formFx.glow.position.z += hL * 0.12;
formFx.crest.material.map = formFx.crests[fm]; formFx.crest.material.color.copy(fc).lerp(C.set(0xffffff), 0.35); formFx.crest.material.opacity = 0.95;
const cs = hL * (0.2 + 0.035 * fm); formFx.crest.scale.set(cs, cs, 1); formFx.crest.position.set(s.x, hL * (1.2 + 0.02 * Math.sin(s.t * 2.4)), 0);
if (fm >= 3) {
formFx.halo.material.color.copy(fc); formFx.halo.material.opacity = 0.8; const hs = hL * 0.34; formFx.halo.scale.set(hs, hs, 1); formFx.halo.position.set(s.x, hL * 1.08, 0); formFx.halo.rotation.z = s.t * 2;
for (let n = 0; n < formFx.sparks.length; n++) { const sp = formFx.sparks[n], a = s.t * 1.8 + n * Math.PI / 3, r = hL * 0.36; sp.material.color.copy(fc); sp.material.opacity = 0.9; const ss = hL * 0.07 * (0.8 + 0.3 * Math.sin(s.t * 6 + n)); sp.scale.set(ss, ss, 1); sp.position.set(s.x + Math.cos(a) * r, hL * (0.25 + 0.75 * ((s.t * 0.22 + n / 6) % 1)), Math.sin(a) * r); }
}
}
const rotary = !!lookNow(s).accentEvery;
flash.visible = s.muzzle > (rotary ? .031 : 0) && s.power > 0;
muzzleLight.intensity = flash.visible ? .32 * Math.min(1, s.muzzle / .06) : 0;
if (flash.visible) {
muzzleLight.position.copy(L.muzzle);
const r = Math.max(size.lead, 0.42) * (0.2 + 0.008 * Math.min(20, s.salvo ?? 1)) * (0.6 + 0.4 * s.muzzle / 0.06) * (onBeat ? BEAT.flash : 1);
flash.material.rotation = rotary ? (s.shotN % 5)*1.26 : .32 + s.t * 4;
flash.material.color.set(rotary && s.shotN % 4 ? 0xbcefff : 0xffe3b6);
flash.scale.set(r, rotary ? r*1.28 : r, 1);
flash.position.copy(L.muzzle); if (paintedLead?.frame == null) flash.position.z -= size.lead * 0.07;
}
}
for (const id in mateModels) if (mateModels[id]) mateModels[id].root.visible = false;
for (const m of s.team?.mates ?? []) {
const Mt = mateModel(m.id);
if (!Mt || !(s.power > 0)) continue;
Mt.root.visible = true;
Mt.mixer.update(dt * 1.25 * (MATE_PHASE[m.id]?.[1] ?? 1));
Mt.root.scale.setScalar(size.lead / Mt.height * (Mt.cfg.tall ?? 1));
Mt.turn.rotation.y = Math.PI + SPIN;
Mt.root.position.set(m.x, 0, -m.d);
Mt.root.rotation.z = close ? 0 : -clamp(s.lean, -CROWD.feel.lean.max, CROWD.feel.lean.max) * 1.2;
const sw = Mt.cfg.swing, age = 0.5 - m.fireT;
if (sw && Mt.devices[0]) Mt.devices[0].pitchAdd = m.fireT <= 0 ? 0 : age < sw.time ? (sw.to - sw.from) * (age / sw.time) : age < sw.time + sw.back ? (sw.to - sw.from) * (1 - (age - sw.time) / sw.back) : 0;
else if (Mt.cfg.thrust && Mt.devices[0]) { const th = Mt.cfg.thrust; Mt.devices[0].push = m.fireT <= 0 ? 0 : age < th.time ? th.dist * (age / th.time) : age < th.time + th.back ? th.dist * (1 - (age - th.time) / th.back) : 0; }
else if (Mt.cfg.recoil === 'first') { if (Mt.devices[0]) Mt.devices[0].pitchAdd = m.fireT > 0.42 ? 12 * (m.fireT - 0.42) / 0.08 : 0; }
else if (Mt.devices.length > 1) for (let n = 0; n < Mt.devices.length; n++) Mt.devices[n].pitchAdd = m.fireT > 0.42 && (m.shot + n) % 2 === 0 ? 14 * (m.fireT - 0.42) / 0.08 : 0;
placeDevice(Mt);
shadow(m.x, -m.d, size.lead * 0.5);
}
for (let n = 0; n < shellMeshes.length; n++) {
const sh = s.shells?.[n], g = shellMeshes[n];
g.visible = !!sh;
if (sh) { const k = sh.k ?? 0, ht = rosterOf(sh.mate)?.battle?.blast?.height ?? 0.9; g.position.set(sh.x, size.lead * (0.9 * (1 - k) + 0.15 * k) + Math.sin(Math.PI * k) * ht, -sh.d); g.scale.setScalar(1 + 0.25 * Math.sin(s.t * 30)); }
}
const gd = s.guard, gOn = !!gd && (gd.up || gd.flash > 0) && s.power > 0;
guardWall.visible = gOn;
if (!plantSpear && weaponParts.has('w-spear.glb')) { plantSpear = addFx(new THREE.Mesh(weaponParts.get('w-spear.glb').geo, fxMat({ color: 0x7fb0ff, opacity: 0.9 }))); plantSpear.rotation.x = -Math.PI / 2; }
if (plantSpear) { plantSpear.visible = gOn; if (gOn) { const ph = size.lead * 1.05; plantSpear.scale.setScalar(ph); plantSpear.position.set(s.x, -ph * 0.06, -0.62); plantSpear.material.opacity = gd.up ? 0.75 + 0.15 * Math.sin(s.t * 5) : gd.flash / 0.5; } }
if (gOn) {
const f = gd.flash > 0 ? gd.flash / 0.5 : 0, r = 0.95 * (1 + 0.25 * f);
guardWall.position.set(s.x, size.lead * 0.5, 0.3); guardWall.scale.set(r, size.lead * 1.0, r);
guardWall.material.opacity = gd.up ? 0.26 + 0.08 * Math.sin(s.t * 5) : 0.8 * f; guardWall.material.color.setHex(f > 0 ? 0xcfe2ff : 0x3f6cff); guardEdge.material.opacity = gd.up ? 0.85 : f;
}
let nBrick = 0, nPrize = 0, nWall = 0, nGate = 0, nPanel = 0, nFrame = 0, nEnemy = 0, nPad = 0;
const B = COLUMN.bricks, R = COLUMN.barrier, PH = COLUMN.phalanx, RAD = Math.PI / 180;
const enemies = models.enemies, G = enemies?.cfg, eScale = enemies ? size.enemy * (G.scale ?? 1) / enemies.height : 1;
if (enemies && !instBase) instBase = new Float32Array(16);
if (enemies) {
E.set((G.tilt ?? 0) * RAD, (G.yaw ?? 0) * RAD, 0); Q.setFromEuler(E); M.compose(P.set(0, 0, 0), Q, S.setScalar(eScale)); M.toArray(instBase);
enemies.counts.fill(0); enemies.lineCounts.fill(0);
}
const nPose = enemies?.insts.length ?? 0, poseAt = nPose > 1 ? Math.floor(s.t * (G.fps ?? 8)) : 0, hopK = size.enemy * (G?.hop ?? 0), lineD = G?.outlineD ?? Infinity, eUp = size.enemy * (G?.scale ?? 1) * (G?.offsetY ?? 0);
let bossSeen = false;
for (const e of s.ents) {
if (e.type === 'bricks') {
const locked = e.lock && e.lock.hp > 0, hw = e.prize ? R.halfWidth * 0.86 : B.halfWidth * 0.9, depth = e.prize ? 0.3 : B.depth, thick = e.prize ? 0.24 : 0.038;
const color = locked ? C.set(0x9a8f6c) : e.prize ? C.set(0xffc93f) : C.set(0x61effc), mesh = e.prize ? prizes : bricks, cap = e.prize ? V3.maxPrizes : V3.maxBricks;
for (let i = e.head; i < e.n && (e.prize ? nPrize : nBrick) < cap; i++) {
const d = e.d + i * e.gap;
if (d > far) break;
if (d < W3.despawn) continue;
const pop = i === e.head && e.pop > 0 ? e.pop / 0.16 : 0;
put(mesh, e.prize ? nPrize++ : nBrick++, e.x, pop * 0.05, -(d + depth / 2), hw * 2, thick, depth, pop > 0.3 ? C.set(0xffffff) : color, locked ? DIM : pop > 0.3 ? FLASH : WHITE);
if (pop > 0.3) color.set(locked ? 0x9a8f6c : e.prize ? 0xffc93f : 0x61effc);
}
} else if (e.type === 'barrier') {
if (e.d > far || e.d < W3.despawn || nWall >= V3.maxWalls * 2 - 1) continue;
const pop = e.pop > 0 ? 1 + 0.06 * e.pop / 0.16 : 1;
put(walls, nWall++, e.x, 0, -(e.d + 0.07), R.halfWidth * 2, R.height * pop, 0.14, e.hit > 0 ? C.set(0xd5ddf5) : C.set(0x5a668c), e.hit > 0 ? FLASH : WHITE);
if (!walls.userData.model) setBox(walls, nWall++, e.x, 0.035, -(e.d - 0.012), R.halfWidth * 2.06, 0.07, 0.17, C.set(0xff9f43));
} else if (e.type === 'gates') {
if (e.d > far || e.d < W3.despawn || e.used) continue;
const h = GATE_HEIGHT, n = e.gates.length;
for (let i = 0; i < n && nPanel < V3.maxGates; i++) {
const g = e.gates[i], [x0,x1] = gateSegment(n,i), x = (x0+x1)/2, w = (x1-x0)*.91;
const c = C.set(gateSignal(g).edge);
if (g.hit > 0 || g.flipT > 0) c.lerp(WHITE,.24);
setBox(projectorLight,nPanel,x,.013,-e.d+.045,w*1.15,1,.31,c);
setBox(panels,nPanel++,x,h/2,-e.d,w,h,1,c);
for (const side of [-1,1]) {
setBox(gateFrames,nFrame++,x+side*w/2,h/2,-e.d,.016,h,.022,c);
setBox(gateFrames,nFrame++,x,h/2+side*h*.49,-e.d,w,.014,.022,c);
}
}
} else if (e.type === 'hazard') {
if (e.d > far || nGate >= V3.maxGates) continue;
const d0 = Math.max(e.d, W3.despawn), d1 = Math.min(e.d + e.len, far);
if (d1 > d0) setBox(gates, nGate++, e.x, 0.014, -(d0 + d1) / 2, 0.6, 0.02, d1 - d0, C.setRGB(1, 0.16 + 0.12 * Math.sin(s.t * 9), 0.2));
} else if (e.type === 'slow' || e.type === 'boost') {
if (e.d > far || nGate >= V3.maxGates) continue;
const d0 = Math.max(e.d, W3.despawn), d1 = Math.min(e.d + e.len, far), k = e.type === 'slow' ? 0.5 + 0.2 * Math.sin(s.t * 3) : e.used ? 0.25 : 0.75 + 0.25 * Math.sin(s.t * 12);
if (d1 > d0) setBox(gates, nGate++, e.x, 0.014, -(d0 + d1) / 2, 0.6, 0.02, d1 - d0, e.type === 'slow' ? C.setRGB(0.2 * k, 0.5 * k, 1.1 * k) : C.setRGB(1.2 * k, 0.95 * k, 0.25 * k));
} else if (e.type === 'phalanx' && enemies) {
if (e.shield > 0 && e.left > 0 && e.d < far && nGate < V3.maxGates) {
let fr = e.rows; for (let c = 0; c < e.cols; c++) if (e.front[c] < fr) fr = e.front[c];
const fd = e.d + fr * PH.gapD - 0.28, wide = Math.abs(phalanxColX(e.cols, e.cols - 1)) * 2 + 0.16, hot = e.hit > 0 ? 1.6 : 1;
if (fd > W3.despawn) setBox(gates, nGate++, e.x, 0.2, -fd, wide, 0.4, 0.035, C.setRGB(0.25 * hot, 0.55 * hot, 1.25 * hot));
}
if (G.pad > 0 && e.left > 0 && nPad < V3.maxPads) {
let front = e.rows;
for (let c = 0; c < e.cols; c++) if (e.front[c] < front) front = e.front[c];
const d0 = Math.max(W3.despawn, e.d + (front - 0.6) * PH.gapD), d1 = Math.min(far + 4, e.d + (e.rows - 0.4) * PH.gapD), half = Math.abs(phalanxColX(e.cols, e.cols - 1) - phalanxColX(e.cols, 0)) / 2 + size.enemy * (G.scale ?? 1) * 0.7;
if (d1 > d0) { M.makeScale(half * 2, 1, d1 - d0); M.setPosition(e.x, 0.006, -(d0 + d1) / 2); pads.setMatrixAt(nPad++, M); }
}
for (let r = 0; r < e.rows; r++) {
const d = e.d + r * PH.gapD;
if (d > far) break;
if (d < W3.despawn) continue;
const row = r * e.cols;
for (let c = 0; c < e.cols; c++) {
if (!e.alive[row + c] || nEnemy >= V3.maxEnemies) continue;
const pose = nPose > 1 ? (poseAt + r * 3 + c * 5) % nPose : 0, eArr = enemies.insts[pose].instanceMatrix.array;
const o = enemies.counts[pose]++ * 16, hop = hopK ? Math.abs(Math.sin(s.t * 9 + r * 1.7 + c * 0.9)) * hopK : 0;
eArr.set(instBase, o);
if (e.elite) for (let q = 0; q < 11; q++) eArr[o + q] *= ELITE.scale;
eArr[o + 12] = e.x + phalanxColX(e.cols, c); eArr[o + 13] = hop + eUp; eArr[o + 14] = -d;
{ const col = enemies.insts[pose].instanceColor.array, q = o / 16 * 3, hurt = e.elite && r === e.front[c] && e.wear?.[c] ? 0.25 * e.wear[c] : 0;
col[q] = e.elite ? ELITE.tint[0] + hurt : 1; col[q + 1] = e.elite ? ELITE.tint[1] + hurt : 1; col[q + 2] = e.elite ? ELITE.tint[2] + hurt : 1; }
if (d < lineD) { const line = enemies.insts[pose].userData.line; if (line) line.instanceMatrix.array.set(eArr.subarray(o, o + 16), enemies.lineCounts[pose]++ * 16); }
nEnemy++;
if (d < 6 && (r + c) % 2 === 0) shadow(e.x + phalanxColX(e.cols, c), -d, size.enemy * (G.scale ?? 1) * 0.9);
}
}
} else if (e.type === 'boss' && models.boss) {
const Bm = models.boss, k = size.boss * (Bm.cfg.scale ?? 1) * (e.mini ? MINI : 1) / Bm.height, A = Bm.act;
bossSeen = true;
Bm.root.visible = e.d < BD.fogRange[1];
Bm.root.scale.setScalar(k * (1 + (e.pop > 0 ? 0.03 * e.pop / 0.16 : 0)));
Bm.root.position.set(e.x + (e.hit > 0 && !A.hit ? Math.sin(s.t * 90) * 0.012 : 0), (A.walk ? 0 : Math.abs(Math.sin(s.t * 5)) * size.boss * 0.03) + size.boss * (Bm.cfg.scale ?? 1) * (Bm.cfg.offsetY ?? 0), -e.d);
Bm.root.rotation.x = (Bm.cfg.tilt ?? 0) * RAD;
if (e.hit > 0 && A.hit && !A.hit.isRunning()) { A.hit.reset().play(); A.walk?.setEffectiveWeight(0.25); }
Bm.mesh.material.emissive.set(e.hit > 0 ? 0xffffff : (Bm.cfg.glowColor ?? 0xffffff));
Bm.mesh.material.emissiveIntensity = (Bm.cfg.glow ?? 0) + (e.hit > 0 ? (Bm.mesh.material.emissiveMap ? 0.45 : 0.14) : 0);
shadow(e.x, -e.d, size.boss * 0.85 * (e.mini ? MINI : 1));
}
}
if (s.boss?.atk && nGate < V3.maxGates) { const a = s.boss.atk, k = 1 - a.t / a.warn; setBox(gates, nGate++, COLUMN.lanes[a.lane], 0.016, -5.5, 0.62, 0.02, 13, C.setRGB(1, 0.04 + 0.26 * (0.5 + 0.5 * Math.sin(s.t * (14 + 30 * k))), 0.1)); }
if (models.boss) {
const Bm = models.boss, dead = !!(s.boss && s.boss.dead && Bm.act.down);
if (dead && !Bm.down) { Bm.act.walk?.stop(); Bm.act.hit?.stop(); Bm.act.down.reset().play(); }
if (!dead && Bm.down) { Bm.act.down.stop(); Bm.act.walk?.setEffectiveWeight(1).play(); }
Bm.down = dead;
if (dead) Bm.root.visible = true; else if (!bossSeen) Bm.root.visible = false;
if (Bm.mixer && Bm.root.visible) Bm.mixer.update(dt);
}
if (enemies) {
for (const f of s.fx) {
if (f.k !== 'fell' || nEnemy >= V3.maxEnemies) continue;
const k = f.t / f.life;
E.set(-1.5 * k, (G.yaw ?? 0) * RAD, (f.vx ?? 0) * 3 * k); Q.setFromEuler(E);
M.compose(P.set(f.x + (f.vx ?? 0) * f.t * 1.2, size.enemy * (0.2 + 1.6 * k * (1 - k)), -(f.d + 1.4 * f.t)), Q, S.setScalar(eScale * (1 - 0.6 * k)));
{ const q = enemies.counts[0] * 3, col = enemies.insts[0].instanceColor.array; col[q] = col[q + 1] = col[q + 2] = 1; }
enemies.insts[0].setMatrixAt(enemies.counts[0]++, M); nEnemy++;
}
enemies.insts.forEach((inst, i) => { inst.count = enemies.counts[i]; inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true; const line = inst.userData.line; if (line) { line.count = lowQ ? 0 : enemies.lineCounts[i]; line.instanceMatrix.needsUpdate = true; } });
}
let nBullet = 0;
for (const k in bulletCore) bulletCount[k] = 0;
const F = COLUMN.fire, up = COLUMN.camera.bulletUp, RW = BULLET_3D.rows, JT = BULLET_3D.jitter;
const fromD = F.startD;
const hot = s.burst?.t > 0 ? 1.55 : 1, hotB = s.burst?.t > 0 ? 1.4 : 1;
for (const b of s.bullets) {
if (b.mate) {
const look = mateLooks[b.mk ?? b.mate], core = look && bulletCore[look.shape];
if (!core || b.d > far + 2 || nBullet >= V3.maxBullets) continue;
const ray=tracerSegment(b,look.len,F.speed), wd=look.width*(look.shape==='blade'?1:hot);
trailAxis.set(ray.tailX-ray.x,0,ray.length);
const depth=trailAxis.length();
P.set(ray.x,ray.y,-ray.d).addScaledVector(trailAxis,.5);
Q.setFromUnitVectors(forwardAxis,trailAxis.normalize());
const idx=bulletCount[look.shape]++;
core.setMatrixAt(idx,M.compose(P,Q,S.set(wd,wd*look.flat,depth)));
core.setColorAt(idx,C.copy(look.coreC).lerp(look.glowC,look.mix).multiplyScalar(hotB));
bulletGlow.setMatrixAt(nBullet,M.compose(P,Q,S.set(wd*look.halo,wd*look.halo*Math.max(.5,look.flat),depth*1.1)));
bulletGlow.setColorAt(nBullet++,C.copy(look.glowC).multiplyScalar(hotB));
continue;
}
if (b.d < (b.launchD ?? fromD) || b.d > far + 2 || nBullet >= V3.maxBullets) continue;
const armed = b.w !== undefined, look = armed ? weaponLooks[b.w] : bulletLook(b.form);
const { shot, row } = armed ? NO_SHOT : salvoOf(shots, s.t, b.d, F), sn = shot ? shot.n : 0, beat = !!shot && sn % BEAT.every === 0;
const seed = armed ? Math.round((b.off ?? 0) * 977) * 13 + b.w * 71 + Math.round((b.x - (b.vx ?? 0) * b.d / (b.speed || 1)) * 211) : sn * 131 + Math.round(b.x * 400) * 17 + row * 7, r1 = hash(seed), r3 = hash(seed + 3.1);
const big = (1 + RW.width * ((shot?.rows ?? 1) - 1)) * (1 - RW.backRow * row) * (beat ? BEAT.width : 1);
const wid = look.width * big * hot, len = look.len * (beat ? BEAT.len : 1) * (1 + (r1 - 0.5) * 2 * JT.len) * (hot > 1 ? 1.2 : 1);
const core = bulletCore[look.shape], bright = (1 + (r3 - 0.5) * 2 * JT.bright) * hotB;
const accent = look.accentEvery && b.volley % look.accentEvery === 0;
const glowC = accent ? look.accentC : look.glowC;
C.copy(accent ? WHITE : look.coreC).lerp(glowC, accent ? .76 : look.mix * (beat ? 1 - BEAT.white : 1)).multiplyScalar(bright);
const ray=tracerSegment(b,len,F.speed);
trailAxis.set(ray.tailX-ray.x,0,ray.length);
const depth=trailAxis.length();
P.set(ray.x,ray.y,-ray.d).addScaledVector(trailAxis,.5);
Q.setFromUnitVectors(forwardAxis,trailAxis.normalize());
const index = bulletCount[look.shape]++;
core.setMatrixAt(index,M.compose(P,Q,S.set(wid,wid*look.flat,depth))); core.setColorAt(index,C);
const halo = look.halo * (1 + RW.halo * ((shot?.rows ?? 1)-1));
bulletGlow.setMatrixAt(nBullet,M.compose(P,Q,S.set(wid*halo,wid*halo*Math.max(look.flat,.5),depth*Math.min(1.15,look.haloLen))));
bulletGlow.setColorAt(nBullet,C.copy(glowC).multiplyScalar(bright*(beat?1.35:1)));
nBullet++;
}
for (const k in bulletCore) bulletCore[k].count = bulletCount[k];
bulletGlow.count = lowQ ? 0 : nBullet;
let nBeam = 0;
for (const f of s.fx) {
if ((f.k !== 'beam' && f.k !== 'pillar') || nBeam + 2 > V3.maxBeams * 2) continue;
const look = weaponLooks[f.w] ?? weaponLooks[0], k = f.t / f.life, a = (1 - k * k) * hotB * (look.alpha ?? 1), w = Math.max(look.width, 0.02) * hot;
if (f.k === 'beam') {
const z0=-(f.launchD ?? F.startD), z1=-Math.max(f.d,-z0+.1), len=z0-z1, fx0=f.x;
const flick = 0.85 + 0.15 * hash(Math.floor(s.t * 40) + f.x * 7);
const x0=f.launchX ?? fx0, by=f.launchY ?? up*.55, slant=Math.hypot(fx0-x0,len);
E.set(0, Math.atan2(x0 - fx0, len), 0); Q.setFromEuler(E); P.set((x0 + fx0) / 2, by, (z0 + z1) / 2);
beams.setMatrixAt(nBeam, M.compose(P, Q, S.set(w * look.halo * flick, w * look.halo * look.flat * flick, slant))); beams.setColorAt(nBeam++, C.copy(look.glowC).multiplyScalar(0.55 * a));
beams.setMatrixAt(nBeam, M.compose(P, Q, S.set(w * 0.45, w * 0.45 * look.flat, slant))); beams.setColorAt(nBeam++, C.copy(look.coreC).multiplyScalar(a));
} else {
const h = 2.4, wide = w * (1.5 - 0.9 * k);
setBox(beams, nBeam++, f.x, h / 2, -f.d, wide * look.halo, h, wide * look.halo, C.copy(look.glowC).multiplyScalar(0.6 * a));
setBox(beams, nBeam++, f.x, h / 2, -f.d, wide * 0.5, h, wide * 0.5, C.copy(look.coreC).multiplyScalar(a));
}
}
beams.count = nBeam;
pads.count = nPad; pads.instanceMatrix.needsUpdate = true;
bricks.count = nBrick; prizes.count = nPrize; walls.count = nWall; gates.count = nGate; panels.count = projectorLight.count = nPanel; gateFrames.count = nFrame; shadows.count = nShadow;
for (const m of [bricks, prizes, walls, gates, panels, projectorLight, gateFrames, ...bulletMeshes, bulletGlow, beams, shadows]) {
m.instanceMatrix.needsUpdate = true;
if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
const c3 = camera3d(view.cam), shake = s.shake > 0 && (opts.screenShake?.() ?? true) ? s.shake * 0.07 : 0;
camera.position.set(c3.position[0] + (Math.random() * 2 - 1) * shake, c3.position[1] + (Math.random() * 2 - 1) * shake, c3.position[2]);
camera.rotation.set(-c3.pitch, 0, 0);
if (close) {
const h = size.lead, yaw = (close.yaw ?? 0) * Math.PI / 180, pitch = (close.pitch ?? 30) * Math.PI / 180, dist = (close.dist ?? 2.4) * h;
const tx = (close.at ? close.at.x : s.x) + (close.x ?? 0) * h, ty = (close.y ?? 0.55) * h, tz = -(close.at ? close.at.d : 0) - (close.z ?? 0) * h;
camera.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist);
camera.lookAt(tx, ty, tz);
}
gl.render(scene, camera);
}
const fxRest = [];
function drawHits(s) {
const { u, cam } = view, look = lookNow(s), glow = look.glow, R = COLUMN.barrier;
fxRest.length = 0;
let shards = 0;
ctx.lineCap = 'round';
for (const f of s.fx) {
const k = f.t / f.life, a = 1 - k;
if (f.k === 'fell') {
if (++shards > 28) continue;
const p = cam.project(f.x, f.d, size.enemy * 0.3), sz = Math.max(1.5, 3.2 * u * p.s) * (1 - 0.5 * k), far2 = (5 + 20 * k) * u * p.s;
ctx.fillStyle = `rgba(214,36,62,${a})`;
for (let i = 0; i < 4; i++) { const ang = i * 1.571 + f.x * 37 + f.d * 11; ctx.fillRect(p.x + Math.cos(ang) * far2 - sz / 2, p.y + Math.sin(ang) * far2 * 0.7 - 10 * u * p.s * Math.sin(k * 3.14) - sz / 2, sz, sz); }
if (look.ring && k < 0.6) { ctx.strokeStyle = `rgba(${glow},${0.9 * (1 - k / 0.6)})`; ctx.lineWidth = Math.max(1, 2 * u * p.s); ctx.beginPath(); ctx.ellipse(p.x, p.y, (4 + 26 * k) * u * p.s, (3 + 18 * k) * u * p.s, 0, 0, 7); ctx.stroke(); }
} else if (f.k === 'damageLabel') {
continue;
} else if (f.on === 'wallBreak') {
continue;
} else if (f.k === 'fragments') {
const p = cam.project(f.x,f.d,R.height*.55), scale = u*Math.sqrt(p.s);
if (k < .42) {
const radius=(8+26*k)*scale, glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
glow.addColorStop(0,'rgba(255,251,212,.96)'); glow.addColorStop(.34,'rgba(255,189,88,.8)'); glow.addColorStop(1,'rgba(255,148,47,0)');
ctx.fillStyle=glow;ctx.fillRect(p.x-radius,p.y-radius,radius*2,radius*2);
}
for (let i=0;i<11;i++) {
const angle = i*2.4, reach = (28+46*hash(i+f.x*9))*k*scale;
const x = p.x + Math.cos(angle)*reach, y=p.y + Math.sin(angle)*reach*.68 + (52*k*k-38*k)*scale;
ctx.save(); ctx.translate(x,y); ctx.rotate(angle+k*5);
ctx.globalAlpha=a; ctx.fillStyle=i%3?'#ffd486':'#8d7666';
ctx.fillRect(-2*scale,-scale,(3+3*hash(i))*scale,2.8*scale); ctx.restore();
}
} else if (f.k === 'spark' && f.on === 'barrier') {
const p = cam.project(f.x, f.d, R.height * .45);
const scale = clamp(u * Math.sqrt(p.s), .5, 1.25);
ctx.strokeStyle = `rgba(255,209,129,${a})`;
ctx.lineWidth = 1.6 * scale;
ctx.beginPath();
for (let i = 0; i < 5; i++) {
const angle = -Math.PI / 2 + (i - 2) * .67 + (hash(f.x * 91 + i) - .5) * .4;
const reach = (7 + 19 * k) * scale;
const gap = (2 + 10 * k) * scale;
ctx.moveTo(p.x + Math.cos(angle) * gap, p.y + Math.sin(angle) * gap);
ctx.lineTo(p.x + Math.cos(angle) * reach, p.y + Math.sin(angle) * reach);
}
ctx.stroke();
ctx.fillStyle = `rgba(255,250,224,${a*a})`;
ctx.beginPath(); ctx.arc(p.x, p.y, (1+3*a)*scale, 0, Math.PI*2); ctx.fill();
} else if (f.k === 'spark' && f.on === 'gates') {
const p = cam.project(f.x, f.d, 0.2), w = (8 + 34 * k) * u * p.s;
ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`; ctx.fillRect(p.x - w / 2, p.y - 1.5 * u * p.s, w, 3 * u * p.s);
ctx.fillStyle = `rgba(${glow},${0.8 * a})`; ctx.fillRect(p.x - 1.5 * u * p.s, p.y - w * 0.3, 3 * u * p.s, w * 0.6);
} else if (f.k === 'spark' && f.on === 'boss') {
const p = cam.project(f.x, f.d, size.boss * (SCENE_3D.boss.scale ?? 1) * 0.35), r = (8 + 30 * k) * u * p.s;
ctx.strokeStyle = `rgba(${glow},${a})`; ctx.lineWidth = Math.max(1.5, 3.5 * u * p.s * a);
ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.8, 0, 0, 7); ctx.stroke();
ctx.fillStyle = `rgba(255,255,255,${a * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 6 * u * p.s * a, 0, 7); ctx.fill();
} else if (f.k === 'spark' && f.on === 'bricks') {
const p = cam.project(f.x, f.d, 0.1), r = (4 + 12 * k) * u * p.s;
ctx.strokeStyle = `rgba(${GOOD},${a})`; ctx.lineWidth = Math.max(1, 2 * u * p.s);
ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.7, 0, 0, 7); ctx.stroke();
} else if (f.k === 'zap') {
const g2 = (weaponLooks[f.w] ?? look).glow;
let p0 = cam.project(f.x, f.d, size.enemy * 0.35);
ctx.lineJoin = 'round';
for (let pass = 0; pass < 2; pass++) {
ctx.strokeStyle = pass ? `rgba(255,255,255,${a})` : `rgba(${g2},${0.75 * a})`; ctx.lineWidth = (pass ? 1.2 : 3.4) * u;
ctx.beginPath(); let q = p0; ctx.moveTo(q.x, q.y);
f.pts.forEach(([x, d], i) => { const p = cam.project(x, d, size.enemy * 0.35), j = (hash(x * 53 + d * 17 + i + Math.floor(s.t * 30)) - 0.5) * 12 * u; ctx.lineTo((q.x + p.x) / 2 + j, (q.y + p.y) / 2 - Math.abs(j)); ctx.lineTo(p.x, p.y); q = p; });
ctx.stroke();
}
} else if (f.k === 'beam') {
if (f.d < 11.5) { const p = cam.project(f.x, f.d, 0.14), g2 = (weaponLooks[f.w] ?? look), r = Math.max(4, (g2.width * 60 + 5) * u * p.s) * (0.7 + 0.5 * hash(f.x * 31 + Math.floor(s.t * 30)));
ctx.fillStyle = `rgba(255,255,255,${0.7 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.5, 0, 7); ctx.fill();
ctx.fillStyle = `rgba(${g2.glow},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); }
} else if (f.k === 'pillar') {
const p = cam.project(f.x, f.d, 0), r = (10 + 30 * k) * u * p.s;
ctx.strokeStyle = `rgba(${(weaponLooks[f.w] ?? look).glow},${a})`; ctx.lineWidth = Math.max(1.5, 3 * u * p.s * a);
ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.6, 0, 0, 7); ctx.stroke();
} else fxRest.push(f);
}
const rest = Object.create(s); rest.fx = fxRest;
drawFx(ctx, view, rest);
drawDamageLabels(ctx,view,s.fx);
}
function drawOverlay(s) {
const { W, H, u, cam, dpr } = view, far = V3.far;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, W, H);
const fade = (d) => clamp((cam.topDistance + 0.6 - d) / 1.2, 0, 1);
const tag = (txt, x, y, sz, color, sub) => {
setFont(ctx, sz, 800);
const w1 = ctx.measureText(txt).width; let w2 = 0;
if (sub) { setFont(ctx, sz * 0.72, 700); w2 = ctx.measureText(sub).width + sz * 0.14; }
const pw = w1 + w2 + sz * 0.9;
slantPanel(ctx, x - pw / 2, y - sz * 0.62, pw, sz * 1.2, sz * 0.2, 'rgba(46,38,30,.86)', color);
setFont(ctx, sz, 800); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(txt, x - pw / 2 + sz * 0.42, y);
if (sub) { setFont(ctx, sz * 0.72, 700); ctx.fillStyle = '#fff'; ctx.fillText(sub, x - pw / 2 + sz * 0.56 + w1, y + sz * 0.05); }
};
const R = COLUMN.barrier, PH = COLUMN.phalanx, done = s.phase === 'defeat' || s.phase === 'clear';
const sorted = s.ents.slice().sort((a, b) => b.d - a.d);
for (const e of sorted) {
if (e.d > far) continue;
if (e.type === 'bricks') {
const locked = e.lock && e.lock.hp > 0, hd = e.d + e.head * e.gap;
if (e.head >= e.n || hd > far) continue;
ctx.globalAlpha = fade(hd);
if (e.prize) {
const p=cam.project(e.x,Math.max(.2,hd)+.14,.29), sz=clamp(19*u*p.s,10*u,17*u);
tag(`+${formatNumber(e.val)}`,p.x,p.y,sz,locked?'#c5c1aa':'#ffdb95',`×${e.n-e.head}`);
} else {
const p = cam.project(e.x, Math.max(hd, 0.2), 0.42), sz = clamp(20 * u * p.s * 1.25, 11 * u, 21 * u);
tag(`+${formatNumber(e.val)}`, p.x, p.y, sz, `rgb(${GOOD})`, `×${e.n - e.head}`);
}
} else if (e.type === 'barrier') {
if (e.d < COLUMN.world.despawn) continue;
const p = cam.project(e.x, e.d, R.height * 0.5), w = R.halfWidth * cam.unit * p.s, txt = formatNumber(Math.max(0, Math.ceil(e.hp)));
const pop = 1 + (e.pop > 0 ? 0.12 * e.pop / 0.16 : 0), sz = Math.max(11 * u, Math.min(R.height * cam.unit * p.s * 0.43, (w * 1.6) / (txt.length * 0.62))) * pop;
ctx.globalAlpha = fade(e.d);
label(ctx, txt, p.x, p.y, sz, e.hit > 0 ? '#fff' : '#ffd9a8');
} else if (e.type === 'gates') {
if (e.used || e.d < COLUMN.world.despawn) continue;
const n = e.gates.length;
const top = cam.project(0, e.d, GATE_HEIGHT), bottom = cam.project(0, e.d);
if (bottom.y < 0 || top.y > H) continue;
ctx.globalAlpha = clamp((far+.18-e.d)/.6,.6,1);
for (let i = 0; i < n; i++) {
const [x0, x1] = gateSegment(n, i), p = cam.project((x0 + x1) / 2, e.d, GATE_HEIGHT / 2);
const w = (x1 - x0) * cam.unit * p.s;
const readableW = Math.max(w, 39*u);
const labelX = p.x + (i-(n-1)/2)*(readableW-w);
const lift = clamp((39*u-w)/(13*u),0,1)*10*u;
const midY = (top.y+bottom.y)/2;
if (lift>.8) {
ctx.beginPath(); ctx.moveTo(p.x,midY); ctx.lineTo(labelX,midY-lift);
ctx.lineWidth=1.3; ctx.strokeStyle=gateSignal(e.gates[i]).edge; ctx.stroke();
}
drawColumnGateLabel(ctx,e.gates[i],s.power,labelX,midY-lift,readableW,bottom.y-top.y,true);
}
} else if (e.type === 'phalanx') {
if (e.left <= 0) continue;
let front = Infinity;
for (let c = 0; c < e.cols; c++) if (e.front[c] < e.rows) front = Math.min(front, e.front[c]);
const fd = e.d + (front === Infinity ? 0 : front) * PH.gapD;
if (fd > far) continue;
const p = cam.project(e.x, Math.max(0.3, fd), 0.5), sz = clamp(18 * u * p.s * 1.3, 11 * u, 19 * u);
ctx.globalAlpha = fade(fd);
tag(e.elite?'精英':'敵兵', p.x, p.y, sz, `rgb(${BAD})`,`×${e.left}`);
if (e.shield > 0) tag(formatNumber(Math.ceil(e.shield)), p.x, p.y - sz * 1.5, sz, '#A9C0E8', COLUMN_TEXT.shieldTag);
} else if (e.type === 'hazard') {
if (e.d + e.len < 0.2 || e.d > far) continue;
const p = cam.project(e.x, Math.max(e.d, 0.4), 0.05), sz = clamp(16 * u * p.s * 1.2, 10 * u, 17 * u);
ctx.globalAlpha = fade(e.d);
tag(COLUMN_TEXT.hazard, p.x, p.y, sz, COLORS.red);
} else if (e.type === 'slow' || (e.type === 'boost' && !e.used)) {
if (e.d + e.len < 0.2 || e.d > far) continue;
const p = cam.project(e.x, Math.max(e.d, 0.4), 0.05), sz = clamp(16 * u * p.s * 1.2, 10 * u, 17 * u);
ctx.globalAlpha = fade(e.d);
tag(e.type === 'slow' ? COLUMN_TEXT.slowZone : COLUMN_TEXT.boostZone, p.x, p.y, sz, e.type === 'slow' ? '#A9C0E8' : COLORS.gold);
} else if (e.type === 'boss' && !done) {
const p = cam.project(e.x, e.d, size.boss * Math.max(0.9, (SCENE_3D.boss.scale ?? 1) * 1.5) * (e.mini ? MINI : 1)), txt = formatNumber(Math.max(0, Math.ceil(e.hp)));
const pop = 1 + (e.pop > 0 ? 0.2 * e.pop / 0.16 : 0), fs = Math.max(15 * u, 0.3 * H * 0.26 * p.s) * pop, y = Math.max(fs * 1.2 + 44 * u, p.y);
ctx.globalAlpha = fade(e.d - 1.5);
setFont(ctx, fs, 800);
const pw = ctx.measureText(txt).width + fs * 0.8;
slantPanel(ctx, p.x - pw / 2, y - fs * 0.62, pw, fs * 1.2, fs * 0.2, 'rgba(46,38,30,.9)', e.hit > 0 ? '#fff' : COLORS.red);
label(ctx, txt, p.x, y, fs, e.hit > 0 ? '#fff' : COLORS.red);
}
}
ctx.globalAlpha = 1;
if (s.boss?.atk && !done) { const p = cam.project(COLUMN.lanes[s.boss.atk.lane], 1.6, 0.05); tag(COLUMN_TEXT.slam, p.x, p.y, 20 * u, COLORS.red); }
drawHits(s);
if (s.power > 0) {
const feet = cam.project(s.x, 0), fs = Math.max(15, 24 * u);
const value = `戰力  ${formatNumber(s.power)}`;
setFont(ctx, fs, 700);
const width = ctx.measureText(value).width + 28 * u;
const x = clamp(feet.x, width / 2 + 5, W - width / 2 - 5), y = feet.y + 26 * u;
const strip = ctx.createLinearGradient(x-width/2,0,x+width/2,0);
strip.addColorStop(0,'rgba(14,21,28,0)'); strip.addColorStop(.22,'rgba(14,21,28,.86)');
strip.addColorStop(.78,'rgba(14,21,28,.86)'); strip.addColorStop(1,'rgba(14,21,28,0)');
ctx.fillStyle = strip; ctx.fillRect(x-width/2,y-fs*.8,width,fs*1.65);
ctx.fillStyle = '#c29f64'; ctx.fillRect(x-width*.34,y+fs*.81,width*.68,1);
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillStyle = s.pop.t > 0 ? '#fff0bb' : '#f2dfb5'; ctx.fillText(value,x,y);
}
if (s.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, s.flash * 1.6)})`; ctx.fillRect(0, 0, W, H); }
if (s.evoT > 0) { ctx.fillStyle = `rgba(${formOf(s.form).color ?? '255,255,255'},${0.22 * s.evoT / CROWD.evolution.showTime})`; ctx.fillRect(0, 0, W, H); }
if (s.weaponUp && s.phase !== 'clear' && s.phase !== 'defeat') {
const wl = weaponLooks[s.weaponUp.level], k = s.weaponUp.t / 1.4, txt = COLUMN_TEXT.weaponUp(WEAPONS[s.weaponUp.level].name), fs = 17 * u * (1 + 0.25 * Math.max(0, k - 0.8) / 0.2);
const p = cam.project(s.x, 0, size.lead), y = p.y - 132 * u - 10 * u * (1 - k);
ctx.globalAlpha = Math.min(1, k * 3);
setFont(ctx, fs, 800);
const pw = ctx.measureText(txt).width + fs * 1.2, px = clamp(p.x, pw / 2 + 8 * u, W - pw / 2 - 8 * u);
slantPanel(ctx, px - pw / 2, y - fs * 0.75, pw, fs * 1.5, fs * 0.3, 'rgba(46,38,30,.9)', `rgb(${wl.glow})`);
ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = `rgb(${wl.core})`; ctx.fillText(txt, px, y);
ctx.globalAlpha = 1;
}
warmCutin();
drawCutin(ctx, view, s, overlayAssets);
const bu = s.burst, BC = burstOf(bu);
if (bu?.cut > 0) {
const T = CROWD.evolution.showTime, all = 1 - bu.cut / BC.cutTime, order = bu.full && bu.order ? bu.order : [null], seg = Math.min(order.length - 1, Math.floor(all * order.length)), k = all * order.length - seg;
const who = order[seg] ? rosterOf(order[seg]) : ROSTER.find((r) => r.leader), slide = Math.min(1, k / 0.15), out = Math.max(0, (k - 0.8) / 0.2);
ctx.fillStyle = `rgba(8,10,20,${0.35 * (seg === order.length - 1 ? 1 - out : 1)})`; ctx.fillRect(0, 0, W, H);
const bh = Math.min(H * 0.32, W * 0.667), y0 = H * 0.07;
if (who.leader) drawCutin(ctx, view, { evoT: T * (1 - k), form: s.form }, overlayAssets);
else {
const im = mateImgs[who.id];
ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate((1 - slide) ** 2 * W, 0);
ctx.beginPath(); ctx.moveTo(0, y0 + bh * 0.1); ctx.lineTo(W, y0); ctx.lineTo(W, y0 + bh * 0.9); ctx.lineTo(0, y0 + bh); ctx.closePath();
const g = ctx.createLinearGradient(0, y0, W, y0 + bh); g.addColorStop(0, 'rgba(46,38,30,.95)'); g.addColorStop(1, `rgba(${who.color},.45)`);
ctx.fillStyle = 'rgba(46,38,30,.95)'; ctx.fill(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = `rgb(${who.color})`; ctx.lineWidth = 2 * u; ctx.stroke(); ctx.clip();
if (im?.complete && im.naturalWidth) { const sh = im.naturalHeight * (who.cutin?.[1] ?? 0.3), sy = im.naturalHeight * (who.cutin?.[0] ?? 0.012), sc = Math.max(W * 0.62 / im.naturalWidth, bh / sh); ctx.drawImage(im, 0, sy, im.naturalWidth, sh, W * 0.62 - im.naturalWidth * sc / 2, y0, im.naturalWidth * sc, sh * sc); }
ctx.restore();
}
const label = bu.full ? `${CHAIN_STAGES[who.chain].label} · ${who.leader ? COLUMN_TEXT.burstFull(who.burst.name) : who.burst.name.replace(/^.*[・·]\s*/, '')}` : COLUMN_TEXT.burstSolo(who.burst.name), y = y0 + bh * 0.8;
ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate((1 - slide) ** 2 * -W * 0.6, 0);
ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
ctx.font = `italic 800 ${11 * u}px sans-serif`; ctx.fillStyle = '#6ff2e6'; ctx.fillText(bu.full ? `C H A I N  ${seg + 1} / ${order.length}` : 'B U R S T', 14 * u, y - 26 * u);
ctx.font = `italic 900 ${24 * u}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
ctx.lineWidth = 5 * u; ctx.strokeStyle = 'rgba(8,10,20,.9)'; ctx.strokeText(label, 14 * u, y); ctx.fillStyle = '#fff'; ctx.fillText(label, 14 * u, y);
ctx.restore();
} else if (bu?.t > 0) {
const k = bu.t / BC.time, a = (bu.full ? 0.4 : 0.3) + 0.12 * Math.sin(s.t * 11), g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56);
g.addColorStop(0, 'rgba(255,214,102,0)'); g.addColorStop(1, `rgba(255,190,70,${a})`);
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
if (!opts.domHud) {
const bw = W * 0.5, bx = (W - bw) / 2, by = H * 0.118;
ctx.fillStyle = 'rgba(46,38,30,.7)'; ctx.fillRect(bx, by, bw, 5 * u);
ctx.fillStyle = k < 0.25 ? '#ff8a5a' : '#ffd24a'; ctx.fillRect(bx, by, bw * k, 5 * u);
ctx.font = `italic 900 ${11 * u}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#ffd24a';
ctx.fillText(`${bu.full ? '接力爆發' : '爆發中'} ×${BC.mul}`, W / 2, by - 2 * u);
}
}
drawHud(ctx, view, s, !!opts.domHud);
if (!opts.domHud) drawSalvoTag(ctx, view, s);
drawResult(ctx, view, s);
if (opts.showFps) {
const m = meter.read(), txt = `${Math.round(m.fps)} fps · 最慢 ${m.worstMs.toFixed(0)} ms · ×${view.glRatio}`;
setFont(ctx, 13 * u, 700); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
const tw = ctx.measureText(txt).width;
ctx.fillStyle = 'rgba(8,10,18,.72)'; ctx.fillRect(6 * u, H - 30 * u, tw + 14 * u, 22 * u);
ctx.fillStyle = m.fps >= 55 ? '#7dffb0' : m.fps >= 45 ? '#ffe27a' : '#ff8a8a'; ctx.fillText(txt, 13 * u, H - 19 * u);
}
}
function draw(state) {
const t0 = globalThis.performance.now(), gap = lastDraw ? t0 - lastDraw : 0;
lastDraw = t0; started = true;
if (!globalThis.document?.hidden) {
meter.frame(gap);
if (!opts.pixelRatio && guard.frame(gap)) { resize(); console.info(`3D 畫質降一級：像素比上限 ${V3.pixelRatios[guard.level]}`); }
}
drawScene(state);
if (close) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
else drawOverlay(state);
const ms = globalThis.performance.now() - t0;
perf.sum += ms; perf.n++; if (ms > perf.max) perf.max = ms;
}
function takePerf() {
const out = { frames: perf.n, avgMs: perf.n ? +(perf.sum / perf.n).toFixed(3) : 0, maxMs: +perf.max.toFixed(3) };
perf.sum = 0; perf.n = 0; perf.max = 0;
return out;
}
const mini = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(24, 3 / 4, 0.05, 20), rt: null, buf: null, img: null, w: 0, h: 0 };
mini.scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa2c8, 1.7));
{ const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(-1.5, 3, 4); mini.scene.add(d); }
function showcase(id, yaw, dt, ctx) {
const m = rosterOf(id)?.leader ? leadFor(0) : mateModel(id);
if (!m) return false;
const W = ctx.canvas.width, H = ctx.canvas.height;
if (!mini.rt || mini.w !== W || mini.h !== H) {
mini.rt?.dispose();
mini.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); mini.rt.texture.colorSpace = THREE.SRGBColorSpace;
mini.buf = new Uint8Array(W * H * 4); mini.img = ctx.createImageData(W, H); mini.w = W; mini.h = H;
mini.cam.aspect = W / H; mini.cam.position.set(0, 0.56, 2.75); mini.cam.lookAt(0, 0.53, 0); mini.cam.updateProjectionMatrix();
}
const parent = m.root.parent, keep = { vis: m.root.visible, pos: m.root.position.clone(), rot: m.root.rotation.clone(), k: m.root.scale.x, turn: m.turn.rotation.y };
mini.scene.add(m.root);
m.root.visible = true; m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.scale.setScalar((m.cfg?.tall ?? 1) / m.height); m.turn.rotation.y = yaw;
m.mixer.update(dt * 0.7);
placeDevice(m);
gl.setRenderTarget(mini.rt); gl.setClearColor(0x000000, 0); gl.clear();
gl.render(mini.scene, mini.cam);
gl.readRenderTargetPixels(mini.rt, 0, 0, W, H, mini.buf);
gl.setRenderTarget(null); gl.setClearColor(BD.fog, 1);
(parent ?? scene).add(m.root);
m.root.visible = keep.vis; m.root.position.copy(keep.pos); m.root.rotation.copy(keep.rot); m.root.scale.setScalar(keep.k); m.turn.rotation.y = keep.turn;
const row = W * 4, out = mini.img.data;
for (let y = 0; y < H; y++) out.set(mini.buf.subarray((H - 1 - y) * row, (H - y) * row), y * row);
ctx.putImageData(mini.img, 0, 0);
return true;
}
function showcaseFree() { mini.rt?.dispose(); mini.rt = null; mini.buf = null; mini.img = null; mini.w = mini.h = 0; }
return {
draw, resize, view, takePerf, ready, allReady, showcase, showcaseFree, loadLate, lateDone: () => lateDone,
loadState: () => ({ done: firstFiles.filter((f) => progress.get(f).done).length, total: firstFiles.length, fraction: loadFraction() }),
closeup: (o) => { close = o || null; },
shotMount: s=>paintedLead?.mount(s) ?? null,
rigReport: () => paintedLead?.report() ?? null,
report: () => ({
models: models.report, backdrop: BD.name, leadLoadMs, startMs, loadFraction: +loadFraction().toFixed(3),
hero: HERO, paintedFrame: paintedLead?.frame ?? null, fps: meter.read(), quality: { level: guard.level, pixelRatio: view.glRatio },
rigAction: paintedLead?.action ?? null,
leadScreen: models.lead ? { body: +((view.cam.project(0, 0).y - view.cam.project(0, 0, size.lead).y) / view.H).toFixed(4), feetY: +(view.cam.project(0, 0).y / view.H).toFixed(4), worldHeight: +size.lead.toFixed(3), modelHeight: +models.lead.height.toFixed(3), form: models.lead.report.file, fov: view.cam.fov, bank: paintedLead?.frame != null ? paintedLead.bank : models.lead.root.rotation.z, flash: flash.visible, muzzleLight: muzzleLight.intensity, handGap: models.lead.gap.map((v) => +v.toFixed(3)), muzzle: models.lead.muzzle.toArray().map((v) => +v.toFixed(3)) } : null, triangles: gl.info.render.triangles, calls: gl.info.render.calls,
badPrograms: (gl.info.programs ?? []).filter((p) => p.diagnostics && !p.diagnostics.runnable).map((p) => `${p.name}: ${p.diagnostics.programLog} ${p.diagnostics.vertexShader?.log ?? ''} ${p.diagnostics.fragmentShader?.log ?? ''}`.slice(0, 600)),
programs: (gl.info.programs ?? []).length,
}),
finish: () => { const g = gl.getContext(); g.finish(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); },
};
}

//# sourceURL=src/column/render3d.js