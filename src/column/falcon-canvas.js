import { loadRunArt,createRunPlayer,ghostAlpha,muzzleOffset,jetImage,cellRect } from '@ns/src/column/run-sheet.js';
export function createCanvasLead(view) {
let art, player, current, ghosts, plume;
const ready=loadRunArt().then(a=>{
art=a;player=createRunPlayer(a);plume=jetImage();
ghosts=['#b6f3ff','#ffe3ad'].map(color=>{
const c=document.createElement('canvas');c.width=a.image.naturalWidth;c.height=a.image.naturalHeight;
const g=c.getContext('2d');g.drawImage(a.image,0,0);g.globalCompositeOperation='source-atop';
g.globalAlpha=.44;g.fillStyle=color;g.fillRect(0,0,c.width,c.height);return c;
});
});
const mount=s=>muzzleOffset(art,s,view.H*.2/view.cam.unit,view.H,view.cam.pitch*Math.PI/180);
function draw(ctx,view,s,motion) {
const ground=view.cam.project(s.x,0),height=view.H*.2;
motion.labelY=Math.min(view.H-32*view.u,ground.y+36*view.u);motion.muzzle=null;
if(!art || s.power<=0)return;
current=player.update(s);
const width=height*art.frameWidth/art.frameHeight;
function render(image,p,alpha) {
const q=view.cam.project(p.x,0);
ctx.save();ctx.translate(q.x,q.y-p.bob);ctx.rotate(p.bank);ctx.globalAlpha=alpha;
ctx.drawImage(image,...cellRect(art,p.frame),-width/2,-height,width,height);ctx.restore();
}
ctx.save();ctx.translate(ground.x,ground.y);ctx.scale(height*.058,height*.014);
const shade=ctx.createRadialGradient(0,0,0,0,0,1);
shade.addColorStop(0,'rgba(10,12,20,.45)');shade.addColorStop(1,'rgba(10,12,20,0)');
ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
current.ghosts.forEach((g,i)=>render(ghosts[i%2],g,ghostAlpha(current.t-g.t)));
if(current.jets)for(const side of [-1,1])ctx.drawImage(plume,ground.x+height*(side*.047-.023),ground.y-2,height*.046,height*.087);
render(art.image,current,1);
const a=mount(s),m=view.cam.project(s.x+a.x,a.d,a.y);motion.muzzle=[m.x,m.y];
}
return {ready,draw,mount:s=>art ? mount(s) : null,report:()=>current?{...current,frames:art.frames,fps:art.fps,vertices:4,animated:art.animated}:null};
}

//# sourceURL=src/column/falcon-canvas.js