export function startPerf(canvasOf = () => document.querySelector('canvas')) {
const el = document.createElement('pre');
el.id = 'perf99';
el.style.cssText = 'position:fixed;left:calc(env(safe-area-inset-left,0px) + 4px);top:calc(env(safe-area-inset-top,0px) + 4px);z-index:2147483600;margin:0;padding:6px 8px;border-radius:6px;background:rgba(0,0,0,.62);color:#CFF7D8;font:11px/1.35 ui-monospace,Consolas,monospace;white-space:pre;pointer-events:none';
document.body.append(el);
const probe = document.createElement('i');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
document.body.append(probe);
const frames = [];
let cachedMB = '…', swState = '…';
const loop = (t) => { frames.push(t); while (frames.length && t - frames[0] > 2000) frames.shift(); requestAnimationFrame(loop); };
requestAnimationFrame(loop);
const sw = async () => {
try {
if (!('serviceWorker' in navigator)) { swState = 'none'; return; }
const r = await navigator.serviceWorker.getRegistration();
swState = navigator.serviceWorker.controller ? 'active' : r?.installing ? 'installing' : r?.waiting ? 'waiting' : r ? 'registered' : 'none';
} catch { swState = '?'; }
try {
let bytes = 0;
for (const k of await caches.keys()) {
const c = await caches.open(k);
for (const req of await c.keys()) { const res = await c.match(req); const n = +(res?.headers.get('content-length') ?? 0); bytes += n || 0; }
}
cachedMB = (bytes / 1048576).toFixed(1);
} catch { cachedMB = '?'; }
};
sw(); setInterval(sw, 15000);
const paint = () => {
const gaps = frames.slice(1).map((t, i) => t - frames[i]), avg = gaps.length ? 1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0, low = gaps.length ? 1000 / Math.max(...gaps) : 0;
const mem = performance.memory ? `${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} / ${(performance.memory.jsHeapSizeLimit / 1048576).toFixed(0)} MB` : 'n/a';
const cv = canvasOf(), cs = getComputedStyle(probe), px = (v) => Math.round(parseFloat(v) || 0);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
el.textContent = [
`FPS ${avg.toFixed(0)} (min ${low.toFixed(0)})`,
`JS ${mem}`,
`canvas ${cv ? `${cv.width}×${cv.height}` : '-'}  dpr ${devicePixelRatio}`,
`safe T${px(cs.paddingTop)} R${px(cs.paddingRight)} B${px(cs.paddingBottom)} L${px(cs.paddingLeft)}`,
`standalone ${standalone ? 'yes' : 'no'}`,
`SW ${swState}  cache ${cachedMB} MB`,
].join('\n');
};
paint(); setInterval(paint, 500);
return el;
}

//# sourceURL=src/perf99.js