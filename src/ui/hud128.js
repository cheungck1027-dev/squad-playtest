export const FM128_CSS = `
.fm{--fmsat:calc(var(--fm-sat) / var(--fmz,1));--fmsab:calc(var(--fm-sab) / var(--fmz,1))}
.fm:not(.fm-dep)>:is(.fm-top,.fm-clock,.fm-bars,.fm-hud,.fm-log,.fm-wdmg,.fm-chain,.fm-boss){zoom:var(--fmz,1)}.fm:not(.fm-dep)>.fm-order{zoom:var(--fmz,1)}
.fm:not(.fm-dep)>.fm-top{padding-top:calc(var(--fmsat) + 8px)}
.fm:not(.fm-dep)>.fm-top>.fm-title{order:1}.fm:not(.fm-dep)>.fm-top>[data-skip]{order:2}.fm:not(.fm-dep)>.fm-top>[data-pause]{order:3}
.fm:not(.fm-dep)>.fm-top .fm-title b{position:relative;padding:5px 18px 6px;border:0;font-size:15px;line-height:1.2;letter-spacing:.06em;color:#F8E6BC;background:linear-gradient(180deg,rgba(40,34,44,.92),rgba(16,14,22,.92));clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,9px 100%,0 50%);box-shadow:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
.fm:not(.fm-dep)>.fm-top .fm-title b::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#9C7A3C,#F1D9A0 50%,#9C7A3C);clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,9px 100%,0 50%,1.5px 50%,calc(9px + .6px) calc(100% - 1.5px),calc(100% - 9px - .6px) calc(100% - 1.5px),calc(100% - 1.5px) 50%,calc(100% - 9px - .6px) 1.5px,calc(9px + .6px) 1.5px,1.5px 50%,0 50%);pointer-events:none}
.fm:not(.fm-dep)>.fm-clock{left:auto;right:64px;transform:none;top:calc(var(--fmsat) + 12px);min-width:0;height:40px;padding:0 14px 0 34px;display:flex;align-items:center;font:700 19px/1 var(--fm-serif);background:linear-gradient(180deg,rgba(40,34,44,.9),rgba(16,14,22,.9));box-shadow:inset 0 0 0 1px #D9B878,0 2px 6px rgba(0,0,0,.45)}
.fm:not(.fm-dep)>.fm-clock::before{content:"";position:absolute;left:11px;top:50%;width:17px;height:17px;margin-top:-8.5px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23F1DFB5' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center/contain no-repeat}
.fm:not(.fm-dep):has(.fm-top>[data-skip]:not([hidden]))>.fm-clock{right:118px}
.fm:not(.fm-dep)>.fm-bars{top:calc(var(--fmsat) + 62px)}
.fm:not(.fm-dep)>.fm-boss{top:calc(var(--fmsat) + 74px)}
.fm:not(.fm-dep)>.fm-chain{top:calc(var(--fmsat) + 86px)}
.fm:not(.fm-dep)>.fm-wdmg{top:calc(var(--fmsat) + 96px)}.fm-wdmg small{font-size:12px}
.fm:not(.fm-dep)>.fm-log{top:calc(var(--fmsat) + 104px);width:min(calc(46cqw / var(--fmz,1)),190px)}
.fm .fm-log button{position:relative;isolation:isolate;height:44px;padding:0 12px;font-size:12px;background:none;box-shadow:none}.fm .fm-log button::before{content:"";position:absolute;left:0;right:0;top:6px;bottom:6px;z-index:-1;border-radius:99px;background:rgba(24,18,36,.6);box-shadow:inset 0 0 0 1px rgba(226,196,140,.6)}
.fm-log p{font-size:12px}
.fm-hud{padding:4px 8px calc(var(--fmsab) + 8px);gap:8px}
.fm-hud .fm-ults{padding-bottom:10px}
.fm-hud .fm-av{--rc:222,190,124;width:min(calc(16.6cqw / var(--fmz,1)),70px);overflow:visible;border-radius:10px;background:#1C1824;box-shadow:inset 0 0 0 2px rgb(var(--rc)),inset 0 0 0 3.5px rgba(20,14,8,.85),0 0 0 1px rgba(20,14,8,.9),0 3px 10px rgba(8,4,16,.6)}
.fm-hud .fm-av img{left:3px;top:3px;width:calc(100% - 6px);height:calc(100% - 6px);border-radius:7px}
.fm-hud .fm-av b.nm{position:absolute;left:3px;right:3px;bottom:3px;height:24px;padding-top:6px;border-radius:0 0 7px 7px;font:700 12px/18px var(--fm-serif);letter-spacing:.08em;text-indent:.08em;text-align:center;color:#FFF3D6;text-shadow:0 1px 2px #000;background:linear-gradient(180deg,rgba(10,8,14,0),rgba(10,8,14,.88) 55%);white-space:nowrap;overflow:hidden;pointer-events:none}
.fm-hud .fm-av s{left:6px;right:6px;bottom:26px;height:3px;border-radius:2px}
.fm-hud .fm-av i{left:4px;right:4px;bottom:-11px;height:7px;border-radius:4px;background:rgba(10,8,14,.85);-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(25% - 1.5px),transparent calc(25% - 1.5px) 25%);mask:repeating-linear-gradient(90deg,#000 0 calc(25% - 1.5px),transparent calc(25% - 1.5px) 25%)}
.fm-hud .fm-av i::after{background:linear-gradient(90deg,#C99A48,#FFE7A6)}
.fm-hud .fm-av em{height:20px;font:900 12px/20px var(--fm-serif)}
.fm-hud .fm-av.full b.nm{display:none}.fm-hud .fm-av.full s{bottom:22px}
.fm-hud .fm-av.full i{display:block}.fm-hud .fm-av.full i::after{width:100%;background:linear-gradient(90deg,#FFD978,#FFF6D2,#FFD978)}
.fm-hrow{display:flex;justify-content:space-between;align-items:center;padding:0 4px}
.fm-hrow .fm-btn{height:44px;min-width:92px;padding:0 20px;border-radius:99px;font:700 15px var(--fm-serif);letter-spacing:.12em;text-indent:.12em;color:#F3DFA6;background:linear-gradient(180deg,rgba(40,34,44,.92),rgba(16,14,22,.92));box-shadow:inset 0 0 0 1px #C9A765,0 2px 6px rgba(0,0,0,.45)}
.fm-hrow .fm-btn.on{color:#FFF6D8;background:linear-gradient(180deg,rgba(120,90,40,.9),rgba(60,42,18,.92));box-shadow:inset 0 0 0 1.5px #F1DFB5,0 0 12px rgba(244,222,170,.6)}
@container (max-height:700px){.fm-hud{gap:5px}.fm-hud .fm-ults{padding-bottom:9px}.fm-hud .fm-av{width:min(calc(16.6cqw / var(--fmz,1)),70px,calc(10.5cqh / var(--fmz,1)))}.fm-hrow{position:absolute;left:8px;right:8px;bottom:calc(100% + 4px);pointer-events:none}.fm-hrow .fm-btn{pointer-events:auto}.fm .fm-hud>.fm-chainbar{bottom:calc(100% + 52px)}.fm .fm-hud>.fm-seals{bottom:calc(100% + 100px)}}
.fm-hud>.fm-chainbar{position:absolute;left:0;right:0;bottom:calc(100% + 4px);align-items:center;padding:6px 12px;text-align:center;background:radial-gradient(closest-side,rgba(10,12,20,.72),rgba(10,12,20,0));gap:3px}
.fm-hud>.fm-chainbar b::after{right:auto;left:-9px;width:calc(100% + 18px);background:linear-gradient(90deg,rgba(201,168,106,0),#E8CB86 50%,rgba(201,168,106,0))}
.fm-seals{position:absolute;left:0;right:0;bottom:calc(100% + 54px);display:flex;justify-content:center;gap:22px;pointer-events:none;opacity:0;transition:opacity .18s ease-out}
.fm-seals.on{opacity:1;transition-duration:.12s}
.fm:has(.fm-sb.live) .fm-seals.on{opacity:0;transition-duration:0s}
/* 2.78.0（任務書 129 乙）：回合數（頂部）＋行動順序列（左上，血條和首領血條之下，不遮人物、頭頂血條、大招頭像） */
.fm:not(.fm-dep)>.fm-clock.turn{padding:0 14px 0 32px;gap:2px;align-items:baseline;line-height:40px}
.fm-clock.turn b{font:700 16px/40px var(--fm-serif);letter-spacing:.04em}.fm-clock.turn small{font:700 12.5px/40px var(--fm-sans);color:#D9C9A4;letter-spacing:.02em}
.fm-clock.turn.low b{color:#FF9C8A}
.fm-order{position:absolute;left:10px;top:calc(var(--fmsat) + 106px);z-index:3;display:flex;align-items:center;gap:5px;pointer-events:none}
.fm:has(.fm-wdmg:not([hidden]))>.fm-order{top:calc(var(--fmsat) + 136px)}
.fm-order i{--rc:229,200,139;position:relative;display:block;width:30px;height:30px;border-radius:8px;background:#1C1824;box-shadow:inset 0 0 0 2px rgb(var(--rc)),0 0 0 1px rgba(14,10,8,.9),0 2px 6px rgba(8,4,16,.6)}
.fm-order i.foe{--rc:224,96,90}
.fm-order i img{position:absolute;left:2px;top:2px;width:26px;height:26px;border-radius:6px;object-fit:cover;object-position:50% 18%}
.fm-order i.fig img{object-position:50% 22%;transform:scale(1.35);transform-origin:50% 20%}
.fm-order i.now{width:36px;height:36px;border-radius:10px;box-shadow:inset 0 0 0 2.5px rgb(var(--rc)),0 0 0 1px rgba(14,10,8,.9),0 0 10px rgba(var(--rc),.75)}
.fm-order i.now img{width:31px;height:31px;left:2.5px;top:2.5px;border-radius:8px}
.fm-order i:not(:first-child){opacity:.92}
.fm-order i>span{position:absolute;inset:0;border-radius:inherit;overflow:hidden}
.fm-order i.boss{--rc:255,72,60;box-shadow:inset 0 0 0 2.5px rgb(var(--rc)),0 0 0 1px rgba(14,10,8,.9),0 0 8px rgba(255,72,60,.8)}
.fm-order i>b{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);z-index:1;padding:0 3px;border-radius:4px;font:800 12px/14px var(--fm-sans);letter-spacing:.02em;white-space:nowrap;color:#2A1A06;background:linear-gradient(#FFEBA8,#E0AC44);box-shadow:0 0 0 1px rgba(14,10,8,.9),0 1px 3px rgba(8,4,16,.6)}
.fm-order i.boss>b{color:#FFF4EE;background:linear-gradient(#F0645A,#B8261E)}
.fm-order i.ult,.fm-order i.boss{opacity:1}
.fm:has(.fm-sb.live) .fm-coach.on,.fm:has(.fm-sb.live) .fm-finger.on{opacity:0;transition-duration:0s}
.fm .fm-coach.on.wait,.fm .fm-finger.on.wait{opacity:0;transition-duration:0s}
.fm-seals .sl{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;width:64px}
.fm-seals .sl:not(:last-child)::after{content:"";position:absolute;left:calc(100% + 4px);top:22px;width:14px;height:8px;background:linear-gradient(90deg,rgba(241,217,160,.2),#F1D9A0);clip-path:polygon(0 35%,65% 35%,65% 0,100% 50%,65% 100%,65% 65%,0 65%)}
.fm-seals .sl>i{width:52px;height:52px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-style:normal;background:radial-gradient(circle at 34% 28%,rgba(255,240,200,.18),rgba(20,16,26,.92) 64%);box-shadow:inset 0 0 0 1.5px #B8955A,0 2px 6px rgba(0,0,0,.5)}
.fm-seals .sl>i small{font:700 12px/1 var(--fm-serif);color:#E9D6AA;letter-spacing:.06em}
.fm-seals .sl>i b{font:900 20px/1.05 var(--fm-serif);color:#F1DFB5}
.fm-seals .sl.done>i{box-shadow:inset 0 0 0 1.5px #E8CB86,0 2px 6px rgba(0,0,0,.5)}
.fm-seals .sl.now>i{background:radial-gradient(circle at 34% 28%,#FFF6D8,#E9C77E 46%,#8F6A2C);box-shadow:inset 0 0 0 1.5px #FFF3CF,0 0 14px 2px rgba(255,214,120,.85)}
.fm-seals .sl.now>i small,.fm-seals .sl.now>i b{color:#2A1C08;text-shadow:none}
.fm-seals .pic{width:42px;height:42px;border-radius:8px;overflow:hidden;background:rgba(20,16,26,.8);box-shadow:inset 0 0 0 1.5px #C9A765}
.fm-seals .pic img{width:100%;height:100%;object-fit:cover;object-position:50% 14%;display:block}
.fm-seals .sl.empty{opacity:.5}
.fm-seals em{min-height:16px;font:700 12px/16px var(--fm-serif);font-style:normal;color:#FFF3D6;text-shadow:0 1px 2px #000}
.fm-ci .fr{background:linear-gradient(135deg,#FFF3D0,#E2C07A 26%,#7E5E26 52%,#F2D79A 78%,#9C7A3C)}
.fm-ci .fr::after{content:"";position:absolute;inset:0;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);background:linear-gradient(105deg,transparent 38%,rgba(255,244,214,.5) 47%,rgba(255,250,232,.75) 50%,rgba(255,244,214,.5) 53%,transparent 62%) -100% 0/240% 100% no-repeat;pointer-events:none}
.fm-ci.on .fr::after{animation:fm128Band var(--d) ease-out forwards}
@keyframes fm128Band{0%,25%{background-position:130% 0}70%,100%{background-position:-130% 0}}
.fm .fm-sb small{font-size:12px}
.fm .fm-coach em{font-size:12px}
`;
export const DF128_CSS = `
.df{--dfsat:calc(var(--df-sat) / var(--dfz,1));background:#1A1622}.df>canvas{background:#1A1622!important}   /* 入守線：畫布未畫第一格之前唔好露出淺色底（閃白） */
.df-hud>:is(.df-top,.df-bars,.df-ult){zoom:var(--dfz,1)}
.df-top{padding-top:calc(var(--dfsat) + 8px)}
.df-top>.df-stage{order:1}.df-top>[data-df="pause"]{order:2}.df-top>[data-df="mute"]{order:3}.df-top>[data-df="speed"]{order:4}
.df-stage b{display:inline-block;max-width:100%;padding:5px 18px 6px;font-size:15px;line-height:1.2;letter-spacing:.06em;color:#F8E6BC;background:linear-gradient(180deg,rgba(40,34,44,.92),rgba(16,14,22,.92));clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,9px 100%,0 50%);text-shadow:none;box-sizing:border-box}
.df-stage small{display:block;width:max-content;margin:4px 0 0 10px;padding-top:0;border-top:0;font-size:12px}
.df .df-bead{background:radial-gradient(circle at 32% 26%,rgba(255,250,230,.2),rgba(20,16,26,.86) 62%);box-shadow:inset 0 0 0 1.5px #D9B878,0 2px 6px rgba(0,0,0,.5)}
.df-bars{top:calc(var(--dfsat) + 66px);gap:6px}
.df-bars .df-row2{display:flex;gap:8px}
.df-bars .df-row2>div{height:36px;padding:0 12px;border-radius:99px;display:flex;align-items:center;gap:8px;background:linear-gradient(180deg,rgba(40,34,44,.88),rgba(16,14,22,.9));box-shadow:inset 0 0 0 1px #C9A765,0 2px 6px rgba(0,0,0,.4);font-size:13px}
.df-bars .df-wall{flex:1;min-width:0}
.df-bars .df-wall span{min-width:0}
.df-bars .df-wall span::before{content:"";display:inline-block;width:14px;height:14px;margin:0 5px -2px 0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23F1DFB5' stroke-width='2.2' stroke-linejoin='round'%3E%3Cpath d='M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z'/%3E%3C/svg%3E") center/contain no-repeat}
.df-bars .df-wall i{height:10px}
.df-bars .df-wv{flex:none}
.df-bars .df-wv span{min-width:0;color:#E9D6AA}
.df-bars .df-wv b{width:auto;height:auto;transition:none;font-family:var(--df-serif);font-weight:700;font-size:14px;color:#FFF6DE;font-variant-numeric:tabular-nums;white-space:nowrap}
.df-bars .df-xp{padding:0 6px}
.df-ult{width:clamp(56px,calc(17cqw / var(--dfz,1)),72px);height:clamp(56px,calc(17cqw / var(--dfz,1)),72px);box-shadow:inset 0 0 0 1.5px #D9B878,inset 0 0 0 4px rgba(20,14,8,.7),0 3px 10px rgba(0,0,0,.5)}
.df-door{box-shadow:inset 0 0 0 1.5px #DABA81,inset 0 0 0 5px rgba(16,19,28,.96),inset 0 0 0 6px rgba(218,186,129,.45),0 0 0 4px rgba(218,186,129,.12),0 8px 22px rgba(0,0,0,.55)}
.df .df-door em{font-size:12px}.df .df-card small{font-size:12px}
.df-door::after{content:"";position:absolute;inset:6px;pointer-events:none;border-radius:inherit;background:linear-gradient(#F1D9A0,#F1D9A0) left 12px top 0/22px 1.5px no-repeat,linear-gradient(#F1D9A0,#F1D9A0) right 12px top 0/22px 1.5px no-repeat,linear-gradient(#F1D9A0,#F1D9A0) left 0 bottom 0/22px 1.5px no-repeat,linear-gradient(#F1D9A0,#F1D9A0) right 0 bottom 0/22px 1.5px no-repeat,linear-gradient(#F1D9A0,#F1D9A0) left 0 bottom 0/1.5px 22px no-repeat,linear-gradient(#F1D9A0,#F1D9A0) right 0 bottom 0/1.5px 22px no-repeat}
`;

//# sourceURL=src/ui/hud128.js