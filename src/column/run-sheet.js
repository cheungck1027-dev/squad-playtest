const DEFAULTS = { frames:10, fps:14, frameWidth:320, frameHeight:512, columns:5 };
const asset = name => 'assets/hayabusa_run'+name+(globalThis.__BUILD ? '?v='+globalThis.__BUILD : '');
let loading;
export function sheetLayout(config, image) {
const layout = { ...DEFAULTS, ...config };
const { frames, fps, frameWidth:w, frameHeight:h, columns } = layout;
if (![frames,w,h,columns].every(n=>Number.isSafeInteger(n) && n>0) || !Number.isFinite(fps) || fps<=0 ||
image.naturalWidth!==columns*w || image.naturalHeight!==Math.ceil(frames/columns)*h) return null;
return layout;
}
function loadImage(url) {
const img = new Image();
img.src = url;
return img.decode().then(()=>img);
}
export function loadRunArt() {
if (!loading) loading = Promise.all([
loadImage(asset('_still.png')),
fetch(asset('.json')).then(r=>r.ok?r.json():{}).catch(()=>({}))
]).then(async ([still,config])=>{
const sheet = config.sheetAvailable===false ? null : await loadImage(asset('_sheet.png')).catch(()=>null);
const layout = sheet && sheetLayout(config,sheet);
if (layout) return { image:sheet, still, ...layout, animated:layout.frames>1 };
return { image:still, still, frames:1, fps:1, frameWidth:still.naturalWidth, frameHeight:still.naturalHeight,
columns:1, muzzle:config.muzzle?.slice(0,1), animated:false };
});
return loading;
}
export function cellRect(art, frame) {
return [(frame%art.columns)*art.frameWidth, Math.floor(frame/art.columns)*art.frameHeight,art.frameWidth,art.frameHeight];
}
export function runSample(art,s) {
const running = !s.freeze && (s.phase==='run' || s.phase==='boss') && s.power>0;
const time = s.runClock || 0;
return { frame:running ? Math.floor(time*art.fps+1e-8)%art.frames : 0, bank:s.laneBank || 0,
bob:!art.animated && running ? 2*Math.sin(time*6.4) : 0, jets:!art.animated && running };
}
export function createRunPlayer(art) {
let previous, battle, ghosts=[], lastGhost=-Infinity;
return {
update(s) {
const now=s.controlTime ?? s.t;
if (s!==battle || previous && now<previous.t) { previous=null; ghosts=[];lastGhost=-Infinity; battle=s; }
ghosts=ghosts.filter(g=>now-g.t<.15);
const pose={...runSample(art,s),x:s.x,t:now};
if (previous && s.power>0 && now>previous.t && Math.abs(s.vx)>1.65 &&
Math.abs(s.x-previous.x)>.001 && now-lastGhost>=.047) {
ghosts.push({...previous,t:now}); if (ghosts.length>3) ghosts.shift(); lastGhost=now;
}
previous=pose;
return {...pose,ghosts};
}
};
}
export function ghostAlpha(age) { return .145*Math.max(0,1-age/.15)**2; }
export function muzzleOffset(art,s,height,screenHeight,pitch) {
const pose=runSample(art,s), mark=art.muzzle?.[pose.frame] ?? [.72,.13];
const x=(mark[0]-.5)*height*art.frameWidth/art.frameHeight, y=(1-mark[1])*height;
const c=Math.cos(pose.bank), sn=Math.sin(pose.bank);
const rise=y*c-x*sn+pose.bob*height/(screenHeight*.2);
return {x:x*c+y*sn,y:rise*Math.cos(pitch),d:rise*Math.sin(pitch)};
}
export function jetImage() {
const c=document.createElement('canvas');c.width=48;c.height=64;
const g=c.getContext('2d');g.scale(48,64);
const fade=g.createLinearGradient(0,0,0,1);
fade.addColorStop(0,'rgba(215,253,255,.62)');fade.addColorStop(.25,'rgba(126,227,250,.36)');fade.addColorStop(1,'rgba(87,207,249,0)');
g.fillStyle=fade;g.beginPath();g.moveTo(.17,0);g.quadraticCurveTo(.12,.4,.5,1);g.quadraticCurveTo(.88,.4,.83,0);g.fill();
return c;
}

//# sourceURL=src/column/run-sheet.js