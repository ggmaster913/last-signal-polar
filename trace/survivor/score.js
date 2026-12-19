import { ambience, transient } from "./soundscape.js";
import { settings } from "../../src/settings.js";
import { sound } from "../../src/sound.js";
let ctx, noise;
export function start() {
  if (!window.AudioContext) return;
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  prepareSteps();
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const buf = noise.getChannelData(0);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1;
}
function shape(hz, end, v, d, type, pan = 0, delay = 0) {
  if (!ctx || settings.muted) return;
  const at = ctx.currentTime + delay,
    amp = ctx.createGain(),
    lr = ctx.createStereoPanner();
  const source = type ? ctx.createOscillator() : ctx.createBufferSource(),
    f = type ? source : ctx.createBiquadFilter();
  if (type) source.type = type;
  else {
    source.buffer = noise;
    source.connect(f);
    f.type = "bandpass";
    f.Q.value = 1.22;
  }
  f.frequency.setValueAtTime(hz, at);
  f.frequency.exponentialRampToValueAtTime(end, at + d);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(
    v * settings.volume * 0.01,
    at + Math.min(0.074, d * 0.15),
  );
  amp.gain.exponentialRampToValueAtTime(0.0001, at + d);
  lr.pan.value = Math.min(1, Math.max(-1, pan));
  f.connect(amp).connect(lr).connect(ctx.destination);
  source.start(at);
  source.stop(at + d + 0.01);
}
let shot = 10;
try {
  const saved = Number(localStorage.getItem("polar.shot"));
  if ([9, 10, 11, 12, 13].includes(saved)) shot = saved;
} catch {}
export function shotPicker() {
  const buttons = document.querySelectorAll("[data-shot]");
  const reflect = () =>
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", Number(b.dataset.shot) === shot),
    );
  reflect();
  for (const b of buttons)
    b.onclick = () => {
      shot = Number(b.dataset.shot);
      try {
        localStorage.setItem("polar.shot", String(shot));
      } catch {}
      reflect();
      start();
      const key = "report." + shot;
      if (samples[key]) sample(key, 0.56);
      else {
        const preview = new Audio(files["./steps/default_" + key + ".mp3"]);
        preview.volume = settings.muted ? 0 : 0.0056 * settings.volume;
        preview.play().catch(() => {});
      }
    };
}
export function fx(id, pan = 0) {
  if (id === "switchOn" || id === "switchOff") {
    // Two short, damped contacts of a mechanical switch.
    const on = id === "switchOn";
    shape(on ? 1720 : 1260, 680, 0.095, 0.026, null, 0.12);
    shape(on ? 510 : 375, 195, 0.046, 0.041, "sine", 0.12, 0.006);
    shape(1060, 440, 0.066, 0.021, null, 0.12, on ? 0.043 : 0.028);
  } else if (id === "fold") {
    sample("drive", 0.074, 1.5);
  } else if (id === "pulse") {
    sample("report." + shot, 0.56, 0.985 + Math.random() * 0.03);
    // Quiet mechanical return just behind the report.
    sample("rack", 0.075, 1.65 + Math.random() * 0.15, 0.22, 0.07);
  } else if (id === "miss") shape(620, 143, 0.145, 0.21, null, pan);
  else if (id === "hit" || id === "hurt")
    sample(
      "impact." + choose("impact", 3),
      id === "hurt" ? 0.38 : 0.28,
      id === "hurt" ? 0.83 : 0.94 + Math.random() * 0.08,
      pan,
    );
  else if (id === "snarl" || id === "die" || id === "approach") {
    const end = id === "die";
    const type = end ? "fall" : "growl";
    sample(
      type + "." + choose(type, end ? 3 : 6),
      id === "approach" ? 0.28 : 0.31,
      end ? 0.7 : 0.78 + Math.random() * 0.15,
      pan,
    );
  } else if (id === "sir") shape(421, 641, 0.014, 0.65, "triangle");
  else if (id === "breath") shape(730, 246, 0.098, 0.84);
  else if (id === "heart") {
    shape(74, 40, 0.25, 0.25, "sine");
    shape(84, 51, 0.2, 0.22, "sine", 0, 0.24);
  } else if (id === "light") {
    shape(1640, 510, 0.14, 0.145, null, pan);
    shape(286, 96, 0.067, 0.11, "sine", pan);
  } else sound(id);
}

