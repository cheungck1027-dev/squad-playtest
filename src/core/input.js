export function attachInput(target, handlers) {
const host = target.ownerDocument.defaultView;
let pointer = null;
const norm = (e) => {
const r = target.getBoundingClientRect();
return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
};
const down = (e) => {
if (pointer !== null || e.button !== 0) return;
pointer = e.pointerId;
target.setPointerCapture(pointer);
const [x, y] = norm(e);
handlers.onPress?.(x, y);
};
const move = (e) => {
if (e.pointerId !== pointer) return;
const [x, y] = norm(e);
handlers.onDrag?.(x, y);
};
const end = (e) => { if (e.pointerId === pointer) pointer = null; };
const key = (e) => handlers.onKey?.(e.key);
const keyUp = (e) => handlers.onKeyUp?.(e.key);
target.addEventListener('pointerdown', down);
target.addEventListener('pointermove', move);
target.addEventListener('pointerup', end);
target.addEventListener('pointercancel', end);
target.addEventListener('lostpointercapture', end);
host.addEventListener('keydown', key);
host.addEventListener('keyup', keyUp);
return () => {
if (pointer !== null && target.hasPointerCapture(pointer)) target.releasePointerCapture(pointer);
target.removeEventListener('pointerdown', down);
target.removeEventListener('pointermove', move);
target.removeEventListener('pointerup', end);
target.removeEventListener('pointercancel', end);
target.removeEventListener('lostpointercapture', end);
host.removeEventListener('keydown', key);
host.removeEventListener('keyup', keyUp);
};
}

//# sourceURL=src/core/input.js