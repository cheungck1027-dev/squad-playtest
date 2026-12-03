import { attachInput } from '@ns/src/core/input.js';
import { setLane, shiftLane, triggerOverdrive } from '@ns/src/battle/update.js';
const laneAt = (nx) => (nx < 0.36 ? -1 : nx > 0.64 ? 1 : 0);
export function attachBattleControls(canvas, getState) {
return attachInput(canvas, {
onPress(nx, ny) {
if (ny > 0.9) triggerOverdrive(getState());
else setLane(getState(), laneAt(nx));
},
onDrag(nx) {
setLane(getState(), laneAt(nx));
},
onKey(key) {
if (key === 'ArrowLeft') shiftLane(getState(), -1);
else if (key === 'ArrowRight') shiftLane(getState(), 1);
else if (key === ' ') triggerOverdrive(getState());
},
});
}

//# sourceURL=src/battle/controls.js