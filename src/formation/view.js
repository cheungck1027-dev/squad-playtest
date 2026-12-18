import { FM128_CSS } from '@ns/src/ui/hud128.js';
import { BATTLE_BODY, BG_GRADE, CHIBI_FX, BOARD, GROUND_SHADOW, ENERGY, FIXED, FORM_ENEMIES, FORM_HEROES, FORM_TEXT as T } from '@ns/src/data/formation.js';
import { createChibi } from '@ns/src/formation/chibi.js';
import { tintOf } from '@ns/src/formation/tint.js';
import { ELEMENTS } from '@ns/src/data/elements.js';
import { GLYPH_D, charBadge, charEdge, elemBadge, stageElemLine } from '@ns/src/meta/elements-ui.js';
import { weakTo } from '@ns/src/data/elements.js';
import { stageN } from '@ns/src/ui/stage119.js';
import { FORM97 } from '@ns/src/data/form97.js';
import { enemyCard, enemyInfo } from '@ns/src/meta/enemy97.js';
import { STATUS_MAX, STATUS_SIZE, statusIcon, statusOf } from '@ns/src/formation/status-icons.js';
import { bonuses, castUlt, createBattle, isRanged, posOf, recommend, runToEnd, setFocus, step, timeLeft, turnLimit, turnOf, unitOf, forecast } from '@ns/src/formation/rules.js';
import { loadAssets } from '@ns/src/defense/assets.js';
import { drawPose, loadRig } from '@ns/src/defense/rig.js';
import { createUnitAnim } from '@ns/src/formation/anim.js';
import { NUM, createFx } from '@ns/src/formation/fx.js';
import { CHAIN_HOLD, chainHud } from '@ns/src/formation/chain-hud.js';
import { icon } from '@ns/src/ui/icons.js';
import { ENEMY_FX, ULT_FX } from '@ns/src/formation/ults.js';
import { lookOf } from '@ns/src/data/weapon-look.js';
import { drawCast, drawShot } from '@ns/src/ui/weapon-fx.js';
import { MELEE, createShow } from '@ns/src/formation/show.js';
import { CHIBI_ANCHORS, RANGED_ANCHOR } from '@ns/src/data/chibi-anchors.js';
import { chibiNorm, chibiTop, CHIBI_BAR_GAP } from '@ns/src/data/chibi-size.js';
import { LIGHT_BUDGET } from '@ns/src/formation/show-fx.js';
import { formatCount } from '@ns/src/core/format.js';
import { dlg98Css, dlg98Row } from '@ns/src/ui/dialog98.js';
import { CAM, HIT133, HIT159, KILL133, MOVE133, NUM133 } from '@ns/src/formation/feel.js';
import { BODY_W, FIELD, LAYOUT, camFit as layCamFit, nearest, place as layPlace, solve as laySolve } from '@ns/src/formation/layout.js';
import { AUTO_LOW, BAR133, anchorAt, aimOf, barK, barParts, capHit, createFpsGuard, cutinPlan, strikePath, lagStep } from '@ns/src/formation/hud133.js';
import { createCall } from '@ns/src/formation/call159.js';
import { warmGpu } from '@ns/src/formation/warm163.js';
import { artOf as artOf157, artFace as artFace157, hasArt as hasArt157 } from '@ns/src/data/art157.js';
import { createCutin } from '@ns/src/formation/cutin137.js';
export const FORM_CSS = `
.fm{--fm-sat:var(--sat,env(safe-area-inset-top,0px));--fm-sab:var(--sab,env(safe-area-inset-bottom,0px));--fm-line:rgba(226,196,140,.9);--fm-ink:#5E4E40;--fm-serif:"PG Serif","Noto Serif TC","Songti TC",serif;--fm-sans:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;
  position:absolute;inset:0;overflow:hidden;background:#2E2840;container-type:size;touch-action:none;font-family:var(--fm-sans);color:#FFF6DE;-webkit-user-select:none;user-select:none}
.fm *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;scrollbar-width:none}
.fm canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.fm-top{position:absolute;left:0;right:0;top:0;padding:calc(var(--fm-sat) + 8px) 10px 6px;display:flex;align-items:center;gap:6px}
.fm-title{flex:1;min-width:0;font-family:var(--fm-serif);font-weight:700;line-height:1.15;text-shadow:0 1px 4px rgba(20,10,5,.9)}
.fm-title b{display:inline-block;font-size:clamp(16px,4.6cqw,20px);color:#FFF6DE;padding-bottom:2px;border-bottom:1px solid rgba(226,196,140,.75)}.fm-title small{display:block;font-size:12px;color:#F1DFB5;margin-top:2px}
.fm-clock{position:absolute;left:50%;top:calc(var(--fm-sat) + 6px);transform:translateX(-50%);min-width:76px;padding:2px 14px;border-radius:99px;background:rgba(24,18,36,.62);box-shadow:inset 0 0 0 1px var(--fm-line);font:700 clamp(20px,6.2cqw,27px)/1.3 var(--fm-serif);letter-spacing:.04em;text-align:center;font-variant-numeric:tabular-nums lining-nums;color:#FFF1C8;text-shadow:0 1px 3px #000;background:rgba(12,15,22,.78);box-shadow:inset 0 0 0 1px rgba(201,168,106,.6),inset 0 0 0 3px rgba(12,15,22,.78),inset 0 0 0 4px rgba(201,168,106,.2)}   /* 090 丁：襯線倒數 */
.fm-clock.low{color:#FF9C8A}
.fm-wdmg{position:absolute;left:10px;top:calc(var(--fm-sat) + 92px);padding:4px 10px;border-radius:10px;background:rgba(24,18,36,.62);box-shadow:inset 0 0 0 1px var(--fm-line);font:800 18px/1.15 var(--fm-sans);color:#FFE7A8;text-align:left;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000}
.fm-wdmg small{display:block;font:600 11px var(--fm-serif);color:#F2D8C0}
.fm-btn{flex:none;min-width:44px;height:44px;padding:0 12px;border:0;border-radius:99px;display:inline-grid;place-items:center;font:700 14px var(--fm-serif);color:#F8DFAF;background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.2),rgba(25,29,38,.62) 60%);box-shadow:inset 0 0 0 1px #DABA81B8,inset 0 1.5px 2px rgba(255,255,255,.3),0 2px 8px rgba(10,8,20,.4);background-color:rgba(14,12,22,.72);text-shadow:0 1px 2px rgba(10,6,20,.7)}   /* 073：大廳同款珍珠玻璃珠 */
.fm-top .fm-btn{width:44px;padding:0;border-radius:50%;font-size:13px}
.fm-btn svg{width:20px;height:20px;stroke-width:1.5}
.fm-btn.on{color:#FFF6D8;background:radial-gradient(circle at 32% 26%,rgba(255,250,220,.45),rgba(120,84,30,.68) 62%);box-shadow:inset 0 0 0 1.5px #F1DFB5,0 0 12px rgba(244,222,170,.75)}
.fm-btn.pri{position:relative;overflow:hidden;font-size:16px}   /* 075：同大廳一樣嘅深色玻璃 + 金邊 + 金字，金色流光 */
@keyframes fmFlow{0%{background-position:130% 0}60%,100%{background-position:-130% 0}}
.fm-btn[hidden],.fm [hidden]{display:none!important}
.fm-deploy{position:absolute;left:0;right:0;bottom:0;padding:6px 10px calc(var(--fm-sab) + 8px);display:flex;flex-direction:column;gap:5px;background:linear-gradient(180deg,rgba(28,20,40,0),rgba(28,20,40,.82) 16%,rgba(28,20,40,.92))}
.fm-info{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700}
.fm-info b{font:700 14px var(--fm-serif);color:#FFE9A8}
.fm-info .grow{flex:1;min-width:0}
.fm-info em{font-style:normal;color:#FFD9A0}
.fm-info em.ok{color:#9FE6B8}.fm-info em.low{color:#FF9C8A}
.fm-elem{margin:0 0 6px;padding:4px 10px;border-radius:8px;background:rgba(14,16,22,.78);box-shadow:inset 0 0 0 1px rgba(229,200,139,.4);font:700 11.5px/1.5 var(--font,sans-serif);color:#F5EFE6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fm-elem .el92{margin:0 2px}
.fm-bench button{position:relative}.fm-av .el92.tl{left:3px;top:3px}
.fm-bonus{display:flex;flex-wrap:wrap;gap:2px 8px;min-height:14px;font-size:10.5px;line-height:1.3;font-weight:700;color:#FFE2A0}
.fm-hint{display:none;margin-top:1px;font:700 10.5px var(--fm-sans);color:#FFE2A0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fm-hint.on{display:block}
.fm-mo{margin:0 0 4px;font:700 11.5px/1.3 var(--fm-sans);color:#F2D58A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px rgba(20,10,5,.9)}.fm-mo[hidden]{display:none}
.fm-badgetip{display:none;padding:5px 10px;border-radius:8px;font:700 11.5px/1.4 var(--fm-sans);color:#FFF3D0;background:rgba(24,18,36,.88);box-shadow:inset 0 0 0 1px rgba(241,213,142,.6)}.fm-badgetip.on{display:block}
.fm-bonus.badges{flex-wrap:nowrap;gap:6px;overflow-x:auto;min-height:24px}
.fm-badge{flex:none;height:24px;padding:0 10px;border:0;border-radius:99px;display:inline-flex;align-items:center;gap:4px;font:700 11px var(--fm-sans);color:#FFE9C4;background:rgba(24,18,36,.62);box-shadow:inset 0 0 0 1px rgba(226,196,140,.45);opacity:.4;pointer-events:auto}
.fm-badge.on{opacity:1;color:#FFF3D0;box-shadow:inset 0 0 0 1.5px #F1D58E,0 0 10px rgba(241,213,142,.45)}
.fm-badge b{font-weight:900;color:#FFD56A}
   /* 085：設計系統：唯一主按鈕用珍珠白金 */
.fm-bonus.none{color:rgba(255,246,222,.55)}
.fm-bench{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 4px}
.fm-bench button{position:relative;flex:none;width:min(11cqw,44px);border:0;padding:0;border-radius:12px;background:rgba(255,253,248,.12);box-shadow:inset 0 0 0 1.5px var(--fm-line);overflow:hidden;touch-action:none}
.fm-bench button img{display:block;width:100%;aspect-ratio:1;object-fit:cover;object-position:50% 18%;pointer-events:none}
.fm-bench button small{display:block;padding:1px 0 2px;font:700 11px var(--fm-sans);color:#FFF6DE;background:rgba(20,14,30,.6)}
.fm-bench button.on{background:rgba(255,253,248,.04)}.fm-bench button.on>img,.fm-bench button.on>small,.fm-bench button.on>.el92{opacity:.32}   /* 093 甲3：只有頭像變暗，克制箭頭另一層唔跟住暗 */
.fm-acts{display:flex;gap:6px}.fm-acts .fm-btn{flex:1}.fm-acts .pri{flex:1.6}
.fm-ghost{position:absolute;z-index:9;pointer-events:none;opacity:.95;border:0;outline:0;box-shadow:none;background:none;filter:drop-shadow(0 6px 8px rgba(10,5,20,.45))}
.fm-ghost canvas{display:block;width:100%;height:100%;margin:0;border:0;outline:0;box-shadow:none;background:transparent}
.fm-hud{position:absolute;left:0;right:0;bottom:0;padding:4px 8px calc(var(--fm-sab) + 10px);display:flex;flex-direction:column;gap:6px;background:linear-gradient(180deg,rgba(28,20,40,0),rgba(28,20,40,.7) 30%)}
.fm-bars{display:flex;gap:10px;align-items:center;font:700 11px var(--fm-sans)}
.fm > .fm-bars{position:absolute;left:17%;right:17%;top:calc(var(--fm-sat) + 55px);gap:14px;z-index:3;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M6 .8 11.2 6 6 11.2.8 6z' fill='%2312151C' stroke='%23E2C78C' stroke-width='1.2'/%3E%3C/svg%3E") center/11px 11px no-repeat}.fm > .fm-bars div{height:6px;border-radius:1px;box-shadow:inset 0 0 0 1px rgba(201,168,106,.55);background:rgba(8,10,16,.72)}   /* 090 丁：總血條 y≈58，菱形兩端、中間菱形分綠紅 */
.fm > .fm-bars::before,.fm > .fm-bars::after{content:"";position:absolute;top:50%;width:7px;height:7px;margin-top:-3.5px;background:#12151C;box-shadow:inset 0 0 0 1.2px #E2C78C;transform:rotate(45deg)}.fm > .fm-bars::before{left:-9px}.fm > .fm-bars::after{right:-9px}
.fm > .fm-bars div::after{border-radius:0}   /* 085：雙方總血條搬到倒數計時下面 */
.fm-bars div{flex:1;height:10px;border-radius:6px;background:rgba(0,0,0,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);overflow:hidden}
.fm-bars div::after{content:"";display:block;height:100%;width:var(--h,100%);transition:width .2s}
.fm-bars .me::after{background:linear-gradient(90deg,#5FCB6E,#B8F08A)}.fm-bars .foe::after{background:linear-gradient(270deg,#E0564A,#FF9E7A);margin-left:auto}
.fm-ults{display:flex;justify-content:center;gap:6px;padding-top:4px}
.fm-av{--rc:197,140,255;position:relative;flex:none;width:min(17.5cqw,70px);aspect-ratio:3/4;border:0;padding:0;border-radius:9px;overflow:hidden;background:#2A2238;box-shadow:inset 0 0 0 2px rgb(var(--rc)),0 3px 8px rgba(10,5,20,.55);transition:transform .14s ease-out}
.fm-av.ssr{--rc:246,213,122}.fm-av.r{--rc:126,167,216}   /* 2.79.24（156 二 1）：戰鬥頁頭像框同用全站稀有度色階 */
.fm-av img{position:absolute;left:2px;top:2px;width:calc(100% - 4px);height:calc(100% - 13px);border-radius:7px 7px 0 0;object-fit:cover;object-position:50% 14%;pointer-events:none}
.fm-av s{position:absolute;left:2px;right:2px;bottom:8px;height:3px;background:rgba(0,0,0,.65);text-decoration:none}
.fm-av s::after{content:"";position:absolute;inset:0;width:var(--h,100%);background:#8BE08B}
.fm-av i{position:absolute;left:2px;right:2px;bottom:2px;height:6px;border-radius:0 0 7px 7px;background:rgba(0,0,0,.7);overflow:hidden}
.fm-av i::after{content:"";position:absolute;inset:0;width:var(--e,0%);background:linear-gradient(90deg,#5FD0FF,#FFE9A8)}
.fm-av em{display:none;position:absolute;left:0;right:0;bottom:0;height:14px;font:900 10px/14px var(--fm-serif);font-style:normal;letter-spacing:.3em;text-indent:.3em;text-align:center;color:#FFE9A8;background:linear-gradient(180deg,rgba(40,26,8,.9),rgba(20,12,4,.96));text-shadow:0 0 4px rgba(246,160,0,.9);z-index:1}
.fm-av.full{transform:translateY(-8px)}
.fm .fm-av.full{overflow:visible;box-shadow:inset 0 0 0 2px #FFE28A,0 3px 8px rgba(10,5,20,.55)}
.fm-av.full::before{content:"";position:absolute;left:-20%;right:-20%;top:-15%;bottom:-15%;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2098%20121%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3Cfilter%20id%3D%22b%22%20x%3D%22-50%25%22%20y%3D%22-50%25%22%20width%3D%22200%25%22%20height%3D%22200%25%22%3E%3CfeGaussianBlur%20stdDeviation%3D%225%22/%3E%3C/filter%3E%3Cmask%20id%3D%22m%22%3E%3Crect%20width%3D%2298%22%20height%3D%22121%22%20fill%3D%22%23fff%22/%3E%3Crect%20x%3D%2214%22%20y%3D%2214%22%20width%3D%2270%22%20height%3D%2293%22%20rx%3D%229%22%20fill%3D%22%23000%22/%3E%3C/mask%3E%3C/defs%3E%3Crect%20x%3D%2214%22%20y%3D%2214%22%20width%3D%2270%22%20height%3D%2293%22%20rx%3D%229%22%20fill%3D%22none%22%20stroke%3D%22rgba%28255%2C216%2C120%2C.75%29%22%20stroke-width%3D%2210%22%20filter%3D%22url%28%23b%29%22%20mask%3D%22url%28%23m%29%22/%3E%3C/svg%3E") center/100% 100% no-repeat;pointer-events:none;z-index:-1}   /* 091 己2：預先畫好嘅外發光（等效 0 0 14px rgba(255,216,120,.75)），一張圖，唔係即時陰影 */
.fm-av.full em{display:block;border-radius:0 0 9px 9px}.fm-av.full s{bottom:15px}.fm-av.full i{display:none}
.fm-av.full::after{content:"";position:absolute;inset:0;border-radius:9px;padding:2px;background:linear-gradient(110deg,#8A6A2E,#FFE7A0 16%,#C9A86A 33%,#8A6A2E 50%,#FFE7A0 66%,#C9A86A 83%,#8A6A2E);background-size:200% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:fmFlow 1.2s linear infinite;pointer-events:none;z-index:2}   /* 090 丁：流動金框 = 預先畫好嘅漸層平移（1.2 秒一圈，冇模糊） */
@keyframes fmFlow{0%{background-position:0% 0}100%{background-position:-200% 0}}
.fm-av.pop{animation:fmPop .28s ease-out}
.fm-av.dead{filter:grayscale(1) brightness(.45)}
@keyframes fmPop{40%{transform:scale(1.14) translateY(-6px)}}
.fm-boss{position:absolute;left:12%;right:12%;top:calc(var(--fm-sat) + 66px);text-align:center;font:700 12px var(--fm-serif);color:#FFD9D0;text-shadow:0 1px 3px #000}
.fm-boss div{height:9px;margin-top:2px;border-radius:5px;background:rgba(0,0,0,.6);box-shadow:inset 0 0 0 1px rgba(255,160,150,.5);overflow:hidden}
.fm-boss div::after{content:"";display:block;height:100%;width:var(--h,100%);background:linear-gradient(90deg,#B4202A,#FF6A5A);transition:width .2s}
.fm-word{position:absolute;left:0;right:0;top:30%;display:flex;justify-content:center;pointer-events:none;opacity:0;z-index:5}
.fm-word b{font:900 clamp(72px,27cqw,120px)/1 var(--fm-serif);letter-spacing:.06em;background:linear-gradient(180deg,#FFF8DA,#FFD56A 55%,#C98A22);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px rgba(40,18,8,.85);filter:drop-shadow(0 0 18px rgba(255,214,120,.9)) drop-shadow(3px 4px 0 rgba(30,12,8,.8));transform:skewX(-6deg)}
.fm-word.lose b{background:linear-gradient(180deg,#E8E4F0,#9A90B4 55%,#4A4060);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 14px rgba(120,100,170,.8)) drop-shadow(3px 4px 0 rgba(10,6,20,.8))}
.fm-word img{display:none}.fm-word i{display:none;width:min(74cqw,330px);aspect-ratio:var(--ar,2.15);background:linear-gradient(180deg,#FFFBE6,#FFD66E 50%,#D48C1E);-webkit-mask:var(--wm) center/contain no-repeat;mask:var(--wm) center/contain no-repeat}
.fm-word.pic b{display:none}.fm-word.pic i{display:block}.fm-word.pic{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 16px rgba(255,214,120,.95)) drop-shadow(3px 4px 0 rgba(30,12,8,.75))}
.fm-word.lose.pic i{background:linear-gradient(180deg,#E6E4F2,#9E98BC 55%,#5A5478)}.fm-word.lose.pic{filter:drop-shadow(0 0 10px rgba(120,110,170,.8))}
.fm-word.lose.on{animation:fmWordLose 1.6s ease-out forwards}
@keyframes fmWordLose{0%{opacity:0;transform:translateY(-8px)}60%{opacity:1}100%{opacity:1;transform:none}}
.fm-word.on{animation:fmWord 1.4s cubic-bezier(.2,1.4,.4,1) forwards}
.fm .fm-word.hunt b{font-size:clamp(52px,17cqw,86px);letter-spacing:.1em}
.fm.fm .fm-word.hunt.on,.fm.fm-showon .fm-word.hunt.on{animation:fmHunt .32s cubic-bezier(.2,1.3,.4,1) forwards}
@keyframes fmHunt{from{opacity:0;transform:scale(1.7)}to{opacity:1;transform:scale(1)}}
@keyframes fmWord{0%{opacity:0;transform:scale(2.2)}16%{opacity:1;transform:scale(.94)}26%{transform:scale(1)}100%{opacity:1;transform:scale(1.04)}}
.fm-log{position:absolute;right:6px;top:calc(var(--fm-sat) + 100px);width:min(46cqw,190px);display:flex;flex-direction:column;align-items:flex-end;gap:3px;pointer-events:none}
.fm-log button{pointer-events:auto;height:26px;padding:0 10px;font:700 11px var(--fm-sans)}
.fm-log p{margin:0;height:22px;max-width:100%;padding:0 8px;border-radius:8px;background:rgba(24,18,36,.55);font:700 11.5px/22px var(--fm-sans);color:#FFF1D8;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.65}
.fm-log.hide p{display:none}.fm-log.hide button{opacity:.8}
.fm-banner.chainb{top:40%;z-index:7;font-size:clamp(30px,10cqw,42px);letter-spacing:.14em;color:#FFE9A8;text-shadow:0 0 16px rgba(255,170,60,.95),0 2px 4px #000}
.fm-chain{position:absolute;left:50%;top:calc(var(--fm-sat) + 80px);transform:translateX(-50%);z-index:7;display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none;opacity:0;transition:opacity .15s}
.fm-chain.on{opacity:1}
.fm-chain b{font:900 18px var(--fm-serif);letter-spacing:.16em;color:#FFE9A8;text-shadow:0 0 8px rgba(255,190,80,.85),0 1px 2px #000}
.fm-chain i{display:block;width:96px;height:3px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}
.fm-chain i::after{content:"";display:block;height:100%;width:var(--w,100%);background:linear-gradient(90deg,#FFD56A,#FF8C1A)}
.fm-chainon .fm-av.full::after{animation-duration:.6s}
.fm-stip{position:absolute;z-index:9;transform:translate(-50%,-100%);padding:3px 8px;border-radius:4px;white-space:nowrap;font:700 12px var(--fm-sans,sans-serif);color:#FFF5DC;background:rgba(12,14,22,.9);box-shadow:inset 0 0 0 1px rgba(229,200,139,.6);pointer-events:none}
.fm-stip[hidden]{display:none}
.fm-chainbar{position:absolute;right:0;bottom:calc(var(--fm-sab) + min(23.4cqw,94px) + 30px);z-index:7;display:flex;flex-direction:column;align-items:flex-end;gap:5px;padding:7px 12px 7px 44px;text-align:right;white-space:nowrap;background:linear-gradient(270deg,rgba(10,12,20,.78),rgba(10,12,20,.55) 62%,rgba(10,12,20,0));pointer-events:none;opacity:0;transition:opacity .18s ease-out}   /* 092 甲6：淡出 180 毫秒；090 丁：右下兩行、右對齊、細金線分隔；只喺連攜窗口內顯示 */
.fm-chainbar b{position:relative;padding-bottom:5px;font:900 15px/1.1 var(--fm-serif);letter-spacing:.08em;color:#F6DC9C;text-shadow:0 1px 2px rgba(0,0,0,.8)}
.fm-chainbar b::after{content:"";position:absolute;right:0;bottom:0;width:calc(100% + 18px);height:1px;background:linear-gradient(270deg,#E8CB86,rgba(201,168,106,.6) 70%,rgba(201,168,106,0))}
.fm-chainbar small{font:700 12.5px/1.1 var(--fm-sans);letter-spacing:.04em;color:#EDE3CC;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px rgba(0,0,0,.8)}
.fm-chainbar.on{opacity:1;transition-duration:.12s}.fm-chainbar.bump b{animation:fmCbump .32s ease-out}
@keyframes fmCbump{0%{transform:scale(1.25);color:#FFF6DA}100%{transform:none}}
.fm-banner{position:absolute;left:0;right:0;top:24%;text-align:center;font:700 clamp(24px,8cqw,36px) var(--fm-serif);color:#FFF6DE;text-shadow:0 0 14px rgba(246,220,160,.9),0 2px 4px #000;opacity:0;pointer-events:none}
.fm-banner.on{animation:fmBan 1.1s ease-out forwards}
@keyframes fmBan{0%{opacity:0;transform:scale(1.3)}20%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0}}
.fm-banner.stay{animation:none;opacity:1}
.fm-load{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(circle at 50% 42%,#1d2230,#0b0d14 72%);color:#F8E7C6;font:600 clamp(14px,4.2cqw,18px)/1.4 var(--fm-serif,serif);letter-spacing:.12em}
.fm-load[hidden]{display:none}
.fm.fm-fadein::after{content:"";position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at 50% 45%,rgba(60,44,20,.85),#07080c 75%);animation:fmFadeIn .18s ease-out forwards}
@keyframes fmFadeIn{to{opacity:0}}
.fm-pz{position:absolute;inset:0;z-index:11;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(6,8,14,.74);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.fm-pz[hidden]{display:none}
.fm-pzbox{width:min(100%,330px);display:flex;flex-direction:column;gap:12px;padding:20px 18px;border-radius:12px;color:#F5E9D0;background:linear-gradient(150deg,rgba(39,40,50,.97),rgba(23,29,37,.97));box-shadow:inset 0 0 0 1px #E7C78F,0 12px 40px rgba(0,0,0,.5)}
.fm-pzbox h3{margin:0;text-align:center;font:600 clamp(20px,6cqw,26px) var(--fm-serif);letter-spacing:.12em;background:linear-gradient(180deg,#FCECC8,#D9B272);-webkit-background-clip:text;background-clip:text;color:transparent}
.fm-pzbox p{margin:0;text-align:center;font-size:14px;line-height:1.6;color:#DCCBAA}
.fm-pzbox p:empty{display:none}
.fm-pzacts{display:flex;flex-direction:column;gap:8px}
.fm-pzacts.row{flex-direction:row}.fm-pzacts.row .fm-btn{flex:1}
.fm-pzacts .fm-btn{width:100%;height:46px;font-size:15px;letter-spacing:.1em;border-radius:99px}
.fm-load i{width:44px;height:44px;border-radius:50%;border:2px solid rgba(231,199,143,.25);border-top-color:#E7C78F;animation:fmSpin .9s linear infinite}
@keyframes fmSpin{to{transform:rotate(360deg)}}
.fm-coach{position:absolute;left:12px;right:12px;margin:0 auto;max-width:366px;box-sizing:border-box;display:grid;grid-template-columns:44px 1fr;gap:0 12px;align-items:center;padding:12px 14px;border-radius:12px;background:linear-gradient(180deg,rgba(30,26,34,.97),rgba(14,12,18,.98));color:#F6EBD2;font:500 14px/1.5 var(--fm-sans);box-shadow:inset 0 0 0 1.5px #C9A96E,inset 0 0 0 4.5px rgba(14,12,18,.98),inset 0 0 0 5.5px rgba(201,169,110,.28),0 6px 18px rgba(0,0,0,.45);opacity:0;transition:opacity .2s,transform .15s ease-out;pointer-events:none;z-index:5}   /* 102 甲4：和 coach99 同一張說明卡（鈴頭像、雙層金框、「小提示」） */
.fm-coach .av{width:44px;height:44px;border-radius:50%;box-sizing:border-box;border:2px solid #E5C88B;background:#2A2230 url("assets/suzu-avatar.webp") center 18%/cover no-repeat;box-shadow:0 0 0 2px rgba(14,12,18,.9)}
.fm-coach em{position:absolute;right:14px;top:-10px;font-style:normal;font-size:11px;font-weight:700;color:#1A1410;background:linear-gradient(180deg,#F4DFA8,#C9A96E);border-radius:999px;padding:1px 9px}
.fm-coach p{margin:0;word-break:break-all}
.fm-coach.on{opacity:1}
.fm-coach.mini{grid-template-columns:32px 1fr;gap:0 10px;padding:8px 12px;max-width:330px;font-size:13px;line-height:1.4}.fm-coach.mini .av{width:32px;height:32px}
.fm-coach.mini.t1{padding:5px 9px;gap:0 8px}.fm-coach.mini.t2{font-size:12px;line-height:1.35}.fm-coach.mini.t3{grid-template-columns:1fr}.fm-coach.mini.t3 .av{display:none}   /* 2.79.9（139 甲2 再改）：矮畫面放唔落——先收內距、再收字（下限 12）、再唔夠就收頭像 */
.fm .fm-chid{opacity:0;pointer-events:none;transition:opacity .15s}   /* 提示框出現期間，畀佢遮住嘅關卡牌、回合牌一齊淡出，唔好喺框底下透出嚟 */
.fm-finger{position:absolute;z-index:9;width:48px;height:48px;margin:-40.8px 0 0 -12px;pointer-events:none;opacity:0;background:url("assets/v99/guide-finger.webp") center/contain no-repeat;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}   /* 102 甲4：和 coach99 同一隻金手指（指尖在圖的 25%／85%，指住目標上緣中間） */
.fm-finger.on{opacity:1;animation:fmFinger .9s ease-in-out infinite}
@keyframes fmFinger{0%,100%{translate:0 0}50%{translate:-4.2px 4.2px}}
@media (prefers-reduced-motion:reduce){.fm-av.full::after{animation:none}.fm-banner.on{animation:none;opacity:1}.fm-log p{animation:none}}
`;
const FORM97_CSS = `
/* 097 丙：三組編隊列、屬性膠囊、改名視窗 */
.fm-pre{position:absolute;left:10px;right:10px;top:calc(var(--fm-sat) + 56px);height:34px;display:flex;align-items:center;gap:6px;z-index:3}
.fm-pre .pp{flex:0 1 102px;min-width:0;height:30px;padding:0 6px;border:0;border-radius:99px;font:700 12.5px/1 var(--fm-serif);letter-spacing:.04em;color:#D9CCB0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(14,12,18,.78);box-shadow:inset 0 0 0 1px rgba(201,169,110,.45)}
.fm-pre .pp.on{color:#F4DE9D;background:#2A2218;box-shadow:inset 0 0 0 1.5px #F2D28B,0 0 10px rgba(242,210,139,.35)}   /* 098 甲5-1：選中改深金底金框，不用珍珠白金（開始戰鬥才是主按鈕） */
.fm-pchip{position:absolute;left:50%;top:calc(var(--fm-sat) + 82px);z-index:4;height:28px;display:flex;align-items:center;padding:0 14px;box-sizing:border-box;transform:translateX(-50%);border-radius:99px;font:700 12px/1 var(--fm-serif);letter-spacing:.06em;white-space:nowrap;color:#F4DE9D;background:rgba(20,18,24,.88);box-shadow:inset 0 0 0 1px #C9A96E;pointer-events:none;animation:fm98Chip 1.1s ease-out both}
@keyframes fm98Chip{0%{opacity:0;transform:translate(-50%,-4px)}12%{opacity:1;transform:translate(-50%,0)}70%{opacity:1}100%{opacity:0}}
.fm-deploy{border-top:1px solid rgba(201,169,110,.45)}
.fm-deploy::before{content:"";position:absolute;left:50%;top:-5px;width:8px;height:8px;margin-left:-4px;transform:rotate(45deg);background:#15121A;box-shadow:inset 0 0 0 1px #C9A96E}
.fm.fm .fm-info [data-pow] em{font-size:14px}
.fm.fm .fm-hint{white-space:normal;overflow:hidden;display:none;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.35}.fm.fm .fm-hint.on{display:-webkit-box}
.fm-pre .pn{flex:none;width:28px;height:28px;margin-left:auto;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:rgba(14,12,18,.78);box-shadow:inset 0 0 0 1px rgba(201,169,110,.55)}
.fm-pre .pn svg{width:14px;height:14px;fill:none;stroke:#E5C88B;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.fm-ec{flex:none;height:30px;max-width:52%;padding:0 10px;border:0;border-radius:99px;display:inline-flex;align-items:center;gap:2px;font:700 11.5px/1 var(--fm-serif);color:#F5EFE6;white-space:nowrap;overflow:hidden;background:rgba(14,12,18,.82);box-shadow:inset 0 0 0 1px rgba(229,200,139,.55)}
.fm-ec .eb92,.fm-ec svg{flex:none}
.fm-rn{position:absolute;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(6,5,9,.6)}
.fm-rn .bx{width:300px;max-width:calc(100% - 40px);box-sizing:border-box;padding:18px 18px 16px;border-radius:12px;background:linear-gradient(180deg,rgba(30,27,36,.98),rgba(14,12,18,.98));box-shadow:inset 0 0 0 1.5px #C9A96E,0 10px 30px rgba(0,0,0,.6);color:#F3E6C8;font-family:var(--fm-serif);text-align:center}
.fm-rn h3{margin:0 0 4px;font-size:16px;letter-spacing:.16em;color:#F2D28B}
.fm-rn p{margin:0 0 10px;font-size:12px;color:#A99F90}.fm-rn p.err{color:#FF9A8A}
.fm-rn input{width:100%;box-sizing:border-box;height:40px;padding:0 12px;border:0;border-radius:8px;font:700 16px var(--fm-serif);text-align:center;color:#FFF3D6;background:rgba(0,0,0,.4);box-shadow:inset 0 0 0 1px rgba(201,169,110,.6)}
.fm-rn .ac{display:flex;gap:10px;margin-top:14px}.fm-rn .ac .fm-btn{flex:1;height:38px}
/* 113 A3：佈陣頁觸控（真實命中 ≥ 40×40、相鄰 ≥ 8；次像素取整會吃掉 1–2px，所以間距寫 10）：
   編隊預設鍵和改名鍵高 40（膠囊外觀照舊畫在 ::before，內縮 4px）、整排下移 6px 和頁首隔開（頁首按鈕靠上）；敵方屬性膠囊高 40；陣形徽章高 40（膠囊 28 畫在 ::before）；角色列、底部三鍵、頁首按鈕之間 10px。 */
.fm-top{gap:10px}.fm-top>:is(.fm-btn,.fm-ec){align-self:flex-start}   /* 標題兩行（每週試煉「第 30 層」＋副標）時頁首變高，按鈕不再跟着置中往下移、貼到編隊列 */
.fm-pre{top:calc(var(--fm-sat) + 62px);height:40px;gap:10px}
.fm-pre .pp,.fm-pre .pp.on{position:relative;isolation:isolate;height:40px;background:none;box-shadow:none}
.fm-pre .pp::before{content:"";position:absolute;left:0;right:0;top:4px;bottom:4px;z-index:-1;border-radius:99px;background:rgba(14,12,18,.78);box-shadow:inset 0 0 0 1px rgba(201,169,110,.45)}
.fm-pre .pp.on::before{background:#2A2218;box-shadow:inset 0 0 0 1.5px #F2D28B,0 0 10px rgba(242,210,139,.35)}
.fm-pre .pn{width:40px;height:40px}
.fm-pchip{top:calc(var(--fm-sat) + 108px)}
.fm-ec{height:40px}
.fm-bonus.badges{gap:10px;min-height:40px;align-items:center}
.fm-badge,.fm-badge.on{position:relative;isolation:isolate;height:40px;background:none;box-shadow:none}
.fm-badge::before{content:"";position:absolute;left:0;right:0;top:6px;bottom:6px;z-index:-1;border-radius:99px;background:rgba(24,18,36,.62);box-shadow:inset 0 0 0 1px rgba(226,196,140,.45)}
.fm-badge.on::before{box-shadow:inset 0 0 0 1.5px #F1D58E,0 0 10px rgba(241,213,142,.45)}
.fm-bench{gap:10px}.fm-bench button{width:clamp(40px,11cqw,44px)}.fm-acts{gap:10px}.fm-acts .fm-btn{height:48px}   /* 113 D5：「開始戰鬥」是珍珠主按鈕，最少 48 高；同一排三顆一樣高 */
.fm-rn .ac .fm-btn{height:44px}
/* 113 A3：戰鬥中——五個爆發頭像之間 10px（頭像略收窄，兩邊仍留空）；「紀錄」鍵外觀 26 高照舊，命中範圍用透明 ::after 上下各擴 7px 到 40 */
.fm-ults{gap:10px}.fm-av{width:min(16.6cqw,70px)}
.fm-log button{position:relative}
/* 2.72.0（123・03）：佈陣下半改 K9 雕紋面板；隊員列改直立戰姬卡（K12）；標題副行空白時不佔位 */
.fm-title small:empty{display:none}
.fm-deploy{margin:0 6px;border-top:0;border-radius:12px 12px 0 0;background:linear-gradient(180deg,rgba(34,26,40,.94),rgba(18,14,22,.97));box-shadow:inset 0 0 0 1px #C9A765,inset 0 0 0 3px rgba(18,14,22,.9),inset 0 0 0 4px rgba(201,167,101,.55),0 -4px 14px rgba(0,0,0,.45);padding-top:10px}
.fm-bench{gap:8px;padding:4px 2px 6px}
.fm-bench button.k12{width:clamp(58px,16.6cqw,96px);border-radius:7px;background:#18121e;box-shadow:inset 0 0 0 1.5px rgb(var(--rc,160,170,200)),0 2px 4px rgba(0,0,0,.5)}
.fm-bench button.k12[data-rar=ssr]{--rc:246,213,122}.fm-bench button.k12[data-rar=sr]{--rc:197,140,255}.fm-bench button.k12[data-rar=r]{--rc:126,167,216}
.fm-bench button.k12 img{aspect-ratio:3/4;object-position:50% 10%}
.fm-bench button.k12 small{position:absolute;left:0;right:0;bottom:21px;padding:0;background:none;font-size:12px;text-shadow:0 1px 2px #000,0 0 4px #000}
.fm-bench button.k12 .lv{position:absolute;left:0;right:0;bottom:10px;font:700 10px/1 var(--fm-sans);font-style:normal;color:#F1DFB5;text-shadow:0 1px 2px #000}
.fm-bench button.k12 .st{position:absolute;left:0;right:0;bottom:1px;font-size:8px;line-height:9px;font-style:normal;letter-spacing:-.5px;color:#F3C96B;text-shadow:0 0 2px #000}
.fm-bench button.k12::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(0deg,rgba(14,10,18,.92),rgba(14,10,18,0));pointer-events:none}
.fm-bench button.k12>:is(small,.lv,.st){z-index:1}
.fm-bench button.k12.on>img{opacity:.55}.fm-bench button.k12.on>small{opacity:1}
.fm-bench button.k12 .ck{display:none}
.fm-bench button.k12.on .ck{display:block;position:absolute;left:50%;top:30%;z-index:2;width:28px;height:16px;margin-left:-14px;border-left:4px solid #F3DFA6;border-bottom:4px solid #F3DFA6;transform:rotate(-45deg);filter:drop-shadow(0 1px 2px #000)}
/* 2.72.0（123・03 審批）：寬螢幕佈陣頁首（關名、編隊列、敵方屬性）同底部面板跟 U 比例放大（--fmz = stageN，和其他頁一樣）；戰場照 121 規則不放大，戰鬥中不受影響 */
.fm.fm-dep{--fmsat:calc(var(--fm-sat) / var(--fmz,1));--fmsab:calc(var(--fm-sab) / var(--fmz,1))}
.fm.fm-dep>:is(.fm-top,.fm-pre,.fm-pchip,.fm-deploy){zoom:var(--fmz,1)}
.fm.fm-dep>.fm-top{padding-top:calc(var(--fmsat) + 8px)}
.fm.fm-dep>.fm-pre{top:calc(var(--fmsat) + 62px)}
.fm.fm-dep>.fm-pchip{top:calc(var(--fmsat) + 108px)}
.fm.fm-dep>.fm-deploy{padding-bottom:calc(var(--fmsab) + 8px)}
.fm.fm-dep .fm-bench{--bench-gap:8px;gap:var(--bench-gap)}
.fm.fm-dep .fm-bench button.k12{width:clamp(46px,calc((100% - 4 * var(--bench-gap)) / 5),96px);aspect-ratio:3/4}
/* 142　以方形頭像對齊行動順序與隊員列。上陣標記留在角落，原有拖放及點按範圍不變。 */
.fm.fm-dep .fm-bench button.k12 img{position:absolute;left:0;top:0;box-sizing:border-box;object-fit:cover;object-position:50% 38%;height:75%;aspect-ratio:1;border:1.5px solid rgb(var(--rc));border-radius:7px}
.fm.fm-dep .fm-bench button.k12.on>img{opacity:.9}
.fm.fm-dep .fm-bench button.k12.on>.el92{opacity:1}
.fm.fm-dep .fm-bench button.k12.on .ck{display:grid;place-items:center;left:auto;right:1px;top:1px;width:17px;height:17px;margin:0;border:0;border-radius:0 6px 0 6px;transform:none;filter:none;background:linear-gradient(150deg,#fffae4,#e4b75e);box-shadow:0 1px 3px #140606b8}
.fm.fm-dep .fm-bench button.k12.on .ck:before{content:"";box-sizing:border-box;width:10px;height:6px;border-left:2px solid #392611;border-bottom:2px solid #392611;transform:translateY(-1px) rotate(-45deg)}
.fm-info [data-pow] .ps{font-style:normal}
/* 2.79.24（156 一 9）　佈陣頁戰力：我方一行、建議一行，標籤和數字各自對齊；提示句放左邊第二行 */
.fm.fm-dep .fm-info [data-pow]{grid-area:1/2/3/3;align-self:start;display:grid;grid-template-columns:auto auto;justify-content:end;align-items:baseline;column-gap:6px;row-gap:1px;text-align:right;white-space:nowrap}
.fm.fm-dep .fm-info [data-pow] .pw{display:contents}
.fm.fm-dep .fm-info [data-pow] .ps{display:none}
.fm.fm-dep .fm-info [data-pow] em{text-align:right;font-variant-numeric:tabular-nums}
.fm.fm-dep .fm-info .fm-hint{grid-area:2/1/3/2}
/* 2.79.24（156 一 9）　隊員小卡：已上陣＝外框發光加小勾；小勾移到頭像右下角，不再和右上角的屬性剋制箭頭疊在一起 */
.fm.fm-dep .fm-bench button.k12.on{box-shadow:0 0 0 1.5px #F6E3B0,0 0 6px 1px rgba(246,213,122,.75)}
.fm.fm-dep .fm-bench button.k12.on .ck{top:auto;bottom:calc(25% + 2px);right:2px;width:14px;height:14px;border-radius:50%}
.fm.fm-dep .fm-bench button.k12.on .ck:before{width:8px;height:5px}
.fm.fm-dep .fm-bench button.k12::after{border-radius:0 0 7px 7px;height:51%;background:linear-gradient(transparent,#110e1bea 47%,#110d17fa 94%,rgb(var(--rc)))}
.fm.fm-dep .fm-bench button.k12 small{bottom:22px;line-height:14px;font-size:13px}
.fm.fm-dep .fm-bench button.k12 .lv{font-size:11px}
.fm.fm-dep .fm-bench button.k12 .st{font-size:9px;letter-spacing:.03em}
.fm.fm-dep .fm-info{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px}
.fm.fm-dep .fm-info .grow{display:contents}
.fm.fm-dep .fm-info [data-pow]{text-align:right;line-height:1.35}
.fm.fm-dep .fm-info .fm-hint{font-size:12px;font-weight:600;line-height:1.4;color:#e8dcc6}
.fm.fm-dep .fm-badge{font-size:12px;opacity:.74}.fm.fm-dep .fm-badge.on{opacity:1}
.fm.fm-dep .fm-badge.on::before{background:linear-gradient(150deg,#53402f,#221b23 72%);box-shadow:inset 0 0 0 1px #e7c589,0 2px 4px #0a0911}
.fm.fm-dep .fm-badge:not(.on)::before{box-shadow:inset 0 0 0 1px #867058}
@container (max-height:700px){
  .fm.fm-dep .fm-info b,.fm.fm-dep .fm-info [data-pow] em{font-size:13px}
  .fm.fm-dep .fm-info [data-pow]{font-size:11.5px}
  .fm.fm-dep .fm-deploy{gap:3px}
  .fm.fm-dep .fm-bench{--bench-gap:6px;padding-block:2px 3px}
  .fm.fm-dep .fm-bonus.badges{gap:6px}
}
/* 常規提示佔用血量與順序列之間的空隙。首領與連攜另有資訊時採用原有避讓。 */
.fm .fm-coach.mini.strip{height:30px;display:flex;align-items:center;justify-content:center;gap:7px;border-radius:5px;max-width:353px;left:9px;right:9px;padding:3px 5px;font-size:12px;letter-spacing:.01em;line-height:1.24}
.fm .fm-coach.mini.strip em{display:none}.fm .fm-coach.mini.strip .av{display:block;flex:none;width:22px;height:22px;border-width:1px}
.fm .fm-coach.mini.strip p{white-space:nowrap;word-break:normal}
.fm .fm-coach.mini.strip.compact .av{display:none}
.fm .fm-coach.mini.strip.compact{letter-spacing:0}
.fm .fm-coach.mini.strip.wait{opacity:0}

`;
const TAU = Math.PI * 2;
const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };
const ENEMY_H = { walker: 0.62, runner: 0.42, armor: 0.78, bomber: 0.62, boss: 1.15 };
const ENEMY_H_SHOW = { walker: 0.82, runner: 0.88, armor: 0.92, bomber: 0.8, boss: 1.35 };
const FLOAT = { lift: 26, amp: 3, period: 1.6 };
const FIG_BODY = 360;
const SHOT_COLOR = { bullet: '255,236,160', beam: '170,240,255', shell: '255,170,80', pellet: '255,200,120', heal: '150,255,160' };
export const BOSS_NUDGE = 34;
export const LOAD_QUICK_MS = 180;
const DEP_FIT = { rows: 2.1, min: 0.62 };
const COL_LAB = 20;
const CAST162 = { gap: 0.3 };
const CAST163 = { hand: 0.22 };
const FOE_HIT = { sprite: 'slash-violet', normal: 0.5, heavy: 1.0, shake: 5, shakeT: 0.16 }, FOE_HEAVY = ['heavy', 'smash', 'front', 'dash'];
const COACH_SECS = 4;
export function createFormationSession(o) {
const root = o.root; root.classList.add('fm');
if (!document.getElementById('fm-css')) { const st = document.createElement('style'); st.id = 'fm-css'; st.textContent = FORM_CSS + FORM97_CSS + dlg98Css('.fm.fm') + FM128_CSS; document.head.appendChild(st); }
root.innerHTML = `<canvas></canvas>
    <div class="fm-top"><button class="fm-btn" data-back type="button" aria-label="${T.back}">${icon('back')}</button><button class="fm-btn" data-pause type="button" hidden aria-label="${T.pause}">${icon('pause')}</button><div class="fm-title"><b></b><small></small></div><button class="fm-ec" type="button" data-elemchip hidden></button>
      <button class="fm-btn" data-skip type="button" aria-label="${T.skip}">${icon('skip')}</button></div><div class="fm-pre" hidden></div>
    <div class="fm-clock" hidden></div><div class="fm-order" hidden aria-hidden="true"></div><div class="fm-wdmg" hidden><small></small><b></b></div><div class="fm-boss" hidden><span></span><div></div></div><div class="fm-word"><b></b><i></i></div>
    <div class="fm-log hide" hidden><button type="button" data-log>${T.logShow}</button></div>
    <div class="fm-deploy" hidden><div class="fm-elem" hidden></div><div class="fm-mo" hidden></div><div class="fm-info"><div class="grow"><b data-bench></b><small class="fm-hint"></small></div><span data-pow></span></div><div class="fm-badgetip"></div><div class="fm-bonus"></div><div class="fm-bench"></div>
      <div class="fm-acts"><button class="fm-btn" data-rec type="button">${T.recommend}</button><button class="fm-btn" data-clear type="button">${T.clearAll}</button><button class="fm-btn pri pearl" data-go type="button">${T.start}</button></div></div>
    <div class="fm-stip" hidden></div><div class="fm-hud" hidden><div class="fm-seals"><div class="sl"><i><small>${T.chainSeal}</small><b>1</b></i><span class="pic"></span><em></em></div><div class="sl"><i><small>${T.chainSeal}</small><b>2</b></i><span class="pic"></span><em></em></div><div class="sl"><i><small>${T.chainSeal}</small><b>3</b></i><span class="pic"></span><em></em></div></div><div class="fm-chainbar"><b></b><small></small></div><div class="fm-bars"><div class="me"></div><div class="foe"></div></div><div class="fm-ults"></div><div class="fm-hrow"><button class="fm-btn" data-auto type="button">${T.auto}</button><button class="fm-btn" data-speed type="button">${T.speed(1)}</button></div></div>
    <div class="fm-banner"></div><div class="fm-chain"><b></b><i></i></div><div class="fm-coach"></div><div class="fm-load" hidden><i></i><b></b></div><div class="fm-pz" hidden><div class="fm-pzbox"><h3></h3><p></p><div class="fm-pzacts"></div></div></div>`;
const Q = (sel) => root.querySelector(sel), cv = Q('canvas'), g = cv.getContext('2d');
root.appendChild(Q('.fm-bars')); Q('.fm-bars').hidden = true;
const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let depK = 1;
let actTarget = null, assets = null, s = null, opts = {}, speed = 0.5, tier = 1, raf = 0, last = 0, W = 0, H = 0, dpr = 1, ended = false, skipping = false, time = 0, acc = 0, freeze = 0, phase = 'idle', cells = [], endAt = 0, endInfo = null, logOn = false;
const cutSeen = new Set(), fx = { nums: [], pulses: [], shots: [] }, anim = new Map(), side = {}, rigs = {}, uas = new Map(), flashAt = new Map(), critAt = new Map(), logLines = [];
let autoLow = false;
const lowQ = () => o.quality?.() === 'low' || o.saver?.() === true || autoLow;
const FX = createFx({ low: lowQ,  shake: () => o.shake?.() ?? !reduced, speed: () => Math.max(1, speed), big: () => fixedView(), numK: () => Math.max(NUM133.minK, Math.min(NUM133.maxK, H / 844)), numArea: () => phase === 'fight' ? band()?.edge : null, barsOf: (key) => barBoxes.filter((b) => b.uid === key), project: (x, y) => toScreen(x, y) });
const vfxUrl = {}, delayed = [];
let cxHold = -1, cxN = 0, cxSum = 0, cxWho = [], sealKey = '';
const frozen = new Map(), stats = new Map(), chainCrit = new Set();
const later = (d, fn, tag = '') => { if (d <= 0) fn(); else delayed.push({ at: time + d, fn, tag }); };
const C = { FX, arcOk: (u) => cbFx(u, 'arc', 1) > 0, get W() { return W; }, get H() { return H; }, geo: () => geo(), proj: (x, y) => proj(x, y), body: (u) => body(u), foot: (u) => { const d = drawn.get(u.uid); return d && time - d.t < 0.2 ? { x: d.x, y: d.y } : null; }  , tip: (u) => castTip(u, 'ult'), dir: (u) => u.facing || 1,
foes: (u) => s.units.filter((x) => x.alive && x.side !== u.side), mates: (u) => s.units.filter((x) => x.alive && x.side === u.side) };
const rigOn = () => (o.anim?.() ?? true) && !reduced;
const rigOf = (id) => (rigOn() && rigs[id]?.anims?.walk ? rigs[id] : null);
const SH = createShow({ root, FX, W: () => W, H: () => H, geo: () => geo(), body: (u) => body(u), unitOf: (id) => unitOf(s, id),
foes: (u) => s.units.filter((x) => x.alive && x.side !== u.side),
push: (uid, dir, amp = 0.5) => anim.set(uid, { type: 'push', t0: time, len: 0.4, dir, amp, lean: 0.16 }), mates: (u) => s.units.filter((x) => x.alive && x.side === u.side), cutin: () => o.cutin?.() ?? true, shade: (G, u, x, y, h, color, alpha, spread) => shade(G, u, x, y, h, color, alpha, spread),
proj: (x, y) => proj(x, y), tip: castTip, visible: visibleBody, limits: moveLimits, ray: traceImpact, ruleT: () => s?.t ?? 0, acc: () => acc, calm: () => !(o.shake?.() ?? !reduced), camFit: (k, ax, ay) => (fixedView() ? layCamFit(k, ax, ay, 0, 0, camB, band()?.edge) : null),
snap: (cv2, u, h, color) => snap(cv2, u, h, color),
freeze: (ids, sec) => { for (const id of ids) frozen.set(id, Math.max(frozen.get(id) ?? 0, time + sec / speed)); },
plate: (u, name) => PL.show(u.uid, name, elColor(u)), actT: () => (s?.turn ? s.act?.el ?? 0 : s?.t ?? 0),
fixed: () => fixedView(),
speed: () => speed, low: () => FX.low(), sfx: (n) => opts.sfx?.(n, { tempo: Math.max(1, speed) }) });
root.addEventListener('pointerdown', (ev) => { if (ev.target.closest?.('.fm-top,.fm-pz')) return; if (UC.active()) { UC.skip(); freeze = 0; ciUntil = 0; for (const q of delayed) if (q.tag === 'cut') q.at = time; } });
const uaOf = (u) => { if (SHEET(u) || CB.has(u)) return null; const R = rigOf(u.id); if (!R) return null; let a = uas.get(u.uid); if (!a) { a = createUnitAnim(R); uas.set(u.uid, a); } return a; };
const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
const CB = createChibi({ half: lowQ }), FG = createFpsGuard(AUTO_LOW), SHEET = (u) => !BATTLE_BODY.chibi && SH.has(u);
const ready = Promise.all([loadAssets('assets/defense/', o.avatarOf ?? null), fetch('assets/formation/manifest.json').then((r) => (r.ok ? r.json() : [])).catch(() => [])])
.then(async ([a, list]) => { assets = a; await Promise.all([...list.filter((f) => f.endsWith('.webp') && !f.startsWith('rig-') && !f.startsWith('vfx/')).map(async (f) => { side[f.replace('.webp', '')] = await loadImg(`assets/formation/${f}`); }),
...list.filter((f) => f.startsWith('vfx/')).map(async (f) => { const k = f.slice(4, -5); vfxUrl[k] = `assets/formation/${f}`; const im = await loadImg(vfxUrl[k]); if (im) { FX.sprites[k] = im; im.decode?.().catch(() => {}); } else delete vfxUrl[k]; }),
...list.filter((f) => f.startsWith('rig-') && f.endsWith('.json')).map(async (f) => { const id = f.slice(4, -5), r = await loadRig('assets/formation/', id); if (r) rigs[id] = r; })]); return a; });
let isReady = false; ready.then(() => { isReady = true; }, () => {});
function resize() { bandC = null; W = root.clientWidth; H = root.clientHeight; BAR_TOP = BAR133.top * barK(W || 390); root.style.setProperty('--fmz', String(stageN(W || 390, H || 844))); dpr = Math.min(2, globalThis.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
addEventListener('resize', () => { resize(); relayout(); if (pzHold) pzHold = 1; });
function geo() {
const big = !!opts.show;
const wBot = Math.min(W, H * 0.6), colW = wBot / BOARD.cols, rowH = Math.min((H * (big ? 0.56 : 0.5)) / BOARD.rows, colW * (big ? 1.6 : 1.45)), bot = H * (big ? 0.78 : 0.75), top = bot - rowH * BOARD.rows;
return { wBot, wTop: wBot * 0.82, colW, rowH, top, bot, unit: fixedView() ? H * FIELD.unit * depK : big ? H * 0.155 : Math.min(H * 0.145, colW * 2.3) };
}
let bandC = null, bandPh = '', bandT = -1;
function band() {
if (bandC && bandPh === phase) return bandC;
if (!W || !H) return null;
const rr = root.getBoundingClientRect(), vis = (q) => { const e = Q(q); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.height ? b : null; };
let top = 0; for (const q of ['.fm-top', '.fm-bars', '.fm-order', '.fm-pre']) { const b = vis(q); if (b) top = Math.max(top, b.bottom - rr.top); }
{ const o = Q('.fm-order'), b = o && !o.hidden ? o.getBoundingClientRect() : null; if (b?.height) top = Math.max(top, b.top - rr.top + FIELD.orderMax * (parseFloat(getComputedStyle(o).zoom) || 1)); }
const lo = vis(phase === 'deploy' ? '.fm-deploy' : '.fm-hud'), hr = phase === 'deploy' ? null : vis('.fm-hrow'), bot = Math.min(lo ? lo.top - rr.top : H * 0.8, hr ? hr.top - rr.top : Infinity) - 6 - (phase === 'deploy' ? COL_LAB * uiZ() : 0),   u = H * FIELD.unit, m = opts.tower && W < 380 ? 10 : FIELD.edge * W / 390;
const edge = { l: m, r: W - m, t: Math.max(top, H * 0.04) + FIELD.edgeY, b: bot + 6 - FIELD.edgeY };
const t0 = Math.max(top, H * 0.08), hd = FIELD.scale[0] * FIELD.head;
depK = phase === 'deploy' ? Math.max(DEP_FIT.min, Math.min(1, (bot - t0 - FIELD.gap) / (u * (hd + DEP_FIT.rows)))) : 1; const ud = u * depK;
top = t0 + ud * hd + FIELD.gap;
bandC = { top: Math.min(top, bot - ud * 0.9), bot, edge }; bandPh = phase; return bandC;
}
const fixedView = () => !!(opts.show && s?.fixed && (phase === 'fight' || phase === 'deploy'));
const lay = new Map();
const figSig = () => (s ? s.units.map((u) => `${u.uid}${CB.has(u) ? 1 : 0}${SHEET(u) ? 1 : 0}`).join() : '');
function relayout() {
if (!fixedView() || !s) return;
relayout.sig = figSig();
bandC = null; { const n = s.units.filter((u) => u.alive && u.side === 'enemy').length; crowdK = n > 5 ? Math.max(0.8, Math.sqrt(5 / n)) : 1; }
const items = s.units.filter((u) => u.alive).map((u) => { const p = layPlace(u.x, u.y, W, H, band()), h = heightOf(u, p.k), f = figOf(u, h); const bw = geo().colW * 0.7 * p.k, fb = f ? { l: Math.min(f.l, -bw / 2 - (u.side === 'enemy' ? 15 : 1)), r: Math.max(f.r, bw / 2 + 1), t: Math.min(f.t, -h - BAR_TOP), b: f.b } : undefined; return { id: u.uid, side: u.side, x: p.x, y: p.y, h, w: u.side === 'enemy' ? BODY_W[u.id] : undefined, bx: f ? { l: f.cl, r: f.cr, t: f.t } : undefined, fb, vb: f ? { l: f.l, r: f.r, t: f.t, b: f.b } : undefined }; });
const r = laySolve(items, W, H, band()); lay.clear(); for (const [id, o2] of r) lay.set(id, o2); relayout.left = r.left; relayout.vis = r.vis ?? null; relayout.items = items;
if (opts.weekly) for (const u of s.units) if (u.side === 'enemy' && u.cfg?.boss && lay.has(u.uid)) { const o2 = lay.get(u.uid), it = items.find((q) => q.id === u.uid), E = band()?.edge, room = it?.fb ? (E ? E.r : W - 4) - (it.x + o2.x + it.fb.r) : BOSS_NUDGE; lay.set(u.uid, { ...o2, x: o2.x + Math.max(0, Math.min(BOSS_NUDGE, room)) }); }
{ let B = null; for (const it of items) { const o2 = lay.get(it.id) ?? { x: 0, y: 0 }, x = it.x + o2.x, y = it.y + o2.y, f = it.fb ?? { l: -it.h * 0.33, r: it.h * 0.33, t: -it.h - BAR_TOP, b: 0 }; B = B ? { l: Math.min(B.l, x + f.l), r: Math.max(B.r, x + f.r), t: Math.min(B.t, y + f.t), b: Math.max(B.b, y + f.b) } : { l: x + f.l, r: x + f.r, t: y + f.t, b: y + f.b }; } camB = B; }
if (phase === 'deploy') { spread.clear(); for (const [id, o2] of lay) spread.set(id, { x: o2.x, y: o2.y }); }
}
function layOf(u, dt) { const t = lay.get(u.uid) ?? { x: 0, y: 0 }, o2 = spread.get(u.uid) ?? { x: t.x, y: t.y }, k = Math.min(1, dt * 10); o2.x += (t.x - o2.x) * k; o2.y += (t.y - o2.y) * k; spread.set(u.uid, o2); return o2; }
function proj(gx, gy) {
if (fixedView()) { const q = layPlace(gx, gy, W, H, band()); return { x: q.x, y: q.y, k: q.k, G: geo() }; }
const G = geo(), v = (gy + 0.5) / BOARD.rows, wv = G.wTop + (G.wBot - G.wTop) * v;
return { x: W / 2 + ((gx + 0.5) / BOARD.cols - 0.5) * wv, y: G.top + (G.bot - G.top) * v, k: wv / G.wBot, G };
}
function corner(cx, cy) { const G = geo(), v = cy / BOARD.rows, wv = G.wTop + (G.wBot - G.wTop) * v; return [W / 2 + (cx / BOARD.cols - 0.5) * wv, G.top + (G.bot - G.top) * v]; }
function cellAt(px, py) {
if (fixedView()) return nearest(px, py, W, H, [0, 1, 2], 5, band());
const G = geo(), v = (py - G.top) / (G.bot - G.top); if (v < 0 || v >= 1) return null;
const wv = G.wTop + (G.wBot - G.wTop) * v, u = (px - W / 2) / wv + 0.5; if (u < 0 || u >= 1) return null;
return { x: Math.floor(u * BOARD.cols), y: Math.floor(v * BOARD.rows) };
}
const heightOf = (u, k) => geo().unit * (u.side === 'enemy' ? ((opts.show ? ENEMY_H_SHOW : ENEMY_H)[u.id] ?? 0.62) * (fixedView() ? crowdK : 1) : (BATTLE_BODY.chibi ? chibiNorm(u.id) : 1)) * k;
const topOf = (u, h) => (u.side === 'hero' && BATTLE_BODY.chibi && CB.has(u) ? h * (chibiTop(u.id) + CHIBI_BAR_GAP) : h);
let crowdK = 1;
const nameOf = (u) => (u.side === 'hero' ? o.nameOf?.(u.id) ?? u.id : (u.cfg?.boss && opts.bossSkin?.name) || (FORM_ENEMIES[u.id]?.name ?? u.id));
const coach = (text, at = 'deploy') => { if (at === 'deploy' && opts.show && phase !== 'fight') { const t = Q('.fm-hint'); t.textContent = text; t.classList.add('on'); return; }
const c = Q('.fm-coach'); c.classList.remove('strip', 'compact'); c.innerHTML = `<i class="av"></i><em>${T.coachTag}</em><p></p>`; c.querySelector('p').textContent = text; c.style.top = at === 'ult' ? 'auto' : `${Math.round((geo().top - 56 * uiZ()) / uiZ())}px`;  c.style.bottom = at === 'ult' ? ultCoachBottom() : 'auto';  c.classList.toggle('mini', at === 'ult'); if (at === 'ult') { const t = coachTopOut(c); if (t != null) { c.style.top = `${t}px`; c.style.bottom = 'auto'; } } else { c.classList.remove('t1', 't2', 't3'); c.style.left = ''; c.style.right = ''; } c.classList.add('on'); coachHide(at === 'ult');
if (at === 'ult') { const n = ++coachN; later(COACH_SECS, () => { if (n === coachN) hush(); }); } };
let coachN = 0;
const COACH_GAP = 8;
const hush = () => { coachN++; Q('.fm-coach').classList.remove('on'); coachHide(false); Q('.fm-hint').classList.remove('on'); root.querySelector('.fm-finger')?.classList.remove('on'); };
const point = (el) => {
let f = root.querySelector('.fm-finger'); if (!f) { f = document.createElement('div'); f.className = 'fm-finger'; root.append(f); }
const r = root.getBoundingClientRect(), b = el.getBoundingClientRect(); f.style.left = `${b.left - r.left + b.width / 2}px`; f.style.top = `${b.top - r.top + 10}px`; f.classList.add('on');
};
function banner(text, stay = false) { const b = Q('.fm-banner'); b.textContent = text; b.classList.remove('on', 'stay', 'chainb'); void b.offsetWidth; b.classList.add(stay ? 'stay' : 'on'); }
function wordHunt() { const w = Q('.fm-word'); w.classList.remove('lose', 'pic', 'on'); w.querySelector('b').textContent = T.wordHunt; void w.offsetWidth; w.classList.add('hunt', 'on'); opts.sfx?.('star_up'); }
function word(won) {
Q('.fm-word').classList.remove('hunt');
const w = Q('.fm-word'), pic = vfxUrl[won ? 'word-win' : 'word-lose']; w.classList.toggle('lose', !won); w.classList.toggle('pic', !!pic); if (pic) { const im = FX.sprites[won ? 'word-win' : 'word-lose']; w.style.setProperty('--wm', `url("${pic}")`); if (im) w.style.setProperty('--ar', String(im.width / im.height)); } w.querySelector('b').textContent = won ? T.wordWin : T.wordLose;
w.classList.remove('on'); void w.offsetWidth; w.classList.add('on');
if (!won) { FX.darken(0.45, 1.6); return; }
const cx = W / 2, cy = H * 0.36;
FX.raw({ kind: 'draw', max: 1.6, fn: (g, k) => { g.save(); g.translate(cx, cy); g.rotate(k * 0.6); const a = (k < 0.15 ? k / 0.15 : 1 - k) * 0.5; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); const gr = g.createLinearGradient(0, 0, W * 0.8, 0); gr.addColorStop(0, `rgba(255,226,140,${a})`); gr.addColorStop(1, 'rgba(255,226,140,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.8, -14); g.lineTo(W * 0.8, 14); g.closePath(); g.fill(); } g.restore(); } });
for (let i = 0; i < 70; i++) later(i * 0.018, () => FX.raw({ kind: 'dot', x: Math.random() * W, y: -10, vx: (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 90, g: 40, max: 1.8 + Math.random(), size: 1.5 + Math.random() * 2.2, color: Math.random() < 0.5 ? '255,220,120' : '255,246,200', drag: 0.3, glow: true }));
FX.flash(cx, cy, W * 0.5, '255,236,180', 0.4);
}
const uiZ = () => stageN(W || 390, H || 844);
const toScreen = (x, y) => { if (!vc) return { x, y, k: 1 }; const m = camNow(); return { x: x * m.k + m.cx, y: y * m.k + m.cy, k: m.k }; };
const barBoxes = [];
const faces = new Map();
const faceOf = (u) => {
if (!u || typeof Image === 'undefined') return null; const key = `${u.side}:${u.id}`; let f = faces.get(key);
if (!f) { const hero = u.side === 'hero', bust = hero && hasArt157(u.id, 'bust'), img = new Image(); img.decoding = 'async'; f = { img, ok: false, bust, bm: null }; img.onload = () => { f.ok = true; faceCook(f, u); }; img.onerror = () => { if (f.bust) { f.bust = false; img.src = o.avatarOf?.(u.id) ?? ''; } };
img.src = bust ? artOf157(u.id, 'bust') : hero ? o.avatarOf?.(u.id) ?? '' : `assets/show/icon-${u.id}.webp`; faces.set(key, f); }
if (f.bm) return { img: f.bm, crop: [0, 0, f.bm.width, f.bm.height] };
return f.ok && f.img.naturalWidth ? { img: f.img, crop: faceCrop(f, u) } : null;
};
const faceCrop = (f, u) => {
const iw = f.img.naturalWidth, ih = f.img.naturalHeight, fc = f.bust ? artFace157(u.id, 'bust') : null;
if (!fc) { const hero = u.side === 'hero', d = Math.min(iw, ih) * (hero ? 1 : 0.62); return [(iw - d) / 2, hero ? 0 : ih * 0.04, d, d]; }
const cx = (fc[0] + fc[2]) / 2 * iw, cy = (fc[1] + fc[3]) / 2 * ih, d = Math.min(iw, ih, Math.max((fc[2] - fc[0]) * iw, (fc[3] - fc[1]) * ih) * 1.7);
return [Math.max(0, Math.min(iw - d, cx - d / 2)), Math.max(0, Math.min(ih - d, cy - d * 0.52)), d, d];
};
const FACE162 = 192;
function faceCook(f, u) {
if (f.bm || f.cooking || typeof createImageBitmap !== 'function' || typeof fetch !== 'function' || !f.img.naturalWidth) return;
const c = faceCrop(f, u).map((v) => Math.round(v)), n = Math.min(FACE162, c[2]); f.cooking = true;
fetch(f.img.currentSrc || f.img.src).then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? createImageBitmap(b, c[0], c[1], c[2], c[3], { resizeWidth: n, resizeHeight: n, resizeQuality: 'medium' }) : null)).then((bm) => { if (bm) f.bm = bm; }, () => {}).then(() => { f.cooking = false; });
}
const warmFaces = (heroIds, foeIds) => { for (const id of heroIds) faceOf({ side: 'hero', id }); for (const id of foeIds) faceOf({ side: 'enemy', id }); };
const PL = createCall({ z: uiZ, W: () => W, H: () => H, tier: () => tier, unit: (uid) => s?.units.find((x) => x.uid === uid) ?? null, face: (uid) => faceOf(s?.units.find((x) => x.uid === uid)),
where: (uid) => { const d = drawn.get(uid); if (!d || d.t < time - 0.5) return null; const q = toScreen(d.x, d.y - d.h); return { x: q.x, top: q.y }; },
bars: () => barBoxes, numbers: () => FX.numBoxes(), area: () => ({ l: 0, r: W, t: bandC?.edge?.t ?? H * 0.12, b: bandC?.bot ?? H }) });
const UC = createCutin(root, { low: lowQ, colorOf: (id) => o.colorOf?.(id), nameUrl: (id) => vfxUrl[`name-${id}`] ?? '' });
const elColor = (u) => ELEMENTS[u?.el]?.color ?? '#F1D58E';
const ultTitleOf = (u) => T.ultTitle[u.id] ?? T.ultName[u.cfg.ult.kind] ?? '';
const ultModeOf = () => o.ultMode?.() ?? (o.cutin?.() === false ? 'lite' : 'first');
function cutin(u) {
const plan = cutinPlan({ tier, mode: ultModeOf(), seen: cutSeen.has(u.uid), reduced, skip: skipping }); cutSeen.add(u.uid);
const d = plan ? UC.play(u.id, ultTitleOf(u), plan) : 0;
if (!d) { if (!skipping) PL.show(u.uid, ultTitleOf(u), elColor(u)); return 0; }
ciUntil = time + d; return d;
}
function log(text) {
logLines.length = 0; logLines.push(text);
const box = Q('.fm-log'); let p = box.querySelector('p'); if (!p) { p = document.createElement('p'); box.appendChild(p); } p.textContent = text;
}
const LOG_KEY = 'number-squad.fm-log';
const paintLog = () => { Q('.fm-log').classList.toggle('hide', !logOn); Q('[data-log]').textContent = logOn ? T.logHide : T.logShow; };
try { logOn = globalThis.localStorage?.getItem(LOG_KEY) === '1'; } catch {  } paintLog();
Q('[data-log]').addEventListener('click', () => { logOn = !logOn; paintLog(); try { globalThis.localStorage?.setItem(LOG_KEY, logOn ? '1' : '0'); } catch {  } });
Q('[data-auto]').addEventListener('click', () => { if (!s) return; s.autoUlt = !s.autoUlt; opts.onAuto?.(s.autoUlt); paintHud(); });
const nextSpeed = () => { tier = tier === 1 ? 2 : tier === 2 ? 4 : tier === 4 && opts.speed3 ? 6 : 1; return tier / 2; };
Q('[data-speed]').addEventListener('click', () => { speed = nextSpeed(); opts.onSpeed?.(tier); paintHud(); });
let paused = false, pzHold = 0, coachHeld = false;
const pz = (title, text, buttons, row = false) => {
Q('.fm-pz h3').textContent = title; Q('.fm-pz p').textContent = text ?? '';
const acts = Q('.fm-pzacts'); acts.className = `fm-pzacts ${row ? 'row' : ''}`; acts.innerHTML = '';
for (const [label, cls, key, fn] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.className = `fm-btn ${cls}`; b.textContent = label; b.dataset.pz = key; b.addEventListener('click', fn); acts.appendChild(b); }
Q('.fm-pz').hidden = false;
};
const resume = () => { paused = false; Q('.fm-pz').hidden = true; };
const pauseMenu = () => pz(T.pause, '', [
[T.resume, 'pri', 'go', resume],
[T.speedLabel(tier), '', 'speed', () => { speed = nextSpeed(); opts.onSpeed?.(tier); paintHud(); pauseMenu(); }],
[opts.soundOn?.() === false ? T.soundOff : T.soundOn, '', 'sound', () => { opts.onSound?.(opts.soundOn?.() === false); pauseMenu(); }],
[T.retreat, '', 'quit', () => pz(T.retreatTitle, T.retreatAsk, [[T.cancel, '', 'no', pauseMenu], [T.retreat, 'pri', 'yes', () => { resume(); ended = true; opts.onRetreat?.(); }]], true)],
]);
Q('[data-pause]').addEventListener('click', () => { if (phase !== 'fight' || ended) return; paused = true; if (o.onPause) { pzHold = 1; o.onPause(); } else pauseMenu(); });
Q('[data-skip]').addEventListener('click', () => { if (phase !== 'fight' || ended || !opts.canSkip) return; skipping = true; runToEnd(s, { manual: true }); finishNow(); });
Q('[data-back]').addEventListener('click', () => { if (phase === 'deploy') { stop(); opts.onBack?.(); } });
function preview() { s = createBattle({ ...opts.setupOf(cells), seed: 1 }); uas.clear(); relayout(); }
let tut = null;
function paintDeploy() {
if (BATTLE_BODY.chibi && phase === 'deploy') CB.load([...cells.map((c) => c.id), ...(opts.setupOf ? foesOf(cells) : [])], ['idle']);
if (tut === 'drag' && cells.length) { tut = 'rec'; coach(T.coachFormation); }
preview();
Q('[data-bench]').textContent = T.bench(cells.length, BOARD.maxUnits);
const P = opts.powerOf?.(cells), N = (v) => formatCount(v); Q('[data-pow]').innerHTML = P ? (P.rec ? `<span class="pw">${T.power} <em class="${P.mine >= P.rec ? 'ok' : 'low'}">${N(P.mine)}</em></span><i class="ps">・</i><span class="pw">${T.recPower} <em>${N(P.rec)}</em></span>` : `<span class="pw">${T.power} <em>${N(P.mine)}</em></span><i class="ps">・</i><span class="pw">${T.enemyPower} <em>${N(P.theirs)}</em></span>`) : '';
const B = bonuses(cells), bon = Q('.fm-bonus');
if (opts.show) {
bon.className = 'fm-bonus badges'; bon.innerHTML = '';
for (const k of ['guard', 'ranged', 'roles']) { const on = B.list.find((x) => x[0] === k), b = document.createElement('button'); b.type = 'button'; b.className = `fm-badge ${on ? 'on' : ''}`; b.dataset.badge = k; b.innerHTML = T.badge[k](on?.[2] ?? 0); b.addEventListener('click', () => { const tip = Q('.fm-badgetip'); tip.textContent = T.badgeInfo[k]; tip.classList.add('on'); clearTimeout(tip.t); tip.t = setTimeout(() => tip.classList.remove('on'), 2500); opts.sfx?.('ui_click'); }); bon.appendChild(b); }
} else {
bon.classList.toggle('none', !B.list.length);
bon.innerHTML = B.list.length ? B.list.map(([k, p, n]) => `<span>${k === 'guard' ? T.bonusGuard(p, n) : k === 'ranged' ? T.bonusRanged(p, n) : T.bonusRoles(n, p)}</span>`).join('') : T.noBonus;
}
{ const fe = Q('.fm-elem'), line = stageElemLine(opts.elem); fe.hidden = true; fe.innerHTML = line; }
{ const ec = Q('[data-elemchip]'), el = ELEMENTS[opts.elem] ? opts.elem : null, up = el ? weakTo(el) : null; ec.hidden = !el || phase !== 'deploy'; if (el) { ec.innerHTML = FORM97.chip(`${elemBadge(el, 14)}${ELEMENTS[el].name}`, up ? `${elemBadge(up, 14)}${ELEMENTS[up].name}` : '—'); ec.setAttribute('aria-label', FORM97.chipAria); } }
paintPresets();
const bench = Q('.fm-bench'); bench.innerHTML = '';
for (const id of opts.roster) {
const on = cells.some((c) => c.id === id), b = document.createElement('button'); b.type = 'button'; b.dataset.pool = id; if (on) b.className = 'on';
const edge = charEdge(id, opts.elem);
const ci = o.cardOf?.(id); if (ci) { b.classList.add('k12'); b.dataset.rar = ci.rar; }
b.innerHTML = `<img alt="" src="${o.avatarOf?.(id) || o.portraitOf?.(id) || ''}" data-fb140="${o.portraitOf?.(id) ?? ''}"><small>${o.nameOf?.(id) ?? id}</small>${ci ? `<i class="lv">Lv ${ci.lv}</i><i class="st">${'★'.repeat(Math.max(1, Math.min(5, ci.star)))}</i><i class="ck"></i>` : ''}${charBadge(id, 16, 'tl')}${edge > 0 ? '<b class="edge92 up">▲</b>' : edge < 0 ? '<b class="edge92 down">▼</b>' : ''}`;
b.addEventListener('pointerdown', (ev) => dragStart(ev, id));
bench.appendChild(b);
}
}
const cellOf = (x, y) => cells.find((c) => c.x === x && c.y === y);
const clashOut = (id) => {
if (cells.some((c) => c.id === id)) return;
const out = opts.clash?.(id, cells.map((c) => c.id)) ?? []; if (!out.length) return;
const gone = cells.find((c) => out.includes(c.id)); cells = cells.filter((c) => !out.includes(c.id)); toast(T.swapOut?.(o.nameOf?.(id) ?? id, out.map((x) => o.nameOf?.(x) ?? x).join('、')) ?? '');
return gone;
};
const dedupe = (ids) => { const kept = []; for (const id of ids) if (!(opts.clash?.(id, kept) ?? []).length) kept.push(id); return kept; };
function place(id, at) {
if (at) clashOut(id);
const me = cells.find((c) => c.id === id), there = at && cellOf(at.x, at.y);
if (!at) { cells = cells.filter((c) => c.id !== id); return; }
if (me) { if (there && there !== me) { there.x = me.x; there.y = me.y; } me.x = at.x; me.y = at.y; return; }
if (there) { there.id = id; return; }
if (cells.length >= BOARD.maxUnits) { toast(T.full(BOARD.maxUnits)); return; }
cells.push({ id, x: at.x, y: at.y });
}
function autoPlace(id) {
if (cells.some((c) => c.id === id)) { place(id, null); return; }
const gone = clashOut(id); if (gone) { cells.push({ id, x: gone.x, y: gone.y }); return; }
if (cells.length >= BOARD.maxUnits) { toast(T.full(BOARD.maxUnits)); return; }
const want = recommend([id])[0], spots = [want, ...[2, 1, 0].flatMap((x) => [2, 1, 3, 0, 4].map((y) => ({ x, y })))].filter((p) => !cellOf(p.x, p.y));
if (spots[0]) cells.push({ id, x: spots[0].x, y: spots[0].y });
}
const toast = (text) => { banner(text); };
let drag = null;
const GHOST = { lift: 1.1, alpha: 0.25, pad: 10 };
const ghostUnit = (id, fromBoard) => (fromBoard && s?.units.find((u) => u.side === 'hero' && u.id === id)) || { uid: `ghost:${id}`, id, side: 'hero', facing: 1, x: 0, y: 0, alive: true, mv: null, cfg: FORM_HEROES[id] ?? {} };
function ghostMake(d) {
const u = d.unit, h = heightOf(u, proj(1, Math.floor(BOARD.rows / 2)).k) * GHOST.lift, gw = Math.ceil(h * 0.95), gh = Math.ceil(h * 1.12 + GHOST.pad);
const el = document.createElement('div'); el.className = 'fm-ghost'; el.style.width = `${gw}px`; el.style.height = `${gh}px`;
const c = document.createElement('canvas'); c.width = Math.round(gw * dpr); c.height = Math.round(gh * dpr); el.appendChild(c); root.appendChild(el);
Object.assign(d, { ghost: el, gw, gh, gH: h }); ghostPaint(); if (BATTLE_BODY.chibi && !CB.has(u)) CB.load([u.id], ['idle']).then(() => { if (drag === d) ghostPaint(); });
}
function ghostPaint() {
const d = drag; if (!d?.ghost) return; const c = d.ghost.firstChild, G2 = c.getContext('2d'), fx = d.gw / 2, fy = d.gh - GHOST.pad;
G2.setTransform(dpr, 0, 0, dpr, 0, 0); G2.clearRect(0, 0, d.gw, d.gh);
G2.save(); G2.translate(fx, fy); G2.scale(1, 0.34); const r = d.gH * 0.3, gr = G2.createRadialGradient(0, 0, r * 0.15, 0, 0, r); gr.addColorStop(0, 'rgba(255,214,120,.75)'); gr.addColorStop(0.6, 'rgba(229,190,110,.35)'); gr.addColorStop(1, 'rgba(229,190,110,0)'); G2.fillStyle = gr; G2.beginPath(); G2.arc(0, 0, r, 0, TAU); G2.fill(); G2.strokeStyle = 'rgba(255,233,168,.9)'; G2.lineWidth = 2 / 0.34; G2.beginPath(); G2.arc(0, 0, r * 0.72, 0, TAU); G2.stroke(); G2.restore();
paintTo(G2, d.unit, fx, fy, d.gH, { flip: d.unit.facing < 0, first: true });
}
function ghostMove(x, y) { const d = drag; if (!d?.ghost) return; const fy = Math.max(y, d.gh - GHOST.pad); d.ghost.style.left = `${Math.round(x - d.gw / 2)}px`; d.ghost.style.top = `${Math.round(fy - (d.gh - GHOST.pad))}px`; }
function dragEnd(commit) {
const d = drag; if (!d) return; drag = null; d.off(); d.ghost?.remove();
if (commit) { const id = d.id; if (!d.moved) { if (d.fromBoard) place(id, null); else autoPlace(id); } else if (d.over) place(id, d.over); else if (d.fromBoard) place(id, null); changed(); }
paintDeploy();
}
function dragStart(ev, id, fromBoard = false) {
if (phase !== 'deploy') return;
dragEnd(false);
const r = root.getBoundingClientRect();
drag = { id, sx: ev.clientX, sy: ev.clientY, moved: false, ghost: null, over: null, fromBoard, r, unit: ghostUnit(id, fromBoard) };
const move = (e) => {
if (!drag) return;
if (!drag.ghost && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
if (!drag.ghost) { drag.moved = true; ghostMake(drag); }
const x = e.clientX - r.left, y = e.clientY - r.top; ghostMove(x, y);
const c = cellAt(x, y); drag.over = c && c.x < BOARD.mine ? c : null;
};
const up = () => dragEnd(true), cancel = () => dragEnd(false), vis = () => { if (document.hidden) dragEnd(false); };
drag.off = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('blur', cancel); document.removeEventListener('visibilitychange', vis); };
addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('blur', cancel); document.addEventListener('visibilitychange', vis);
}
let lpT = 0, tipT = 0;
const tipOf = (x, y) => { const hit = s?.units.filter((u) => u.alive).map((u) => ({ u, b: body(u) })).sort((a, b) => b.b.y - a.b.y).find(({ b }) => Math.abs(x - b.x) < Math.max(28, b.h * 0.3) && Math.abs(y - b.y) < b.h * 0.55); return hit ? { u: hit.u, b: hit.b, tags: statusOf(hit.u, s.t, SH.on) } : null; };
cv.addEventListener('pointerdown', (ev) => {
if (phase !== 'fight') return;
const r = root.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; clearTimeout(lpT);
lpT = setTimeout(() => { const hit = tipOf(x, y); if (!hit || !hit.tags.length) return; const el = Q('.fm-stip'); el.textContent = hit.tags.map((k) => T[k]).join('・'); el.style.left = `${Math.round(hit.b.x)}px`; el.style.top = `${Math.round(hit.b.y - hit.b.h * 0.62)}px`; el.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { el.hidden = true; }, 1600); }, 450);
});
for (const k of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(k, () => clearTimeout(lpT));
cv.addEventListener('pointerdown', (ev) => {
if (phase === 'deploy') {
const r = root.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
const hit = s.units.filter((u) => u.side === 'hero').map((u) => ({ u, b: body(u) })).sort((a, b) => b.b.y - a.b.y)
.find(({ b }) => Math.abs(x - b.x) < Math.max(28, b.h * 0.3) && Math.abs(y - b.y) < b.h * 0.55);
const c = hit ? { x: hit.u.x, y: hit.u.y } : cellAt(x, y), at = c && cellOf(c.x, c.y);
if (at) { dragStart(ev, at.id, true); return; }
const foe = s.units.filter((u) => u.side === 'enemy').map((u) => ({ u, b: body(u) })).sort((a, b) => b.b.y - a.b.y).find(({ b }) => Math.abs(x - b.x) < Math.max(28, b.h * 0.32) && Math.abs(y - b.y) < b.h * 0.55);
if (foe) foeCard({ type: foe.u.id, el: foe.u.el });
} else if (phase === 'fight') {
const r = root.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, hud = Q('.fm-hud').getBoundingClientRect().top - r.top;
if (y >= hud) return;
const box = (v) => { const b = body(v), w = Math.max(56, b.h * 0.5), hh = Math.max(56, b.h); return Math.abs(x - b.x) <= w / 2 && Math.abs(y - b.y) <= hh / 2; };
const foe = fixedView() ? s.units.filter((v) => v.side === 'enemy' && v.alive && box(v)).sort((a, b) => body(b).y - body(a).y)[0] : null;
if (foe) { setFocus(s, foe.uid); opts.sfx?.('focus'); return; }
const u = s.units.filter((v) => v.side === 'hero' && v.alive).find(box);
if (u) tryCast(u.uid);
}
});
Q('[data-rec]').addEventListener('click', () => {
const roster = opts.roster; cells = recommend(dedupe([...cells.map((c) => c.id), ...roster.filter((id) => !cells.some((c) => c.id === id))]));
changed(); paintDeploy();
if (opts.coachDeploy) { coach(T.coachStart); opts.onCoach?.('formrec'); opts.coachDeploy = false; tut = null; }
});
Q('[data-clear]').addEventListener('click', () => { cells = []; changed(); paintDeploy(); });
function changed() { opts.onCells?.(cells); opts.presets?.save?.(preK, cells, !opts.guided); }
let preK = 0;
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4.2-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z"/><path d="M13.5 7.5l3 3"/></svg>';
function paintPresets() {
const row = Q('.fm-pre'), P = opts.presets; row.hidden = !P || phase !== 'deploy'; if (!P) return;
row.innerHTML = ''; const names = P.names();
names.forEach((nm, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = `pp ${k === preK ? 'on' : ''}`; b.dataset.preset = String(k); b.textContent = nm; b.addEventListener('click', () => pickPreset(k)); row.append(b); });
const pen = document.createElement('button'); pen.type = 'button'; pen.className = 'pn'; pen.dataset.presetname = '1'; pen.setAttribute('aria-label', FORM97.rename); pen.innerHTML = PEN; pen.addEventListener('click', () => renameBox()); row.append(pen);
}
function pickPreset(k) {
if (phase !== 'deploy' || !opts.presets) return;
const r = opts.presets.pick(k); preK = k; opts.sfx?.('ui_tab');
cells = (r.cells ?? []).map((c) => ({ ...c })); if (!cells.length) { cells = recommend(dedupe(opts.roster)); preChip(FORM97.empty); } else preChip(FORM97.picked(opts.presets.names()[k]));
opts.onCells?.(cells); paintDeploy();
}
function preChip(text) {
root.querySelector('.fm-pchip')?.remove();
const c = document.createElement('div'); c.className = 'fm-pchip'; c.dataset.presetchip = '1'; c.textContent = text; root.append(c);
setTimeout(() => c.remove(), 1150);
}
function renameBox() {
const k = preK, w = document.createElement('div'); w.className = 'fm-rn'; w.dataset.renamebox = '1';
w.innerHTML = `<div class="bx dl98"><h3>${FORM97.rename}</h3><p>${FORM97.renameNote}</p><input type="text" maxlength="4" autocomplete="off" spellcheck="false">${dlg98Row({ no: FORM97.cancel, ok: FORM97.ok, noData: 'data-rnno', okData: 'data-rnok' })}</div>`;
const inp = w.querySelector('input'), note = w.querySelector('p'); inp.value = opts.presets.names()[k];
const close = () => w.remove();
const ok = () => { const r = opts.presets.rename(k, inp.value); if (!r.ok) { note.textContent = FORM97.tooShort; note.className = 'err'; return; } close(); toast(FORM97.renamed(r.name)); paintPresets(); };
w.addEventListener('pointerdown', (ev) => ev.stopPropagation());
w.addEventListener('click', (ev) => { if (ev.target === w || ev.target.closest('[data-rnno]')) close(); else if (ev.target.closest('[data-rnok]')) ok(); });
inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ok(); });
root.append(w); setTimeout(() => { inp.focus(); inp.select(); }, 30);
}
function foeList() { if (!s) return []; return [...s.units.filter((u) => u.side === 'enemy').map((u) => ({ type: u.id, el: u.el })), ...(s.waves ?? []).flat().map(([, , t, el]) => ({ type: t, el: el ?? null }))]; }
function mainFoe() { const L = foeList(); return L.find((f) => FORM_ENEMIES[f.type]?.boss) ?? L.find((f) => f.el && f.el === opts.elem) ?? L[0] ?? null; }
function foeCard(f) {
if (!f) return; const boss = FORM_ENEMIES[f.type]?.boss, wk = boss && opts.weekly ? { name: FORM97.weeklyName, color: opts.weekly.color, hue: opts.weekly.hue } : null, skin = boss && !wk ? opts.bossSkin ?? null : null;
const id = wk ? 'weekly' : skin?.id ?? f.type;
enemyCard(root, enemyInfo({ type: f.type, el: f.el, skin, weekly: wk, bossElem: s?.bossElem ?? null, exp: s?.exp ?? null, seen: opts.seen ? opts.seen(id) : true }), { sound: opts.sfx });
}
Q('[data-elemchip]').addEventListener('click', () => { if (phase === 'deploy') foeCard(mainFoe()); });
Q('[data-go]').addEventListener('click', () => { if (!cells.length) { toast(T.needOne); return; } opts.onSave?.(cells); opts.presets?.save?.(preK, cells); fight(); });
const avs = new Map();
function buildAvatars() {
const box = Q('.fm-ults'); box.innerHTML = ''; avs.clear();
for (const u of s.units.filter((x) => x.side === 'hero')) {
const b = document.createElement('button'); b.type = 'button'; b.className = `fm-av ${o.rarityOf?.(u.id) ?? 'sr'}`; b.dataset.unit = u.uid;
b.innerHTML = `<img alt="" src="${o.avatarOf?.(u.id) || o.portraitOf?.(u.id) || ''}" data-fb140="${o.portraitOf?.(u.id) ?? ''}"><s></s><i></i><b class="nm">${nameOf(u)}</b><em>${T.ultTag}</em>${charBadge(u.id, 16, 'tl')}`; b.setAttribute('aria-label', nameOf(u));
b.addEventListener('click', () => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); tryCast(u.uid); });
box.appendChild(b); avs.set(u.uid, b);
}
}
function paintChain() {
const H = chainHud(s, cxHold), cb = Q('.fm-chainbar'), on = H.on && phase === 'fight';
if (on) { const n = Math.max(2, H.n, cxN); cb.firstChild.textContent = T.chainLine(n, Math.round(((FIXED.chainK[n] ?? 1) - 1) * 100)); cb.lastChild.textContent = T.chainSum(Math.round(cxSum).toLocaleString('en-US')); }
else if (cb.classList.contains('on')) { cxN = 0; cxHold = -1; }
cb.classList.toggle('on', on); paintSeals(on ? Math.max(2, H.n, cxN) : 0);
}
function paintSeals(n) {
const box = Q('.fm-seals'), key = n ? `${n}|${cxWho.slice(0, 3).map((u) => u?.uid ?? '').join(',')}` : '';
if (key === sealKey) return; sealKey = key; box.classList.toggle('on', n > 0); if (!n) return;
[...box.children].forEach((el, i) => {
const u = cxWho[i], pic = el.querySelector('.pic'), img = pic.querySelector('img'); el.classList.toggle('done', i < n - 1 && !!u); el.classList.toggle('now', i === n - 1); el.classList.toggle('empty', !u || i >= n);
const src = u && i < n ? o.portraitOf?.(u.id) ?? o.avatarOf?.(u.id) ?? '' : '';
if (!src) img?.remove(); else if (!img) { pic.innerHTML = `<img alt="" data-fb140="${o.avatarOf?.(u.id) ?? ''}">`; pic.firstElementChild.src = src; } else if (img.getAttribute('src') !== src) img.src = src;
el.querySelector('em').textContent = u && i < n ? nameOf(u) : '';
});
}
function tryCast(uid) { if (phase === 'fight' && castUlt(s, uid, { manual: true })) { hush(); paintHud(); } }
const barSlotFree = () => Q('.fm-boss').hidden && !opts.weekly && !Q('.fm-chain').classList.contains('on');
function coachTopOut(c) {
const rr = root.getBoundingClientRect(), z = parseFloat(getComputedStyle(root).getPropertyValue('--fmz')) || 1, o = Q('.fm-order'), ob = o && !o.hidden ? o.getBoundingClientRect() : null, E = band()?.edge;
c.classList.remove('t1', 't2', 't3'); c.style.left = ''; c.style.right = ''; let h = c.getBoundingClientRect().height;
if (!rr.height || !h || !(ob?.height || E)) return null;
const bars = Q('.fm-bars')?.getBoundingClientRect();
if (ob?.height && bars?.height && barSlotFree()) {
c.classList.add('strip');
if (c.scrollWidth > c.clientWidth) c.classList.add('compact');
const h2 = c.getBoundingClientRect().height;
if (ob.top - bars.bottom >= h2 + 4 && c.scrollWidth <= c.clientWidth) {
return Math.round(((bars.bottom + ob.top - h2) / 2 - rr.top) / z);
}
c.classList.remove('strip', 'compact');
}
const under = ob?.height ? ob.bottom - rr.top + 4 : null, free = camB ? camB.t : E ? E.t : 0, tag = 12 * z;
if (under != null && free - under >= h + tag + 4) return Math.round((under + tag) / z);
const pz = Q('[data-pause]'), pr = pz && !pz.hidden ? pz.getBoundingClientRect() : null;
if (pr?.width) { if (pr.left + pr.width / 2 > rr.left + rr.width / 2) c.style.right = `${Math.ceil((rr.right - pr.left + COACH_GAP * z) / z)}px`; else c.style.left = `${Math.ceil((pr.right - rr.left + COACH_GAP * z) / z)}px`; }
const sat = parseFloat(getComputedStyle(root).getPropertyValue('--fm-sat')) || 0, lim = (ob?.height ? ob.top - rr.top : E.t) - 4, min = sat + tag + 2;
for (const k of ['', 't1', 't2', 't3']) { if (k) c.classList.add(k); h = c.getBoundingClientRect().height; if (lim - h >= min) break; }
return Math.round(Math.max(min, lim - h) / z);
}
function coachHide(on) {
for (const e of root.querySelectorAll('.fm-chid')) e.classList.remove('fm-chid');
const c = Q('.fm-coach'); if (!on || !c.classList.contains('on')) return;
const b = c.getBoundingClientRect(), z = parseFloat(getComputedStyle(root).getPropertyValue('--fmz')) || 1; if (!b.width) return;
for (const e of [...root.children, ...(Q('.fm-top')?.children ?? [])]) { if (e === c || e.hidden || e.matches('canvas,.fm-top,.fm-order,[data-pause],.fm-finger,.fm-hint,.fm-banner,.fm-pz,.fm-load') || e.querySelector('canvas,[data-pause]')) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.height > 120 * z) continue; if (r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) e.classList.add('fm-chid'); }
}
function ultCoachBottom() {
const r = root.getBoundingClientRect(), tops = [...root.querySelectorAll('.fm-av, [data-auto], [data-speed]')].map((a) => a.getBoundingClientRect().top).filter((v) => v > r.top + r.height / 2), z = parseFloat(getComputedStyle(root).getPropertyValue('--fmz')) || 1;
return tops.length && r.height ? `${Math.round((r.bottom - Math.min(...tops)) / z + 40)}px` : 'calc(var(--fmsab, var(--fm-sab)) + 158px)';
}
let coached = false;
const banUp = () => UC.active() || time < ciUntil;
let ciUntil = 0;
function coachHit() {
if (Q('.fm-coach').classList.contains('strip') && !barSlotFree()) return true;
const c = Q('.fm-coach'), pb = PL.box(); if (!pb || !c.classList.contains('on')) return false;
const r = c.getBoundingClientRect(), rr = root.getBoundingClientRect(), l = r.left - rr.left, t0 = r.top - rr.top - 12;
return pb.l < l + r.width && pb.r > l && pb.t < t0 + r.height + 12 && pb.b > t0;
}
function paintHud() {
if (!s) return;
{ const w = banUp() || coachHit(); for (const el of [Q('.fm-coach'), Q('.fm-finger')]) if (el && el.classList.contains('wait') !== w) el.classList.toggle('wait', w); }
{
const C = s.chain, left = C ? C.until - s.t : 0, ready = phase === 'fight' && s.fixed && C && left > 0 && C.n < 3 && s.units.some((u) => u.side === 'hero' && u.alive && u.energy >= ENERGY.max), el = Q('.fm-chain');
root.classList.toggle('fm-chainon', !!ready); el.classList.toggle('on', !!ready);
if (ready) { el.querySelector('b').textContent = T.chain(C.n + 1); el.style.setProperty('--w', `${Math.max(0, left / FIXED.chainWin) * 100}%`); if (opts.coachChain && !s.autoUlt && !banUp()) { opts.coachChain = false; coach(T.coachChain, 'ult'); opts.onCoach?.('formchain'); } }
if (opts.coachFocus && phase === 'fight' && s.fixed && s.t > 3 && !banUp() && !s.focus && s.units.filter((u) => u.alive && u.side === 'enemy').length >= 2) { opts.coachFocus = false; coach(T.coachFocus, 'ult'); opts.onCoach?.('formfocus'); }
}
paintChain();
if (opts.weekly) { const W = Q('.fm-wdmg'); W.hidden = phase !== 'fight'; W.firstChild.textContent = T.wdmg; W.lastChild.textContent = formatCount(s.bossDmg ?? 0); }
const left = timeLeft(s), clock = Q('.fm-clock');
if (s.turn) { const n = Math.min(turnOf(s), turnLimit(s)), N = turnLimit(s), key = `${n}/${N}`; if (clock.dataset.k !== key) { clock.dataset.k = key; clock.innerHTML = `<b>${T.turnNo(n)}</b><small>${T.turnCap(N)}</small>`; } if (!clock.classList.contains('turn')) clock.classList.add('turn'); if (clock.classList.contains('low') !== (N - n < 1)) clock.classList.toggle('low', N - n < 1); }
else { clock.classList.remove('turn'); delete clock.dataset.k; clock.textContent = `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, '0')}`; clock.classList.toggle('low', left <= 15); }
paintOrder();
const sum = (side) => s.units.filter((u) => u.side === side).reduce((a, u) => [a[0] + u.hp, a[1] + u.max], [0, 0]);
const [mh, mm] = sum('hero'), [eh, em] = sum('enemy');
const boss = s.units.find((u) => u.alive && u.side === 'enemy' && u.cfg.boss), bb = Q('.fm-boss'); { const hid = !boss || phase !== 'fight'; if (bb.hidden !== hid) bb.hidden = hid; }
if (boss) { bb.querySelector('span').textContent = nameOf(boss); bb.querySelector('div').style.setProperty('--h', `${(boss.hp / boss.max) * 100}%`); }
Q('.fm-bars .me').style.setProperty('--h', `${mm ? (mh / mm) * 100 : 0}%`); Q('.fm-bars .foe').style.setProperty('--h', `${em ? (eh / em) * 100 : 0}%`);
for (const [uid, b] of avs) {
const u = unitOf(s, uid), full = u.alive && u.energy >= ENERGY.max && phase === 'fight' && s.phase === 'fight';
b.style.setProperty('--e', `${Math.round((u.energy / ENERGY.max) * 100)}%`); b.style.setProperty('--h', `${Math.round((u.hp / u.max) * 100)}%`);
b.classList.toggle('full', full && !s.autoUlt); b.classList.toggle('dead', !u.alive);
if (full && !s.autoUlt && opts.coachUlt && !coached && !banUp()) { coached = true; coach(T.coachUlt, 'ult'); point(b); }
}
{ const b = Q('[data-auto]'), on = !!s.autoUlt, tx = on ? T.autoOn : T.auto; if (b.classList.contains('on') !== on) b.classList.toggle('on', on); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on)); if (b.textContent !== tx) b.textContent = tx; }  { const b = Q('[data-speed]'), tx = T.speed(tier); if (b.textContent !== tx) b.textContent = tx; }
}
const tip = (u, act = 'attack') => {
const pp = posOf(u, acc), p = proj(pp.x, pp.y), h = heightOf(u, p.k), ua = uaOf(u), R = ua && rigOf(u.id), m = ua?.tip?.();
if (m && R) { const sc = h / R.height; return { x: p.x + u.facing * m.x * sc, y: p.y - m.y * sc }; }
const so = spread.get(u.uid), A = CB.has(u) ? CHIBI_ANCHORS[u.id]?.[act] ?? CHIBI_ANCHORS[u.id]?.attack : null, foot = { x: p.x + (so?.x ?? 0), y: p.y + (so?.y ?? 0) };
if (A) return anchorAt(foot, h, u.facing || 1, A);
return { x: foot.x + u.facing * h * 0.22, y: foot.y - h * 0.55 };
};
const body = (u) => { const pp = posOf(u, acc), p = proj(pp.x, pp.y), h = heightOf(u, p.k), o = spread.get(u.uid); return { x: p.x + (o?.x ?? 0), y: p.y + (o?.y ?? 0) - h * 0.45, h, k: p.k }; };
function visibleBody(u) {
const d = fixedView() && drawn.get(u.uid);
return d && time - d.t < .2 ? { x:d.x, y:d.y-d.h*.45, h:d.h, k:d.k } : body(u);
}
function moveLimits(u) {
const h = body(u).h, box = figOf(u,h), edge = band()?.edge;
if (!box || !edge) return null;
const m = vc && camNow(), k = m?.k ?? 1, cx = m?.cx ?? 0;
const margin = Math.max(-box.l,box.r,h*.28) + 3;
return { l:(edge.l-cx)/k+margin, r:(edge.r-cx)/k-margin };
}
function castTip(u, act) {
const b = visibleBody(u), a = CHIBI_ANCHORS[u.id]?.[act];
if (!a || !CB.has(u)) return tip(u,act);
const dir = SH.offset(u)?.flip ? -(u.facing || 1) : (u.facing || 1);
return anchorAt({ x:b.x, y:b.y+b.h*.45 }, b.h, dir, a);
}
function castFrom(u, to, act) {
const p = castTip(u, act); if (!to) return p;
const b = visibleBody(u), d = Math.sign(to.x - b.x); if (!d) return p;
const lim = to.x - d * (to.h ?? b.h) * CAST162.gap; if ((p.x - lim) * d <= 0) return p;
return { x: (lim - b.x) * d > 0 ? lim : b.x, y: p.y };
}
function castNear(u, to, act) { const p = castTip(u, act), b = visibleBody(u), d = Math.sign(to.x - b.x); return !!d && (to.x - d * (to.h ?? b.h) * CAST162.gap - p.x) * d < 0; }
function castFlash(u, to, act) { const p = castTip(u, act), b = visibleBody(u), d = Math.sign(to.x - b.x) || 1; return (to.x - p.x) * d > 0 ? p : { x: b.x + d * b.h * CAST163.hand, y: p.y }; }
function drawTrace(c, from, to, color, width, opacity) {
if (opacity <= .01 || Math.hypot(from.x-to.x,from.y-to.y) < 3) return;
c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round';
const ribbon = c.createLinearGradient(from.x,from.y,to.x,to.y);
ribbon.addColorStop(0,`rgba(${color},0)`); ribbon.addColorStop(.76,`rgba(${color},.96)`); ribbon.addColorStop(1,'#fff9dd');
c.strokeStyle = ribbon; c.beginPath(); c.moveTo(from.x,from.y); c.lineTo(to.x,to.y);
if (!FX.low()) { c.globalAlpha = opacity*.24; c.lineWidth = width*3.4; c.stroke(); }
c.lineWidth = width; c.globalAlpha = opacity; c.stroke(); c.restore();
}
function traceImpact(u, hit, act) {
if (reduced) return;
const from = castFrom(u, { x: hit.x, h: hit.h }, act), color = lookOf(u.id)?.c ?? '238,197,116', width = barK(W)*2;
FX.raw({ kind:'draw', max:.145 / Math.max(1,speed), fn:(c,k)=>{
const tail = { x:from.x+(hit.x-from.x)*k, y:from.y+(hit.y-from.y)*k };
drawTrace(c,tail,hit,color,width*(1.15-k),.84*(1-k));
} });
}
const spread = new Map();
function spreadOf(u, dt) {
let tx = 0, ty = 0; const G2 = geo();
const near = (v) => Math.abs(v.x - u.x) <= 1 && Math.abs(v.y - u.y) <= 1;
const h = u.mv === null ? s.units.filter((v) => v.alive && v.side === 'hero' && near(v)).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0] : null;
if (h) {
tx = (u.x === h.x ? 1 : Math.sign(u.x - h.x)) * G2.colW * (u.x === h.x ? 0.46 : 0.2);
const pals = s.units.filter((v) => v.alive && v.side === 'enemy' && Math.abs(v.x - h.x) <= 1 && Math.abs(v.y - h.y) <= 1).sort((a, b) => a.y - b.y || a.x - b.x);
ty = (pals.indexOf(u) - (pals.length - 1) / 2) * G2.rowH * 0.1;
}
const o = spread.get(u.uid) ?? { x: 0, y: 0 }, k = Math.min(1, dt * 8); o.x += (tx - o.x) * k; o.y += (ty - o.y) * k; spread.set(u.uid, o); return o;
}
function flySlash(u, t, impact) {
return { shot:'slash', id:u.id, owner:u.uid, to:t.uid, life:0, max:Math.max(.06, impact) };
}
const ultSnd = new Set(), HIT_RANK = { foe_down: 3, hit_crit: 2, hit: 1, hit_ally: 0 };
function hitSfx(e) {
const u = unitOf(s, e.id); if (!u) return;
if (e.ult && u.side === 'hero' && ultSnd.delete(e.id)) { opts.sfx?.(`ult_${u.id}`, { tempo: Math.max(1, speed) }); return; }
let name = null;
for (const h of e.hits ?? []) { const t = unitOf(s, h.id); if (!t || !(h.dmg > 0)) continue; const n = h.killed && t.side === 'enemy' ? 'foe_down' : h.crit ? 'hit_crit' : t.side === 'hero' ? 'hit_ally' : 'hit'; if (!name || HIT_RANK[n] > HIT_RANK[name]) name = n; }
if (name) opts.sfx?.(name, { tempo: Math.max(1, speed) });
}
function onEvent(e) {
if ((e.type === 'attack' || e.type === 'skill' || e.type === 'ult') && s.turn) actTarget = e.target ?? null;
if (e.type === 'move') {  }
else if (e.type === 'attack') {
const u = unitOf(s, e.id), t = unitOf(s, e.target), ua = uaOf(u);
const orb = fixedView() && u.side === 'enemy' && u.id === 'runner' && (SH.has(u) || CB.has(u));
const lunged = !orb && fixedView() && SH.lunge(u, t, e.impact, e.chainN > 1 ? (e.chainN - 1) * e.gap : 0);
camFocus(u, [t]);
const sf = fixedView() && !lunged && !orb && t && e.shot !== 'slash' ? SH.stepFwd(u, t, e.impact, e.chainN > 1 ? (e.chainN - 1) * e.gap : 0) : null, tipF = () => { const q = tip(u); return sf ? { x: q.x + sf.dx, y: q.y + sf.dy } : q; };
if (orb && t) fx.shots.push({ shot: 'orb', id: u.id, from: (() => { const b = body(u); return { x: b.x + (u.facing || -1) * b.h * 0.35, y: b.y - b.h * 0.12 }; })(),  to: t.uid, life: -e.impact * 0.45, max: e.impact * 0.55, seed: Math.random() });
if (fixedView() && !lunged && t && u.side === 'hero' && e.shot === 'slash' && !SH.offset(u) && !reduced) {
const trail = flySlash(u, t, e.impact);
trail.life = -(e.after ?? 0);
trail.max = Math.max(.06, trail.max + trail.life);
fx.shots.push(trail);
}
if (e.charge) ENEMY_FX.charge(C, u);
if (SHEET(u) && SH.attack(u, e)) {  } else if (CB.play(u, 'attack', { at: atkSync(e), after: e.after ?? 0 })) {  } else if (ua) ua.play('attack'); else anim.set(u.uid, { type: 'attack', t0: time, len: 0.26, melee: e.shot === 'slash' && !lunged, dir: u.facing });
const LK = lookOf(u.id);
if (u.side === 'hero') opts.sfx?.(e.shot === 'slash' ? 'atk_slash' : 'atk_cast', { tempo: Math.max(1, speed) });
if (e.shot !== 'slash' && t && !lunged && !orb) for (let i = 0; i < (e.chainN ?? 1); i++) fx.shots.push({ shot: e.shot, id: u.id, owner: u.uid, cast: !i && LK && cbFx(u, 'arc', 1), hide: cbFx(u, 'shotHide', 0), from: tipF(), to: t.uid, life: -(e.windup ?? 0) - (e.after ?? 0) - i * (e.gap ?? 0), max: Math.max(0.06, e.impact - (e.after ?? 0) - (e.windup ?? 0)), seed: Math.random() });
} else if (e.type === 'skill') { const u = unitOf(s, e.id), t = unitOf(s, e.target); camFocus(u, [t]); SH.skill(u, t, e);
if (fixedView() && t && RANGED_ANCHOR.includes(u.id) && !reduced && t.uid !== u.uid) {
const travel = Math.max(.065,Math.min(.24,e.impact * .65));
fx.shots.push({ shot:'skill', id:u.id, owner:u.uid, to:t.uid, life:Math.min(0,travel-e.impact), max:travel, seed:0 });
}
if (!SHEET(u) && !CB.play(u, 'skill', { at: Array.from({ length: u.skill?.hits ?? 1 }, (_, i) => e.impact + i * (u.skill?.gap ?? 0.12)) })) uaOf(u)?.play('skill'); log(T.logSkill(nameOf(u), T.skillName[u.id] ?? '')); }
else if (e.type === 'ult') {
const u = unitOf(s, e.id), ua = uaOf(u); camFocus(u, [unitOf(s, e.target)], true);
if (u?.side === 'hero' && !chainHud(s, cxHold).on) { cxSum = 0; cxWho = [u]; }
if (u?.side === 'hero') { opts.sfx?.('ult_charge', { tempo: Math.max(1, speed) }); ultSnd.add(e.id); const L = opts.ultLine?.(u.id); if (L) later(1.1 / speed, () => { if (!u.alive) return; const b = body(u); FX.number(b.x, b.y - b.h * 1.08, L, { kind: 'ult' }); }); }
if (u.side === 'hero') {
const d = cutin(u); freeze = Math.max(freeze, d); log(T.logUlt(nameOf(u))); SH.ultPrep?.(u, e);
later(d, () => {
ULT_FX[e.kind]?.cast(C, u, e);
if (fixedView() && MELEE.includes(u.id) && e.kind !== 'aegis' && e.kind !== 'mend') { const t = unitOf(s, e.target), foes = s.units.filter((x) => x.alive && x.side !== u.side); if (t?.alive) SH.ultMove(u, t, null, e.kind === 'dash'); else if (foes.length) { const fx0 = Math.min(...foes.map((x) => x.x)), fr = foes.filter((x) => x.x === fx0).map((x) => body(x)); SH.ultMove(u, null, { x: fr.reduce((m, b) => m + b.x, 0) / fr.length, y: fr.reduce((m, b) => m + b.y, 0) / fr.length }); } }
if (CB.play(u, 'ult', { ev: true })) {  } else if (ua) ua.play('skill'); else anim.set(u.uid, { type: 'skill', t0: time, len: 0.45, melee: true, dir: u.facing });
}, 'cut');
} else {
const t = unitOf(s, e.target);
if (!skipping && T.foeCall?.[e.kind]) PL.show(u.uid, T.foeCall[e.kind]);
if (fixedView() && t) SH.lunge(u,t,.25);
if (CB.play(u, 'attack', { ev: true })) {  } else if (ua) ua.play('attack'); else anim.set(u.uid, { type: 'attack', t0: time + freeze, len: 0.45, melee: true, dir: u.facing });
}
} else if (e.type === 'dash') { const u = unitOf(s, e.id); anim.set(u.uid, { type: 'dash', t0: time, len: e.dur, charge: !!e.charge, from: e.from }); if (e.charge) ENEMY_FX.charge(C, u); }
else if (e.type === 'hit') { if (e.retarget) { const u = unitOf(s, e.id), t = unitOf(s, e.target); if (u && t && !SH.retarget?.(u, t)) anim.set(u.uid, { type: 'attack', t0: time, len: 0.12, melee: false, dir: u.facing }); }  hitSfx(e); if (e.ult) CB.hit(unitOf(s, e.id)); { const u0 = unitOf(s, e.id), fr = u0 && CB.frame(u0); if (fr && cbLog.length < 600) cbLog.push({ id: u0.id, a: fr.name, f: +fr.f.toFixed(2), kind: e.kind, n: e.n ?? 0, ult: !!e.ult, skill: !!e.skill }); }  if (e.ult && SH.ultHit(e)) return; applyHits(e); const u = unitOf(s, e.id); if (e.skill) SH.skillHit(e, u);  if (e.ult && u?.side === 'hero' && !SH.ultHitFx?.(u, e) && !(SH.on && e.kind === 'aegis')) ULT_FX[e.kind]?.impact(C, u, e.hits.map((h) => unitOf(s, h.id)).filter((t) => t && t.side !== u.side), s.units.filter((m) => m.alive && m.side === u.side), e); }
else if (e.type === 'boom') { const u = unitOf(s, e.id); log(T.logBoom(nameOf(u))); const go = () => { ENEMY_FX.boom(C, u); applyHits({ hits: e.hits, kind: 'boom' }); }; if (opts.show && (SH.has(u) || CB.has(u))) later(0.25 / speed, go); else go(); }
else if (e.type === 'summon') {
const b = unitOf(s, e.by), w = unitOf(s, e.id), ua = b && uaOf(b); if (ua) ua.play(rigOf(b.id)?.anims?.summon ? 'summon' : 'attack'); else if (b) CB.play(b, 'attack');
ENEMY_FX.summon(C, b, e.x, e.y); anim.set(w.uid, { type: 'born', t0: time, len: 0.45 }); relayout(); spread.set(w.uid, { ...(lay.get(w.uid) ?? { x: 0, y: 0 }) });
if (!e.second) log(T.logSummon(nameOf(b), nameOf(w)));
} else if (e.type === 'wave') {
if (BATTLE_BODY.chibi) later(KILL133.down + 1, () => { if (!s) return; const need = new Set([...s.units.filter((u) => u.side === 'hero' || u.alive).map((u) => u.id), ...(s.waves ?? []).flat().map((c) => c[2])]); if (need.has('boss')) need.add('walker'); CB.only([...need]); });
banner(T.waveBanner(e.n, e.of)); if (s.units.some((x) => x.alive && x.side === 'enemy' && x.cfg?.boss)) opts.onBoss?.();
for (const id of e.ids) anim.set(id, { type: 'enter', t0: time, len: s.fixed ? 0.3 : 0.7 });
relayout(); for (const id of e.ids) spread.set(id, { ...(lay.get(id) ?? { x: 0, y: 0 }) });
for (const u of s.units) if (u.side === 'hero' && u.alive) { const b = body(u); FX.rise(b.x, b.y + b.h * 0.4, b.h * 0.25, { n: 5, color: '150,255,180', h: 50 }); }
} else if (e.type === 'focusKill') { const t = unitOf(s, e.id); if (t) { const b = body(t); FX.number(b.x, b.y - b.h * 0.9, T.focusKill, { kind: 'ult' }); } opts.sfx?.('burst_ready'); }
else if (e.type === 'chain') { cxN = e.n; cxHold = s.t + CHAIN_HOLD; { const cu = unitOf(s, e.id); if (cu) cxWho[e.n - 1] = cu; } const cb = Q('.fm-chainbar'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); paintChain(); opts.sfx?.('chain', { tempo: Math.max(1, speed) }); }
else if (e.type === 'kill') { const by = unitOf(s, e.by), t = unitOf(s, e.id); if (by && t) log(T.logKill(nameOf(by), nameOf(t))); }
else if (e.type === 'end') {
endInfo = e; endAt = time + (skipping ? 0 : opts.show && e.won ? 2.6 : e.won ? 1.6 : 1.4);
if (opts.weekly) { wordHunt(); endAt = time + (skipping ? 0 : 1.6); } else { word(e.won); if (!e.won && e.timeUp) banner(T.timeUp); }
if (e.won) for (const u of s.units) if (u.side === 'hero' && u.alive) { const ua = uaOf(u); if (SHEET(u) && SH.win(u)) continue; if (CB.play(u, 'win')) continue; if (ua) ua.play('win'); else anim.set(u.uid, { type: 'win', t0: time, len: 1.2 }); }
}
}
let orderKey = '';
function paintOrder() {
const el = Q('.fm-order'), on = !!s?.turn && phase === 'fight' && s.phase === 'fight';
const was = el.hidden; el.hidden = !on; if (!on) { orderKey = ''; return; }
if (was && bandC && phase === 'fight') { const ob = el.getBoundingClientRect().bottom - root.getBoundingClientRect().top; if (ob > 0 && bandC.edge.t < ob + FIELD.edgeY - 0.5) { bandC = null; relayout(); } }
const L = forecast(s, 6), key = L.map((x) => `${x.uid}:${x.kind}${x.now ? '*' : ''}`).join(','); if (key === orderKey) return; orderKey = key;
el.innerHTML = L.map((x, i) => { const u = unitOf(s, x.uid), src = u.side === 'hero' ? o.avatarOf?.(u.id) ?? '' : `assets/show/icon-${u.id}.webp`, tag = T.orderTag[x.kind]; return `<i data-u="${x.uid}" data-k="${x.kind}" class="${u.side === 'hero' ? 'me' : 'foe'}${x.now ? ' now' : ''}${u.side === 'enemy' ? ' fig' : ''}${tag ? (x.kind === 'ult' ? ' ult' : ' boss') : ''}"><span><img alt="" src="${src}"></span>${tag ? `<b>${tag}</b>` : ''}</i>`; }).join('');
}
const stat = (uid) => { let o2 = stats.get(uid); if (!o2) stats.set(uid, o2 = { dmg: 0, heal: 0, taken: 0 }); return o2; };
function foeHit(b, hx, away, heavy) {
const sz = capHit(b.h * (heavy ? FOE_HIT.heavy : FOE_HIT.normal), b.h), { rot, y:y0 } = b;
const ok = !!FX.sprites[FOE_HIT.sprite];
if (ok) FX.raw({ kind: 'draw', max: heavy ? 0.26 : 0.18, fn: (g2, k) => { FX.sprite(g2, FOE_HIT.sprite, hx, y0, sz * (0.85 + k * 0.3), sz * (0.85 + k * 0.3), (1 - k * k) * .8, rot, away < 0); } });
FX.sparks(hx, y0, away, { n: heavy ? 12 : 5, color: '214,170,255', speed: heavy ? 320 : 220 });
if (heavy) FX.shake(FOE_HIT.shake, FOE_HIT.shakeT);
return ok;
}
function applyHits(e, quiet = false) {
const by = e.id ? unitOf(s, e.id) : null;
for (const h of e.hits) { const t = unitOf(s, h.id), v = (h.dmg || 0) + (h.absorbed || 0); if (by?.side === 'hero' && t?.side === 'enemy' && v) { stat(by.uid).dmg += v; if (e.ult) cxSum += v; } if (by?.side === 'hero' && h.heal) stat(by.uid).heal += h.heal; if (t?.side === 'hero' && v) stat(t.uid).taken += v; }
let stop = 0, quake = 0, nth = 0;
if (e.chain) for (const h of e.hits) { const ck = `${e.id}:${h.id}`; if (h.crit) chainCrit.add(ck); }
const atlas = e.ult && by?.side === 'hero' && SH.hasUltAtlas(by);
const plain = !(e.skill && SH.on && by?.side === 'hero');
for (const h of e.hits) {
const t = unitOf(s, h.id); if (!t) continue;
const b = visibleBody(t);
if (h.dmg || h.absorbed) {
const kind = !h.dmg ? 'shield' : h.crit ? 'crit' : e.ult ? 'ult' : t.side === 'hero' ? 'hurt' : 'dmg';
if (!quiet && e.chain) FX.number(b.x, b.y - b.h * 0.62, '', { kind, key: h.id, el: h.el ?? 0, sum: `c${e.id}:${h.id}`, add: (h.dmg || 0) + (h.absorbed || 0), mark: T.critMark, last: !!e.last, ec: ELEMENTS[by?.el]?.color ?? null });
else if (!quiet) FX.number(b.x, b.y - b.h * 0.62, kind === 'crit' && !fixedView() ? `${h.dmg}${T.critMark}` : String(h.dmg || h.absorbed), { kind, key: h.id, delay: Math.min(5, nth++) * NUM.gap, el: h.el ?? 0, ec: ELEMENTS[by?.el]?.color ?? null });
if (h.crit && SH.on) critAt.set(h.id, time + 0.24);
const from = by ? visibleBody(by) : { x:b.x+t.facing, y:b.y };
const path = strikePath(from,b,by?.facing ?? -t.facing), away = path.away;
const hx = b.x - away * b.h * 0.6 * 0.25 * Math.abs(path.ux), hy = b.y - path.uy * b.h * .15;
const shot = e.shot, HL = by?.side === 'hero' && !e.ult ? lookOf(by.id) : null;
if (!plain || atlas) {  }
else if (e.kind === 'boom') FX.sparks(b.x, b.y, away, { n: 6, color: '255,150,90' });
else if (e.kind === 'burn') FX.rise(b.x, b.y, b.h * 0.2, { n: 4, color: '255,150,70', h: 50, life: 0.5 });
else if (HL && shot !== 'slash' && shot !== 'heal') { if (shot === 'shell') FX.explode(b.x, b.y + b.h * 0.2, geo().colW * 0.45, { n: 8, color: HL.c, ring: HL.c2, smoke: false }); else { FX.stars(b.x, b.y, { color: HL.c2, r: 14 }); FX.sparks(b.x, b.y, away, { n: shot === 'pellet' ? 9 : 6, color: HL.c }); } }
else if (shot === 'shell' || e.kind === 'blast' || e.kind === 'bombard') FX.explode(b.x, b.y + b.h * 0.2, geo().colW * 0.45, { n: 8 });
else if (shot === 'slash' && SH.on && by?.side === 'hero') { const sz = capHit(b.h * 1.15, b.h) / 1.25, rot = path.rot; const sa = cbFx(by, 'slash'); if (sa > 0) FX.raw({ kind: 'draw', max: 0.2, fn: (g2, k) => { FX.sprite(g2, 'slash-teal', hx, hy, sz * (1 + k * 0.25), sz * (1 + k * 0.25), (1 - k) * sa, rot, away < 0); } }); }
else if (by?.side === 'enemy' && by.id === 'runner' && e.kind === 'normal') {
FX.stars(hx,hy,{color:'206,141,255',r:b.h*.14});
FX.sparks(hx,hy,away,{n:5,color:'183,132,255',speed:185});
}
else if (by?.side === 'enemy' && (shot === 'slash' || ['dash', 'heavy', 'smash', 'front'].includes(e.kind))) foeHit({ h:b.h, y:hy, rot:path.rot }, hx, away, e.ult || FOE_HEAVY.includes(e.kind));
else if (shot === 'slash' || ['dash', 'heavy', 'smash', 'front'].includes(e.kind)) { const big = !!(e.ult || h.crit), sz = capHit(b.h * (big ? 1.15 : 0.95), b.h) / 1.25, rot = path.rot, nm = big ? 'slash-violet' : 'slash-teal'; FX.raw({ kind: 'draw', max: big ? 0.26 : 0.2, fn: (g2, k) => { FX.sprite(g2, nm, hx, hy, sz * (1 + k * 0.25), sz * (1 + k * 0.25), 1 - k, rot, away < 0); } }); FX.slashHit(hx, hy, away, b.h * (e.ult ? 0.6 : 0.42), { big }); }
else if (shot === 'beam' || e.kind === 'pierce') { FX.stars(b.x, b.y, { color: '200,170,255', r: 16 }); FX.sparks(b.x, b.y, away, { n: 6, color: '210,180,255' }); }
else if (shot === 'heal') FX.stars(b.x, b.y, { color: '160,255,170' });
else { FX.stars(b.x, b.y); if (h.crit) FX.sparks(b.x, b.y, away, { n: 6 }); }
if (SH.on && by?.side === 'hero' && e.kind === 'normal') SH.hitSpark(by, b.x, b.y, away);
if (h.crit && plain && !atlas && shot !== 'slash' && !e.ult) { const melee = shot === 'slash', bx = melee ? hx : b.x, by2 = b.y, sz = b.h * (melee ? 1.0 : 0.75), rot = Math.random() * 0.6 - 0.3; if (!(by?.side === 'enemy' && melee)) FX.raw({ kind: 'draw', max: 0.24, fn: (g2, k) => { FX.sprite(g2, melee ? 'slash-violet' : 'burst-star', bx, by2, sz * (1 + k * 0.2), sz * (1 + k * 0.2), 1 - k, rot, away < 0); } }); }
if (e.kind !== 'burn' && (!e.chain || e.last)) stop = Math.max(stop, e.ult ? 0.12 : h.crit || (e.chain && chainCrit.has(`${e.id}:${h.id}`)) ? 0.06 : 0.03);  if (e.ult) quake = Math.max(quake, 2); else if (h.crit) quake = Math.max(quake, 1);
if (fixedView() && e.kind !== 'burn') {
const big = h.crit || h.killed || e.ult, sd = Math.max(h.killed ? HIT159.koHold : 0, FX.low() ? 0 : e.ult ? HIT159.stopUlt : e.skill ? HIT159.stopSkill : 0), ec = ELEMENTS[by?.el]?.color;
frozen.set(h.id, Math.max(frozen.get(h.id) ?? 0, time + sd)); if (time >= (whiteCd.get(h.id) ?? 0)) { const fill = !!(h.crit || e.skill || e.ult), wt = fill ? HIT159.whiteMs / 1000 : HIT133.white; whites.set(h.id, time + wt); whiteSeen.delete(h.id); if (fill) whiteFill.add(h.id); else whiteFill.delete(h.id); whiteCd.set(h.id, time + wt + HIT133.whiteGap); whiteWall.set(h.id, performance.now() + (fill ? HIT159.whiteMs : HIT133.whiteMs)); }
if (!h.killed) kbs.set(h.id, { t0: time + sd, dir: path.ux, dy: path.uy, amp: (h.crit ? HIT159.kbCrit : HIT159.kb) * W / LAYOUT.ref[0] });
if (ec && !FX.low()) FX.sparks(b.x, b.y, away, { n: HIT133.sparks, color: rgbOf(ec), life: 0.3 });
if (h.killed && t.side === 'enemy') { const dd = CB.has(t) ? KILL133.down / Math.max(1, tier) : 0; if (dd) CB.play(t, 'down', { dur: dd * speed }); gone.set(h.id, time + sd + dd); later(sd + dd, () => { shatter(t, away); CB.forget(t); });  if (!s.units.some((x) => x.alive && x.side === 'enemy')) slowT = time + sd + KILL133.slow; }
}
const fly = h.killed && t.side === 'enemy' && (e.ult || h.crit) && !fixedView();
const ua = uaOf(t);
if (fly) anim.set(h.id, { type: 'fly', t0: time, len: 0.6, dir: away });
else if (e.kind === 'pierce' && !h.killed) anim.set(h.id, { type: 'push', t0: time, len: 0.35, dir: away });
else if (CB.has(t)) { if (!(h.killed && t.side === 'enemy' && fixedView()) && (h.killed || CB.current(t) === 'idle')) CB.play(t, h.killed ? 'down' : 'hit');  if (h.killed) { const D = CB.sheets[t.id].actions.down, dl = D.frames / (D.fps ?? CB.sheets[t.id].fps ?? 12) / speed; anim.set(h.id, { type: 'down', t0: time, len: dl + 0.5, hold: dl }); } flashAt.set(h.id, time + 0.16); }
else if (ua) { if (h.killed) ua.play('die'); else if (ua.current() === 'idle' || ua.current() === 'walk') ua.play('hit'); flashAt.set(h.id, time + 0.16); }
else { const dl = SHEET(t) ? SH.onHit(t, h.killed) : 0; if (dl) anim.set(h.id, { type: 'down', t0: time, len: dl + 0.5, hold: dl }); else if (t.side === 'enemy' && SHEET(t)) { if (h.killed) { const bomb = t.id === 'bomber'; anim.set(h.id, { type: 'die', t0: time, len: (bomb ? 0.25 : 0) + 0.18, hold: bomb ? 0.25 : 0, shrink: true, dir: t.facing }); if (!bomb) shards(t); } else anim.set(h.id, { type: 'hit', t0: time, len: 0.12, dir: t.facing, quick: true }); }
else anim.set(h.id, { type: h.killed ? 'die' : 'hit', t0: time, len: h.killed ? 0.7 : 0.2, dir: t.facing }); }
if (ua && !fly) flashAt.set(h.id, time + 0.16); else if (fly) flashAt.set(h.id, time + 0.2);
}
if (h.heal) { FX.number(b.x, b.y - b.h * 0.62, `+${h.heal}`, { kind: 'heal', key: h.id }); fx.pulses.push({ x: b.x, y: b.y + b.h * 0.45, r: geo().colW * 0.5, life: 0, max: 0.4, color: '140,255,150' }); }
if (h.shield) fx.pulses.push({ x: b.x, y: b.y, r: b.h * 0.55, life: 0, max: 0.5, color: '140,190,255' });
if (h.refund > 0 && by) { const bb = body(by); FX.number(bb.x, bb.y - bb.h * 0.78, T.enGain(h.refund), { kind: 'energy', key: `en${by.uid}`, delay: 0.2 }); FX.ring(bb.x, bb.y, bb.h * 0.5, '205,184,255', { max: 0.4, width: 3 }); }
if (h.pulled && h.from) pullHint(t, h.from);
}
if (e.chain && e.last) for (const h of e.hits) chainCrit.delete(`${e.id}:${h.id}`);
if (stop && fixedView()) {  }
else if (stop) FX.hitStop(stop);
if (fixedView() && e.ult && !FX.low() && e.hits.some((h) => h.dmg || h.absorbed)) FX.shake(HIT159.shake * W / LAYOUT.ref[0], HIT159.shakeT);
if (fixedView()) { if (!FX.low() && e.hits.some((h) => (h.dmg || h.absorbed) && (h.crit || h.killed)) || (e.chain && e.n === 3)) FX.shake(geo().colW * HIT133.shake, HIT133.shakeT); }
else if (quake === 2) FX.shake(geo().colW * 0.16, 0.3); else if (quake === 1) FX.shake(geo().colW * 0.06, 0.12);
}
function pullHint(t, from) {
const p0 = proj(from[0], from[1]), b1 = body(t);
FX.ring(b1.x, b1.y + b1.h * 0.45, geo().colW * 0.6, '170,130,255', { max: 0.45, width: 3, sq: 0.4 });
FX.raw({ kind: 'draw', max: 0.6, fn: (g2, k) => {
const b = body(t), x0 = p0.x, y0 = p0.y - b.h * 0.45, dx = b.x - x0, dy = b.y - y0, L = Math.hypot(dx, dy); if (L < 4) return;
const a = 1 - k, ux = dx / L, uy = dy / L, sx = x0 + dx * k * 0.7, sy = y0 + dy * k * 0.7;
g2.save(); g2.globalCompositeOperation = 'lighter'; g2.lineCap = 'round'; g2.lineJoin = 'round';
for (const [w, col] of [[b.h * 0.36, '110,70,190'], [b.h * 0.1, '230,212,255']]) { const gr = g2.createLinearGradient(sx, sy, b.x, b.y); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${0.6 * a})`); g2.strokeStyle = gr; g2.lineWidth = w * (1 - k * 0.4); g2.beginPath(); g2.moveTo(sx, sy); g2.lineTo(b.x, b.y); g2.stroke(); }
g2.strokeStyle = `rgba(235,220,255,${0.85 * a})`; g2.lineWidth = 2.5; const r = b.h * 0.13;
for (let i = 0; i < 3; i++) { const q = (i + 1) / 4 + k * 0.2; if (q >= 1) continue; const cx = x0 + dx * q, cy = y0 + dy * q; g2.beginPath(); g2.moveTo(cx - ux * r - uy * r, cy - uy * r + ux * r); g2.lineTo(cx, cy); g2.lineTo(cx - ux * r + uy * r, cy - uy * r - ux * r); g2.stroke(); }
g2.restore();
} });
}
let sceneCache;
function drawScene(im, ix, iy, iw, ih) {
if (!fixedView()) { g.drawImage(im, ix, iy, iw, ih); return; }
const k = Math.min(1.5, dpr, 1080 / W), w = Math.ceil(W * k), h = Math.ceil(H * k);
if (sceneCache?.im !== im || sceneCache.cv.width !== w || sceneCache.cv.height !== h) {
const c = sceneCache?.cv ?? document.createElement('canvas');
c.width = w; c.height = h;
const ctx = c.getContext('2d');
ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
ctx.fillStyle = '#0f1020'; ctx.fillRect(0, 0, W, H);
ctx.save();
ctx.filter = `blur(${Math.max(1, w/340)}px) saturate(.77)`;
ctx.drawImage(im, ix-4, iy-4, iw+8, ih+8);
ctx.restore();
const veil = ctx.createLinearGradient(0, 0, 0, H);
for (const [p,col] of [[0,'#080813e3'],[.16,'#100f2366'],[.38,'#17132d69'],[.62,'#1c13264d'],[.76,'#17142745'],[1,'#0b0b16ed']]) veil.addColorStop(p,col);
ctx.fillStyle = veil; ctx.fillRect(0,0,W,H);
const shade = ctx.createRadialGradient(W*.5,H*.52,W*.16,W*.5,H*.52,H*.62);
shade.addColorStop(0,'rgba(9,8,22,0)'); shade.addColorStop(1,'rgba(9,8,22,.45)');
ctx.fillStyle=shade; ctx.fillRect(0,0,W,H);
sceneCache = { im, cv:c };
}
g.drawImage(sceneCache.cv, 0, 0, W, H);
}
function drawBg() {
const im = side[opts.bg ?? 'bg-street'] ?? side['bg-street'] ?? assets?.map;
if (im) {
const k = Math.max(W / im.width, H / im.height), iw = im.width * k, ih = im.height * k, ix = (W - iw) / 2, iy = (H - ih) / 2;
drawScene(im, ix, iy, iw, ih);
const T2 = opts.bgTint;
if (T2?.a) { g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(${T2.color},${Math.min(0.5, T2.a * 2.2)})`; g.fillRect(0, 0, W, H); g.restore(); }
if (opts.bgGlow) {
const a = 0.16 + (reduced ? 0 : 0.06 * Math.sin(time * 2.2)), c = opts.bgGlow;
g.save(); g.globalCompositeOperation = 'lighter';
for (const [px, py, r] of [[0.08, 0.22, 0.32], [0.92, 0.22, 0.32], [0.5, 0.62, 0.5]]) {
const x = ix + iw * px, y = iy + ih * py, rr = W * r, gr2 = g.createRadialGradient(x, y, 0, x, y, rr);
gr2.addColorStop(0, `rgba(${c},${a})`); gr2.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr2; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
}
g.restore();
}
}
else { g.fillStyle = '#3B3350'; g.fillRect(0, 0, W, H); }
const gr = g.createLinearGradient(0, 0, 0, H * 0.2); gr.addColorStop(0, 'rgba(24,18,36,.55)'); gr.addColorStop(1, 'rgba(24,18,36,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.2);
}
let gridA = 1;
const baseTexs = {};
function baseTex(kind) {
if (baseTexs[kind]) return baseTexs[kind];
const c = document.createElement('canvas'); c.width = 152; c.height = 56; const x = c.getContext('2d'), col = kind === 'gold' ? '241,213,142' : kind === 'cyan' ? '120,225,240' : '255,110,110';
if (kind !== 'red') {
const ed = kind === 'gold' ? '241,213,142' : '96,226,214', rr = (a, b, w2, h2, r) => { x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w2 - r, b); x.quadraticCurveTo(a + w2, b, a + w2, b + r); x.lineTo(a + w2, b + h2 - r); x.quadraticCurveTo(a + w2, b + h2, a + w2 - r, b + h2); x.lineTo(a + r, b + h2); x.quadraticCurveTo(a, b + h2, a, b + h2 - r); x.lineTo(a, b + r); x.quadraticCurveTo(a, b, a + r, b); x.closePath(); };
rr(5, 4, 142, 48, 9); const bg = x.createLinearGradient(0, 4, 0, 52); bg.addColorStop(0, 'rgba(18,58,66,.62)'); bg.addColorStop(1, 'rgba(10,30,40,.74)'); x.fillStyle = bg; x.fill();
x.lineWidth = 4; x.strokeStyle = 'rgba(8,20,26,.9)'; rr(5, 4, 142, 48, 9); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = 'rgba(96,226,214,.98)'; rr(5, 4, 142, 48, 9); x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(190,255,246,.45)'; rr(10, 8, 132, 40, 6); x.stroke();
x.save(); x.translate(76, 28); x.scale(1, 0.36); x.strokeStyle = `rgba(${ed},.7)`; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 52, 0, TAU); x.stroke(); x.lineWidth = 1.5; x.strokeStyle = `rgba(${ed},.45)`; x.beginPath(); x.arc(0, 0, 42, 0, TAU); x.stroke();
x.beginPath(); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 - Math.PI / 2, q2 = q + Math.PI * 2 / 3; x.moveTo(Math.cos(q) * 42, Math.sin(q) * 42); x.lineTo(Math.cos(q2) * 42, Math.sin(q2) * 42); } x.stroke();
for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; x.fillStyle = `rgba(${ed},.75)`; x.fillRect(Math.cos(q) * 47 - 1.5, Math.sin(q) * 47 - 1.5, 3, 3); } x.restore();
} else {
x.save(); x.translate(76, 28); x.scale(1, 28 / 76); const gr = x.createRadialGradient(0, 0, 8, 0, 0, 72); gr.addColorStop(0, `rgba(${col},.32)`); gr.addColorStop(0.75, `rgba(${col},.12)`); gr.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 72, 0, TAU); x.fill();
x.lineWidth = 4.5; x.strokeStyle = `rgba(${col},.95)`; x.beginPath(); x.arc(0, 0, 66, 0, TAU); x.stroke(); x.lineWidth = 2; x.strokeStyle = `rgba(${col},.5)`; x.beginPath(); x.arc(0, 0, 54, 0, TAU); x.stroke(); x.restore(); }
x.fillStyle = `rgba(${col},.85)`; x.translate(76, 28); x.scale(1, 0.55);
if (kind === 'gold') { x.beginPath(); x.moveTo(0, -16); x.lineTo(12, -11); x.lineTo(10, 6); x.quadraticCurveTo(6, 13, 0, 17); x.quadraticCurveTo(-6, 13, -10, 6); x.lineTo(-12, -11); x.closePath(); x.fill(); }
else if (kind === 'cyan') { x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 16, q = i * Math.PI / 4 - Math.PI / 2; if (i) x.lineTo(Math.cos(q) * r, Math.sin(q) * r); else x.moveTo(Math.cos(q) * r, Math.sin(q) * r); } x.closePath(); x.fill(); }
return (baseTexs[kind] = c);
}
let colLow = 0;
function drawColLab() {
const z = uiZ(), fs = Math.max(12, 12.5 * z), names = BOARD.mine === 3 ? [T.colBack, T.colMid, T.colFront] : null;
if (names) { g.save(); g.globalAlpha = 1; g.font = `700 ${fs.toFixed(1)}px "Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
const bb = band(), yAll = Math.min(colLow, (bb ? bb.bot + 6 + COL_LAB * z : H) - fs * 1.15 - 3 * z - 2);
for (let x = 0; x < BOARD.mine; x++) { const q = colLab[x]; if (!q) continue; const ty = yAll + 3 * z; g.lineWidth = 3.5 * z; g.strokeStyle = 'rgba(8,16,22,.9)'; g.strokeText(names[x], q.x, ty); g.fillStyle = x === BOARD.mine - 1 ? '#F1D58E' : '#9CEBDD'; g.fillText(names[x], q.x, ty); colLab[x].box = { l: q.x - fs * 1.1, r: q.x + fs * 1.1, t: ty, b: ty + fs * 1.15 }; }
g.restore(); }
}
const baseAt = new Map(), colLab = [];
function drawBases() {
const sx = W / LAYOUT.ref[0];
let baseLow = 0;
for (let x = 0; x < BOARD.mine; x++) for (let y = 0; y < BOARD.rows; y++) {
const on = cellOf(x, y), u = on && s?.units.find((v) => v.uid === on.id), over = drag?.over && drag.over.x === x && drag.over.y === y, p = layPlace(x, y, W, H, band()), o2 = u ? spread.get(u.uid) : null;
const w = 76 * sx * p.k, h = 28 * sx * p.k; g.globalAlpha = over ? 1 : on ? 0.95 : 0.5; if (drag?.moved && !on && !over) g.globalAlpha = .65; g.drawImage(baseTex(x === BOARD.mine - 1 ? 'gold' : 'cyan'), p.x + (o2?.x ?? 0) - w / 2, p.y + (o2?.y ?? 0) - h / 2, w, h);
baseAt.set(`${x},${y}`, { x: p.x + (o2?.x ?? 0), y: p.y + (o2?.y ?? 0), w, h, uid: u?.uid ?? null });
if (y === BOARD.rows - 1) colLab[x] = { x: p.x, y: p.y + h / 2 }; baseLow = Math.max(baseLow, p.y + (o2?.y ?? 0) + h / 2);
}
colLow = baseLow;
for (const u of s?.units ?? []) if (u.side === 'enemy') { const p = layPlace(u.x, u.y, W, H, band()), o2 = spread.get(u.uid), w = 76 * sx * p.k, h = 28 * sx * p.k; g.globalAlpha = 0.6; g.drawImage(baseTex('red'), p.x + (o2?.x ?? 0) - w / 2, p.y + (o2?.y ?? 0) - h / 2, w, h); }
g.globalAlpha = 1;
if (drag?.moved) {
const cs = cells.map((c) => (c.id === drag.id && drag.over ? { ...c, x: drag.over.x, y: drag.over.y } : c)), at = (c) => layPlace(c.x, c.y, W, H, band()), pairs = [];
for (const a of cs) for (const b of cs) if (a.id < b.id) { const ga = FORM_HEROES[a.id]?.role === 'guard', gb = FORM_HEROES[b.id]?.role === 'guard'; if ((ga || gb) && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1) pairs.push([a, b]); else if (a.x === b.x && isRanged(a.id) && isRanged(b.id)) pairs.push([a, b]); }
g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,214,120,.95)'; g.setLineDash([8, 6]); g.lineDashOffset = -time * 40;
for (const [a, b] of pairs) { const p = at(a), q = at(b); g.beginPath(); g.moveTo(p.x, p.y - 4); g.lineTo(q.x, q.y - 4); g.stroke(); }
g.restore();
}
}
function drawBoard(dt) {
if (fixedView() && phase === 'deploy') { drawBases(); return; }
gridA += ((phase === 'deploy' ? 1 : fixedView() ? 0 : 0.5) - gridA) * Math.min(1, dt * 4);
if (gridA < 0.01) return;
for (let y = 0; y < BOARD.rows; y++) for (let x = 0; x < BOARD.cols; x++) {
const a = corner(x, y), b = corner(x + 1, y), c = corner(x + 1, y + 1), d = corner(x, y + 1), mine = x < BOARD.mine;
const inset = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], k = 0.06, pts = [inset(a, m, k), inset(b, m, k), inset(c, m, k), inset(d, m, k)];
g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath();
const over = drag?.over && drag.over.x === x && drag.over.y === y;
g.fillStyle = over ? 'rgba(255,233,168,.45)' : phase === 'deploy' && mine ? `rgba(255,240,205,${0.2 * gridA})` : `rgba(210,200,230,${0.1 * gridA})`; g.fill();
g.strokeStyle = `rgba(255,236,200,${(phase === 'deploy' && mine ? 0.7 : 0.42) * gridA})`; g.lineWidth = 1.2; g.stroke();
}
if (phase === 'deploy') { const a = corner(BOARD.mine, 0), b = corner(BOARD.mine, BOARD.rows); g.strokeStyle = 'rgba(255,214,140,.85)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); }
}
const ease = (x) => 1 - (1 - x) ** 3;
function offsetOf(u) {
const a = anim.get(u.uid), out = { dx: 0, dy: 0, alpha: 1, flash: 0, lean: 0, scale: 1 };
const fa = flashAt.get(u.uid); if (fa && fa > time) out.flash = (fa - time) / 0.16 * (fixedView() ? 0.48 : 1);
if (!a) return out;
const p = Math.max(0, Math.min(1, (time - a.t0) / a.len)), c = geo().colW;
if (time < a.t0) return out;
if (a.type === 'enter') { const e2 = ease(p); out.dx = (1 - e2) * W * 0.5; out.alpha = Math.min(1, p * 2); if (p >= 1) anim.delete(u.uid); return out; }
if (a.type === 'down') { const tt = time - a.t0; out.alpha = tt > a.hold ? Math.max(0, 1 - (tt - a.hold) / 0.5) : 1; return out; }
if (a.type === 'push') { out.dx = a.dir * c * (a.amp ?? 0.4) * Math.sin(p * Math.PI); out.lean = a.dir * (a.lean ?? 0) * Math.sin(p * Math.PI); out.flash = Math.max(out.flash, 1 - p); if (p >= 1) anim.delete(u.uid); return out; }
if (a.type === 'fly') { const e2 = ease(p); out.dx = a.dir * c * 2.6 * e2; out.dy = -c * 2.2 * Math.sin(Math.min(1, p * 1.3) * Math.PI * 0.6) - c * 0.4 * e2; out.lean = a.dir * p * 7; out.alpha = 1 - p * p; out.scale = 1 - 0.2 * p; return out; }
if (p >= 1 && a.type !== 'die') { anim.delete(u.uid); return out; }
if (uaOf(u)) { if (a.type === 'born') { out.alpha = p; out.flash = 1 - p; } return out; }
const back = -(a.dir ?? u.facing);
if (a.type === 'attack') { if (a.melee) { const k = Math.sin(p * Math.PI); out.dx = -back * c * 0.28 * k; out.lean = -back * 0.12 * k; } else { const kick = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75; out.dx = back * c * 0.1 * kick; out.lean = back * 0.06 * kick; } }
else if (a.type === 'skill') { const k = Math.sin(p * Math.PI); out.dy = -k * 12; out.flash = Math.max(out.flash, k * 0.35); out.scale = 1 + k * 0.08; }
else if (a.type === 'hit') { out.dx = back * Math.sin(p * Math.PI) * 6; out.flash = Math.max(out.flash, a.quick ? (time - a.t0 < 0.07 ? 1 : 0) : 1 - p); out.lean = back * Math.sin(p * Math.PI) * 0.08; }
else if (a.type === 'die' && a.shrink) { const tt = time - a.t0, q = Math.max(0, Math.min(1, (tt - (a.hold ?? 0)) / 0.18)); if (tt < (a.hold ?? 0)) out.flash = Math.sin(tt * 60) > 0 ? 1 : 0.2; out.scale = 1 - 0.45 * q; out.alpha = 1 - q; }
else if (a.type === 'die') { out.dx = back * ease(p) * 14; out.dy = ease(p) * 4; out.alpha = 1 - p; out.flash = p < 0.3 ? 1 - p / 0.3 : 0; out.lean = back * ease(p) * 0.5; }
else if (a.type === 'born') { out.alpha = p; out.flash = 1 - p; }
else if (a.type === 'win') { out.dy = -Math.abs(Math.sin(p * Math.PI * 2)) * 10; }
else if (a.type === 'dash') { out.lean = u.facing * 0.15 * Math.sin(p * Math.PI); }
return out;
}
function figure(im, x, y, h, { flip = false, lean = 0, alpha = 1, flash = 0, breathe = 1, scale = 1 } = {}, g = cv.getContext('2d')) {
const k = (h * scale) / Math.min(im.height, FIG_BODY), w = im.width * k, ih = im.height * k;
g.save(); g.translate(x, y); g.rotate(lean); g.scale(flip ? -1 : 1, breathe); g.globalAlpha = alpha;
g.drawImage(im, -w / 2, -ih, w, ih);
if (flash > 0.05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha * flash * 0.6; g.drawImage(im, -w / 2, -ih, w, ih); }
g.restore();
}
function token(u, x, y, h, off) {
g.save(); g.globalAlpha = off.alpha; g.translate(x, y); g.rotate(off.lean);
g.fillStyle = u.side === 'hero' ? 'rgba(241,223,181,.9)' : 'rgba(120,90,160,.9)'; g.beginPath(); g.roundRect(-h * 0.22, -h * 0.62, h * 0.44, h * 0.62, h * 0.12); g.fill();
g.fillStyle = '#FFF6DE'; g.font = `700 ${Math.round(h * 0.16)}px "Noto Serif TC",serif`; g.textAlign = 'center'; g.fillText(nameOf(u), 0, -h * 0.28);
g.restore();
}
function paintTo(G, u, x, y, h, { flip = false, lean = 0, alpha = 1, flash = 0, scale = 1, breathe = 1, first = false } = {}) {
if ((opts.weekly || opts.bossSkin) && u.side === 'enemy' && u.cfg?.boss) {
const W = opts.weekly || opts.bossSkin, gr = G.createRadialGradient(x, y, 0, x, y, h * 0.55); gr.addColorStop(0, `rgba(${W.color},.55)`); gr.addColorStop(1, `rgba(${W.color},0)`);
G.save(); G.fillStyle = gr; G.beginPath(); G.ellipse(x, y, h * 0.55, h * 0.16, 0, 0, Math.PI * 2); G.fill();
const done = SHEET(u) ? SH.draw(G, u, x, y, h, { flip, lean, alpha, flash, scale, hue: W.hue }) : false; G.restore(); if (done) return;
if (!SHEET(u) && W.hue != null) { paintBody(G, u, x, y, h, { flip, lean, alpha, flash, scale, breathe, hue: W.hue }); return; }
}
paintBody(G, u, x, y, h, { flip, lean, alpha, flash, scale, breathe, first });
}
function paintBody(G, u, x, y, h, { flip = false, lean = 0, alpha = 1, flash = 0, scale = 1, breathe = 1, hue = null, first = false } = {}) {
if (SHEET(u) && SH.draw(G, u, x, y, h, { flip, lean, alpha, flash, scale })) return;
if (CB.draw(G, u, x, y, h, { flip, lean, alpha, flash, scale, first, breathe: CHIBI_FX[u.id]?.breathe && CB.current(u) === 'idle' ? breathe : 1, tint: hue == null ? null : (im) => tintOf(im, hue) })) return;
if (!BATTLE_BODY.chibi && opts.show && SH.still(G, u, x, y, h, { flip, lean, alpha, flash, scale, breathe })) return;
const ua = uaOf(u);
if (ua) {
const R0 = rigOf(u.id), R = hue == null ? R0 : { ...R0, image: tintOf(R0.image, hue) }, sc = h / R.height, al = alpha * ua.alpha();
G.save(); G.translate(x, y); if (lean) { G.translate(0, -h * 0.45); G.rotate(lean); G.translate(0, h * 0.45); } if (flip) G.scale(-1, 1); drawPose(G, R, ua.pose, 0, 0, sc * scale, al);
if (flash > 0.05) { G.globalCompositeOperation = 'lighter'; drawPose(G, R, ua.pose, 0, 0, sc * scale, al * flash * 0.6); }
G.restore(); return;
}
const im = side[`${u.side === 'hero' ? 'hero' : 'enemy'}-${u.id}`];
if (im) figure(hue == null ? im : tintOf(im, hue), x, y, h, { flip, lean, alpha, flash, breathe, scale }, G);
else if (BATTLE_BODY.chibi && opts.show) SH.still(G, u, x, y, h, { flip, lean, alpha, flash, scale, breathe });
}
let scr = null;
function shade(G, u, x, y, h, color, alpha = 1, spread = 0) {
const w2 = Math.ceil(h * 2.4), h2 = Math.ceil(h * 1.8); scr ??= document.createElement('canvas');
if (scr.width < w2 * dpr || scr.height < h2 * dpr) { scr.width = Math.ceil(w2 * dpr); scr.height = Math.ceil(h2 * dpr); }
const c = scr.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, scr.width, scr.height);
paintTo(c, u, w2 / 2, h2 * 0.9, h, { flip: u.facing < 0 }); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.globalAlpha = 1; c.fillStyle = color; c.fillRect(0, 0, scr.width, scr.height);
G.save(); G.globalAlpha = alpha;
for (const [ox, oy] of spread ? [[-spread, 0], [spread, 0], [0, -spread], [0, spread]] : [[0, 0]]) G.drawImage(scr, 0, 0, w2 * dpr, h2 * dpr, x - w2 / 2 + ox, y - h2 * 0.9 + oy, w2, h2);
G.restore();
}
function snap(cv2, u, h, color) {
const w2 = Math.ceil(h * 2.4), h2 = Math.ceil(h * 1.8), q = 0.5, pw = Math.ceil(w2 * q), ph = Math.ceil(h2 * q); if (cv2.width !== pw || cv2.height !== ph) { cv2.width = pw; cv2.height = ph; }
const c = cv2.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, pw, ph); c.setTransform(q, 0, 0, q, 0, 0);
paintTo(c, u, w2 / 2, h2 * 0.9, h, { flip: u.facing < 0 }); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, pw, ph); c.globalCompositeOperation = 'source-over';
return { w: w2, h: h2 };
}
let shTex = null;
function shadowTex() { if (shTex) return shTex; const c = document.createElement('canvas'); c.width = 112; c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(56, 16, 0, 56, 16, 56); gr.addColorStop(0, 'rgba(0,0,0,.52)'); gr.addColorStop(0.55, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.setTransform(1, 0, 0, 16 / 56, 0, 16 - 16 * 16 / 56); x.fillStyle = gr; x.fillRect(0, 0, 112, 112); return (shTex = c); }
let fgTex = null;
function drawMid() {
const sx = W / LAYOUT.ref[0], sy = H / LAYOUT.ref[1], x = LAYOUT.mid * sx, y0 = 286 * sy, y1 = 646 * sy, gr = g.createLinearGradient(0, y0, 0, y1);
gr.addColorStop(0, 'rgba(232,206,150,0)'); gr.addColorStop(0.15, 'rgba(232,206,150,.28)'); gr.addColorStop(0.85, 'rgba(232,206,150,.28)'); gr.addColorStop(1, 'rgba(232,206,150,0)');
g.save(); g.strokeStyle = gr; g.lineWidth = Math.max(1, sx); g.setLineDash([6 * sy, 6 * sy]); g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.restore();
}
function drawFore() {
if (!fgTex) { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(6,8,14,0)'); gr.addColorStop(0.45, 'rgba(6,8,14,.45)'); gr.addColorStop(1, 'rgba(6,8,14,.45)'); x.fillStyle = gr; x.fillRect(0, 0, 8, 128); fgTex = c; }
const sy = H / LAYOUT.ref[1], y0 = Math.max(630 * sy, (bandC?.bot ?? 0) + 6); g.drawImage(fgTex, -40, y0, W + 80, H - y0 + 40);
}
const retTex = {};
function drawReticle() {
const t = unitOf(s, s.focus); if (!t?.alive) return;
const front = Math.min(...s.units.filter((v) => v.alive && v.side === 'enemy').map((v) => v.x)), grey = t.x !== front, key = grey ? 'g' : 'c';
if (!retTex[key]) { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.translate(48, 48); x.lineWidth = 3.5; x.strokeStyle = grey ? '#9AA0AE' : '#FF4A3A'; x.beginPath(); x.arc(0, 0, 40, 0, TAU); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = grey ? '#C8CCD6' : '#FFD56A';
for (let i = 0; i < 4; i++) { x.rotate(TAU / 4); x.beginPath(); x.arc(0, 0, 30, -0.45, 0.45); x.stroke(); x.beginPath(); x.moveTo(34, 0); x.lineTo(46, 0); x.stroke(); } retTex[key] = c; }
const b = body(t), r = 22; g.save(); g.globalAlpha = 0.9; g.translate(b.x, b.y - b.h * 0.62); g.rotate(time * 1.6);  g.drawImage(retTex[key], -r, -r, r * 2, r * 2); g.restore();
}
function shards(t) { const b = body(t), c = FORM_ENEMIES[t.id]?.color ?? '255,255,255'; for (let i = 0; i < (FX.low() ? 4 : 8); i++) { const a = (i / 8) * TAU + Math.random() * 0.5, v = 80 + Math.random() * 120; FX.raw({ kind: 'dot', x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, max: 0.45 + Math.random() * 0.2, size: 2 + Math.random() * 2, color: c, drag: 1.4, glow: true }); } }
let starTex = null;
function turnMarks(g, u, x, y, sc) {
const pulse = reduced ? 1 : 0.8 + 0.2 * Math.sin(time * 7);
if (s.act.uid === u.uid) {
const c = u.side === 'hero' ? '255,214,120' : '255,96,84';
g.save(); g.translate(x, y); g.scale(1, 0.34); g.globalCompositeOperation = 'lighter';
const gr = g.createRadialGradient(0, 0, 18 * sc, 0, 0, 40 * sc); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.7, `rgba(${c},${0.35 * pulse})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 40 * sc, 0, TAU); g.fill();
g.strokeStyle = `rgba(${c},${0.95 * pulse})`; g.lineWidth = 3 / 0.34 * 0.6; g.beginPath(); g.arc(0, 0, 31 * sc, 0, TAU); g.stroke(); g.restore();
} else if (actTarget === u.uid) {
g.save(); g.translate(x, y); g.scale(1, 0.34); g.strokeStyle = `rgba(255,90,80,${0.9 * pulse})`; g.lineWidth = 3 / 0.34 * 0.6;
for (let i = 0; i < 4; i++) { const a0 = i * TAU / 4 + TAU / 16; g.beginPath(); g.arc(0, 0, 30 * sc, a0, a0 + TAU / 8); g.stroke(); }
g.restore();
}
}
function threatOf(u) {
if (!u.alive || u.side !== 'enemy' || !(SHEET(u) || CB.has(u) || rigOf(u.id)) || u.stun > s.t) return false;
if (u.id === 'runner') return u.cd <= 0.35 && s.units.some((v) => v.alive && v.side === 'hero');
if (u.id === 'bomber') return u.hp < u.max * 0.3 && Math.sin(time * 12) > 0;
if (u.id === 'boss') return (u.cfg.charge && u.chargeT <= 0.35) || (u.cfg.summon && u.summonT <= 0.35) || u.energy >= 96;
return false;
}
function drawStar(x, y, sc) {
if (!starTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.translate(32, 32); const gr = q.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,90,80,.85)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); q.fillStyle = gr;
for (const r of [0, Math.PI / 2]) { q.save(); q.rotate(r); q.beginPath(); q.moveTo(-30, 0); q.quadraticCurveTo(0, -3.5, 30, 0); q.quadraticCurveTo(0, 3.5, -30, 0); q.fill(); q.restore(); } q.fillStyle = '#fff'; q.beginPath(); q.arc(0, 0, 4, 0, TAU); q.fill(); starTex = c; }
const r = 12 * sc * (1 + 0.15 * Math.sin(time * 18)); g.save(); g.globalAlpha = 0.9; g.globalCompositeOperation = 'lighter'; g.drawImage(starTex, x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); g.restore();
}
const drawn = new Map(), figBox = new Map();
function figOf(u, h) {
const key = `${u.side}:${u.id}:${Math.round(h)}:${CB.has(u) ? 1 : 0}`; if (figBox.has(key)) return figBox.get(key);
const S = Math.ceil(h * 2.4), c = document.createElement('canvas'); c.width = S; c.height = S; const G2 = c.getContext('2d'); paintTo(G2, u, S / 2, S * 0.8, h, { flip: u.facing < 0, first: true });
const d = G2.getImageData(0, 0, S, S).data, col = new Uint16Array(S); let l = S, t = S, r = -1, b = -1;
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 40) { col[x]++; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
let cl = l, cr = r; const th = (b - t) * 0.15; while (cl < cr && col[cl] < th) cl++; while (cr > cl && col[cr] < th) cr--;
const out = r < 0 ? null : { l: l - S / 2, r: r - S / 2, t: t - S * 0.8, b: b - S * 0.8, cl: cl - S / 2, cr: cr - S / 2, S, d }; figBox.set(key, out); return out;
}
function figs(base = false) {
const out = []; if (!s) return out;
for (const u of s.units) { const d = drawn.get(u.uid); if (!u.alive || !d || d.t < time - 0.5) continue; const f = figOf(u, d.h); if (f) { const x = base ? d.bx : d.x, y = base ? d.by : d.y; out.push({ uid: u.uid, id: u.id, side: u.side, x, y, l: x + f.l, r: x + f.r, t: y + f.t, b: y + f.b, f }); } }
return out;
}
function occl(base = true) {
const L = figs(base), op = (a, x, y) => { const f = a.f, ix = Math.round(x - a.x + f.S / 2), iy = Math.round(y - a.y + f.S * 0.8); return ix >= 0 && iy >= 0 && ix < f.S && iy < f.S && f.d[(iy * f.S + ix) * 4 + 3] > 40; };
let worst = { r: 0 };
for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
const a = L[i], b = L[j], x0 = Math.ceil(Math.max(a.l, b.l)), x1 = Math.floor(Math.min(a.r, b.r)), y0 = Math.ceil(Math.max(a.t, b.t)), y1 = Math.floor(Math.min(a.b, b.b)); if (x1 < x0 || y1 < y0) continue;
const need = Math.max(3, Math.round(Math.min(a.b - a.t, b.b - b.t) * 0.06)); let n = 0; for (let x = x0; x <= x1; x++) { let c = 0; for (let y = y0; y <= y1 && c < need; y++) if (op(a, x, y) && op(b, x, y)) c++; if (c >= need) n++; }
const r = n / Math.min(a.r - a.l, b.r - b.l); if (r > worst.r) worst = { r: +r.toFixed(2), a: a.id, b: b.id, sa: a.side, sb: b.side };
}
return { worst, left: relayout.left, band: bandC, lay: [...lay].map(([k, v]) => `${k}:${Math.round(v.x)},${Math.round(v.y)}`).join(' '), pos: L.map((u) => `${u.id}@${Math.round(u.x)},${Math.round(u.y)}`).join(' '), hs: L.map((u) => ({ id: u.id, side: u.side, r: +((u.b - u.t) / H * 100).toFixed(1) })) };
}
const kbs = new Map(), whites = new Map(), whiteCd = new Map(), whiteWall = new Map(), whiteSeen = new Set(), whiteFill = new Set(), gone = new Map(); let slowT = 0;
function kbAt(u) { const k = kbs.get(u.uid); if (!k) return 0; const t = time - k.t0; if (t < 0) return 0; if (t >= HIT159.kbOut + HIT159.kbBack) { kbs.delete(u.uid); return 0; } return t < HIT159.kbOut ? t / HIT159.kbOut : (1 - (t - HIT159.kbOut) / HIT159.kbBack) ** 2; }
const kbDy = (u) => { const k = kbs.get(u.uid); return k ? k.dy * k.amp * kbAt(u) : 0; };
const kbDx = (u) => { const k = kbs.get(u.uid); return k ? k.dir * k.amp * kbAt(u) : 0; };
const kbSq = (u) => (kbs.has(u.uid) && !FX.low() ? 1 - (1 - HIT133.squash) * kbAt(u) : 1);
function whiteOn(u) { const w = whites.get(u.uid); if (w == null) return false; if (whiteSeen.has(u.uid) && (time >= w || performance.now() >= (whiteWall.get(u.uid) ?? Infinity))) { whites.delete(u.uid); whiteSeen.delete(u.uid); return false; } whiteSeen.add(u.uid); return true; }
function shatter(t, away) {
const d = drawn.get(t.uid); if (!d) return; const K = KILL133, h = d.h, sc = W / LAYOUT.ref[0], w2 = Math.ceil(h * 1.6), h2 = Math.ceil(h * 1.3), c = document.createElement('canvas'); c.width = w2; c.height = h2;
paintTo(c.getContext('2d'), t, w2 / 2, h2 * 0.95, h, { flip: t.facing < 0 });
const cw = w2 / K.cols, ch = h2 / K.rows, x0 = d.x - w2 / 2, y0 = d.y - h2 * 0.95, cy0 = d.y - h * 0.5, pcs = [];
for (let i = 0; i < K.cols; i++) for (let j = 0; j < K.rows; j++) { const cx = x0 + (i + 0.5) * cw, cy = y0 + (j + 0.5) * ch, an = Math.atan2(cy - cy0, cx - d.x), sp = K.speed * sc * (0.5 + Math.random()); pcs.push({ sx: i * cw, sy: j * ch, x: cx, y: cy, vx: Math.cos(an) * sp + away * sp * 0.6, vy: Math.sin(an) * sp - sp * 0.45, vr: (Math.random() * 2 - 1) * K.spin }); }
FX.raw({ kind: 'draw', max: K.life, fn: (g2, k) => { const tt = k * K.life; g2.save(); g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1 - k * k; for (const q of pcs) { g2.save(); g2.translate(q.x + q.vx * tt, q.y + q.vy * tt + 0.5 * K.grav * sc * tt * tt); g2.rotate(q.vr * tt); g2.drawImage(c, q.sx, q.sy, cw, ch, -cw / 2, -ch / 2, cw, ch); g2.restore(); } g2.restore(); } });
FX.sparks(d.x, cy0, away, { n: FX.low() ? 4 : K.dust, color: FORM_ENEMIES[t.id]?.color ?? '220,210,240', speed: 200 * sc, life: 0.5 });
}
let vc = null;
const camOK = () => fixedView() && phase === 'fight' && tier <= CAM.maxTier && !FX.low() && !reduced;
function camFocus(u, ts, ult = false) {
if (!u || !camOK()) return;
const a = body(u), bs = ts.filter((t) => t && t !== u).map(body), mx = bs.length ? (a.x + bs.reduce((v, b) => v + b.x, 0) / bs.length) / 2 : a.x, my = bs.length ? (a.y + bs.reduce((v, b) => v + b.y, 0) / bs.length) / 2 : a.y;
const tx = Math.max(W * 0.3, Math.min(W * 0.7, mx)), ty = Math.max(H * 0.3, Math.min(H * 0.7, my)), ids = new Set([u.uid, ...ts.filter(Boolean).map((t) => t.uid)]);
if (vc) Object.assign(vc, { tx, ty, k: ult ? CAM.ult : CAM.k, act: s.act?.id ?? null, ids, out: false }); else vc = { x: tx, y: ty, tx, ty, k: ult ? CAM.ult : CAM.k, p: 0, act: s.act?.id ?? null, ids, out: false };
}
function camTick(dt) {
if (!vc) return;
if (!camOK() || (s?.turn && (s.act?.id ?? null) !== vc.act)) vc.out = true;
vc.p = vc.out ? vc.p - dt / CAM.out : Math.min(1, vc.p + dt / CAM.in); if (vc.p <= 0) { vc = null; return; }
const f = Math.min(1, dt * CAM.follow); vc.x += (vc.tx - vc.x) * f; vc.y += (vc.ty - vc.y) * f;
}
const camE = () => (vc ? vc.p * vc.p * (3 - 2 * vc.p) : 0);
let camB = null;
const camNow = () => { const e = camE(); return layCamFit(1 + (vc.k - 1) * e, vc.x, vc.y, (W / 2 - vc.x) * CAM.pan * e, (H / 2 - vc.y) * CAM.pan * e, camB, band()?.edge); };
function camApply(G) { if (!vc) return false; const m = camNow(); G.translate(m.cx, m.cy); G.scale(m.k, m.k); return true; }
const gradeOn = () => fixedView() && !FX.low() && phase !== 'idle';
let gscr = null;
function paintGraded(u, x, y, h, o3) {
const w2 = Math.ceil(h * 2.4), h2 = Math.ceil(h * 1.8); gscr ??= document.createElement('canvas');
if (gscr.width < w2 * dpr || gscr.height < h2 * dpr) { gscr.width = Math.ceil(w2 * dpr); gscr.height = Math.ceil(h2 * dpr); }
const c = gscr.getContext('2d'), fy = h2 * 0.9, Gd = BG_GRADE[opts.bg] ?? BG_GRADE.default; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w2, h2);
paintTo(c, u, w2 / 2, fy, h, o3);
const gr = c.createLinearGradient(0, fy - h * (o3.scale ?? 1), 0, fy); gr.addColorStop(0, `rgba(${Gd.rim},${Gd.ra})`); gr.addColorStop(0.42, `rgba(${Gd.rim},0)`); gr.addColorStop(0.58, `rgba(${Gd.tint},0)`); gr.addColorStop(1, `rgba(${Gd.tint},${Gd.a})`);
c.globalCompositeOperation = 'source-atop'; c.fillStyle = gr; c.fillRect(0, 0, w2, h2); c.globalCompositeOperation = 'source-over';
g.drawImage(gscr, 0, 0, Math.ceil(w2 * dpr), Math.ceil(h2 * dpr), Math.round((x - w2 / 2) * dpr) / dpr, Math.round((y - fy) * dpr) / dpr, w2, h2);
}
const cbLog = [];
const cbFx = (u, k, d = 1) => (u && CB.has(u) ? CHIBI_FX[u.id]?.[k] ?? d : d);
const atkSync = (e) => Array.from({ length: e.chainN ?? 1 }, (_, i) => { const go = (e.after ?? 0) + (e.windup ?? 0); return (e.shot !== 'slash' && go >= 0.15 ? go : e.impact) + i * (e.gap ?? 0); });
function drawUnit(u, dt) {
if ((frozen.get(u.uid) ?? 0) > time) dt = 0;
const sk = phase === 'fight' && freeze <= 0 ? speed : 1;
SH.update(u, dt * sk * SH.timeK(), dt * speed); CB.update(u, dt * (CB.current(u) === 'idle' ? Math.max(1, sk) : sk) * SH.timeK());
const ua = uaOf(u), moving = u.mv !== null && phase === 'fight' && anim.get(u.uid)?.type !== 'dash';
if (ua) {
if (u.alive && ua.base() !== 'win') ua.setBase(moving ? 'walk' : 'idle');
const cur = ua.current();
let rate = 1; const R = rigOf(u.id);
if (moving && cur === 'walk' && R.combat.stride) { const pp = proj(u.x, u.y), screen = u.mvRate * geo().colW * pp.k, sc = heightOf(u, pp.k) / R.height; rate = (screen / (R.combat.stride * sc)) * R.anims.walk.duration; }
ua.update(dt * (cur === 'idle' ? Math.max(1, sk) : sk) * rate * SH.timeK());
if (!u.alive && (ua.done() || (anim.get(u.uid)?.type === 'fly' && time - anim.get(u.uid).t0 > 0.6))) return;
}
if (gone.has(u.uid) && time >= gone.get(u.uid)) return;
const a = anim.get(u.uid); if (!ua && !u.alive && !(a && (a.type === 'die' || a.type === 'fly' || a.type === 'down') && time - a.t0 < a.len)) return;
const pp = posOf(u, phase === 'fight' && freeze <= 0 ? acc : 0), p = proj(pp.x, pp.y), off = offsetOf(u), h = heightOf(u, p.k);
if (drag?.ghost && drag.fromBoard && u === drag.unit) off.alpha *= GHOST.alpha;
if (SH.on && u.side === 'enemy' && u.alive && phase === 'fight' && !s.fixed) { const so = spreadOf(u, dt); p.x += so.x; p.y += so.y; }
else if (fixedView()) { const so = layOf(u, dt); p.x += so.x; p.y += so.y; }
const bx0 = p.x, by0 = p.y;
const mv = u.alive && phase === 'fight' ? SH.offset(u) : null;
if (mv) { p.x += mv.dx; p.y += mv.dy; off.alpha *= mv.alpha; off.lean += mv.lean ?? 0; }
let x = p.x + off.dx + kbDx(u), y = p.y + off.dy + kbDy(u) - (mv?.lift ?? 0);
if (u.id === 'runner' && u.side === 'enemy' && SHEET(u) && opts.show) y -= (FLOAT.lift + (reduced ? 0 : FLOAT.amp * Math.sin(time * TAU / FLOAT.period))) * (W / LAYOUT.ref[0]) * p.k;
if (fixedView() && phase === 'fight' && u.alive) {
const E = band()?.edge, f = E ? figOf(u, h) : null;
if (f) { const m = vc ? camNow() : null, ck = m?.k ?? 1, cx = m?.cx ?? 0, cy = m?.cy ?? 0, sc = off.scale, bw = geo().colW * 0.7 * p.k, fl = Math.min(f.l * sc, -bw / 2 - (u.side === 'enemy' ? 15 : 1)), fr = Math.max(f.r * sc, bw / 2 + 1), ft = Math.min(f.t * sc, -h * sc - BAR_TOP);
if (ck > 1.0005 || sc !== 1 || x !== bx0 || y !== by0) {
const pad = (ck > 1.0005 || sc !== 1 ? 3 : 0) / ck, lx = (E.l - cx) / ck - fl + pad, hx = (E.r - cx) / ck - fr - pad, ly = (E.t - cy) / ck - ft + pad, hy = (E.b - cy) / ck - f.b * sc - pad;
const nx = lx > hx ? x : Math.max(lx, Math.min(hx, x)), ny = ly > hy ? y : Math.max(ly, Math.min(hy, y));
p.x += nx - x; p.y += ny - y; x = nx; y = ny; } }
}
const sheet = SHEET(u) || CB.has(u);
if (!ua && moving && !reduced && !sheet) { y -= Math.abs(Math.sin(time * 11 + u.x)) * h * 0.05; off.lean += u.facing * 0.05; }
if (fixedView()) {
const sc = (W / LAYOUT.ref[0]) * p.k, col = u.side === 'hero' ? '80,240,210' : '255,80,80', al = off.alpha * (u.alive ? 1 : 0.4);
{ const sw = h * GROUND_SHADOW.w * off.scale, sh2 = h * GROUND_SHADOW.h * off.scale, gx2 = x; g.save(); g.globalAlpha = al * GROUND_SHADOW.a / 0.55; g.drawImage(shadowTex(), gx2 - sw / 2, p.y + (off.dy > 0 ? off.dy : 0) - sh2 / 2, sw, sh2); g.restore(); }
const fx0 = x, fy0 = p.y + (off.dy > 0 ? off.dy : 0);
g.save(); g.globalAlpha = al * (phase === 'deploy' || (u.alive && u.shield?.until > s.t) ? 0 : .65);
g.translate(fx0, fy0); g.scale(1, 0.34); g.strokeStyle = `rgba(${col},0.45)`; g.lineWidth = 2 / 0.34 * 0.6; g.beginPath(); g.arc(0, 0, h * 0.18, 0, TAU); g.stroke(); g.restore();
if (s.turn && phase === 'fight' && u.alive && s.act && !s.act.lead) turnMarks(g, u, fx0, fy0, sc);
} else {
const sr = geo().colW * 0.4 * p.k * (u.side === 'enemy' ? Math.max(0.85, (ENEMY_H[u.id] ?? 0.62) * 1.25) : 1), col = u.side === 'hero' ? '80,240,210' : '255,80,80', al = off.alpha * (u.alive ? 1 : 0.4);
g.save(); g.translate(x, p.y + (off.dy > 0 ? off.dy : 0)); g.scale(1, 0.36);
const sh = g.createRadialGradient(0, 0, sr * 0.1, 0, 0, sr); sh.addColorStop(0, `rgba(14,10,22,${0.45 * al})`); sh.addColorStop(1, 'rgba(14,10,22,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill();
if (phase === 'fight' || u.side === 'enemy' || true) { const gr = g.createRadialGradient(0, 0, sr * 0.55, 0, 0, sr); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.8, `rgba(${col},${0.28 * al})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill(); g.strokeStyle = `rgba(${col},${0.75 * al})`; g.lineWidth = 2.2 / 0.36 * 0.5; g.beginPath(); g.arc(0, 0, sr * 0.82, 0, TAU); g.stroke(); }
g.restore();
}
const breathe = !reduced && (o.anim?.() ?? true) && !moving ? 1 + Math.sin(time * 2.4 + u.x + u.y * 1.7) * 0.012 : 1;
const flip = (u.facing < 0) !== !!mv?.flip;
if (sheet && moving) off.lean += u.facing * 0.07;
const paint = (x2, y2, alphaK = 1, flash = off.flash, main = false) => {
if (!sheet && !ua && !side[`${u.side === 'hero' ? 'hero' : 'enemy'}-${u.id}`] && !(opts.show && SH.hasStill(u))) { token(u, x2, y2, h, off); return; }
const o3 = { flip, lean: off.lean, alpha: off.alpha * alphaK, flash, scale: off.scale, breathe };
if (main && gradeOn()) paintGraded(u, x2, y2, h, o3); else paintTo(g, u, x2, y2, h, o3);
};
if (sheet && moving && !reduced) for (let i = 3; i >= 1; i--) { const q = posOf(u, -0.07 * i), pq = proj(q.x, q.y); paint(pq.x, pq.y, 0.26 * (1 - i / 4), 0); }
{ const ca = critAt.get(u.uid); if (ca && ca > time && u.alive) shade(g, u, x, y, h * off.scale, '#FF3B30', Math.min(1, (ca - time) / 0.24) * 0.85, 2.5); }
if (a?.type === 'dash' && time - a.t0 < a.len + 0.15) for (let i = 3; i >= 1; i--) { const q = posOf(u, -0.06 * i * (a.charge ? 1 : 0.7)), pq = proj(q.x, q.y); g.save(); g.globalCompositeOperation = 'lighter'; paint(pq.x, pq.y, 0.22 * (1 - i / 4), 0); g.restore(); }
{ const sq = (mv?.sq ?? 1) * kbSq(u), wOn = whiteOn(u), wh = wOn && whiteFill.has(u.uid), fl = wOn && !wh ? Math.max(off.flash, HIT133.whiteA / 0.6) : off.flash; if (sq !== 1) { g.save(); g.translate(x, y); g.scale(1 + (1 - sq) * 0.5, sq); g.translate(-x, -y); paint(x, y, 1, fl, true); g.restore(); } else paint(x, y, 1, fl, true);
if (wh) shade(g, u, x, y, h * off.scale, '#FFFFFF', off.alpha * HIT159.whiteFill); }
drawn.set(u.uid, { x, y, bx: bx0, by: by0, h: h * off.scale, k: p.k, t: time });
if (opts.show && phase === 'fight' && u.side === 'enemy' && threatOf(u)) drawStar(x, y - h * (u.id === 'bomber' ? 0.45 : 0.6), (W / LAYOUT.ref[0]) * p.k);
if (phase === 'fight' && u.alive && u.shield && u.shield.until !== Infinity) { const pulse = 0.22 + 0.08 * Math.sin(time * 4); { const rx = h * 0.34, ry = rx * 0.3, kk = barK(W); g.save(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(20,40,70,${0.5 + pulse})`; g.lineWidth = 2.2 * kk; g.beginPath(); g.ellipse(x, y - 1, rx, ry, 0, 0, TAU); g.stroke(); g.strokeStyle = `rgba(176,222,255,${0.36 + pulse})`; g.lineWidth = 1.3 * kk; g.beginPath(); g.ellipse(x, y - 1, rx, ry, 0, 0, TAU); g.stroke(); g.strokeStyle = `rgba(230,246,255,${0.5 + pulse})`; g.lineWidth = 1.2 * kk; g.beginPath(); g.ellipse(x, y - 1, rx, ry, 0, Math.PI * (0.1 + (time * 0.6) % 2), Math.PI * (0.55 + (time * 0.6) % 2)); g.stroke(); g.restore(); }
}
if (u.alive && u.taunt > (s?.t ?? 0)) { const ty = y - topOf(u, h * off.scale) - 22 - Math.abs(Math.sin(time * 5)) * 4, r = geo().colW * 0.13; g.save(); g.fillStyle = '#E8343A'; g.strokeStyle = '#FFE9E0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, ty - r * 1.3); g.lineTo(x + r, ty); g.lineTo(x, ty + r * 1.3); g.lineTo(x - r, ty); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFF'; g.font = `900 ${Math.round(r * 1.5)}px sans-serif`; g.textAlign = 'center'; g.fillText('!', x, ty + r * 0.55); g.restore(); }
if (!u.alive || phase !== 'fight') return;
barQ.push(u, x, y - topOf(u, h * off.scale), geo().colW * 0.7 * p.k);
}
const barQ = [];
function drawBars() {
barBoxes.length = 0; const veil = UC.veil();
const actor = fixedView() && s.act?.uid, face = actor && drawn.get(actor);
for (let i = 0; i < barQ.length; i += 4) {
const u = barQ[i], x = barQ[i + 1], top = barQ[i + 2], w = barQ[i + 3];
const alpha = g.globalAlpha;
if (veil > 0) g.globalAlpha *= 1 - veil;
if (face && actor !== u.uid && time - face.t < .08) {
const dx = Math.max(0, Math.abs(x - face.x) - w * .5);
const dy = top - 6 * barK(W) - (face.y - face.h * .79);
const d = Math.hypot(dx, dy) / Math.max(1, face.h);
g.globalAlpha *= Math.min(1, Math.max(.14, (d - .105) * 8));
}
drawBar(u, x, top, w);
g.globalAlpha = alpha;
}
barQ.length = 0;
}
let BAR_TOP = BAR133.top;
const hpLag = new Map();
function drawBar(u, x, top, bw) {
const k = barK(W), hh = BAR133.h * k, ed = Math.max(1, BAR133.edge * k), en = u.side === 'hero' ? BAR133.en * k + BAR133.gap * k : 0, bx = Math.round(x - bw / 2), by = Math.round(top - hh - en - 2 * k);
const P = barParts(u.hp, u.max, u.shield?.amt ?? 0), wHp = bw * P.hp, wSh = bw * P.sh;
let Lg = hpLag.get(u.uid); { const dtL = Lg ? Math.max(0, time - Lg.tt) : 0; Lg = lagStep(Lg, P.hp, time, dtL); Lg.tt = time; hpLag.set(u.uid, Lg); }
g.fillStyle = 'rgba(10,8,16,.92)'; g.fillRect(bx - ed, by - ed, bw + ed * 2, hh + ed * 2 + en);
g.fillStyle = 'rgba(52,46,62,.95)'; g.fillRect(bx, by, bw, hh);
if (Lg.v > P.hp + 0.002) { g.fillStyle = '#FFFFFF'; g.fillRect(bx + wHp, by, bw * (Lg.v - P.hp), hh); }
g.fillStyle = u.side === 'hero' ? '#6FDC7C' : '#FF7A68'; g.fillRect(bx, by, wHp, hh);
g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(bx, by, wHp, Math.max(1, hh * 0.3));
if (wSh > 0.5) { g.fillStyle = '#A9D8FF'; g.fillRect(bx + wHp, by, wSh, hh); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(bx + wHp, by, wSh, Math.max(1, hh * 0.3)); g.fillStyle = 'rgba(10,8,16,.9)'; g.fillRect(bx + wHp - ed / 2, by, ed, hh); }
if (u.side === 'enemy' && u.el) elBadge(g, u.el, bx - 14 * Math.min(k, 1.3), by + hh / 2 - 6 * Math.min(k, 1.3), 12 * Math.min(k, 1.3));
if (u.side === 'hero') { const ey = by + hh + BAR133.gap * k; g.fillStyle = 'rgba(52,46,62,.95)'; g.fillRect(bx, ey, bw, BAR133.en * k); g.fillStyle = '#FFD86A'; g.fillRect(bx, ey, bw * Math.min(1, u.energy / ENERGY.max), BAR133.en * k); }
{ const a0 = toScreen(bx - ed - (u.side === 'enemy' && u.el ? 15 : 0), by - ed), a1 = toScreen(bx + bw + ed, by + hh + ed + en); barBoxes.push({ l: a0.x, t: a0.y, r: a1.x, b: a1.y, uid: u.uid }); }
const tags = statusOf(u, s.t, SH.on);
if (tags.length) {
const shown = tags.slice(0, STATUS_MAX), more = tags.length - shown.length, S2 = STATUS_SIZE, gap = 2, wAll = shown.length * S2 + (shown.length - 1) * gap + (more ? 16 : 0); let ix = x - wAll / 2;
{ const a0 = toScreen(ix, by - 4 - S2), a1 = toScreen(ix + wAll, by - 4); barBoxes.push({ l: a0.x, t: a0.y, r: a1.x, b: a1.y, uid: u.uid }); }
for (const k of shown) { const im = statusIcon(k, dpr); if (im) g.drawImage(im, ix, by - 4 - S2, S2, S2); ix += S2 + gap; }
if (more) { g.font = '700 10px "Noto Sans TC",sans-serif'; g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,12,20,.9)'; g.fillStyle = '#FFE9A8'; g.strokeText(`+${more}`, ix, by - 6); g.fillText(`+${more}`, ix, by - 6); }
}
}
function drawFx(dt) {
const sdt = dt * (phase === 'fight' && freeze <= 0 ? speed : 1);
for (let i = fx.shots.length - 1; i >= 0; i--) {
const f = fx.shots[i]; f.life += sdt * SH.timeK(); const t = unitOf(s, f.to);
if (f.life >= f.max || !t) { fx.shots.splice(i, 1); continue; }
if (!f.launched && f.owner && f.life >= 0) {
const u = unitOf(s, f.owner); if (!u) { fx.shots.splice(i,1); continue; }
const tb = visibleBody(t), act163 = f.shot === 'skill' ? 'skill' : 'attack'; f.from = castFrom(u, tb, act163); f.launched = true;
f.near = castNear(u, tb, act163);
if (f.cast && !reduced) {
const a = f.near ? castFlash(u, tb, act163) : f.from, LK = lookOf(f.id), d0 = Math.sign(visibleBody(t).x - a.x) || u.facing, size = geo().colW * .3;
FX.raw({ kind: 'draw', max: .14 / Math.max(speed,1), fn: (c,k) => {
c.save(); c.translate(a.x,a.y); if (d0 < 0) c.scale(-1,1);
drawCast(c, LK, 0, 0, 0, size, k); c.restore();
} });
}
}
if (f.near) continue;
if (f.life < 0 || f.life / f.max < (f.hide ?? 0)) continue;
const to = visibleBody(t), p = f.life / f.max, col = SHOT_COLOR[f.shot] ?? '255,255,255';
const px = f.from.x + (to.x - f.from.x) * p, py = f.from.y + (to.y - f.from.y) * p - (f.shot === 'shell' ? Math.sin(p * Math.PI) * geo().colW * 1.1 : 0);
if (f.shot === 'slash') {
const a = strikePath(f.from, to);
if (!reduced && t.alive && a.length > to.h * .58) {
const sz = to.h * .64, alpha = Math.sin(p*Math.PI)*.56;
FX.sprite(g, 'slash-teal', px, py, sz, sz, alpha, a.rot, a.flip);
}
continue;
}
if (!reduced && f.shot !== 'shell' && f.shot !== 'heal') {
const q = Math.max(0,p-(f.shot === 'skill' ? .64 : .34)), skill = f.shot === 'skill';
const tail = { x:f.from.x+(to.x-f.from.x)*q, y:f.from.y+(to.y-f.from.y)*q };
const color = f.shot === 'orb' ? '166,105,255' : lookOf(f.id)?.c ?? col;
drawTrace(g,tail,{ x:px,y:py },color,barK(W)*(skill?2.7:1.65),skill ? .95 : .78);
if (skill) {
const r = barK(W)*3.2;
g.save(); g.translate(px,py); g.rotate(Math.PI/4); g.fillStyle = '#fff9de';
g.fillRect(-r,-r,r*2,r*2); g.restore(); continue;
}
}
if (f.shot === 'orb') { const r = geo().colW * 0.16; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(px, py, 0, px, py, r * 2.2); gr.addColorStop(0, 'rgba(255,240,255,.95)'); gr.addColorStop(0.35, 'rgba(185,107,255,.85)'); gr.addColorStop(1, 'rgba(185,107,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * 2.2, 0, TAU); g.fill(); g.restore(); continue; }
const LK = lookOf(f.id), sz = geo().colW * 0.22;
if (LK) {
const vy = (f.shot === 'shell' ? -Math.cos(p * Math.PI) * Math.PI * geo().colW * 1.1 : 0) + (to.y - f.from.y), vx = to.x - f.from.x;
const qy = f.shot === 'heal' ? py - Math.sin(p * Math.PI) * 10 : py;
if (f.shot === 'beam') { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${LK.c},${0.55 * (1 - p)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(f.from.x, f.from.y); g.lineTo(px, py); g.stroke(); g.restore(); }
const aim = aimOf(vx,vy);
g.save(); g.translate(px,qy); if (aim.flip) g.scale(-1,1);
drawShot(g, LK, 0, 0, aim.rot, sz * (f.shot === 'pellet' ? 1.25 : f.shot === 'shell' ? 1.1 : 1), time + f.seed * 9); g.restore();
continue;
}
if (f.shot === 'beam') { g.strokeStyle = `rgba(${col},${0.9 - p * 0.5})`; g.lineWidth = 3; g.beginPath(); g.moveTo(f.from.x, f.from.y); g.lineTo(to.x, to.y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.stroke(); continue; }
if (f.shot === 'shell') { g.fillStyle = `rgba(${col},1)`; g.beginPath(); g.arc(px, py, 4, 0, TAU); g.fill(); g.fillStyle = `rgba(${col},.35)`; g.beginPath(); g.arc(px, py, 8, 0, TAU); g.fill(); continue; }
if (f.shot === 'heal') { g.fillStyle = `rgba(${col},.95)`; g.beginPath(); g.arc(px, py - Math.sin(p * Math.PI) * 10, 4.5, 0, TAU); g.fill(); continue; }
const ang = Math.atan2(to.y - f.from.y, to.x - f.from.x), n = f.shot === 'pellet' ? 3 : 1;
for (let j = 0; j < n; j++) { const a2 = ang + (n > 1 ? (j - 1) * 0.12 : 0), L = f.shot === 'pellet' ? 9 : 13; const qx = f.from.x + Math.cos(a2) * Math.hypot(to.x - f.from.x, to.y - f.from.y) * p, qy = f.from.y + Math.sin(a2) * Math.hypot(to.x - f.from.x, to.y - f.from.y) * p; g.strokeStyle = `rgba(${col},.95)`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(qx - Math.cos(a2) * L, qy - Math.sin(a2) * L); g.lineTo(qx, qy); g.stroke(); }
}
for (let i = fx.pulses.length - 1; i >= 0; i--) {
const f = fx.pulses[i]; f.life += sdt; const p = f.life / f.max; if (p >= 1) { fx.pulses.splice(i, 1); continue; }
g.save(); g.translate(f.x, f.y); g.scale(1, 0.55);
if (f.fill) { g.fillStyle = `rgba(${f.color},${0.35 * (1 - p)})`; g.beginPath(); g.arc(0, 0, f.r * (0.3 + 0.7 * p), 0, TAU); g.fill(); }
g.strokeStyle = `rgba(${f.color},${1 - p})`; g.lineWidth = 3 * (1 - p) + 1; g.beginPath(); g.arc(0, 0, f.r * (0.3 + 0.7 * p), 0, TAU); g.stroke(); g.restore();
}
}
let frameErr = 0;
let lastDraw = 0;
function frame(now) {
raf = requestAnimationFrame(frame);
if (pzHold) { if (pzHold > 1) return; pzHold = 2; }
{ const cap = o.fpsCap?.() ?? 0; if (cap > 0 && cap < 50 && now - lastDraw < 1000 / cap - 2) return;
if (FG.tick((now - lastDraw) / 1000, phase === 'fight' && !ended && !paused && !coachHeld && !skipping && !lowQ() && !(cap > 0 && cap < 50) && o.autoLow?.() !== false && !document.hidden)) { autoLow = true; CB.rehalve(); opts.onAutoLow?.(); if (!autoLowTold) { autoLowTold = true; toast(T.autoLow); } }
lastDraw = now; }
try { drawFrame(now); } catch (err) { if (frameErr++ < 3) console.error('formation frame error', err); }
}
function drawFrame(now) {
if (drag) { if (phase !== 'deploy' || !root.isConnected || !root.getClientRects().length || root.querySelector('.ec97') || document.querySelector('#meta .mask:not([hidden])')) dragEnd(false); else ghostPaint(); }
const dt = paused || coachHeld ? 0 : Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
if ((phase === 'fight' || phase === 'deploy') && fixedView() && time - bandT > 0.5) {  bandT = time; const b0 = bandC; bandC = null; const b1 = band(); if (b1 && (!b0 || Math.abs(b0.bot - b1.bot) > 4 || Math.abs(b0.top - b1.top) > 4 || relayout.sig !== figSig())) relayout(); }
if (phase === 'fight' && !ended) {
if (freeze > 0) freeze -= dt;
else if (FX.stopped()) {  }
else { acc += dt * speed * SH.timeK(); let n = 0; while (acc >= BOARD.dt && s.phase === 'fight' && n++ < 8) { acc -= BOARD.dt; for (const e of step(s)) onEvent(e); if (freeze > 0) { acc = 0; break; } } if (s.phase !== 'fight') acc = 0; }
paintHud();
if (endInfo && time >= endAt) finishNow();
}
SH.frame(dt * speed, dt); camTick(dt);
FX.update(dt * (time < slowT ? KILL133.slowK : 1), dt);
for (let i = delayed.length - 1; i >= 0; i--) if (time >= delayed[i].at) { const f = delayed[i].fn; delayed.splice(i, 1); f(); }
g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
g.save(); FX.apply(g, W, H);
if (!(fixedView() && camApply(g))) SH.camera(g);
drawBg(); drawBoard(dt); if (fixedView()) drawMid();
let grounded = false;
const udt = FX.stopped() && phase === 'fight' ? 0 : dt * (time < slowT ? KILL133.slowK : 1);
if (s) {
const fy = new Map(); for (const u of s.units) { const q = posOf(u, acc), pq = proj(q.x, q.y); fy.set(u, [pq.y + (fixedView() ? spread.get(u.uid)?.y ?? 0 : 0), q.x]); }
const list = s.units.slice().sort((a, b) => fy.get(a)[0] - fy.get(b)[0] || fy.get(a)[1] - fy.get(b)[1]), ce = vc ? camE() * CAM.dim : 0, dm = Math.max(SH.dim(), ce), foc = (u) => SH.focus(u) || (ce > 0 && vc.ids.has(u.uid));
if (dm > 0.01) { for (const u of list) if (!foc(u)) drawUnit(u, udt); g.fillStyle = `rgba(6,8,16,${dm})`; g.fillRect(-W, -H, W * 3, H * 3); SH.ground(g); grounded = true; for (const u of list) if (foc(u)) drawUnit(u, udt); }
else { SH.ground(g); grounded = true; for (const u of list) drawUnit(u, udt); }
}
if (!grounded) SH.ground(g);
if (fixedView()) drawFore();
if (fixedView() && phase === 'deploy') drawColLab();
if (s?.focus && phase === 'fight') drawReticle(dt);
FX.drawDim(g, W, H);
drawFx(dt); SH.top(g); { const fc = FX.cov(); FX.draw(g, SH.on ? SH.layers.lk : fc > LIGHT_BUDGET ? LIGHT_BUDGET / fc : 1); } drawBars();
g.restore();
SH.overlay(g);
FX.drawNums(g);
PL.update(dt); PL.draw(g);
}
function finishNow() {
if (ended) return; ended = true;
if (!endInfo) { const e = []; for (let i = 0; i < 3000 && s.phase === 'fight'; i++) e.push(...step(s)); endInfo = e.find((x) => x.type === 'end'); }
const heroes = s.units.filter((u) => u.side === 'hero');
opts.onEnd?.({ won: s.phase === 'won', stars: s.stars ?? 0, time: Math.round(s.t), ...(s.turn ? { turns: Math.max(1, Math.ceil(s.t / s.len - 1e-6)), acts: s.actN } : {}), survivors: heroes.filter((u) => u.alive).length, total: heroes.length, skipped: skipping, stats: heroes.map((u) => { const t = s.tally?.[u.uid]; return { id: u.id, alive: u.alive, ...(t ? { dmg: t.dmg, heal: t.heal, taken: t.taken, shield: t.shield } : stats.get(u.uid) ?? { dmg: 0, heal: 0, taken: 0 }) }; }) });
}
function show(which) {
bandC = null;
root.classList.toggle('fm-dep', which === 'deploy');
Q('.fm-deploy').hidden = which !== 'deploy'; Q('.fm-hud').hidden = which !== 'fight'; Q('.fm-bars').hidden = which !== 'fight'; Q('.fm-clock').hidden = which !== 'fight'; Q('.fm-log').hidden = which !== 'fight';
Q('.fm-pre').hidden = which !== 'deploy' || !opts.presets; Q('[data-elemchip]').hidden = which !== 'deploy' || !ELEMENTS[opts.elem]; if (which !== 'deploy') root.querySelector('.ec97,.fm-rn')?.remove();
Q('[data-back]').hidden = which !== 'deploy'; Q('[data-auto]').hidden = which !== 'fight'; Q('[data-speed]').hidden = which !== 'fight'; Q('[data-skip]').hidden = which !== 'fight' || !opts.canSkip; Q('[data-pause]').hidden = which !== 'fight' || !opts.onRetreat;
}
function reset() { vc = null; kbs.clear(); whites.clear(); whiteCd.clear(); whiteWall.clear(); whiteSeen.clear(); whiteFill.clear(); gone.clear(); slowT = 0; CB.reset(); cxHold = -1; cxN = 0; cxSum = 0; cxWho = []; sealKey = ''; Q('.fm-seals').classList.remove('on'); Q('.fm-chainbar').classList.remove('on', 'bump'); stats.clear(); frozen.clear(); paused = false; coachHeld = false; pzHold = 0; Q('.fm-pz').hidden = true; SH.reset(); critAt.clear(); spread.clear(); cutSeen.clear(); ended = false; skipping = false; acc = 0; freeze = 0; endInfo = null; coached = false; anim.clear(); uas.clear(); flashAt.clear(); for (const k of Object.keys(fx)) fx[k].length = 0; FX.clear(); delayed.length = 0; logLines.length = 0; Q('.fm-log').querySelectorAll('p').forEach((p) => p.remove()); Q('.fm-banner').classList.remove('on', 'stay'); Q('.fm-word').classList.remove('on'); UC.stop(); PL.clear(); hpLag.clear(); barBoxes.length = 0; hush(); }
const decoded = new Set();
let starting = false;
const foesOf = (cs) => { const cfg = opts.setupOf(cs), t = new Set((cfg.waves ?? [cfg.enemies ?? []]).flat().map((c) => c[2])); if (t.has('boss')) t.add('walker'); return [...t]; };
const warmImgs = () => { const L = Object.values(side).filter((im) => im && im.complete !== false && (im.naturalWidth || im.width)); return L.slice(0, 3); };
async function fight() {
if (starting) return;
const ids = cells.map((c) => c.id); UC.warm(ids);
const warm = warmGpu(root, { imgs: warmImgs(), font: getComputedStyle(root).fontFamily }).catch(() => false);
const foeTypes = foesOf(cells); warmFaces(ids, foeTypes);  if (!opts.show && BATTLE_BODY.chibi) { CB.release([...ids, ...foeTypes]); await CB.load([...ids, ...foeTypes]); }
if (opts.show) {
starting = true; phase = 'load'; const lb = Q('.fm-load b'); let pct = 0;
const job = (BATTLE_BODY.chibi ? (CB.release([...ids, ...foeTypes]), CB.load([...ids, ...foeTypes])) : Promise.resolve([])).then((got) => SH.load([...ids, ...foeTypes.filter((f) => !got?.includes(f))], (p) => { pct = p; lb.textContent = `${T.loading} ${Math.round(p * 100)}%`; }));
try {
const quick = await Promise.race([job.then(() => true), new Promise((r) => setTimeout(() => r(false), LOAD_QUICK_MS))]);
if (!quick) { show('load'); lb.textContent = `${T.loading} ${Math.round(pct * 100)}%`; Q('.fm-load').hidden = false; await job; }
} finally { starting = false; Q('.fm-load').hidden = true; }
if (root.hidden || phase !== 'load') return;
}
await warm; if (root.hidden) return;
root.classList.remove('fm-fadein'); void root.offsetWidth; root.classList.add('fm-fadein');
reset(); phase = 'fight'; SH.begin(opts.show, [...ids, ...foeTypes]); root.classList.toggle('fm-showon', !!opts.show);
for (const c of cells) { const src = o.portraitOf?.(c.id); if (src && !decoded.has(src)) { decoded.add(src); const im = new Image(); im.src = src; im.decode?.().catch(() => {}); } }
const fast = ids.filter((id) => SH.on && SH.canUlt(id));
s = createBattle({ ...opts.setupOf(cells), ...(fast.length ? { ultDelay: Object.fromEntries(fast.map((id) => [id, 0.05])) } : {}), seed: opts.seed || Date.now() % 100000 });
Q('.fm-title small').textContent = ''; Q('.fm-title b').textContent = opts.title ?? '';
show('fight');
const placeStart = () => { spread.clear(); relayout(); for (const [id, o2] of lay) spread.set(id, { ...o2 }); };
if (!opts.tower) placeStart();
buildAvatars(); paintHud();
if (opts.tower) placeStart();
banner(T.fight);
actTarget = null; orderKey = ''; if (s.turn && opts.coachTurn) { opts.coachTurn = false; later(1.2, () => { if (phase !== 'fight') return; coach(T.coachTurn, 'ult'); opts.onCoach?.('formturn'); }); }
}
const elPaths = {};
function elBadge(g, el, x, y, size) {
const E = ELEMENTS[el], G = GLYPH_D[el]; if (!E || !G) return;
const p = elPaths[el] ??= new Path2D(G[0]), k = (size / 24) * 0.78, r = size / 2;
g.save(); g.translate(x, y); g.fillStyle = E.color; g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(10,12,18,.8)'; g.stroke();
g.translate(r - 12 * k, r - 12 * k); g.scale(k, k);
if (G[1]) { g.fillStyle = '#141824'; g.fill(p); } else { g.strokeStyle = '#141824'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(p); }
g.restore();
}
let autoLowTold = false;
async function open(op) {
autoLow = false; FG.reset();
if (!isReady) { root.hidden = false; resize(); Q('.fm-load b').textContent = T.loading; Q('.fm-load').hidden = false; }
await ready;
if (BATTLE_BODY.chibi) { CB.releaseAll(); await CB.load((op.cells ?? []).map((c) => c.id), ['idle']); }
if (op.bgSrc && !side[op.bg]) { root.hidden = false; resize(); Q('.fm-load b').textContent = T.loading; Q('.fm-load').hidden = false; side[op.bg] = await loadImg(op.bgSrc); }
if (op.show) SH.loadStills([...(op.roster ?? []), 'walker', 'runner', 'armor', 'bomber', 'boss']);
Q('.fm-load').hidden = true; Q('.fm-boss').hidden = true; Q('.fm-wdmg').hidden = true; opts = op; tier = [1, 2, 4, 6].includes(op.speed) ? Math.min(op.speed, op.speed3 ? 6 : 4) : 1; speed = tier / 2; reset(); cells = (op.cells ?? []).map((c) => ({ ...c })); preK = op.presets?.k ?? 0;
root.hidden = false; resize();
Q('.fm-title b').textContent = op.deployTitle ?? op.title ?? ''; Q('.fm-title small').textContent = op.sub ?? T.mineHalf;  { const mo = Q('.fm-mo'); mo.textContent = op.morale ?? ''; mo.hidden = !op.morale; }
last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
if (op.go) { if (!cells.length) cells = recommend(dedupe(op.roster)); await fight(); return s; }
phase = 'deploy'; show('deploy'); paintDeploy();
if (op.show) { const pre = [...new Set([...cells.map((c) => c.id), ...(op.roster ?? []).slice(0, 8)])]; try { SH.load([...pre, ...foesOf(cells)]).catch(() => {}); } catch {  } }
if (op.subNote && !op.go) toast(op.subNote);
if (op.presets?.note) toast(op.presets.note);
tut = op.tutorial ? 'drag' : null;
if (tut) { cells = []; paintDeploy(); coach(T.coachDrag); } else if (op.coachDeploy) coach(T.coachFormation);
return s;
}
function stop() { dragEnd(false); SH.begin(false); CB.releaseAll();  sceneCache = null; ended = true; phase = 'idle'; cancelAnimationFrame(raf); raf = 0; delayed.length = 0; UC.stop(); PL.clear(); Q('.fm-word').classList.remove('on'); root.hidden = true; drag?.ghost?.remove(); drag = null; }
return { body: (u) => body(u), fx: FX, vfx: vfxUrl, show: SH, spread, ready, open, stop, state: () => s, phase: () => phase, cells: () => cells, cast: (uid) => tryCast(uid), freeze: () => { if (phase === 'fight' && !ended) { paused = true; pzHold = pzHold || 1; } }, unpause: () => { paused = false; pzHold = 0; last = performance.now(); },
restart: () => { if (phase !== 'fight') return false; paused = false; pzHold = 0; Q('.fm-pz').hidden = true; fight(); return true; }, retreat: () => { paused = false; pzHold = 0; ended = true; opts.onRetreat?.(); },
pauseStats: () => { if (!s || phase !== 'fight') return null; const foes = s.units.filter((u) => u.side === 'enemy'), heroes = s.units.filter((u) => u.side === 'hero'), later = (s.waves ?? []).reduce((a, w) => a + (w?.length ?? 0), 0);
return { kills: foes.filter((u) => !u.alive).length, foes: foes.length + later, alive: heroes.filter((u) => u.alive).length, total: heroes.length, left: timeLeft(s), wave: s.wave, waves: s.waveOf, ...(s.weekly ? { dmg: s.bossDmg ?? 0 } : {}) }; },
hold: (on) => { coachHeld = !!on && phase === 'fight' && !ended; }, pose: (uid, name, f) => { const u = s?.units.find((x) => x.uid === uid); return !!u && CB.pose(u, name, f); },  speed: () => tier, cellAt, proj, live: () => { const m = vc ? camNow() : { k: 1, cx: 0, cy: 0 }; return { k: m.k, cx: m.cx, cy: m.cy, B: camB, E: band()?.edge ?? null, units: figs(false).map((q) => { const d = drawn.get(q.uid), bw = geo().colW * 0.7 * (d?.k ?? 1), X = (v) => v * m.k + m.cx, Y = (v) => v * m.k + m.cy; return { uid: q.uid, id: q.id, side: q.side, white: (whites.get(q.uid) ?? 0) > time && performance.now() < (whiteWall.get(q.uid) ?? Infinity) ? HIT133.whiteA : 0, l: X(Math.min(q.l, q.x - bw / 2 - (q.side === 'enemy' ? 15 : 1))), r: X(Math.max(q.r, q.x + bw / 2 + 1)), t: Y(Math.min(q.t, q.y - (d?.h ?? 0) - BAR_TOP)), b: Y(q.b), off: Math.round(Math.hypot(q.x - (d?.bx ?? q.x), q.y - (d?.by ?? q.y))) }; }) }; },  bounds: () => { const E = band()?.edge, oe = Q('.fm-order')?.getBoundingClientRect(), hu = [Q('.fm-hud'), Q('.fm-hrow')].map((e) => e?.getBoundingClientRect()).filter((r) => r?.height).sort((a, b) => a.top - b.top)[0], rr = root.getBoundingClientRect(); return { W, H, E, order: oe && oe.height ? oe.bottom - rr.top : null, hud: hu && hu.height ? hu.top - rr.top : null, units: figs(true).map((q) => { const d = drawn.get(q.uid), bw = geo().colW * 0.7 * (d?.k ?? 1); return { id: q.id, side: q.side, l: Math.round(Math.min(q.l, q.x - bw / 2 - (q.side === 'enemy' ? 15 : 1))), r: Math.round(Math.max(q.r, q.x + bw / 2 + 1)), t: Math.round(Math.min(q.t, q.y - (d?.h ?? 0) - BAR_TOP)), b: Math.round(q.b), cx: Math.round(q.x), core: Math.round(q.x + (q.f.cl + q.f.cr) / 2), cell: (() => { const u0 = s.units.find((v) => v.uid === q.uid); return u0 ? Math.round(proj(u0.x, u0.y).x) : null; })() }; }) }; }, chibi: () => ({ log: cbLog.slice(), mem: CB.memory(), missing: [...CB.missing], units: (s?.units ?? []).filter((u) => CB.has(u)).map((u) => ({ id: u.id, ...CB.frame(u) })) }), cam: () => (vc ? { k: vc.k, p: +vc.p.toFixed(2) } : null), shake: () => FX.low(), figs: (base = false, raw = false) => figs(base).map(({ f, ...u }) => (raw ? { ...u, f } : u)), occl, size: () => ({ W, H }),
probe: () => ({ bases: [...baseAt].map(([k, v]) => ({ k, ...v })), feet: [...drawn].map(([uid, d]) => ({ uid, x: d.x, y: d.y, h: d.h, t: d.t })), labels: colLab.map((q) => q?.box ?? null), plate: PL.box(), plateLast: PL.last(), plateSeq: PL.seq, cut: UC.state(), cutN: UC.count, bars: barBoxes.map((b) => ({ ...b })), autoLow, depK, layVis: relayout.vis ?? null, layIn: relayout.items ? { W, H, band: band(), items: relayout.items.map((q) => ({ ...q })) } : null, fps: FG.fps(), low: lowQ(), time, nums: FX.numBoxes?.() ?? null, moves: s ? s.units.filter((u) => u.alive).map((u) => { const m = SH.offset(u); return { uid: u.uid, id: u.id, dx: m?.dx ?? 0, dy: m?.dy ?? 0 }; }) : [] }),
autoLowNow: () => { if (autoLow) return false; autoLow = true; CB.rehalve(); if (!autoLowTold) { autoLowTold = true; toast(T.autoLow); } return true; } };
}

//# sourceURL=src/formation/view.js