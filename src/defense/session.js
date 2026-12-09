import { DF128_CSS } from '@ns/src/ui/hud128.js';
import { stageN } from '@ns/src/ui/stage119.js';
import { BURST, DT, MAX_STACK, TEXT, upgradeOf } from '@ns/src/data/defense.js';
import { createGame, nearCount, spawnEnemy, step } from '@ns/src/defense/sim.js';
import { botInput } from '@ns/src/defense/bot.js';
import { loadAssets } from '@ns/src/defense/assets.js';
import { createRenderer } from '@ns/src/defense/render.js';
import { createAudio } from '@ns/src/defense/audio.js';
const ICONS = {
sword: '<path d="M5 19l3-1 10-10V5h-3L5 15zM14 6l4 4"/>', bolt: '<path d="M13 3L5 13h6l-1 8 8-11h-6z"/>', star: '<path d="M12 3l2.6 5.6 6 .7-4.500 4.100 1.300 6-5.400-3.100-5.400 3.100 1.300-6L3.400 9.300l6-.7z"/>',
arrow: '<path d="M4 12h15M13 6l6 6-6 6M4 7v10"/>', fork: '<path d="M12 21v-8M12 13L6 5M12 13l6-8M6 5h3M6 5v3M18 5h-3M18 5v3"/>', heart: '<path d="M12 20C6 15.800 3.500 12.700 3.500 9.500 3.500 7 5.400 5 7.800 5c1.600 0 3.100.9 4.200 2.500C13.100 5.900 14.600 5 16.200 5c2.400 0 4.300 2 4.300 4.500 0 3.200-2.500 6.300-8.500 10.500z"/>',
orb: '<circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', burst: '<path d="M4 8h9M4 12h13M4 16h9M17 8l3 4-3 4"/>', flame: '<path d="M12 21c-3.600 0-6-2.400-6-5.600 0-2.600 1.600-4.300 3-6.100.9 1.500 1.700 2.100 2.500 2.300-.3-3 1-5.500 3-7.600.3 3.300 3.500 5.900 3.500 10.500 0 3.900-2.600 6.500-6 6.500z"/>',
scope: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', blast: '<path d="M12 3l1.800 5.200L19 6l-2.200 5.200L22 13l-5.200 1.800L19 20l-5.200-2.200L12 23l-1.800-5.200L5 20l2.200-5.200L2 13l5.200-1.800L5 6l5.200 2.200z"/>',
ripple: '<circle cx="12" cy="12" r="2.500"/><circle cx="12" cy="12" r="6"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>', twin: '<path d="M5 6h7v4H8v8H5zM13 6h6v4h-3v8h-3z"/>', slash: '<path d="M4 20C8 10 13 6 20 4M9 20l11-11"/>',
lamp: '<path d="M9 4h6M10 4v2M14 4v2M8 6h8l1 9H7zM9 18h6M12 15v3"/>', duo: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.6-3 2.600-4.500 5-4.500s4.400 1.500 5 4.500M11 19c.6-3 2.600-4.500 5-4.500s4.400 1.500 5 4.500"/>', shield: '<path d="M12 3l7 3v5c0 4.400-2.800 8-7 10-4.200-2-7-5.600-7-10V6z"/>',
wall: '<path d="M3 6h18v12H3zM3 12h18M9 6v6M15 12v6M9 18v-6"/>', thorn: '<path d="M3 19h18M6 19l2-9 2 9M11 19l2-12 2 12M16 19l1.500-8L19 19"/>', grid: '<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/><path d="M12 9l-1.500 3h3L12 15"/>',
pause: '<path d="M8 5v14M16 5v14"/>', sound: '<path d="M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 10v4h3l5 4V6l-5 4zM16 9l5 6M21 9l-5 6"/>',
};
export const dfIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] ?? ''}</svg>`;
export const DF_ICONS = Object.keys(ICONS);
export const DEFENSE_CSS = `
.df{--df-sat:var(--sat,env(safe-area-inset-top,0px));--df-sab:var(--sab,env(safe-area-inset-bottom,0px));--df-g1:#F1DFB5;--df-g2:#B98D52;--df-g3:#8E6A39;--df-line:rgba(226,196,140,.9);--df-ink:#5E4E40;--df-ink2:#93806D;--df-panel:rgba(255,253,248,.9);--df-serif:"PG Serif","Noto Serif TC","Songti TC","PMingLiU",serif;--df-sans:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;
  position:absolute;inset:0;overflow:hidden;background:#5B5270;container-type:size;touch-action:none;font-family:var(--df-sans);color:var(--df-ink);-webkit-user-select:none;user-select:none}
.df *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;scrollbar-width:none}.df ::-webkit-scrollbar{display:none}
.df [hidden]{display:none!important}
.df canvas{position:absolute;inset:0;display:block}
.df button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}
.df-hud{position:absolute;inset:0;pointer-events:none}
.df-hud>*{position:absolute}
.df-top{left:0;right:0;top:0;padding:calc(var(--df-sat) + 8px) 12px 6px;display:flex;align-items:center;gap:8px;pointer-events:auto}
.df-stage{flex:1;min-width:0;text-shadow:0 1px 3px rgba(40,25,10,.7)}
.df-stage b{display:block;font-family:var(--df-serif);font-weight:700;font-size:clamp(13px,4.2cqw,18px);color:#FFF6DE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.df-stage small{display:inline-block;margin-top:2px;padding-top:2px;border-top:1px solid rgba(226,196,140,.7);font-size:clamp(11px,3.3cqw,14px);font-weight:700;color:#F1DFB5;font-variant-numeric:tabular-nums}
.df .df-bead{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-family:var(--df-serif);font-weight:700;font-size:14px;color:#F8DFAF;background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.22),rgba(25,29,38,.62) 58%);box-shadow:inset 0 0 0 1px #DABA81B8,inset 0 1.5px 2px rgba(255,255,255,.35),0 2px 8px rgba(10,8,20,.4);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}   /* 073：大廳同款珍珠玻璃珠 + 香檳金細線 */
.df-bead:active,.df-pill:active{transform:scale(.94)}
.df svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.df-bead svg{width:20px;height:20px;stroke-width:1.5}
.df-bars{left:12px;right:12px;top:calc(var(--df-sat) + 60px);display:flex;flex-direction:column;gap:5px}
.df-bars>div{display:flex;align-items:center;gap:8px;font-family:var(--df-serif);font-weight:700;font-size:12px;color:#FFF6DE;text-shadow:0 1px 3px rgba(20,10,5,.9)}
.df-bars span{flex:none;min-width:2.6em}
.df-bars em{flex:none;min-width:2.4em;text-align:right;font-style:normal;font-variant-numeric:tabular-nums}
.df-bars i{position:relative;flex:1;height:9px;border-radius:5px;background:rgba(20,14,30,.65);box-shadow:0 0 0 1px var(--df-line);overflow:hidden}
.df-bars b{display:block;height:100%;width:0;transition:width .12s linear}
.df-xp i{height:7px}.df-xp b{background:linear-gradient(90deg,#E3C283,#FFF1B8)}
.df-wall b{width:100%;background:#9BD88F}.df-wall.mid b{background:#E8B45A}.df-wall.low b{background:#E8635A}
.df-wall u{position:absolute;left:0;top:0;height:3px;width:0;background:#8CBEFF}
.df-wall.hit{animation:dfHit .3s ease-out}
@keyframes dfHit{20%{transform:translateX(-4px)}45%{transform:translateX(4px)}70%{transform:translateX(-2px)}}
.df-boss{color:#F3D9FF}.df-boss i{box-shadow:0 0 0 1px rgba(232,201,255,.6)}.df-boss b{width:100%;background:linear-gradient(90deg,#8E5BD0,#E8C9FF)}
.df-banner{left:0;right:0;top:30%;text-align:center;font-family:var(--df-serif);font-weight:700;font-size:clamp(26px,9cqw,44px);color:#FFF6DE;text-shadow:0 0 14px rgba(246,220,160,.9),0 2px 4px rgba(40,25,10,.8);opacity:0;letter-spacing:.12em}
.df-banner.on{animation:dfBanner 1.5s ease-out forwards}
@keyframes dfBanner{0%{opacity:0;transform:scale(1.25)}14%{opacity:1;transform:scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}
.df-edge{inset:0;box-shadow:inset 0 0 14cqw 3cqw rgba(220,50,40,.55);opacity:0;transition:opacity .25s}
.df-edge.on{opacity:1;animation:dfEdge 1s ease-in-out infinite}
@keyframes dfEdge{50%{opacity:.45}}
.df-warn{left:50%;top:calc(75% - 13cqw);transform:translateX(-50%);padding:.15em 1em;border-radius:99px;background:rgba(190,40,30,.82);color:#FFF1E8;font-family:var(--df-serif);font-weight:700;font-size:clamp(12px,3.6cqw,15px);letter-spacing:.2em;opacity:0;transition:opacity .2s;white-space:nowrap}
.df-warn.on{opacity:1;animation:dfEdge .7s ease-in-out infinite}
.df-cutin{left:0;right:0;top:36%;height:17cqh;overflow:visible;opacity:0;background:linear-gradient(90deg,rgba(30,20,40,0),rgba(30,20,40,.82) 18%,rgba(30,20,40,.82) 82%,rgba(30,20,40,0));transform:skewY(-4deg)}
.df-cutin img{position:absolute;left:6%;top:-62%;height:230%;transform:skewY(4deg);-webkit-mask-image:linear-gradient(90deg,transparent,#000 24%,#000 72%,transparent),linear-gradient(180deg,transparent,#000 14%,#000 64%,transparent 86%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 24%,#000 72%,transparent),linear-gradient(180deg,transparent,#000 14%,#000 64%,transparent 86%);mask-composite:intersect}
.df-cutin b{position:absolute;right:9%;top:50%;transform:translateY(-50%) skewY(4deg);font-family:var(--df-serif);font-size:clamp(28px,11cqw,52px);color:#FFF1B8;text-shadow:0 0 16px #F6DCA0;letter-spacing:.2em}
.df-cutin.on{animation:dfCutin 1s ease-out forwards}
@keyframes dfCutin{0%{opacity:0;clip-path:inset(-120% 100% -120% 0)}16%{opacity:1;clip-path:inset(-120% 0 -120% 0)}78%{opacity:1;clip-path:inset(-120% 0 -120% 0)}100%{opacity:0;clip-path:inset(-120% 0 -120% 100%)}}
.df-ult{right:8px;bottom:calc(25% + 10px);pointer-events:auto;width:clamp(56px,17cqw,72px);height:clamp(56px,17cqw,72px);border-radius:50%;background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.25),rgba(25,29,38,.66) 60%);box-shadow:inset 0 0 0 1.5px #DABA81,inset 0 2px 3px rgba(255,255,255,.35),0 3px 12px rgba(10,8,20,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:grid;place-items:center}
.df-ult i{position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(var(--df-g2) calc(var(--p,0) * 1%),rgba(255,255,255,.25) 0);-webkit-mask:radial-gradient(closest-side,transparent 86%,#000 88%);mask:radial-gradient(closest-side,transparent 86%,#000 88%)}
.df-ult span{font-family:var(--df-serif);font-weight:700;font-size:clamp(14px,4.4cqw,17px);color:#F8DFAF;letter-spacing:.08em;text-shadow:0 1px 3px rgba(10,6,20,.8)}
.df-ult.ready{background:radial-gradient(circle at 32% 26%,rgba(255,250,220,.5),rgba(120,84,30,.7) 62%);animation:dfReady 1s ease-in-out infinite}
.df-ult.ready::after{content:"";position:absolute;inset:-3px;border-radius:50%;background:conic-gradient(from var(--fa,0deg),transparent 0 60%,#FFF1C0 80%,transparent 92%);-webkit-mask:radial-gradient(closest-side,transparent 88%,#000 90%);mask:radial-gradient(closest-side,transparent 88%,#000 90%);animation:dfFlow 1.4s linear infinite}
@property --fa{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes dfFlow{to{--fa:360deg}}
.df-ult.ready span{color:#FFF6D8}
@keyframes dfReady{50%{box-shadow:0 0 0 1px var(--df-line),0 0 22px 6px rgba(246,220,160,.95)}}
.df-coach{left:50%;transform:translateX(-50%);max-width:84cqw;padding:.5em 1.1em;border-radius:99px;background:var(--df-panel);box-shadow:0 0 0 1px var(--df-line),0 0 18px rgba(246,220,160,.8);font-weight:700;font-size:clamp(13px,3.9cqw,16px);color:var(--df-ink);text-align:center;opacity:0;transition:opacity .25s;white-space:nowrap}
.df-coach.on{opacity:1}
.df-coach.drag{bottom:27%}.df-coach.burst{bottom:calc(25% + 14px + clamp(56px,17cqw,72px));left:auto;right:8px;transform:none}
.df-coach.drag::after{content:"";position:absolute;left:50%;top:calc(100% + 10px);width:34cqw;height:3px;margin-left:-17cqw;border-radius:2px;background:linear-gradient(90deg,transparent,#FFF6DE,transparent);animation:dfSwipe 1.4s ease-in-out infinite}
@keyframes dfSwipe{0%,100%{transform:translateX(-9cqw)}50%{transform:translateX(9cqw)}}
.df-veil{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;padding:calc(var(--df-sat) + 16px) 16px calc(var(--df-sab) + 16px);background:rgba(30,22,40,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);z-index:5}
.df-veil.show{display:flex}
.df-card{width:100%;max-width:420px;padding:22px 20px;border-radius:22px;background:var(--df-panel);box-shadow:0 0 0 1px var(--df-line),0 0 0 5px rgba(255,255,255,.35),0 10px 30px rgba(30,20,10,.4);text-align:center}
.df-card small{font-family:var(--df-serif);letter-spacing:.3em;font-size:11px;color:var(--df-ink2)}
.df-card h1,.df-card h2,.df-veil>h2{margin:6px 0 12px;font-family:var(--df-serif);font-weight:700;font-size:clamp(22px,7cqw,30px);color:var(--df-g3);letter-spacing:.06em}
.df-card ol{margin:0 0 18px;padding:0 0 0 1.4em;text-align:left;font-size:clamp(13px,3.9cqw,16px);line-height:1.65;font-weight:600}
.df-pill{min-height:48px;padding:0 2.2em;border-radius:99px;font-family:var(--df-serif);font-weight:700;font-size:18px;color:var(--df-g3);background:linear-gradient(180deg,#FFF6DE,#EBCF94);box-shadow:0 0 0 1px var(--df-line),0 0 16px rgba(246,220,160,.8),0 3px 8px rgba(40,25,10,.25)}
.df-card dl{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:0 0 14px}
.df-card dl div{padding:8px 4px;border-radius:12px;background:rgba(241,223,181,.3)}
.df-card dt{font-size:12px;font-weight:700;color:var(--df-ink2)}
.df-card dd{margin:2px 0 0;font-family:var(--df-serif);font-weight:700;font-size:20px;color:var(--df-ink);font-variant-numeric:tabular-nums}
.df-picked{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 16px;max-height:28cqh;overflow:auto}
.df-picked span{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:99px;background:#fff;box-shadow:0 0 0 1px var(--df-line);font-size:12px;font-weight:700}
.df-picked svg{width:14px;height:14px;color:var(--df-g2)}
.df-doors{justify-content:flex-end;padding-bottom:calc(var(--df-sab) + 4cqh);background:rgba(30,22,40,.7)}
.df-doors>h2{color:#FFF6DE;text-shadow:0 0 14px rgba(246,220,160,.9);margin-bottom:3cqh;text-align:center}
.df-doors .df-row{display:flex;gap:2.4cqw;width:100%;align-items:flex-end;justify-content:center}
.df-door{position:relative;flex:1;max-width:31cqw;min-height:44cqh;padding:9cqw 2cqw 3cqw;border-radius:16cqw 16cqw 3cqw 3cqw;background:linear-gradient(180deg,#FFFDF8,#EFE6D6);box-shadow:0 0 0 2px var(--df-g2),0 0 0 6px rgba(255,255,255,.35),0 8px 22px rgba(20,10,30,.5);display:flex;flex-direction:column;align-items:center;gap:1.6cqw;text-align:center;transform:translateY(120%);animation:dfRise .5s cubic-bezier(.2,.9,.3,1.1) forwards;animation-delay:calc(var(--i) * .11s)}
@keyframes dfRise{to{transform:translateY(0)}}
.df-door::before{content:"";position:absolute;inset:2.2cqw;border-radius:14cqw 14cqw 2cqw 2cqw;border:1px solid var(--df-line);pointer-events:none}
.df-door .ic{position:relative;z-index:1;width:15cqw;height:15cqw;border-radius:50%;display:grid;place-items:center;color:var(--df-g3);background:radial-gradient(circle at 34% 28%,#fff,#F6EEDC 60%,#E3C283);box-shadow:0 0 0 1px var(--df-line)}
.df-door svg{width:56%;height:56%}
.df-door b{position:relative;z-index:1;font-family:var(--df-serif);font-size:clamp(13px,4.1cqw,18px);color:var(--df-g3);line-height:1.25;padding:0 .2em}
.df-door p{position:relative;z-index:1;margin:0;font-size:clamp(12px,3.5cqw,15px);line-height:1.45;font-weight:600;color:var(--df-ink);background:rgba(241,223,181,.34);box-shadow:inset 0 0 0 1px rgba(226,196,140,.45);padding:.25em .3em;border-radius:6px}
.df-door .pips{position:relative;z-index:1;display:flex;gap:4px;margin-top:auto}
.df-door .pips i{width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 1px var(--df-g2);background:#fff}
.df-door .pips i.on{background:var(--df-g2)}
.df-door .pips i.new{background:#FFE9A8;box-shadow:0 0 0 1px var(--df-g2),0 0 8px #F6DCA0}
.df-door em{position:relative;z-index:1;font-style:normal;font-size:11px;font-weight:700;color:var(--df-ink2)}
.df-door.open{animation:dfOpen .65s ease-out forwards;z-index:2}
@keyframes dfOpen{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-3%) scale(1.06);box-shadow:0 0 0 2px var(--df-g2),0 0 40px 14px rgba(255,241,184,.95)}100%{transform:translateY(-6%) scale(1.1);box-shadow:0 0 0 2px var(--df-g2),0 0 90px 40px rgba(255,246,222,1);filter:brightness(1.5);opacity:0}}
.df-door.shut{animation:dfShut .4s ease-in forwards}
@keyframes dfShut{to{transform:translateY(120%);opacity:.3}}
@container (max-height:620px){.df-door{min-height:50cqh;padding-top:7cqw}.df-door .ic{width:12cqw;height:12cqw}.df-card{padding:16px 16px}.df-card ol{margin-bottom:12px}}
.df-ult.ready::after{}
@media (prefers-reduced-motion:reduce){.df-ult.ready::after{animation:none}.df-door{animation:none;transform:none}.df-door.open,.df-door.shut{animation:none;opacity:.4}.df-door.open{opacity:1;box-shadow:0 0 0 3px var(--df-g2),0 0 30px 8px rgba(255,241,184,.9)}.df-edge.on,.df-warn.on,.df-ult.ready,.df-wall.hit,.df-coach.drag::after{animation:none}.df-banner.on{animation:none;opacity:1}.df-cutin.on{animation:none;opacity:1}}
/* ---------- 076 丁：守線挑戰嘅面板同三選一強化卡改成大廳同款「深色煙玻璃 + 香檳金」（075 乙批漏咗）；介面顏色固定 ---------- */
.df{--df-panel:rgba(20,24,34,.86);--df-ink:#F5E9D0;--df-ink2:#CDBB98;--df-g3:#EDCF95;--df-line:rgba(218,186,129,.62)}
.df-coach{color:#F8E7C6;box-shadow:inset 0 0 0 1px rgba(218,186,129,.7),0 0 16px rgba(231,199,143,.35),0 4px 14px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.df-card{background:linear-gradient(180deg,rgba(255,240,210,.07),rgba(255,240,210,0) 46%),rgba(20,24,34,.88);box-shadow:inset 0 0 0 1px rgba(218,186,129,.62),0 10px 30px rgba(0,0,0,.5);color:#F5E9D0;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.df-card h1,.df-card h2,.df-veil>h2{background:linear-gradient(180deg,#FCECC8 10%,#D9B272 95%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.df-card dl div{background:rgba(16,20,29,.62);box-shadow:inset 0 0 0 1px rgba(218,186,129,.34)}
.df-pill{color:#F8E2AE;background:linear-gradient(180deg,rgba(255,236,190,.16),rgba(255,236,190,0) 55%),linear-gradient(150deg,#2b2a2c,#1b1f29);box-shadow:inset 0 0 0 1px #DABA81,0 0 14px rgba(231,199,143,.35),0 3px 8px rgba(0,0,0,.35)}
.df-picked span{background:rgba(16,20,29,.7);color:#F5E9D0;box-shadow:inset 0 0 0 1px rgba(218,186,129,.5)}
.df-picked svg{color:#EBCB8F}
.df-doors{background:rgba(9,11,18,.78)}
.df-doors>h2{color:#F8E7C6;text-shadow:0 0 14px rgba(231,199,143,.6)}
.df-door{background:linear-gradient(180deg,rgba(255,240,210,.09),rgba(255,240,210,0) 40%),linear-gradient(180deg,rgba(28,32,44,.94),rgba(16,19,28,.96));box-shadow:inset 0 0 0 1.5px #DABA81,0 0 0 4px rgba(218,186,129,.12),0 8px 22px rgba(0,0,0,.55)}
.df-door::before{border-color:rgba(218,186,129,.38)}
.df-door .ic{color:#F8DFAF;background:radial-gradient(circle at 34% 28%,rgba(255,236,200,.22),rgba(25,29,38,.85) 62%);box-shadow:inset 0 0 0 1px rgba(218,186,129,.7)}
.df-door b{background:linear-gradient(180deg,#FCECC8 10%,#D9B272 95%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.df-door p{color:#F5E9D0;background:rgba(10,13,20,.55);box-shadow:inset 0 0 0 1px rgba(218,186,129,.3)}
.df-door .pips i{background:rgba(16,20,29,.9);box-shadow:0 0 0 1px #DABA81}
.df-door .pips i.on{background:#DABA81}
.df-door .pips i.new{background:#F8E2AE;box-shadow:0 0 0 1px #DABA81,0 0 8px rgba(248,226,174,.8)}
.df-door em{color:#CDBB98}
`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
export function createDefenseSession(o) {
const root = o.root; root.classList.add('df');
if (!document.getElementById('df-css')) { const st = el('style'); st.id = 'df-css'; st.textContent = DEFENSE_CSS + DF128_CSS; document.head.append(st); }
const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const audio = createAudio({ volume: o.volume ?? (() => 1) }); audio.setMuted(!!o.muted);
const cv = el('canvas'); cv.setAttribute('aria-label', TEXT.wall);
const hud = el('div', 'df-hud', `
    <div class="df-top"><div class="df-stage"><b></b><small><span data-df="clock">0:00</span></small></div>
      <button class="df-bead" type="button" data-df="speed" aria-label="${TEXT.speed}">×1</button>${o.muteButton ? `<button class="df-bead" type="button" data-df="mute"></button>` : ''}<button class="df-bead" type="button" data-df="pause" aria-label="${TEXT.pause}">${dfIcon('pause')}</button></div>
    <div class="df-bars"><div class="df-row2"><div class="df-wall"><span>${TEXT.wall}</span><i><b></b><u></u></i><em></em></div><div class="df-wv"><span>${TEXT.waveCap}</span><b data-df="wave"></b></div></div><div class="df-xp"><span data-df="lv">Lv 1</span><i><b></b></i></div><div class="df-boss" hidden><span>${TEXT.boss}</span><i><b></b></i></div></div>
    <div class="df-banner" aria-live="polite"></div><div class="df-edge"></div><div class="df-warn">${TEXT.near}</div>
    <div class="df-cutin"><img alt=""><b>${TEXT.burst}</b></div><div class="df-coach"></div>
    <button class="df-ult" type="button" aria-label="${TEXT.burst}"><i></i><span>${TEXT.burst}</span></button>`);
hud.hidden = true;
const doors = el('div', 'df-veil df-doors', `<h2>${TEXT.pick}</h2><div class="df-row"></div>`); doors.hidden = true;
const pauseV = el('div', 'df-veil', `<div class="df-card"><h2>${TEXT.paused}</h2><button class="df-pill" type="button">${TEXT.resume}</button></div>`); pauseV.hidden = true;
root.append(cv, hud, doors, pauseV);
const $ = (k) => hud.querySelector(`[data-df="${k}"]`), Q = (sel) => hud.querySelector(sel);
const ult = Q('.df-ult'), coachEl = Q('.df-coach');
let assets = null, R = null, s = null, running = false, paused = false, still = 0, speed = 1, slowT = 0, acc = 0, last = 0, raf = 0, lastDraw = 0;
let auto = null, doorsOpen = false, picking = false, pointerX = null, wantBurst = false, opts = {}, coach = null, moved = 0, endTimer = 0;
const keys = new Set(), frames = [], drawMs = [];
let rigMode = 'baked';
const ready = loadAssets(o.assetsBase ?? 'assets/defense/', o.avatarOf ?? null).then((a) => { assets = a; R = createRenderer(cv, a, { reduced, anim: o.anim ?? (() => true), rigMode: () => rigMode }); if (a.cutin) Q('.df-cutin img').src = a.cutin.src; layout(); return a; });
function layout() {
if (!R || !root.clientWidth) return;
still = 0;
const sab = parseFloat(getComputedStyle(root).getPropertyValue('--df-sab')) || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0;
root.style.setProperty('--dfz', String(stageN(root.clientWidth, root.clientHeight)));
R.resize(root.clientWidth, root.clientHeight, sab, Math.min(2, globalThis.devicePixelRatio || 1));
const bars = Q('.df-bars'); if (bars) R.setTopSafe(bars.getBoundingClientRect().bottom - root.getBoundingClientRect().top + 8);
}
const onResize = () => layout(); addEventListener('resize', onResize);
const bannerQ = []; let bannerBusy = false;
function banner(text) {
bannerQ.push(text); if (bannerBusy) return;
const next = () => { const b = bannerQ.shift(); if (b === undefined) { bannerBusy = false; return; } bannerBusy = true; const e = Q('.df-banner'); e.textContent = b; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); setTimeout(next, reduced ? 900 : 1150); };
next();
}
const say = (cls, text) => { coachEl.className = `df-coach ${cls} on`; coachEl.textContent = text; }, hush = () => { coachEl.classList.remove('on'); };
function coachTick() {
if (!coach) return;
if (coach.drag) { if (moved > 0.22) { coach.drag = false; hush(); } else if (s.t > 0.4 && !coachEl.classList.contains('on')) say('drag', TEXT.coachDrag); }
else if (coach.burst && s.burst.charge >= BURST.need && s.burst.t <= 0 && !doorsOpen) { if (!coachEl.classList.contains('burst') || !coachEl.classList.contains('on')) say('burst', TEXT.coachBurst); }
if (!coach.drag && !coach.door && !coach.stageDone) { coach.stageDone = true; opts.onCoach?.('stage'); }
}
function showDoors(choices) {
doorsOpen = true; hush(); const row = doors.querySelector('.df-row'); row.replaceChildren();
doors.querySelector('h2').textContent = coach?.door ? TEXT.coachDoor : TEXT.pick;
choices.forEach((id, i) => {
const u = upgradeOf(id), lv = s.up[id] ?? 0, d = el('button', 'df-door'); d.type = 'button'; d.style.setProperty('--i', String(i)); d.dataset.door = id;
d.innerHTML = `<span class="ic">${dfIcon(u.icon)}</span><b>${u.name}</b><p>${u.text(lv + 1)}</p><span class="pips">${Array.from({ length: MAX_STACK }, (_, k) => `<i class="${k < lv ? 'on' : k === lv ? 'new' : ''}"></i>`).join('')}</span><em>${TEXT.lv(lv + 1)}</em>`;
d.addEventListener('click', () => pickDoor(i));
row.append(d);
});
doors.classList.add('show'); doors.hidden = false; audio.play('levelup');
}
function pickDoor(i) {
if (!doorsOpen || picking || !s.choices?.[i]) return; picking = true;
[...doors.querySelectorAll('.df-door')].forEach((d, k) => d.classList.add(k === i ? 'open' : 'shut'));
audio.play('door'); if (coach) coach.door = false;
setTimeout(() => { picking = false; doorsOpen = false; doors.classList.remove('show'); doors.hidden = true; if (s) feed(step(s, { pick: i })); }, reduced || auto ? 160 : 620);
}
function feed(state) {
const ev = state.events; if (!ev.length) return;
for (const name of R.onEvents(state, ev)) audio.play(name);
for (const e of ev) {
if (e.type === 'wave') { banner(e.boss ? TEXT.bossWave : e.last && state.waves > 1 ? TEXT.lastWave : TEXT.wave(e.n)); audio.play('wave'); }
else if (e.type === 'join') banner(TEXT.join(e.name));
else if (e.type === 'levelup') showDoors(e.choices);
else if (e.type === 'wallHit') { const w = Q('.df-wall'); w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit'); opts.onBuzz?.('hurt'); }
else if (e.type === 'burst') { if (!reduced) slowT = BURST.slowmo; const c = Q('.df-cutin'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); if (coach?.burst) { coach.burst = false; hush(); opts.onCoach?.('burst'); } opts.onBuzz?.('burst'); }
else if (e.type === 'won' || e.type === 'lost') { audio.play(e.type === 'won' ? 'win' : 'lose'); hush(); endTimer = setTimeout(() => { running = false; Q('.df-edge').classList.remove('on'); Q('.df-warn').classList.remove('on'); opts.onEnd?.(state); }, e.type === 'won' ? 1400 : 800); }
}
}
function paintHud() {
const t = Math.floor(s.t); $('clock').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
$('wave').textContent = s.endless ? String(s.wave.n) : `${Math.min(s.wave.n, s.waves)} / ${s.waves}`;
$('lv').textContent = TEXT.lv(s.level); Q('.df-xp b').style.width = `${Math.min(100, s.xp / s.need * 100)}%`;
const p = s.burst.t > 0 ? s.burst.t / BURST.time * 100 : s.burst.charge / BURST.need * 100; ult.querySelector('i').style.setProperty('--p', p.toFixed(1)); ult.classList.toggle('ready', s.burst.charge >= BURST.need && s.burst.t <= 0);
const wf = s.wall.hp / s.wall.max, wb = Q('.df-wall'); wb.querySelector('b').style.width = `${Math.max(0, wf * 100)}%`; wb.querySelector('u').style.width = `${Math.min(100, s.wall.shield / s.wall.max * 100)}%`; wb.classList.toggle('low', wf < 0.3); wb.classList.toggle('mid', wf >= 0.3 && wf < 0.6); wb.querySelector('em').textContent = `${Math.round(wf * 100)}%`;
const b = Q('.df-boss'); b.hidden = !s.boss; if (s.boss) b.querySelector('b').style.width = `${Math.max(0, s.boss.hp / s.boss.max * 100)}%`;
const playing = s.phase === 'play', low = R.low() > 0 && playing, near = playing ? nearCount(s) : 0;
Q('.df-edge').classList.toggle('on', low || (playing && R.hurt() > 0.5)); Q('.df-warn').classList.toggle('on', near >= 3);
if (low) audio.play('alarm');
}
const fieldX = (ev) => { const b = cv.getBoundingClientRect(); return (ev.clientX - b.left) / b.width; };
cv.addEventListener('pointerdown', (ev) => { audio.unlock(); pointerX = fieldX(ev); try { cv.setPointerCapture(ev.pointerId); } catch {  } });
cv.addEventListener('pointermove', (ev) => { if (pointerX !== null && (ev.buttons || ev.pointerType === 'touch')) pointerX = fieldX(ev); });
const release = () => { pointerX = null; }; cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
ult.addEventListener('click', () => { audio.unlock(); wantBurst = true; });
$('speed').addEventListener('click', () => { speed = speed >= 2 ? 1 : speed + 0.5; $('speed').textContent = `×${speed}`; audio.play('click'); });
const paintMute = () => { const m = $('mute'); if (!m) return; m.innerHTML = dfIcon(audio.muted() ? 'mute' : 'sound'); m.setAttribute('aria-label', audio.muted() ? TEXT.sound : TEXT.mute); };
paintMute(); $('mute')?.addEventListener('click', () => { audio.unlock(); audio.setMuted(!audio.muted()); paintMute(); });
const ownPause = (on) => { paused = on; pauseV.hidden = !on; pauseV.classList.toggle('show', on); };
$('pause').addEventListener('click', () => { if (!running || doorsOpen) return; if (o.onPauseRequest) o.onPauseRequest(); else ownPause(true); });
pauseV.querySelector('button').addEventListener('click', () => ownPause(false));
const onKeyDown = (ev) => { if (!running || root.hidden) return; keys.add(ev.key); if (ev.key === ' ' && !ev.target.closest?.('button')) { wantBurst = true; ev.preventDefault(); } if (doorsOpen && ['1', '2', '3'].includes(ev.key)) pickDoor(Number(ev.key) - 1); };
const onKeyUp = (ev) => keys.delete(ev.key);
addEventListener('keydown', onKeyDown); addEventListener('keyup', onKeyUp);
function input() {
if (auto) return botInput(s, auto);
let x = pointerX;
if (x === null && (keys.has('ArrowLeft') || keys.has('ArrowRight') || keys.has('a') || keys.has('d'))) x = s.lead.x + ((keys.has('ArrowRight') || keys.has('d')) ? 0.2 : -0.2);
const b = wantBurst; wantBurst = false;
return { x, burst: b };
}
function frame(now) {
raf = requestAnimationFrame(frame);
const cap = o.fpsCap?.() ?? 0; if (cap > 0 && cap < 50 && now - lastDraw < 1000 / cap - 2) return;
const real = Math.min(0.05, (now - last) / 1000 || 0); last = now; lastDraw = now;
frames.push(real * 1000); if (frames.length > 180) frames.shift();
if (!s || !R || root.hidden) return;
if (running && !paused) {
if (s.phase === 'levelup') { if (auto && doorsOpen && !picking) pickDoor(botInput(s, auto).pick); }
else {
const slow = slowT > 0 ? BURST.slowScale : 1; slowT = Math.max(0, slowT - real);
acc += real * speed * slow; let n = 0; const x0 = s.lead.x;
while (acc >= DT && n++ < 12 && s.phase === 'play') { acc -= DT; feed(step(s, input())); }
if (n >= 12) acc = 0;
moved += Math.abs(s.lead.x - x0); coachTick();
}
paintHud();
}
if (paused) { if (still) return; still = 1; } else still = 0;
const d0 = performance.now();
R.draw(s, running && !paused && s.phase !== 'levelup' ? real * speed * (slowT > 0 ? BURST.slowScale : 1) : paused ? 0 : real * 0.25);
drawMs.push(performance.now() - d0); if (drawMs.length > 240) drawMs.shift();
}
async function start(cfg = {}, op = {}) {
await ready;
clearTimeout(endTimer); opts = op; auto = op.auto ?? null;
s = createGame(op.seed || (Date.now() % 100000) + 1, cfg);
running = true; paused = false; acc = 0; slowT = 0; doorsOpen = false; picking = false; pointerX = null; wantBurst = false; bannerQ.length = 0; moved = 0; keys.clear();
coach = op.coach && (op.coach.drag || op.coach.door || op.coach.burst) ? { ...op.coach } : null; hush();
doors.classList.remove('show'); doors.hidden = true; ownPause(false);
Q('.df-stage b').textContent = op.title ?? TEXT.stage; hud.hidden = false; root.hidden = false;
layout(); audio.unlock(); audio.refresh(); feed(s); paintHud();
if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
return s;
}
async function idle(cfg = {}) { await ready; s = createGame(1, cfg); s.phase = 'idle'; running = false; root.hidden = false; layout(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
return {
ready, start, idle, audio,
pause() { paused = true; }, resume() { paused = false; last = performance.now(); audio.refresh(); },
stop() { running = false; clearTimeout(endTimer); cancelAnimationFrame(raf); raf = 0; hud.hidden = true; doors.hidden = true; doors.classList.remove('show'); ownPause(false); hush(); },
destroy() { this.stop(); removeEventListener('resize', onResize); removeEventListener('keydown', onKeyDown); removeEventListener('keyup', onKeyUp); },
layout, burst() { wantBurst = true; },
playing: () => running && !!s && (s.phase === 'play' || s.phase === 'levelup'), paused: () => paused, doorsOpen: () => doorsOpen,
state: () => s, setAuto: (p) => { auto = p || null; }, setSpeed: (v) => { speed = v; $('speed').textContent = `×${v}`; }, pick: (i) => pickDoor(i),
perf: () => { const a = frames.slice(-120), d = drawMs.slice(-120); return { avg: a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), worst: Math.max(0, ...a), draw: +(d.reduce((x, y) => x + y, 0) / Math.max(1, d.length)).toFixed(2), drawWorst: +Math.max(0, ...d).toFixed(2), enemies: s?.enemies.length ?? 0, fx: R?.counts() }; },
rigs: () => R?.rigs(), setRigMode: (m) => { rigMode = m; drawMs.length = 0; frames.length = 0; },
stress: (n = 150, type = null) => { for (let i = 0; i < n; i++) spawnEnemy(s, type === 'mix' ? ['walker', 'runner', 'armor', 'bomber'][i % 4] : type ?? ['walker', 'runner', 'armor'][i % 3], 0.2 + Math.random() * 0.6, Math.random() * 0.9); return s.enemies.length; },
placeholders: () => assets?.placeholders ?? [], coach: () => (coachEl.classList.contains('on') ? coachEl.textContent : ''),
};
}

//# sourceURL=src/defense/session.js