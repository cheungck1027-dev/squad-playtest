import { table } from '@ns/src/data/characters/index.js';
import { CUTIN137 as C } from '@ns/src/formation/hud133.js';
const FRAME = table(c => c.talkFrame), NAME = table(c => c.name);
export function portraitFrame(W, H, iw, ih, frame) {
const F = frame ?? { top: 0.04, face: [0.5, 0.22] };
const hb = H * C.band, tan = Math.tan(-C.tilt * Math.PI / 180);
const h = Math.min(W * 2.42, hb * 1.58 / Math.max(0.3, 0.62 - F.top)), w = h * iw / ih;
const cx = W * 0.365, cy = H * C.mid - hb * 0.115 + (W / 2 - cx) * tan;
return { w, h, x: cx - F.face[0] * w, y: cy - F.face[1] * h };
}
const TOP = ((C.mid - C.band / 2) * 100).toFixed(1);
export const CUTIN_CSS = `
.fm-uc{position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;visibility:hidden;--c1:255,240,200;--c2:120,90,160;isolation:isolate}
.fm-uc.on{visibility:visible}
.fm-uc .dim{position:absolute;inset:0;background:rgba(6,8,16,${C.dim});opacity:0}
.fm-uc .dim:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#070610b8,transparent 39%,transparent 74%,#070610a8)}
.fm-uc .band,.fm-uc .trim{position:absolute;left:-12%;width:124%;top:${TOP}%;height:${(C.band * 100).toFixed(1)}%;transform:rotate(${C.tilt}deg);overflow:hidden;opacity:0}
.fm-uc .band{background:radial-gradient(ellipse 56% 99% at 37% 51%,rgba(var(--c1),1) 0%,rgba(var(--c2),.86) 32%,rgba(var(--c2),.3) 56%,transparent 78%),linear-gradient(110deg,#171226,#151329 56%,#090816 85%);box-shadow:0 0 0 1px #fff1c6,0 0 0 3px #42301f,0 0 0 4px #bd955c,0 7px 23px #03020bdd,0 -4px 24px rgba(var(--c2),.27)}
.fm-uc .band:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 58% 6% at 45% 99%,rgba(var(--c1),.78),transparent),linear-gradient(165deg,transparent 15%,rgba(var(--c1),.14) 18%,transparent 29%,transparent 60%,rgba(var(--c1),.22) 62%,transparent 77%)}
.fm-uc .aura{position:absolute;width:90%;aspect-ratio:1;left:35%;top:48%;transform:translate(-50%,-50%);color:rgba(var(--c1),.69);opacity:.84}
.fm-uc .ln{position:absolute;inset:0 -42%;opacity:.83}
.fm-uc .ln>i{position:absolute;height:1px;background:linear-gradient(90deg,transparent,rgba(var(--c1),.94) 52%,white 97%,transparent);clip-path:polygon(0 65%,97% 0,100% 97%,70% 80%)}
.fm-uc .fig{position:absolute;inset:0;mask-image:linear-gradient(90deg,#000 55%,#000e 63%,#0001 77%,transparent 83%)}
.fm-uc .fig img{position:absolute;left:0;top:0;max-width:none;pointer-events:none}
.fm-uc .trim{background:linear-gradient(96deg,transparent 55%,rgba(9,7,22,.24) 63%,rgba(8,7,16,.55) 76%,transparent 94%);box-shadow:inset 0 -2px 0 #ffe9b5,inset 0 -4px 0 #523d25}
.fm-uc .trim:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0a071650,transparent 23%);box-shadow:inset 0 -1px 0 #ffedc7}
.fm-uc .trim:after{content:"";position:absolute;left:0;right:0;height:1px;bottom:7px;background:linear-gradient(90deg,#fbd68a,transparent 37%,#f9d9a7aa 68%,#ffc475)}
.fm-uc .glint{position:absolute;left:42%;bottom:0;width:60%;height:15%;background:radial-gradient(ellipse at center bottom,#fff 0%,rgba(var(--c1),.8) 7%,rgba(var(--c2),.28) 32%,transparent 72%)}
.fm-uc .nm{position:absolute;right:5.4%;top:${((C.mid-C.band*.69)*100).toFixed(1)}%;height:${(C.band*1.22*100).toFixed(1)}%;width:25%;display:flex;align-items:center;justify-content:center;opacity:0}
.fm-uc .nm img{height:100%;max-width:100%;object-fit:contain;display:none;filter:drop-shadow(1px 2px 0 #070613) drop-shadow(0 3px 5px #04030ce6)}
.fm-uc .nm b{writing-mode:vertical-rl;font:900 clamp(36px,14cqw,84px)/1.02 var(--fm-serif);letter-spacing:.04em;color:#FFFDF6;-webkit-text-stroke:2px #120A18;paint-order:stroke fill;text-shadow:0 2px 8px #080410cc}
.fm-uc .nm.pic b{display:none}.fm-uc .nm.pic img{display:block}
.fm-uc .seal{position:absolute;bottom:12%;right:100%;box-sizing:border-box;display:grid;place-items:center;width:clamp(23px,6.6cqw,54px);aspect-ratio:1;border-radius:17% 6% 14% 9%;background:linear-gradient(135deg,#ca4531,#801321);box-shadow:0 0 0 1px #471020,0 2px 6px #1108198c,inset 0 0 0 1px #fff0ca,inset 0 0 0 3px #ab2c26,inset 0 0 0 3.5px #ffd6a9;color:#fff2d8;font:900 clamp(14px,4.2cqw,32px)/1 var(--fm-serif);transform:rotate(-5deg)}
.fm-uc .seal:empty{display:none}
`;
const rays = Array.from({ length: 26 }, (_, i) =>
`<i style="left:${(i*43)%81}%;top:${(i*71)%99}%;width:${8+(i*29)%34}%;height:${i%4===0 ? 3 : 1.4}px;opacity:${.28+(i%5)*.13}"></i>`).join('');
const aura = `<svg aria-hidden="true" viewBox="-100 -100 200 200" class="aura" fill="none" stroke="currentColor">
  <circle r="84" stroke-width=".4"/><circle r="80" stroke-width="2" stroke-dasharray=".4 2.74"/><circle r="76" stroke-width=".65"/>
  <circle r="61" stroke-width=".3"/><circle r="64" stroke-width="1" stroke-dasharray="16 4.1"/>
  ${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" stroke-width=".38" d="M0 -93 L4 -81 L0 -68 L-4 -81 Z M0 -76 L38 -65.82 L0 -64 L-38 -65.82 Z"/><path transform="rotate(${i*30})" fill="currentColor" stroke="none" d="M0 -85 L1.8 -81 L0 -75 L-1.8 -81 Z"/>`).join('')}
