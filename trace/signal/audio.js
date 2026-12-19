import { settings } from "../../src/settings.js";
let ctx, wind, room, staticGain, whine, master;
export function startAtmosphere() {
  if (!window.AudioContext) return;
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const buf = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = (freq, q) => {
    const s = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = ctx.createGain();
    s.buffer = buf;
    s.loop = true;
    filter.type = "bandpass";
    filter.Q.value = q;
    filter.frequency.value = freq;
    amp.gain.value = 0;
    s.connect(filter).connect(amp).connect(master);
    s.start();
    return amp;
  };
  wind = noise(480, 2.8);
  room = noise(127, 0.52);
  staticGain = noise(2640, 0.79);
  const osc = ctx.createOscillator();
  whine = ctx.createGain();
  whine.gain.value = 0;
  osc.frequency.value = 56;
  osc.connect(whine).connect(master);
  osc.start();
}
export function mix(t, outside, tuning, level, on) {
  if (!ctx) return;
  const set = (node, v) => node.gain.setTargetAtTime(v, ctx.currentTime, 0.16);
  set(master, on && !settings.muted ? settings.volume * 0.01 : 0);
  set(
    wind,
    outside
      ? 0.043 + 0.012 * Math.sin(t * 0.63) + 0.006 * Math.cos(t * 2.38)
      : 0.009,
  );
  set(room, outside ? 0.021 : 0.012);
  set(whine, 0);
  set(staticGain, tuning ? 0.02 + 0.127 * (1 - level) : 0);
}
export function effect(name) {
  if (!ctx || settings.muted) return;
  const at = ctx.currentTime;
  const tone = (start, end, duration, delay, amp) => {
    const s = ctx.createOscillator(),
      g = ctx.createGain(),
      t = at + delay;
    s.frequency.setValueAtTime(start, t);
    s.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    s.connect(g).connect(master);
    s.start(t);
    s.stop(t + duration + 0.01);
  };
  if (name === "gate") {
    tone(142, 42, 1.39, 0, 0.29);
    tone(74, 194, 0.94, 0.1, 0.17);
    tone(150, 39, 0.24, 0.91, 0.27);
  }
  if (name === "tune") tone(610, 640, 0.108, 0, 0.08);
  if (name === "beam")
    for (let i = 0; i < 3; i++) tone(690, 690, 0.45, i * 0.4, 0.12);
}

// Echo the cadence heard by the colony, with a single extra footfall after silence.
export function knock(side, low = false) {
  if (!ctx || settings.muted) return;
  const pan = ctx.createStereoPanner();
  pan.pan.value = side;
  pan.connect(master);
  const t = ctx.currentTime;
  for (const [frequency, delay, gain] of [
    [low ? 101 : 146, 0, 0.23],
    [530, 0.032, 0.048],
    [71, 0.078, 0.127],
  ]) {
    const wave = ctx.createOscillator(),
      amp = ctx.createGain();
    wave.type = frequency === 530 ? "triangle" : "sine";
    wave.frequency.setValueAtTime(frequency, t + delay);
    wave.frequency.exponentialRampToValueAtTime(43, t + delay + 0.19);
    amp.gain.setValueAtTime(0.0001, t + delay);
    amp.gain.exponentialRampToValueAtTime(gain, t + delay + 0.014);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.34);
    wave.connect(amp).connect(pan);
    wave.start(t + delay);
    wave.stop(t + delay + 0.36);
  }
  setTimeout(() => pan.disconnect(), 680);
}
