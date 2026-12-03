import * as THREE from '@ns/vendor/three/three.module.js';
import { loadRunArt, createRunPlayer, ghostAlpha, muzzleOffset, jetImage, cellRect } from '@ns/src/column/run-sheet.js';
export function createSheetLead(scene, view) {
let art, player, main, ghosts, jets, current, visible=false;
const ready=loadRunArt().then(a=>{
art=a;player=createRunPlayer(a);
const tex=new THREE.Texture(a.image);
tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;
tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
const make=(ghost,index)=>{
const geo=new THREE.PlaneGeometry(a.frameWidth/a.frameHeight,1);
geo.translate(0,.5,0);
const mat=new THREE.MeshBasicMaterial({map:tex,color:ghost?(index===1?0xffe2aa:0xcaffff):0xffffff,
transparent:true,alphaTest:ghost ? .002 : .02,depthWrite:!ghost,toneMapped:false});
const mesh=new THREE.Mesh(geo,mat);
mesh.visible=false;mesh.renderOrder=ghost?-2:0;scene.add(mesh);return mesh;
};
main=make(false,0);ghosts=Array.from({length:3},(_,i)=>make(true,i));
const glow=new THREE.CanvasTexture(jetImage());
jets=[-1,1].map(()=>{
const j=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,transparent:true,depthWrite:false,toneMapped:false,
blending:THREE.AdditiveBlending}));j.center.set(.5,1);j.visible=false;scene.add(j);return j;
});
});
function place(mesh,p,h,cam) {
const [x,y,w,v]=cellRect(art,p.frame), W=art.image.naturalWidth,H=art.image.naturalHeight;
if(mesh.userData.frame!==p.frame) {
const uv=mesh.geometry.attributes.uv;
const left=(x+.5)/W,right=(x+w-.5)/W,top=1-(y+.5)/H,bottom=1-(y+v-.5)/H;
uv.setXY(0,left,top);uv.setXY(1,right,top);uv.setXY(2,left,bottom);uv.setXY(3,right,bottom);
uv.needsUpdate=true;mesh.userData.frame=p.frame;
}
mesh.position.set(p.x,0,0);mesh.quaternion.copy(cam.quaternion);mesh.rotateZ(-p.bank);
mesh.translateY(p.bob/view.cam.unit);mesh.scale.setScalar(h);mesh.visible=true;
}
const mount=(s)=>muzzleOffset(art,s,view.H*.2/view.cam.unit,view.H,view.cam.pitch*Math.PI/180);
function pose(s,lead,height,cam) {
if(!art || s.power<=0)return;
current=player.update(s);visible=true;
place(main,current,height,cam); main.material.color.setHex(s.hurt>0?0xffc3b6:0xffffff);
for(let i=0;i<ghosts.length;i++){
const mesh=ghosts[i],g=current.ghosts[i];
if(!g){mesh.visible=false;continue;}
place(mesh,g,height,cam);mesh.material.opacity=ghostAlpha(current.t-g.t);
}
jets.forEach((j,i)=>{j.visible=current.jets;if(j.visible){j.position.set(s.x+(i?1:-1)*height*.047,.02,0);
j.scale.set(height*.046,height*.087,1);}});
const offset=mount(s);lead.muzzle.set(s.x+offset.x,offset.y,-offset.d);
}
function hide(){visible=false;if(main)for(const m of [main,...ghosts,...jets])m.visible=false;}
return {ready,pose,hide, mount:s=>art ? mount(s) : null,get available(){return !!main;},get bank(){return -(current?.bank??0);},
get frame(){return visible?current.frame:null;},get action(){return visible?(art.animated?'sheet':'still'):null;},
report:()=>visible?{...current,frames:art.frames,fps:art.fps,vertices:4,animated:art.animated}:null};
}

//# sourceURL=src/column/sheet-lead.js