</svg>`;
export function createCutin(root, o = {}) {
if (!document.getElementById('fm-uc-css')) { const st = document.createElement('style'); st.id = 'fm-uc-css'; st.textContent = CUTIN_CSS; document.head.appendChild(st); }
const el = document.createElement('div'); el.className = 'fm-uc'; el.setAttribute('aria-hidden', 'true');
el.innerHTML = `<i class="dim"></i><div class="band">${aura}<i class="ln">${rays}</i></div><div class="fig"><img class="pt" alt=""></div><div class="trim"><i class="glint"></i></div><div class="nm"><img alt=""><b></b><span class="seal"></span></div>`;
root.appendChild(el);
const q = (s) => el.querySelector(s), dim = q('.dim'), band = q('.band'), ln = q('.ln'), fig = q('.fig'), trim = q('.trim'), glint = q('.glint'), pt = q('.pt'), nm = q('.nm');
const base = o.base ?? 'assets/show/', sizes = {};
let anims = [], cur = null, n = 0;
const title = nm.querySelector('img');
title.onload = () => nm.classList.toggle('pic', !!title.naturalWidth);
title.onerror = () => nm.classList.remove('pic');
const stop = () => { for (const a of anims) a.cancel(); anims = []; el.classList.remove('on'); cur = null; };
function warm(ids) {
for (const id of ids) {
if (sizes[id]) continue;
const im = new Image(), entry = sizes[id] = { w: 0, h: 0, im };
im.onload = () => {
entry.w = im.naturalWidth; entry.h = im.naturalHeight;
im.decode?.().catch(() => {});
};
im.onerror = () => { delete sizes[id]; };
im.src = `${base}talk-${id}.webp`;
}
}
function play(id, text, plan) {
stop(); if (!plan || !el.animate) return 0;
warm([id]);
const W = root.clientWidth, H = root.clientHeight, S = sizes[id];
if (!S?.w || !S.h || !W || !H) return 0;
const [c1, c2] = o.colorOf?.(id) ?? ['255,240,200', '120,90,160'];
el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2 ?? c1);
const Hb = H * C.band, midY = H * C.mid, tan = Math.tan(-C.tilt * Math.PI / 180), cos = Math.cos(C.tilt * Math.PI / 180);
const { w: wi, h: hi, x: left, y: top } = portraitFrame(W, H, S.w, S.h, FRAME[id]);
if (pt.getAttribute('src') !== S.im.getAttribute('src')) pt.src = S.im.src;
Object.assign(pt.style, { width: `${wi}px`, height: `${hi}px`, left: `${left}px`, top: `${top}px` });
const yb = (x) => midY + Hb / 2 / cos - (x - W / 2) * tan;
fig.style.clipPath = `polygon(-20% -20%,120% -20%,${(W * 1.2).toFixed(1)}px ${yb(W * 1.2).toFixed(1)}px,${(-W * 0.2).toFixed(1)}px ${yb(-W * 0.2).toFixed(1)}px)`;
const url = o.nameUrl?.(id) ?? '';
if (url && title.getAttribute('src') !== url) title.src = url;
if (!url) title.removeAttribute('src');
nm.classList.toggle('pic', !!url && title.complete && !!title.naturalWidth);
nm.querySelector('b').textContent = text ?? '';
nm.querySelector('.seal').textContent = NAME[id] ?? '';
el.classList.add('on');
const D = plan.total * 1000, a = plan.in / plan.total, b = (plan.in + plan.hold) / plan.total, opt = { duration: D, fill: 'forwards' };
const slide = x => `translate(${x}px,${-x * tan}px)`;
const fade = [{ opacity: 0 }, { opacity: 1, offset: a }, { opacity: 1, offset: b }, { opacity: 0 }];
const border = fade.map((p,i) => ({ ...p, transform: `rotate(${C.tilt}deg) scaleY(${[.12,1,1,.45][i]})` }));
anims = [
dim.animate(fade, opt), band.animate(border, opt), trim.animate(border, opt),
ln.animate([{ transform: 'translateX(14%)' }, { transform: 'translateX(-14%)' }], opt),
glint.animate([{ transform: 'translateX(-90%)' }, { transform: 'translateX(38%)' }], opt),
pt.animate([
{ transform: slide(-W*.84), opacity: 0, easing: 'cubic-bezier(.15,.85,.3,1)' },
{ transform: slide(0), opacity: 1, offset: a },
{ transform: slide(W*.018), opacity: 1, offset: b, easing: 'ease-in' },
{ transform: slide(W*.79), opacity: 0 }
], opt),
nm.animate([{ opacity: 0, transform: 'translateY(7%) scale(1.18)' }, { opacity: 0, offset: a * .48 }, { opacity: 1, transform: 'none', offset: a * 1.24 }, { opacity: 1, transform: 'none', offset: b }, { opacity: 0, transform: 'translateY(-5%)' }], opt),
];
const me = (cur = { id, plan, t0: performance.now(), n: ++n });
anims[0].onfinish = () => { if (cur === me) stop(); };
return plan.total;
}
return {
play, warm, el,
skip() { if (!cur) return false; stop(); return true; },
active: () => !!cur,
state: () => (cur ? { id: cur.id, plan: cur.plan, t: (performance.now() - cur.t0) / 1000, n: cur.n } : null),
get count() { return n; },
stop,
};
}

//# sourceURL=src/formation/cutin137.js