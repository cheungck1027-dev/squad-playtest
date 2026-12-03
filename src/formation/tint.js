const tints = new WeakMap();
export function tintOf(im, hue) {
if (!im || hue == null) return im;
const t = tints.get(im); if (t?.hue === hue) return t.cv;
try {
const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
const x = cv.getContext('2d'); x.filter = `hue-rotate(${hue}deg) saturate(1.25)`; x.drawImage(im, 0, 0);
tints.set(im, { hue, cv }); return cv;
} catch { return im; }
}

//# sourceURL=src/formation/tint.js