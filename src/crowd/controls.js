import { attachInput } from '@ns/src/core/input.js';
import { CROWD } from '@ns/src/data/crowd.js';
import { setKeyDir, setTarget } from '@ns/src/crowd/battle.js';
import { worldX } from '@ns/src/crowd/view.js';
export function attachCrowdControls(canvas, getState, toWorldX = worldX, mode = CROWD.control.mode) {
let last = 0;
const held = new Set();
const keys = () => {
const s=getState();
if ('pointerSteering' in s) s.pointerSteering=false;
setKeyDir(s, (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0));
};
return attachInput(canvas, {
onPress(nx) {
last = nx;
if (mode !== 'drag') setTarget(getState(), toWorldX(nx));
},
onDrag(nx) {
const s = getState();
if (mode==='drag' && 'pointerSteering' in s) s.pointerSteering=true;
const x = toWorldX(nx);
setTarget(s, mode === 'drag' ? s.targetX + (x - toWorldX(last)) : x);
last = nx;
},
onKey(key) { if (key === 'ArrowLeft' || key === 'ArrowRight') { held.add(key); keys(); } },
onKeyUp(key) { if (held.delete(key)) keys(); },
});
}

//# sourceURL=src/crowd/controls.js