const files = import.meta.glob("./steps/*.mp3", {
  query: "?url",
  import: "default",
  eager: true,
});
const samples = {};
function prepareSteps() {
  for (const [file, url] of Object.entries(files)) {
    const key = file.split("/").pop().slice(8, -4);
    fetch(url)
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buf) => (samples[key] = buf))
      .catch(() => {});
  }
}
export function sample(key, gain, rate = 1, pan = 0, delay = 0) {
  if (!ctx || !samples[key] || settings.muted) return;
  const src = ctx.createBufferSource(),
    level = ctx.createGain(),
    stereo = ctx.createStereoPanner();
  src.buffer = samples[key];
  src.playbackRate.value = rate;
  level.gain.value = (gain * settings.volume) / 100;
  stereo.pan.value = pan;
  src.connect(level).connect(stereo).connect(ctx.destination);
  src.start(ctx.currentTime + delay);
}
// Shuffle a whole set before playing another take. Keep the boundary
// between two sets free of duplicate footsteps as well.
const sets = new Map();
function choose(k, n) {
  let bag = sets.get(k);
  if (!bag) {
    bag = { remaining: [], last: 0 };
    sets.set(k, bag);
  }
  const pool = bag.remaining;
  if (!pool.length) {
    for (let i = 1; i <= n; i++) pool.push(i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (n > 1 && pool[n - 1] === bag.last)
      [pool[0], pool[n - 1]] = [pool[n - 1], pool[0]];
  }
  return (bag.last = pool.pop());
}
const counts = { snow: 4, slush: 4, tile: 4, hard: 5, wood: 5, metal: 5 };
export function footfall(surface, group = "player") {
  return (
    surface + "_footstep." + choose(group + "." + surface, counts[surface])
  );
}
export function groundType(w, s, p) {
  if (w.travel || s.floor === -1 || s.floor === -4) return "metal";
  if (s.floor === 1 && p.x > 3.44 && p.x < 12.55 && p.z > 7.4 && p.z < 16.6)
    return "metal";
  if (s.floor === 1 && p.z > 0.35) return p.z < 2 ? "slush" : "snow";
  return s.floor === -3
    ? "slush"
    : s.floor === -2
      ? "tile"
      : s.floor === 2
        ? "wood"
        : "hard";
}
let stride = 0,
  lastFoot = 1;
export function jumpSound(g, id) {
  const landing = id === "land",
    surface = groundType(g.world, g.s, g.p);
  sample(
    footfall(surface),
    landing ? 0.23 : 0.078,
    (landing ? 0.81 : 1.04) + Math.random() * 0.09,
  );
  if (landing) {
    stride = 0;
    shape(106, 45, 0.082, 0.14, "sine");
  }
}
export function walk(game, { vx, vz, ground }, dt) {
  const { world: w, p, s } = game;
  const speed = Math.hypot(vx, vz);
  if (!ground || speed < 0.1) return;
  stride += speed * dt;
  if (stride < (speed > 3 ? 1.65 : 1.18)) return;
  stride -= speed > 3 ? 1.65 : 1.18;
  lastFoot *= -1;
  const surface = groundType(w, s, p);
  const pick = footfall(surface);
  sample(
    pick,
    (speed > 3 ? 0.31 : p.duck > 0.5 ? 0.085 : 0.205) *
      (0.9 + Math.random() * 0.17),
    0.955 + lastFoot * 0.022 + Math.random() * 0.09,
    lastFoot * 0.085,
  );
  game.footstep = pick;
}

// Listener-relative coordinates. The listener stays at the origin facing -Z.
// Audio sources are disconnected between decks and are silent outside their radius.
const emitters = new Map(),
  loops = new Map();
let deck,
  nextSound,
  lastMix = -1,
  ring;
function bed(kind) {
  if (!loops.has(kind)) loops.set(kind, ambience(ctx, kind));
  return loops.get(kind);
}
function tickPipe(g, now) {
  if (now < nextSound) return;
  const { s, p } = g;
  const outside = s.floor === 1 && p.z > 0;
  const wet = [-3, -2, -4].includes(s.floor) && Math.random() < 0.66;
  nextSound = now + 4 + 5 * Math.random();
  if (g.speaker || g.grab || g.fighting || outside || g.focus) return;
  const key = wet ? "drip" : "pipe";
  if (!loops.has(key)) loops.set(key, transient(ctx, wet));
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    level = ctx.createGain(),
    pan = ctx.createPanner();
  const v = Math.random() * 2 * Math.PI;
  const dx = (3 + 3 * Math.random()) * Math.sin(v),
    dz = (3 + 3 * Math.random()) * Math.cos(v);
  const occluded = !deck.nav.clear(p, { x: p.x + dx, z: p.z + dz });
  const c = Math.cos(p.yaw),
    u = Math.sin(p.yaw);
  src.buffer = loops.get(key);
  src.playbackRate.value = 0.75 + 0.47 * Math.random();
  pan.positionX.value = dx * c - dz * u;
  pan.positionY.value = wet ? -1.35 : 1.7;
  pan.positionZ.value = dx * u + dz * c;
  filter.frequency.value = occluded ? 560 : 2300;
  level.gain.value = ((occluded ? 0.12 : 0.31) * settings.volume) / 100;
  src.connect(filter).connect(level).connect(pan).connect(ctx.destination);
  src.start();
  ring = level;
}
// Carry one rotor loop through the cut. In the cabin the hull filters the blades.
let flight;
function flightMix(g, active, now) {
  if (!active) {
    if (flight) {
      flight.gain.gain.setTargetAtTime(0, now, 0.035);
      flight.source.stop(now + 0.2);
      flight = null;
    }
    return;
  }
  if (!flight) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    source.buffer = bed("rotor");
    source.loop = true;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
    flight = { source, gain, filter, next: 0 };
  }
  if (now < flight.next) return;
  flight.next = now + 0.05;
  const outside = g.film.scene === g.world.scene;
  const level = outside ? 0.38 : 0.18;
  flight.filter.frequency.setTargetAtTime(outside ? 2300 : 500, now, 0.1);
  flight.gain.gain.setTargetAtTime(
    (level * (g.speaker ? 0.46 : 1) * settings.volume) / 100,
    now,
    0.08,
  );
}
export function spatial(g, quiet) {
  if (!ctx) return;
  const now = ctx.currentTime;
  flightMix(g, g.film && !quiet && !settings.muted && settings.volume, now);
  quiet ||= !!g.film;
  if (
    ring &&
    (quiet || deck !== g.world || settings.muted || !settings.volume)
  ) {
    ring.gain.setTargetAtTime(0, now, 0.018);
    ring = null;
  }
  if (deck !== g.world) {
    nextSound = now + 2.9;
    lastMix = -1;
    for (const a of emitters.values()) {
      a.level.gain.setTargetAtTime(0, now, 0.04);
      a.src.stop(now + 0.22);
    }
    emitters.clear();
    deck = g.world;
  }
  if (quiet || settings.muted || !settings.volume) {
    for (const a of emitters.values())
      if (a.active) {
        a.retire = now + 0.65;
        a.active = false;
        a.level.gain.setTargetAtTime(0, now, 0.025);
      }
    return;
  }
  if (now - lastMix < 1 / 40) return;
  lastMix = now;
  tickPipe(g, now);
  const { p, s } = g;
  for (const source of deck.sources || []) {
    const { kind, x, y, z, range } = source;
    const dx = x - p.x,
      dz = z - p.z,
      dy = y - g.camera.position.y,
      dist = Math.hypot(dx, dy, dz);
    let a = emitters.get(source);
    if (!a && (!source.gain || dist >= range)) continue;
    if (!a) {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        level = ctx.createGain(),
        pan = ctx.createPanner();
      src.buffer = bed(kind);
      src.loop = true;
      src.playbackRate.value = source.rate || 1;
      filter.type = "lowpass";
      pan.panningModel = "HRTF";
      pan.rolloffFactor = 0;
      level.gain.value = 0;
      src.connect(filter).connect(level).connect(pan).connect(ctx.destination);
      src.start(now, Math.random() * 3);
      a = { src, filter, level, pan };
      emitters.set(source, a);
    }
    if (!source.gain || dist >= range) {
      if (a.active) {
        a.level.gain.setTargetAtTime(0, now, 0.04);
        a.active = false;
        a.retire = now + 0.65;
      } else if (now > a.retire) {
        a.src.stop();
        emitters.delete(source);
      }
      continue;
    }
    a.active = true;
    const occluded = kind === "rotor" ? p.z < 0 : !deck.nav.clear(p, source);
    const c = Math.cos(p.yaw),
      u = Math.sin(p.yaw);
    a.pan.positionX.setTargetAtTime(dx * c - dz * u, now, 0.033);
    a.pan.positionY.setTargetAtTime(dy, now, 0.033);
    a.pan.positionZ.setTargetAtTime(dx * u + dz * c, now, 0.033);
    a.filter.frequency.setTargetAtTime(
      occluded
        ? 570
        : kind === "fire"
          ? 4400
          : kind === "fan"
            ? 1900
            : kind === "steam"
              ? 2700
              : 1550,
      now,
      0.11,
    );
    const drive = kind === "engine" && !s.power ? 0.62 : 1;
    const gain =
      (1 - dist / range) ** 2 *
      source.gain *
      (occluded ? 0.29 : 1) *
      (g.speaker ? 0.53 : 1) *
      drive *
      settings.volume *
      0.01;
    a.level.gain.setTargetAtTime(gain, now, 0.066);
  }
}
