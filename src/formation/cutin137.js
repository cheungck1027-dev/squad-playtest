import { table } from '@ns/src/data/characters/index.js';
import { CUTIN137 as C } from '@ns/src/formation/hud133.js';
import { artOf, artFace } from '@ns/src/data/art157.js';
const FRAME = table(c => c.talkFrame), NAME = table(c => c.name);
export function portraitFrame(W, H, iw, ih, frame) {
const F = frame ?? { top: 0.04, face: [0.5, 0.22] };
const hb = H * C.band, tan = Math.tan(-C.tilt * Math.PI / 180);
const h = Math.min(W * 2.42, hb * 1.58 / Math.max(0.3, 0.62 - F.top)), w = h * iw / ih;
const cx = W * 0.365, cy = H * C.mid - hb * 0.115 + (W / 2 - cx) * tan;
return { w, h, x: cx - F.face[0] * w, y: cy - F.face[1] * h };
}
export function eyesFrame(W, H, iw, ih, face) {
const f = face ?? [0.4, 0.2, 0.6, 0.8], hb = H * C.band, rad = C.tilt * Math.PI / 180, tan = Math.tan(-rad), cos = Math.cos(rad);
const cx = W * 0.35, fw = f[2] - f[0], fcx = (f[0] + f[2]) / 2, fcy = (f[1] + f[3]) / 2;
const yb = (x) => H * C.mid + hb / 2 / cos - (x - W / 2) * tan, B = yb(0), T = yb(W * 0.6) - hb / cos;
let h = W <= 480 ? Math.min(B - T + 2, ih / 2) : B - T + 2, w = h * iw / ih;
const cap = (W * 0.25) / (fw / 2);
if (w > cap) { w = cap; h = w * ih / iw; }
const want = H * C.mid + (W / 2 - cx) * tan - fcy * h, lo = B - h, hi = T;
return { w, h, x: cx - fcx * w, y: lo <= hi ? Math.min(hi, Math.max(lo, want)) : lo };
}
const TOP = ((C.mid - C.band / 2) * 100).toFixed(1);
export const CUTIN_CSS = `
.fm-uc{position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;visibility:hidden;--c1:255,240,200;--c2:120,90,160;isolation:isolate}
.fm-uc.on{visibility:visible}
.fm-uc .dim{position:absolute;inset:0;background:rgba(6,4,14,${C.dim});opacity:0}
.fm-uc .dim:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#070610b8,transparent 39%,transparent 74%,#070610a8)}
.fm-uc .band,.fm-uc .trim{position:absolute;left:-12%;width:124%;top:${TOP}%;height:${(C.band * 100).toFixed(1)}%;transform:rotate(${C.tilt}deg);overflow:hidden;opacity:0}
.fm-uc .band{
 background:radial-gradient(ellipse 36% 76% at 44% 45%,var(--pearl) 0%,var(--lit) 37%,transparent 86%),
   radial-gradient(ellipse 77% 123% at 27% 44%,var(--deep) 43%,var(--night) 73%,#070617);
 box-shadow:0 0 0 1px #fff1c6,0 0 0 3px #37213b,0 0 0 4px #bd955c,0 7px 23px #03020bdd,0 -4px 24px rgba(var(--c1),.26)}
.fm-uc .band:before,.fm-uc .band:after{content:"";position:absolute;inset:0}
.fm-uc .band:before{background:radial-gradient(ellipse 48% 50% at 43% 100%,rgba(var(--c2),.6),transparent)}
.fm-uc .band:after{background:linear-gradient(90deg,transparent 42%,#ffde9f77 62%,#ffa95c) center top 5px/100% 1px no-repeat,linear-gradient(96deg,transparent 58%,#0c081e1d 64%,#0b071be6 76%,#0c091580 95%),linear-gradient(0deg,#08091994,transparent 22%,transparent 75%,#100c2440)}
.fm-uc .sky{position:absolute;inset:0;color:var(--pearl)}
.fm-uc .sky svg,.fm-uc .spray{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fm-uc .fig{position:absolute;inset:0;mask-image:linear-gradient(90deg,#000 55%,#000e 63%,#0001 77%,transparent 83%)}
.fm-uc .fig.eyes{mask-image:linear-gradient(90deg,#000 50%,#000b 57%,#0003 63%,transparent 67%)}
.fm-uc .fig img{position:absolute;left:0;top:0;max-width:none;pointer-events:none}
.fm-uc .trim{background:linear-gradient(96deg,transparent 56%,#0c08181a 63%,#100a224a 77%,transparent 86%);box-shadow:inset 0 -2px 0 #ffefbd,inset 0 -4px 0 #523d25}
.fm-uc .trim:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0a071664,transparent 20%);box-shadow:inset 0 -1px 0 #ffedc7}
.fm-uc .trim:after{content:"";position:absolute;inset:0;background:
 linear-gradient(90deg,transparent 10%,#fff9da99 29%,transparent 46%,#f9d9a7aa 68%,#ffc475) center bottom 7px/100% 1px no-repeat}
.fm-uc .spray{color:var(--pearl)}
.fm-uc .glint,.fm-uc .flint{position:absolute;background:
 radial-gradient(ellipse at center var(--edge),#fff,transparent 14%),
 radial-gradient(ellipse at center var(--edge),var(--pearl),transparent 45%)}
.fm-uc .glint{left:32%;bottom:0;width:62%;height:16%;--edge:bottom}
.fm-uc .flint{top:0;left:24%;width:42%;height:7%;--edge:top}
.fm-uc .nm{position:absolute;left:64%;top:${((C.mid-C.band*.69)*100).toFixed(1)}%;height:${(C.band*1.22*100).toFixed(1)}%;width:26%;display:flex;align-items:center;justify-content:center;opacity:0}
.fm-uc .nm img{height:100%;max-width:100%;object-fit:contain;display:none;filter:brightness(0) invert(1) drop-shadow(0 0 1.5px #120A18) drop-shadow(0 0 1.5px #120A18) drop-shadow(0 0 2px #120A18) drop-shadow(0 2px 3px #04030ce6) drop-shadow(0 0 9px rgba(var(--c1),.85))}
.fm-uc .nm b{writing-mode:vertical-rl;font:900 clamp(36px,14cqw,84px)/1.02 var(--fm-serif);letter-spacing:.04em;color:#FFFFFF;-webkit-text-stroke:5px #120A18;paint-order:stroke fill;text-shadow:0 2px 6px #080410cc,0 0 14px rgba(var(--c1),.9),0 0 26px rgba(var(--c1),.6)}
.fm-uc .nm.pic b{display:none}.fm-uc .nm.pic img{display:block}
.fm-uc .seal{position:absolute;bottom:12%;right:100%;box-sizing:border-box;display:grid;place-items:center;width:clamp(23px,6.6cqw,54px);aspect-ratio:1;border-radius:17% 6% 14% 9%;background:linear-gradient(135deg,#ca4531,#801321);box-shadow:0 0 0 1px #471020,0 2px 6px #1108198c,inset 0 0 0 1px #fff0ca,inset 0 0 0 3px #ab2c26,inset 0 0 0 3.5px #ffd6a9;color:#fff2d8;font:900 clamp(14px,4.2cqw,32px)/1 var(--fm-serif);transform:rotate(-5deg)}
.fm-uc .seal:empty{display:none}
`;
const palette = {
falcon: ['#edffff', '#50b6fa', '#21488d', '#0b1839'],
suzu: ['#fff2bb', '#ff957d', '#cc4461', '#3f143a'],
kiri: ['#caffef', '#40d6c5', '#10616c', '#082236'],
tate: ['#fff1a9', '#52bcff', '#3456d0', '#11194f'],
akari: ['#ffcb72', '#ff5d82', '#ad1253', '#3a0a38'],
gen: ['#ffe9ff', '#d395ff', '#702cc7', '#210e4d'],
hotaru: ['#eeff9e', '#7ae5aa', '#16866d', '#082f42'],
homura: ['#fff68e', '#ff952a', '#db351d', '#410924'],
};
const repeat = (n, paint) => Array.from({ length: n }, (_, i) => paint(i)).join('');
const spark = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
  <circle r="12" opacity=".12"/><circle r="7" opacity=".24"/><path fill="#fffde4" d="M-19 0Q-2 1 0 13Q2 1 19 0Q2-1 0-13Q-2-1-19 0Z"/><circle r="2.5" fill="white"/></g>`;
const moon = (x, y, r) => `<g transform="translate(${x} ${y})">
  <circle r="${r * 1.6}" opacity=".08"/><circle r="${r * 1.17}" opacity=".16"/><circle r="${r}" opacity=".86"/>
  <circle r="${r * 1.26}" fill="none" stroke="currentColor" stroke-width=".75" opacity=".76"/></g>`;
const feather = (x, y, angle, k) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">
  <path d="M0 0Q16-21 30-19L21-12L33-18Q48-20 56-15Q43-13 33-5L28-11L30-4Q19 3 0 0" opacity=".94"/>
  <path d="M-17 8Q11-8 44-13Q10-6-13 8" fill="#fff"/><path d="M3-1Q27-12 46-13L26-9L18-4L22-8Z" fill="#699de2"/></g>`;
