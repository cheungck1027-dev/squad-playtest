import { table } from '@ns/src/data/characters/index.js';
import { CUTIN137 as C } from '@ns/src/formation/hud133.js';
const FRAME = table((c) => c.talkFrame);
export const CUTIN_CSS = `
.fm-uc{position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;visibility:hidden;--c1:255,240,200;--c2:120,90,160}
.fm-uc.on{visibility:visible}
.fm-uc .dim{position:absolute;inset:0;background:rgba(6,8,16,${C.dim});opacity:0}
.fm-uc .band{position:absolute;left:-12%;width:124%;top:${((C.mid - C.band / 2) * 100).toFixed(1)}%;height:${(C.band * 100).toFixed(1)}%;transform:rotate(${C.tilt}deg);overflow:hidden;opacity:0;
  background:linear-gradient(90deg,rgba(var(--c2),.96),rgba(var(--c1),.94) 46%,rgba(var(--c2),.92));box-shadow:0 0 0 2px #F1D9A0,0 0 0 3.5px rgba(40,26,8,.85),0 6px 18px rgba(0,0,0,.45)}
.fm-uc .band::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,6,14,.42),rgba(8,6,14,0) 30%,rgba(8,6,14,0) 70%,rgba(8,6,14,.5))}
.fm-uc .ln{position:absolute;left:-60%;right:-60%;top:0;bottom:0;opacity:.6;
  background:repeating-linear-gradient(180deg,transparent 0 9px,rgba(255,255,255,.75) 9px 10.5px,transparent 10.5px 23px,rgba(255,255,255,.4) 23px 24px,transparent 24px 41px),linear-gradient(90deg,transparent,rgba(255,255,255,.3) 50%,transparent);
  -webkit-mask-image:repeating-linear-gradient(90deg,#000 0 18%,transparent 18% 27%,#000 27% 52%,transparent 52% 58%,#000 58% 100%);mask-image:repeating-linear-gradient(90deg,#000 0 18%,transparent 18% 27%,#000 27% 52%,transparent 52% 58%,#000 58% 100%)}
.fm-uc .fig{position:absolute;inset:0}
.fm-uc .fig img{position:absolute;left:0;top:0;max-width:none;will-change:transform}
.fm-uc .fig .gh{opacity:.3}
.fm-uc .nm{position:absolute;right:5%;top:${((C.mid - C.band * 0.66) * 100).toFixed(1)}%;height:${(C.band * 1.32 * 100).toFixed(1)}%;display:flex;align-items:center;justify-content:center;opacity:0}
.fm-uc .nm img{height:100%;display:none;filter:drop-shadow(0 0 2px #120A18) drop-shadow(0 2px 6px rgba(8,4,16,.8))}
.fm-uc .nm b{writing-mode:vertical-rl;font:900 clamp(40px,14cqw,84px)/1.02 var(--fm-serif);letter-spacing:.04em;color:#FFFDF6;-webkit-text-stroke:2px #120A18;paint-order:stroke fill;text-shadow:0 2px 8px rgba(8,4,16,.8)}
.fm-uc .nm.pic b{display:none}.fm-uc .nm.pic img{display:block}
`;
export function createCutin(root, o = {}) {
if (!document.getElementById('fm-uc-css')) { const st = document.createElement('style'); st.id = 'fm-uc-css'; st.textContent = CUTIN_CSS; document.head.appendChild(st); }
const el = document.createElement('div'); el.className = 'fm-uc'; el.setAttribute('aria-hidden', 'true');
el.innerHTML = '<i class="dim"></i><div class="band"><i class="ln"></i></div><div class="fig"><img class="gh" alt=""><img class="pt" alt=""></div><div class="nm"><img alt=""><b></b></div>';
root.appendChild(el);
const q = (s) => el.querySelector(s), dim = q('.dim'), band = q('.band'), ln = q('.ln'), fig = q('.fig'), gh = q('.gh'), pt = q('.pt'), nm = q('.nm');
const base = o.base ?? 'assets/show/', sizes = {};
let anims = [], cur = null, n = 0;
const stop = () => { for (const a of anims) a.cancel(); anims = []; el.classList.remove('on'); cur = null; };
function warm(ids) { for (const id of ids) if (!sizes[id]) { const im = new Image(); sizes[id] = { w: 0, h: 0, im }; im.onload = () => { sizes[id].w = im.naturalWidth; sizes[id].h = im.naturalHeight; im.decode?.().catch(() => {}); }; im.onerror = () => { sizes[id].bad = true; }; im.src = `${base}talk-${id}.webp`; } }
function play(id, text, plan) {
stop(); if (!plan || !el.animate) return 0;
warm([id]);
const W = root.clientWidth, H = root.clientHeight, S = sizes[id], F = FRAME[id] ?? { top: 0.04, face: [0.5, 0.22] }, [c1, c2] = o.colorOf?.(id) ?? ['255,240,200', '120,90,160'];
el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2 ?? c1);
const Hb = H * C.band, midY = H * C.mid, tan = Math.tan(-C.tilt * Math.PI / 180), cos = Math.cos(C.tilt * Math.PI / 180);
const iw0 = S?.w || 1100, ih0 = S?.h || 1050, hi = (Hb * 1.14) / Math.max(0.3, 0.62 - F.top), wi = hi * iw0 / ih0, fx = W * 0.34, fy = midY - Hb * 0.16 + (W / 2 - fx) * tan;
const left = fx - F.face[0] * wi, top = fy - F.face[1] * hi;
for (const im of [gh, pt]) { if (im.getAttribute('src') !== `${base}talk-${id}.webp`) im.src = `${base}talk-${id}.webp`; im.style.width = `${wi.toFixed(1)}px`; im.style.height = `${hi.toFixed(1)}px`; im.style.left = `${left.toFixed(1)}px`; im.style.top = `${top.toFixed(1)}px`; }
const yb = (x) => midY + Hb / 2 / cos - (x - W / 2) * tan;
fig.style.clipPath = `polygon(-20% -20%,120% -20%,${(W * 1.2).toFixed(1)}px ${yb(W * 1.2).toFixed(1)}px,${(-W * 0.2).toFixed(1)}px ${yb(-W * 0.2).toFixed(1)}px)`;
const url = o.nameUrl?.(id) ?? ''; nm.classList.toggle('pic', !!url); if (url && nm.querySelector('img').getAttribute('src') !== url) nm.querySelector('img').src = url; nm.querySelector('b').textContent = text ?? '';
el.classList.add('on');
const D = plan.total * 1000, a = plan.in / plan.total, b = (plan.in + plan.hold) / plan.total, opt = { duration: D, fill: 'forwards' };
const off = Math.max(W, wi) * 1.05;
anims = [
dim.animate([{ opacity: 0 }, { opacity: 1, offset: a }, { opacity: 1, offset: b }, { opacity: 0 }], opt),
band.animate([{ opacity: 0, transform: `rotate(${C.tilt}deg) scaleY(.2)` }, { opacity: 1, transform: `rotate(${C.tilt}deg) scaleY(1)`, offset: a * 0.7 }, { opacity: 1, transform: `rotate(${C.tilt}deg) scaleY(1)`, offset: b }, { opacity: 0, transform: `rotate(${C.tilt}deg) scaleY(.6)` }], opt),
ln.animate([{ transform: 'translateX(18%)' }, { transform: 'translateX(-18%)' }], opt),
pt.animate([{ transform: `translate(${-off}px,${(-off * -tan).toFixed(1)}px)`, easing: 'cubic-bezier(.15,.85,.3,1)' }, { transform: 'translate(0,0)', offset: a }, { transform: `translate(${(W * 0.02).toFixed(1)}px,${(-W * 0.02 * tan).toFixed(1)}px)`, offset: b, easing: 'ease-in' }, { transform: `translate(${off}px,${(-off * tan).toFixed(1)}px)` }], opt),
gh.animate([{ transform: `translate(${-off * 1.25}px,${(off * 1.25 * tan).toFixed(1)}px)`, opacity: 0.3, easing: 'cubic-bezier(.15,.85,.3,1)' }, { transform: `translate(${(-W * 0.07).toFixed(1)}px,${(W * 0.07 * tan).toFixed(1)}px)`, opacity: 0.3, offset: Math.min(0.98, a * 1.5) }, { transform: `translate(${(-W * 0.03).toFixed(1)}px,${(W * 0.03 * tan).toFixed(1)}px)`, opacity: 0.22, offset: b, easing: 'ease-in' }, { transform: `translate(${off}px,${(-off * tan).toFixed(1)}px)`, opacity: 0 }], opt),
nm.animate([{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 0, transform: 'scale(1.5)', offset: a * 0.4 }, { opacity: 1, transform: 'scale(1)', offset: Math.min(0.98, a * 1.2) }, { opacity: 1, transform: 'scale(1)', offset: b }, { opacity: 0, transform: 'scale(1.04)' }], opt),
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