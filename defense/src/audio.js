// 守線射擊試玩版（062）——音效：全部用 Web Audio 即場合成，冇任何音檔。有靜音掣；太密嘅聲會限流。

export function createAudio() {
  let ctx = null, master = null, muted = false; const last = {};
  const ensure = () => {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    return ctx;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  };
  let noiseBuf = null;
  const noise = (dur, vol, freq, delay = 0) => {
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ctx.currentTime + delay, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + dur + 0.02);
  };
  const SOUNDS = {
    rifle: [0.07, () => { noise(0.05, 0.16, 2600); tone('square', 520, 180, 0.05, 0.05); }],
    shot: [0.12, () => { noise(0.16, 0.34, 900); tone('sawtooth', 160, 60, 0.14, 0.12); }],
    snipe: [0.12, () => { noise(0.22, 0.3, 3400); tone('triangle', 1400, 200, 0.24, 0.16); }],
    burst: [0.05, () => { noise(0.05, 0.2, 3000); tone('square', 700, 260, 0.05, 0.05); }],
    hit: [0.045, () => tone('triangle', 900, 500, 0.035, 0.05)],
    crit: [0.08, () => { tone('triangle', 1500, 900, 0.09, 0.12); tone('sine', 2200, 1800, 0.07, 0.06); }],
    kill: [0.05, () => { tone('sine', 420, 140, 0.11, 0.1); noise(0.07, 0.08, 1500); }],
    wall: [0.1, () => { tone('sine', 110, 50, 0.2, 0.3); noise(0.12, 0.2, 300); }],
    boom: [0.15, () => { noise(0.45, 0.5, 260); tone('sine', 140, 36, 0.4, 0.35); }],
    xp: [0.06, () => tone('sine', 1200, 1700, 0.06, 0.035)],
    levelup: [0.3, () => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.22, 0.14, i * 0.08)); }],
    door: [0.2, () => { tone('sine', 300, 900, 0.35, 0.16); [784, 988, 1319].forEach((f, i) => tone('triangle', f, f, 0.3, 0.1, 0.12 + i * 0.07)); }],
    join: [0.3, () => { [392, 523, 659].forEach((f, i) => tone('triangle', f, f, 0.2, 0.13, i * 0.07)); }],
    heal: [0.3, () => { tone('sine', 660, 990, 0.25, 0.08); tone('sine', 990, 1320, 0.25, 0.05, 0.08); }],
    wave: [0.3, () => { tone('sawtooth', 196, 196, 0.25, 0.07); tone('sawtooth', 294, 294, 0.3, 0.07, 0.14); }],
    alarm: [1.1, () => { tone('square', 620, 620, 0.14, 0.07); tone('square', 470, 470, 0.14, 0.07, 0.18); }],
    ult: [0.5, () => { tone('sawtooth', 120, 900, 0.5, 0.2); noise(0.5, 0.25, 1200); }],
    bossIn: [1, () => { tone('sawtooth', 80, 50, 0.9, 0.3); tone('sawtooth', 120, 75, 0.9, 0.2, 0.05); }],
    win: [1, () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, 0.35, 0.15, i * 0.11)); }],
    lose: [1, () => { [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, f, 0.4, 0.15, i * 0.16)); }],
    click: [0.05, () => tone('triangle', 700, 900, 0.05, 0.08)],
  };
  return {
    /** 第一次要喺手指撳落去嗰下叫（瀏覽器規定）。 */
    unlock() { const c = ensure(); if (c?.state === 'suspended') c.resume(); },
    play(name) {
      const S = SOUNDS[name]; if (!S || muted || !ensure() || ctx.state !== 'running') return;
      const now = ctx.currentTime; if (now - (last[name] ?? -9) < S[0]) return; last[name] = now;
      try { S[1](); } catch { /* 聲出唔到唔好影響遊戲 */ }
    },
    setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.5; },
    muted: () => muted, names: () => Object.keys(SOUNDS),
  };
}
