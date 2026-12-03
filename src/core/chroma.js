export function keyOutBackground(data, channel, opts) {
const { hard, soft, despill } = opts;
const ch = channel === 'b' ? 2 : 1, other = channel === 'b' ? 1 : 2;
const fade = 255 / (hard - soft);
for (let i = 0, n = data.length; i < n; i += 4) {
const r = data[i], o = data[i + other], m = r > o ? r : o;
const k = data[i + ch] - m;
if (k <= 0) continue;
if (k > hard) data[i + 3] = 0;
else if (k > soft) { data[i + 3] = 255 - (k - soft) * fade; data[i + ch] = m; }
else data[i + ch] = m + k * despill;
}
}

//# sourceURL=src/core/chroma.js