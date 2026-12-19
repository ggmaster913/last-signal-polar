import { pursuit } from "./pursuit.js";
import model from "./intent.json";
import { dist } from "./nav.js";
import { amplitude } from "./voice.js";
const clamp = (x) => Math.max(0, Math.min(1, x));
export function predict(input) {
  input = input.slice();
  while (input.length < 16) input.push(0);
  const [A, b, C, d] = model.layers;
  const dense = (mat, x, bias) =>
    mat.map((row, i) => row.reduce((v, k, j) => v + k * x[j], bias[i]));
  const scores = dense(
    C,
    dense(A, input, b).map((x) => Math.max(0, x)),
    d,
  );
  return scores.indexOf(Math.max(...scores));
}
export function memory() {
  return {
    shots: [],
    chain: 0,
    hits: 0,
    stress: 0,
    injury: 0,
    recent: 0,
    won: 0,
    offers: 4,
    med: 2,
    cells: 2,
    nextGift: 0,
    flash: 0,
    chat: 0,
    warn: 0,
    praise: 0,
    comfort: 0,
    offer: 0,
    listen: 0,
    rescues: 0,
    lastLine: null,
  };
}
export function record(b, hit) {
  b.shots.push(+hit);
  if (b.shots.length > 8) b.shots.shift();
  b.chain = hit ? b.chain + 1 : 0;
  b.hits += +hit;
  b.recent = 7;
}
// A warning can go stale. Suppress it instead of playing it after the fight.
// Cooldowns live in the saved brain and count down only during play.
function callout(g, line, cooldown = 38) {
  const b = g.s.brain;
  const recent = (b.spoken ??= {});
  if (b.hush > 0 || recent[line] > 0 || !g.remark(line)) return false;
  recent[line] = cooldown;
  b.hush = 5.5;
  b.lastLine = line;
  return true;
}
export function think(g, a) {
  const { s, p, mobs, world: w } = g,
    b = s.brain;
  const distance = dist(p, a);
  let close = 11,
    foe;
  for (let m of mobs) {
    const r = dist(p, m);
    if (
      m.awake !== false &&
      m.hp > 0 &&
      r < close &&
      m.wait <= 0 &&
      w.nav.clear(m, p)
    ) {
      close = r;
      foe = m;
    }
  }
  const near = clamp(1 - close / 10),
    danger = foe ? 0.4 + 0.6 * near : 0;
  const accuracy =
    b.shots.reduce((j, v) => j + v, 0) / Math.max(4, b.shots.length);
  const supply = Number(b.nextGift <= 0 && b.offers > 0);
  const now = g.t ?? 0;
  const spit = mobs.some(
    (m) => m.hp > 0 && m.spit && m.wind > 0 && w.nav.clear(m, p),
  );
  const dry = !!foe && !s.ammo && distance < 7;
  const loading = !!foe && !!g.reload && distance < 6;
  const recent = (k) => Number.isFinite(k) && now >= k && now - k < 1.6;
  const shove = recent(g.shoveAt) && distance < 6;
  const lag = !foe && distance > 6.2 && distance < 13 && !a.seizure;
  const aim = recent(g.aimAt) && distance < 8;
  const input = [
    1 - s.hp / 100,
    1 - clamp(s.ammo / 16),
    danger,
    near,
    clamp(distance / 9),
    supply,
    accuracy,
    clamp(b.chain / 4),
    b.stress,
    Number(b.won > 0),
    +spit,
    +dry,
    +loading,
    +shove,
    +lag,
    +aim,
  ];
  const choice = predict(input);
  g.intent = choice;
  // Resolve only fresh cues. Busy speech drops the observation instead of queueing it.
  if (choice >= 6) {
    const pairs = [
      ["dodge", "duckout"],
      ["empty", "retreat"],
      ["reload", "wall"],
      ["stagger", "breakaway"],
      ["slow", "limp"],
      ["barrel", "easy"],
    ];
    const k = choice - 6,
      active = [spit, dry, loading, shove, lag, aim][k];
    b.reactions ??= {};
    const n = b.reactions[k] || 0;
    if (
      active &&
      distance < 13 &&
      !(b.hush > 0) &&
      !(b["gap" + k] > 0) &&
      (k !== 4 || n < 2)
    ) {
      const call = pairs[k][n % 2];
      if (callout(g, call, k === 0 ? 24 : 38)) {
        b.reactions[k] = n + 1;
        b.hush = k === 0 ? 4 : 7;
        b["gap" + k] = [13, 23, 22, 18, 42, 18][k];
        b.lastLine = call;
      }
    }
    // Keep an emergency flash available under immediate pressure.
    if (!foe || close >= 4.1 || b.flash > 0) return;
  }
  if (
    foe &&
    (choice === 3 || choice >= 6) &&
    b.flash <= 0 &&
    distance < 6 &&
    close < 6.15 &&
    w.nav.clear(a, foe)
  ) {
    b.flash = b.rescues > 0 ? 9 : 13;
    a.help = 0.84;
    g.fx("light", a);
    callout(g, "light", 55);
    for (const m of mobs)
      if (m.hp > 0 && dist(m, a) < 6.8 && w.nav.clear(m, a)) {
        m.stun = 2.3;
        m.wind = 0;
      }
  } else if (foe && close < 5 && b.warn <= 0 && b.flash < 10) {
    const angle = Math.atan2(foe.x - p.x, p.z - foe.z) + p.yaw;
    if (
      Math.cos(angle) < 0.52 &&
      callout(
        g,
        Math.cos(angle) < -0.39
          ? "flank"
          : Math.sin(angle) > 0
            ? "right"
            : "behind",
        27,
      )
    )
      b.warn = 11;
  } else if (
    !foe &&
    b.offer === 0 &&
    supply &&
    distance < 4 &&
    ((choice === 1 && b.med && s.hp < 69) ||
      (choice === 2 && b.cells && s.ammo < 10))
  ) {
    if (callout(g, choice === 1 ? "med" : "loot", 25)) b.offer = choice;
  } else if (b.won > 0 && b.chat <= 0 && !foe && distance < 5) {
    let line;
    if (
      choice === 4 &&
      b.praise < 3 &&
      b.hits >= 3 &&
      b.chain >= 3 &&
      b.recent > 0 &&
      accuracy >= 0.74 &&
      b.stress < 0.4
    )
      line =
        accuracy === 1 && !b.praise
          ? "sharp"
          : b.injury === 0 && b.lastLine !== "steady"
            ? "steady"
            : "thanks";
    if (choice === 5 && b.injury >= 19)
      line = ["breathe", "brave", "breathless"][b.comfort % 3];
    if (line && b.lastLine !== line && callout(g, line, 60)) {
      b.lastLine = line;
      b[choice === 4 ? "praise" : "comfort"]++;
      b.won = 0;
      b.chat = 31;
    }
  }
}
export function partner(g, dt) {
  const { s, world: w, p, t, camera, ally: a } = g;
  if (!a || !w.actor) return;
  if (s.abandoned && s.floor === -2) return pursuit(g, dt);
  const b = s.brain;
  const run = s.phase === "sprint",
    freeze = ["choose", "board", "boss", "end"].includes(s.phase);
  const d = dist(p, a);
  const target = run ? { x: 5.97, z: 11.84 } : p;
  let mode = "trapped",
    speed = 0,
    turn = Math.atan2(p.x - a.x, p.z - a.z);
  if (!s.friend) {
    turn = Math.PI / 2;
  } else if (a.rise < 1) {
    mode = "rise";
    a.rise = clamp(a.rise + dt * 0.6);
  } else {
    for (let k of [
      "nextGift",
      "hush",
      "gap0",
      "gap1",
      "gap2",
      "gap3",
      "gap4",
      "gap5",
      "flash",
      "chat",
      "won",
      "warn",
      "recent",
      "listen",
    ])
      b[k] = Math.max(0, (b[k] || 0) - dt);
    if (b.spoken) {
      for (const line in b.spoken) {
        b.spoken[line] -= dt;
        if (b.spoken[line] <= 0) delete b.spoken[line];
      }
    }
    b.stress = Math.max(0, b.stress - dt * 0.028);
    a.help -= dt;
    if (!freeze && !run && b.listen <= 0) {
      think(g, a);
      b.listen = 0.32;
    }
    const gap = dist(a, target);
    a.follow =
      !(a.seizure > 0.2) &&
      !freeze &&
      (run ? gap > 0.08 : gap > (a.follow ? 1.62 : 2.32));
    if (a.follow) {
      const q =
        run && w.nav.clear(a, target)
          ? target
          : w.nav.path(a, target, run ? w.nav.field(target) : g.flow);
      turn = Math.atan2(q.x - a.x, q.z - a.z);
      const error = Math.atan2(Math.sin(turn - a.yaw), Math.cos(turn - a.yaw));
      const wanted = run
        ? Math.min(4.45, 0.64 + gap * 4.4)
        : Math.min(d > 6 ? 3.35 : 1.88, (gap - 1.42) * 2.12) *
          (1 - 0.24 * Math.max(0, Math.cos((a.distance || 0) * 4.67)) ** 2);
      const pace =
        (a.pace || 0) +
        (wanted - (a.pace || 0)) * (1 - Math.exp(-dt * (run ? 10 : 5)));
      a.pace = pace;
      const step = Math.min(gap, pace * dt * Math.max(0.04, Math.cos(error)));
      const x = a.x + Math.sin(turn) * step,
        z = a.z + Math.cos(turn) * step;
      const ox = a.x,
        oz = a.z;
      if (w.free(x, a.z)) a.x = x;
      if (w.free(a.x, z)) a.z = z;
      const travel = Math.hypot(a.x - ox, a.z - oz);
      speed = travel / Math.max(dt, 0.0001);
      a.distance = (a.distance || 0) + travel;
    } else a.pace = 0;
    mode = run
      ? "run"
      : freeze
        ? "idle"
        : a.help > 0
          ? "help"
          : b.offer && d < 3
            ? "offer"
            : "limp";
  }
  const error = Math.atan2(Math.sin(turn - a.yaw), Math.cos(turn - a.yaw));
  const turning = run || speed > 0.05 || a.follow || Math.abs(error) > 0.73;
  const goal = turning
    ? Math.max(-5, Math.min(5, error * (run ? 10 : 4.7)))
    : 0;
  a.spin = (a.spin || 0) + (goal - (a.spin || 0)) * (1 - Math.exp(-dt * 14));
  if (a.rise >= 1) a.yaw += a.spin * dt;
  a.pivot =
    (a.pivot || 0) +
    (clamp(Math.abs(a.spin) * 0.35) - (a.pivot || 0)) * (1 - Math.exp(-dt * 9));
  if (s.friend && s.phase === "escape" && a.x > -0.6 && !g.seen.has("still")) {
    g.seen.add("still");
    a.seizure = 1.86;
  }
  a.seizure = Math.max(0, (a.seizure || 0) - dt);
  const unease = Math.sin((Math.PI * a.seizure) / 1.86) ** 2;
  const { root, update } = w.actor;
  if (s.phase === "boss") mode = "turned";
  root.visible =
    (s.phase !== "boss" || g.age < 1.35) &&
    s.phase !== "board" &&
    s.phase !== "end";
  const sink = s.phase === "boss" ? clamp((g.age - 0.47) / 0.83) : 0;
  root.scale.setScalar(1);
  root.position.set(a.x, 0, a.z);
  root.rotation.y = a.yaw;
  update({
    t,
    dt,
    distance: a.distance || 0,
    twist:
      clamp(Math.abs(error)) * Math.sign(error) * (speed > 0.4 ? 0.52 : 0.29),
    pivot: a.pivot * (1 - clamp(speed)),
    collapse: sink,
    unease,
    flinch: clamp((b.recent || 0) * 0.18) * 0.4,
    speed,
    look: speed > 0.72 && mode !== "offer" ? null : camera.position,
    mouth: g.speaker === "alice" ? amplitude() : 0,
    mode,
    rise: a.rise,
  });
}