const petal = (x,y,i) => `<path transform="translate(${x} ${y}) rotate(${i * 81}) scale(${.35 + i % 4 * .24})" opacity="${.44 + i % 4 * .16}" d="M0 0Q-11-5-5-16L-1-15L1-18Q9-10 0 0" />`;
const hex = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r})"><path d="M0-1L.866-.5V.5L0 1L-.866.5V-.5Z" fill="var(--lit)" fill-opacity=".14" stroke="#e2fcff" stroke-width=".04"/>
  <path d="M0-.85L.73-.42V.42L0 .85L-.73.42V-.42Z" fill="none" stroke="currentColor" stroke-width=".016"/><path d="M0-.67L.22-.03L0 .59L-.22-.03Z" opacity=".55"/></g>`;
const bloom = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r})">${repeat(12,i=>`<path transform="rotate(${i*30})" d="M0-7Q-5-24 0-37Q5-24 0-7M0-40L-1-45L0-47L1-45Z" opacity="${i%2 ? .62 : 1}"/>`)}${spark(0,0,.84)}</g>`;
const lamp = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="currentColor">
  <path d="M0-150V29M-8-14H8M-8 14H8" fill="none" stroke-width="1.5"/><rect x="-11" y="-11" width="22" height="22" rx="8" fill="#ff6245"/>
  <path d="M0-11Q-15 0 0 11Q15 0 0-11" fill="#ffe299"/><circle r="18" stroke="none" opacity=".12"/></g>`;
const leaf = (x,y,a,k) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0Q-20-21 3-46Q14-16 0 0Z" opacity=".65"/><path d="M0 0Q2-20 3-46Q6-20 0 0" fill="#16866d"/></g>`;
const motifs = {
falcon: () => `${moon(267,85,58)}
    <path d="M315 117A58 58 0 0 1 211 68A55 55 0 1 1 315 117" fill="#1b5cba" opacity=".65"/>
    <path d="M-12 180Q156 247 465-21Q303 146-12 180M-6 218Q256 180 470 45Q291 176-6 218" opacity=".5"/>
    <path d="M118 214Q288 202 472 32M128 226Q325 179 412 119" stroke="currentColor" fill="none" opacity=".55"/>
    ${feather(249,159,-11,1.16)}${feather(282,105,32,.65)}${feather(64,66,-9,1.05)}${feather(265,208,15,.49)}${spark(309,61,.9)}`,
suzu: () => `<g transform="translate(220 114) rotate(-23)" fill="none" stroke="currentColor">
    ${repeat(5, i=>`<ellipse rx="${61+i*28}" ry="${35+i*13}" stroke-width="${i===1?3:.8}" opacity="${i===3?.35:.85}"/>`)}
    <ellipse rx="148" ry="73" stroke-width="2" stroke-dasharray="1.2 7"/>
    </g>
    <g transform="translate(301 73) rotate(18)">
      <path d="M-6-94Q-18-43 0-23L0-12M5-91Q18-44 0-23" stroke="currentColor" fill="none" stroke-width="1.8"/>
      <circle cy="-18" r="4" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M-17 11Q-12 5-11-5A11 11 0 0 1 11-5Q12 5 17 11Q0 16-17 11Z"/><ellipse cy="11" rx="13" ry="2" fill="#995035"/>
      <circle cy="13" r="3.4"/><path d="M-10-1Q-2-6 10 1" stroke="#d88444" fill="none" stroke-width="2"/>
    </g>${repeat(12,i=>petal(54+(i*71)%335,12+(i*37)%215,i))}${spark(278,123,.81)}${spark(249,179,.73)}`,
kiri: () => `${moon(281,77,45)}
    <path d="M0 130L72 50L137 90L205 19L267 112L286 93L298 98L325 55L344 66L380 19L480 170V250H0" fill="var(--deep)" opacity=".64"/>
    <path d="M0 125L62 75L89 93L120 58L185 138L244 80L283 147L313 112L335 116L370 78L480 128V250H0" fill="var(--night)" opacity=".58"/>
    <path d="M0 154Q250 125 480 106Q311 123 0 154M0 197Q239 115 490 141Q277 131 0 197" opacity=".6"/>
    <g transform="translate(290 146)" fill="#0a303e"><path d="M-43-27Q0-18 43-27L33-19H-33M-32-14H32V-11H-32M-21-22H-17L-20 33H-25M17-22H21L25 33H20M-2-21H2V-14H-2M-64 40L-27 24L-5 28L27 19L47 28L65 24L99 61H-92"/>
      <path d="M-38-26Q0-19 38-26M-31-14H30" stroke="currentColor" fill="none"/></g>
    <path d="M33 250Q200 153 470 153Q253 167 33 250M339 87Q316 174 118 238Q297 179 339 87" opacity=".78"/>
    <path d="M269 66L276 67L284 63L277 69M299 51L306 53L312 49L306 55" fill="var(--deep)"/>${spark(308,144,.66)}`,
tate: () => `<g transform="rotate(10 260 122)">
    ${repeat(5,i=>hex(265+i%2*30,-9+52*i,33))}
    ${repeat(4,i=>hex(325+i%2*30,43+52*i,33))}
    ${hex(75,84,56)}${hex(61,182,42)}</g>
    <path d="M157-27L277 39L287 117L276 159L244 228L270 152L282 116L272 42Z" fill="#fffce2"/>
    <path d="M170-38L295 36L310 128L232 255M319-5L323 103L305 175" stroke="currentColor" stroke-width="1.2" fill="none"/>
    ${spark(281,110,1.28)}${spark(322,53,.6)}`,
akari: () => `${bloom(281,66,1.45)}${bloom(336,163,.88)}${bloom(84,133,1.7)}
    <path d="M222 242Q268 181 281 66M282 248Q290 197 336 163" stroke="currentColor" stroke-dasharray="1 4" fill="none" stroke-width="2"/>
    <g transform="rotate(8 265 120)">${lamp(296,162,1.16)}${lamp(258,126,.74)}${lamp(322,99,.56)}${lamp(81,74,.95)}</g>
    ${repeat(9,i=>petal(185+i*24,17+(i*57)%204,i))}${spark(254,210)}`,
gen: () => `<path d="M90 219C255 202 239 36 431 4C236 62 253 228 90 219" fill="var(--lit)" opacity=".78"/>
    <g stroke="currentColor" fill="none">
      ${repeat(6,i=>`<path d="M-30 ${84+i*14}Q291 ${305-i*12} 435 ${12+i*13}" opacity="${i%2?.64:1}" stroke-width="${i===3?1.8:.8}"/>`)}
      <path d="M215 22L266 72L312 48L286 120L320 181L249 205L217 159M266 72L286 120L249 205"/>
      <circle cx="286" cy="120" r="29"/><circle cx="286" cy="120" r="35" stroke-dasharray="1 4"/></g>
    ${spark(266,72,.84)}${spark(312,48,.61)}${spark(286,120,1.26)}${spark(320,181,.47)}${spark(249,205,.85)}`,
hotaru: () => `<g fill="none" stroke="currentColor">
    <path d="M104 268Q315 171 281-30M89 283Q312 170 371 124M69 194Q95 83 53 21" stroke-width="2"/>
    <path d="M79 210Q315 235 322 0M106 256Q361 123 261-12" opacity=".64"/></g>
    ${leaf(282,68,-41,1.1)}${leaf(277,79,37,1.24)}${leaf(264,113,-25,.7)}
    ${leaf(252,145,65,1.22)}${leaf(236,161,23,.98)}${leaf(288,177,71,1.26)}${leaf(84,107,-41,.98)}
    <g transform="translate(297 117)">${repeat(6,i=>leaf(0,0,i*60,.53))}${spark(0,0,1.1)}</g>
    ${repeat(16,i=>spark(215+(i*43)%116,12+(i*79)%222,.25+(i%5)*.09))}`,
homura: () => `<path fill="#ff4818" d="M-16 202Q137 209 244 89Q229 117 217 131Q298 87 281 12Q333 71 270 122Q336 90 342 28Q392 157 222 218Q334 168 511 71L520 270H0Z"/>
    <path fill="#ff9d21" d="M-18 244C204 183 272 120 291 52Q299 96 246 163Q299 117 305 112Q298 146 282 155Q372 107 430 31Q327 257 94 264Z"/>
    <path d="M60 261Q267 138 277 117L247 158Q298 137 335 91Q327 138 190 216L242 200Q205 238 60 261M246 116Q296 50 263 22Q313 54 246 116M289 178Q364 129 374 96Q371 154 289 178"/>
    <path fill="#fffcca" d="M-10 271C120 240 309 156 364 81Q342 163 30 276M280 122L312 58L277 97L294 83Z"/>
    ${repeat(14,i=>`<path d="M0 0L9-18L8-5Z" transform="translate(${50+(i*67)%310} ${5+(i*53)%216}) rotate(${i*43})"/>`)}${spark(269,138)}`,
};
const flecks = repeat(29, i => `<circle cx="${26+i*83%427}" cy="${7+i*67%233}" r="${.6+i%4*.4}" opacity="${.26+i%5*.14}"/>`);
const wind = repeat(12, i => `<path opacity="${.16+(i%4)*.09}" d="M${(i*79)%330} ${12+(i*87)%222}l${39+(i*67)%120} -3 -22 2Z"/>`);
const rays = `<g transform="translate(158 148)" fill="#fffbe210">${repeat(15, i =>
`<path transform="rotate(${i * 24 - 6})" d="M0 0V-410L12-410ZM0 0L77-404L83-403Z"/>`)}</g>`;
const sky = id => `<svg viewBox="0 0 480 250" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">${rays}${(motifs[id] ?? motifs.falcon)()}${wind}${flecks}</svg>`;
const spray = `<svg class="spray" fill="currentColor" viewBox="0 0 480 250" preserveAspectRatio="none" aria-hidden="true">
  <path d="M-14 212Q94 248 248 207Q109 257-14 230Z" fill="var(--lit)" opacity=".59"/>
  <path d="M-14 223Q95 242 218 217Q103 247-14 227M56 237Q191 236 250 196Q212 227 56 237M353 225L528 176L389 219" opacity=".93"/>
  <path d="M63 240Q204 236 248 210M327 11Q338 3 462 14" stroke="#fff" stroke-width=".85" opacity=".83" fill="none"/>
  ${spark(104,231,1.05)}${spark(198,219,.54)}
  ${repeat(18,i=>`<path d="M0 0L7-1L0-3L-5-1Z" opacity="${.4+i%3*.25}" transform="translate(${35+i*61%235} ${193+i*29%46}) rotate(${i*17}) scale(${.28+i%4*.18})"/>`)}
</svg>`;
export function createCutin(root, o = {}) {
if (!document.getElementById('fm-uc-css')) { const st = document.createElement('style'); st.id = 'fm-uc-css'; st.textContent = CUTIN_CSS; document.head.appendChild(st); }
const el = document.createElement('div'); el.className = 'fm-uc'; el.setAttribute('aria-hidden', 'true');
el.innerHTML = `<i class="dim"></i><div class="band"><div class="sky"></div><i class="flint"></i></div><div class="fig"></div><div class="trim">${spray}<i class="glint"></i></div><div class="nm"><img alt=""><b></b><span class="seal"></span></div>`;
root.appendChild(el);
const q = (s) => el.querySelector(s), dim = q('.dim'), band = q('.band'), bg = q('.sky'), fig = q('.fig'), trim = q('.trim');
const glint = q('.glint'), flint = q('.flint'), dust = q('.spray'), nm = q('.nm');
const base = o.base ?? 'assets/show/', root0 = base.replace(/assets\/show\/$/, ''), sizes = {};
let anims = [], cur = null, n = 0;
let title = nm.querySelector('img');
function prepareTitle(entry, id) {
const url = o.nameUrl?.(id) ?? '';
if (!url) { entry.label = null; return; }
if (entry.label?.getAttribute('src') === url) return;
const label = entry.label = new Image();
label.alt = '';
label.onload = () => {
if (label === title && entry.label === label && cur?.id === id) nm.classList.toggle('pic', !!label.naturalWidth);
};
label.src = url;
}
const stop = () => { for (const a of anims) a.cancel(); anims = []; el.classList.remove('on'); root.classList.remove('uc-on'); cur = null; };
function warm(ids) {
for (const id of ids) {
if (sizes[id]) continue;
const im = new Image(), entry = sizes[id] = { w: 0, h: 0, im };
im.alt = ''; im.className = 'pt';
const scene = document.createElement('div');
scene.innerHTML = sky(id);
entry.art = scene.firstElementChild;
prepareTitle(entry, id);
im.onload = () => {
entry.w = im.naturalWidth; entry.h = im.naturalHeight;
im.decode?.().catch(() => {});
};
im.onerror = () => { delete sizes[id]; };
entry.eyes = !!artFace(id, 'eyes');
im.src = entry.eyes ? `${root0}${artOf(id, 'eyes')}` : `${base}talk-${id}.webp`;
}
}
function play(id, text, plan) {
stop(); if (!plan || !el.animate) return 0;
warm([id]);
const W = root.clientWidth, H = root.clientHeight, S = sizes[id];
if (!S?.w || !S.h || !W || !H) return 0;
const [c1, c2] = o.colorOf?.(id) ?? ['255,240,200', '120,90,160'];
el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2 ?? c1);
const [pearl, lit, deep, night] = palette[id] ?? palette.falcon;
el.style.setProperty('--pearl', pearl); el.style.setProperty('--lit', lit);
el.style.setProperty('--deep', deep); el.style.setProperty('--night', night);
if (S.art.parentNode !== bg) bg.replaceChildren(S.art);
const Hb = H * C.band, midY = H * C.mid, tan = Math.tan(-C.tilt * Math.PI / 180), cos = Math.cos(C.tilt * Math.PI / 180);
const { w: wi, h: hi, x: left, y: top } = S.eyes ? eyesFrame(W, H, S.w, S.h, artFace(id, 'eyes')) : portraitFrame(W, H, S.w, S.h, FRAME[id]);
const pt = S.im;
if (pt.parentNode !== fig) fig.replaceChildren(pt);
Object.assign(pt.style, { width: `${wi}px`, height: `${hi}px`, left: `${left}px`, top: `${top}px` });
const yb = (x) => midY + Hb / 2 / cos - (x - W / 2) * tan;
const yt = (x) => yb(x) - Hb / cos;
fig.classList.toggle('eyes', !!S.eyes);
fig.style.clipPath = S.eyes ? `polygon(${(-W * 0.2).toFixed(1)}px ${yt(-W * 0.2).toFixed(1)}px,${(W * 1.2).toFixed(1)}px ${yt(W * 1.2).toFixed(1)}px,${(W * 1.2).toFixed(1)}px ${yb(W * 1.2).toFixed(1)}px,${(-W * 0.2).toFixed(1)}px ${yb(-W * 0.2).toFixed(1)}px)` : `polygon(-20% -20%,120% -20%,${(W * 1.2).toFixed(1)}px ${yb(W * 1.2).toFixed(1)}px,${(-W * 0.2).toFixed(1)}px ${yb(-W * 0.2).toFixed(1)}px)`;
prepareTitle(S, id);
if (S.label && title !== S.label) { title.replaceWith(S.label); title = S.label; }
nm.classList.toggle('pic', title === S.label && title.complete && !!title.naturalWidth);
nm.querySelector('b').textContent = text ?? '';
nm.querySelector('.seal').textContent = NAME[id] ?? '';
el.classList.add('on'); root.classList.add('uc-on');
const D = plan.total * 1000, a = plan.in / plan.total, b = (plan.in + plan.hold) / plan.total, opt = { duration: D, fill: 'forwards' };
const slide = x => `translate(${x}px,${-x * tan}px)`;
const fade = [
{ opacity: .28 }, { opacity: 1, offset: a * .52 },
{ opacity: 1, offset: b + (1 - b) * .45 }, { opacity: 0 }
];
const border = [
{ opacity: .96 }, { opacity: 1, offset: a * .22 },
{ opacity: 1, offset: b + (1 - b) * .77 }, { opacity: 0 }
];
anims = [
dim.animate(fade, opt), band.animate(border, opt), trim.animate(border, opt),
pt.animate([
{ transform: slide(-W*.84), opacity: 0, easing: 'cubic-bezier(.15,.85,.3,1)' },
{ transform: slide(0), opacity: 1, offset: a },
{ transform: slide(W*.018), opacity: 1, offset: b, easing: 'ease-in' },
{ transform: slide(W*.79), opacity: 0 }
], opt),
nm.animate([
{ opacity: 0, transform: 'translateY(4%) scale(1.18)' },
{ opacity: 0, offset: a * .42, easing: 'ease-out' },
{ opacity: 1, transform: 'scale(.98)', offset: a * 1.05 },
{ opacity: 1, transform: 'none', offset: a * 1.44 },
{ opacity: 1, transform: 'none', offset: b },
{ opacity: 0, transform: 'translateY(-5%)' }
], opt),
];
if (D > 250 && !o.low?.()) anims.push(
bg.animate([
{ transform: 'translateX(6%) scale(1.14)', easing: 'cubic-bezier(.15,.72,.31,1)' },
{ transform: 'translateX(1.2%) scale(1.04)', offset: a },
{ transform: 'translateX(-1%) scale(1.03)', offset: b },
{ transform: 'translateX(-5%) scale(1.11)' }
], opt),
dust.animate([{ transform: 'translateX(10%)' }, { transform: 'translateX(-6%)' }], opt),
glint.animate([{ transform: 'translateX(-84%)', easing: 'ease-out' }, { transform: 'translateX(44%)' }], opt),
flint.animate([{ transform: 'translateX(123%)' }, { transform: 'translateX(-70%)' }], opt),
nm.querySelector('.seal').animate([
{ scale: 1.48, opacity: 0 }, { scale: 1.28, opacity: 0, offset: a * .95 },
{ scale: .94, opacity: 1, offset: a * 1.43 }, { scale: 1, opacity: 1, offset: a * 1.72 },
{ scale: 1, opacity: 1 }
], opt),
);
const me = (cur = { id, plan, t0: performance.now(), n: ++n });
anims[0].onfinish = () => { if (cur === me) stop(); };
return plan.total;
}
return {
play, warm, el,
skip() { if (!cur) return false; stop(); return true; },
active: () => !!cur,
veil() { if (!cur) return 0; const p = cur.plan, t = (performance.now() - cur.t0) / 1000; return Math.max(0, Math.min(1, t / Math.max(.01, p.in * .5), (p.total - t) / Math.max(.01, p.out * .6))); },
state: () => (cur ? { id: cur.id, plan: cur.plan, t: (performance.now() - cur.t0) / 1000, n: cur.n } : null),
get count() { return n; },
stop,
};
}

//# sourceURL=src/formation/cutin137.js