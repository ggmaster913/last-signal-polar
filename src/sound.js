import { settings } from "./settings.js";
let ctx, noise, master;
const playing = new Set();
export function initSound() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    const guard = ctx.createDynamicsCompressor();
    guard.threshold.value = -12;
    guard.knee.value = 10;
    guard.ratio.value = 7;
    guard.attack.value = 0.002;
    guard.release.value = 0.14;
    master.connect(guard);
    guard.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    volume();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}
export function volume() {
  if (master)
    master.gain.setTargetAtTime(
      settings.muted ? 0 : settings.volume / 100,
      ctx.currentTime,
      0.009,
    );
}
function voice(
  kind,
  hz,
  end,
  amount,
  duration,
  delay = 0,
  attack = 0.005,
  loop = false,
) {
  if (!ctx || document.hidden) return;
  const t = ctx.currentTime + delay,
    amp = ctx.createGain();
  let source, control;
  if (kind === "noise") {
    source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = loop;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.85;
    source.connect(filter);
    filter.connect(amp);
    control = filter.frequency;
  } else {
    source = ctx.createOscillator();
    source.type = kind;
    source.connect(amp);
    control = source.frequency;
  }
  control.setValueAtTime(hz, t);
  control.exponentialRampToValueAtTime(end, t + duration);
  amp.connect(master);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(amount, t + attack);
  if (!loop) {
    if (attack > 0.04) {
      amp.gain.linearRampToValueAtTime(amount * 0.72, t + duration * 0.62);
      amp.gain.linearRampToValueAtTime(0, t + duration);
    } else amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  }
  source.ambient = loop;
  playing.add(source);
  source.onended = () => {
    playing.delete(source);
    amp.disconnect();
  };
  if (kind === "noise") source.start(t, Math.random() * 0.7);
  else source.start(t);
  if (!loop) source.stop(t + duration + 0.01);
}
const tone = (a, b, v, d, delay) => voice("sine", a, b, v, d, delay);
const rustle = (a, b, v, d, delay, attack) =>
  voice("noise", a, b, v, d, delay, attack);
export function sound(event) {
  if (!ctx || settings.muted) return;
  if (event === "click") {
    rustle(4400, 1750, 0.96, 0.095);
    tone(730, 165, 0.36, 0.076);
    rustle(2100, 450, 0.88, 0.17, 0.061);
    tone(1100, 270, 0.22, 0.07, 0.063);
    rustle(6500, 3700, 0.32, 0.052, 0.098);
  } else if (event === "success") {
    tone(784, 784, 0.105, 0.23, 0.126);
    tone(1175, 1175, 0.085, 0.36, 0.202);
  } else if (event === "clap") {
    rustle(2800, 640, 0.98, 0.245);
    tone(460, 118, 0.37, 0.11);
  } else if (event === "slide") rustle(2100, 280, 0.4, 0.68, 0, 0.085);
  else if (event === "land") {
    tone(164, 51, 0.42, 0.3);
    rustle(930, 180, 0.61, 0.27);
  } else if (event === "open" || event === "fold") {
    const open = event === "open";
    rustle(open ? 470 : 2900, open ? 2600 : 430, 0.28, 0.32, 0, 0.075);
    for (let i = 0; i < 3; i++)
      tone(
        open ? 440 + i * 92 : 624 - i * 92,
        200,
        0.22,
        0.091,
        0.045 + i * 0.055,
      );
  } else if (event === "fix") {
    rustle(2600, 720, 0.64, 0.14);
    tone(850, 320, 0.27, 0.11);
    tone(1640, 1020, 0.14, 0.12, 0.07);
  } else if (event === "test") tone(624, 712, 0.14, 0.25);
}
export function hush() {
  for (const source of playing) {
    try {
      source.stop();
    } catch {}
  }
  playing.clear();
}
