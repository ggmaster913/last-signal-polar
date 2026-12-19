import { dist } from "./nav.js";
import { sample } from "./score.js";
export const modes = {
  story: { speed: 0.86, wind: 1.28, damage: 0.72, escape: 4, grace: 2.1 },
  tense: { speed: 1.04, wind: 1, damage: 1, escape: 6, grace: 1.37 },
  polar: { speed: 1.18, wind: 0.81, damage: 1.22, escape: 8, grace: 0.96 },
};
export function grasp(g, m, alice = false) {
  if (
    g.grab ||
    g.shield > 0 ||
    g.grace > g.t ||
    g.focus ||
    g.death ||
    ["choose", "sprint", "board", "wake"].includes(g.s.phase) ||
    g.p.y > 0.54
  )
    return false;
  g.hurt({ x: m.x, z: m.z, damage: alice ? 22 : m.kind === 1 ? 18 : 15 });
  if (g.death) return true;
  g.grab = {
    m,
    alice,
    age: 0,
    taps: 0,
    progress: 0,
    decay: Infinity,
    next: 1.42,
    needed: g.mode.escape,
    kick: 0,
  };
  g.cancelHands();
  m.strike = m.wind = 0;
  m.spit = null;
  return true;
}
// Count the edge, never the number of frames the key remained down.
export function resist(g) {
  const b = g.grab;
  if (!b || b.taps >= b.needed) return;
  b.taps++;
  b.decay = b.age + 0.7;
  b.kick = 1;
  b.progress = b.taps / b.needed;
  b.m.escapePulse = 1;
  b.m.escapeSide = b.taps % 2 ? 1 : -1;
  b.m.escapeProgress = b.progress;
  if (b.taps < b.needed)
    sample("impact." + (1 + (b.taps % 3)), 0.105, 0.98 + b.progress * 0.26);
}
export function breakFree(g) {
  const { m, alice } = g.grab;
  g.grab = null;
  m.clutch = m.escapeProgress = m.escapeSide = m.escapePulse = 0;
  if (alice || m.hp > 0) {
    const d = Math.max(0.01, dist(m, g.p));
    m.dx = (m.x - g.p.x) / d;
    m.dz = (m.z - g.p.z) / d;
    m.push = 11.2;
    m.stun = alice ? 2.45 : 1.36;
    m.reel = 0.42;
    m.cool = 1.32;
    m.wind = m.strike = 0;
    g.fx("hit", m);
  }
  g.grace = g.t + (alice ? 3.05 : g.mode.grace);
  g.shield = 0.52;
  g.shake = 0.18;
  g.rest = 0;
  g.cancelHands();
  g.note(
    alice ? "Вырвался   /   Беги!" : "Вырвался   /   Держи дистанцию",
    1.3,
  );
}
export function struggle(g, dt) {
  const b = g.grab;
  if (!b) return;
  const { m, alice } = b;
  if (
    b.taps >= b.needed ||
    (!alice && (m.hp <= 0 || m.repelled || !g.mobs.includes(m)))
  )
    return breakFree(g);
  b.age += dt;
  b.kick = Math.max(0, b.kick - dt / 0.17);
  m.escapePulse = b.kick;
  if (b.taps && b.age >= b.decay) {
    b.taps--;
    m.escapeProgress = b.progress = b.taps / b.needed;
    b.decay = b.age + 0.42;
  }
  const { p } = g,
    d = dist(m, p),
    a = Math.atan2(p.x - m.x, p.z - m.z);
  const step =
    Math.min(1, dt * 11) * (d - (alice ? 0.82 : 1.11) - b.kick * 0.095);
  const x = m.x + step * Math.sin(a),
    z = m.z + step * Math.cos(a);
  if (g.world.free(x, z)) {
    m.x = x;
    m.z = z;
  }
  const turn = a - p.yaw;
  p.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12);
  p.pitch +=
    ((alice ? -0.126 : m.kind === 3 ? -0.166 : -0.038) +
      0.032 * Math.sin(b.age * 17) -
      p.pitch) *
    Math.min(1, dt * 10);
  p.duck *= Math.exp(-dt * 12);
  m.yaw = a;
  m.clutch = Math.min(1, b.age * 5);
  if (b.age >= b.next) {
    b.next += 0.96;
    g.hurt({ damage: alice ? 11 : 9, x: m.x, z: m.z, crush: true });
  }
}
