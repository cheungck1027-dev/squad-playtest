export const MAX_BANK = 7*Math.PI/180;
export function followLane(s,dt) {
if (!(dt>0)) return;
const gap=s.targetX-s.x;
if (!s.pointerSteering) {
const step=Math.max(-3.6*dt,Math.min(3.6*dt,gap*(1-Math.exp(-14*dt))));
s.x+=step;s.vx=step/dt;s.laneVelocity=s.vx;
return;
}
const omega=29, decay=Math.exp(-omega*dt), drive=(s.laneVelocity || 0)-omega*gap;
const dx=gap+(-gap+drive*dt)*decay;
const step=Math.max(-5.8*dt,Math.min(5.8*dt,dx));
s.x+=step;
s.laneVelocity=dx===step?(drive-omega*(-gap+drive*dt))*decay:step/dt;
s.vx=step/dt;
}
export function bankLane(s,dt) {
const target=MAX_BANK*Math.max(-1,Math.min(1,s.vx/3.05));
s.laneBank+=(target-s.laneBank)*(1-Math.exp(-22*dt));
}
export function launchMount(s) {
const offset=s.shotMount?.(s);
return offset ? {x:s.x+offset.x,y:offset.y,d:offset.d} : {x:s.x,y:.18,d:.45};
}
export function tracerSegment(b,nominalLength,defaultSpeed=14) {
const start=b.launchD ?? .45, len=Math.min(.60,nominalLength*.55,Math.max(.001,b.d-start));
const slope=b.inkSlope ?? (b.vx || 0)/(b.speed || defaultSpeed);
const y=b.launchY ?? .18, x=b.inkX===undefined ? b.x : b.inkX+slope*(b.d-start);
const d=b.d+(b.inkD ?? start)-start;
return {x,d,y,tailX:x-slope*len,tailD:d-len,length:len};
}

//# sourceURL=src/column/lane-motion.js