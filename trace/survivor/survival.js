import * as T from "three";
import { dist } from "./nav.js";
import { sample } from "./score.js";
export function beginDressing(g) {
  const { s, p } = g;
  if (
    g.world.travel ||
    g.heal ||
    g.hold ||
    g.grab ||
    g.swing ||
    g.reload ||
    g.focus ||
    p.y > 0.04 ||
    ["wake", "sprint", "choose"].includes(s.phase)
  )
    return;
  if (!s.kits || s.hp >= 100) {
    g.note(s.kits ? "Здоровье в норме" : "Нет аптечек", 1.4);
    return;
  }
  g.cancelHands();
  g.heal = 2.1;
  sample("drive", 0.08, 1.35);
}
export function dressing(g, dt) {
  if (!g.heal) return;
  const old = g.heal;
  g.heal = Math.max(0, old - dt);
  g.p.duck = T.MathUtils.damp(g.p.duck, 1, 13, dt);
  if (old > 1 && g.heal <= 1) sample("rack", 0.08, 0.72);
  if (!g.heal) {
    g.s.kits--;
    g.s.hp = Math.min(100, g.s.hp + 42);
    g.fx("fix");
    g.note("Перевязка завершена", 1.35);
    g.once("wrap", "max", "wrap");
  }
}
const point = new T.Vector3();
export function coreHit(g, ray, nearest) {
  const s = g.s;
  if (
    s.phase !== "core" ||
    g.p.x > -4 ||
    Math.abs(g.p.z + 5.5) > 6 ||
    ray.direction.x >= -0.01
  )
    return 0;
  const d = (-12.55 - ray.origin.x) / ray.direction.x;
  if (d <= 0 || d >= nearest) return 0;
  ray.at(d, point);
  const wounds = s.wounds || 0;
  if (
    Math.hypot((point.y - 2.22) / 1.52, (point.z + 5.5) / 1.13) >
    1 - wounds * 0.118
  )
    return 0;
  s.wounds = wounds + 1;
  g.world.burstAt = g.t;
  g.world.impactLocal = { x: -point.z - 5.5, y: point.y };
  g.fx("hit", point);
  g.hits = 0.21;
  g.precise = true;
  if (s.wounds >= 5) {
    s.completed ??= [];
    s.completed.push("core");
    g.fx("die", point);
    g.shake = 0.22;
    g.advance("haul");
  }
  return d;
}
export function wave(g, n) {
  const queen = g.mobs.find((m) => m.elite);
  if (n === 1) g.say("max", "swarm");
  queen.stun = 0.95;
  queen.wind = 0;
  queen.spit = null;
  g.fx("snarl", queen);
  for (const [kind, x, z] of n === 1
    ? [
        [0, -9, 4],
        [0, 11, 21],
      ]
    : [
        [0, -10, 19],
        [1, 11, 2],
      ]) {
    const pt = g.world.nav.point({ x, z }),
      m = g.world.pool.spawn(kind, pt, 0);
    Object.assign(m, { awake: true, announce: true, home: pt, stun: 0.52 });
    g.mobs.push(m);
  }
}
// A sustainable reserve at the two mandatory fights. Ammo never enters the
// magazine until the player collects it and the reload actually finishes.
export function supplies(g, tap) {
  const w = g.world,
    s = g.s,
    q = w.supply;
  if (!q || !q.root.visible || q.root.position.y > 0.3 || g.heal || s.ammo > 7)
    return null;
  q.close = dist(q, g.p) < 1.86 && w.nav.clear(q, g.p);
  if (!q.close && s.phase === "core" && s.ammo >= 5 - (s.wounds || 0))
    return null;
  if (q.close && tap) {
    s.ammo = Math.min(24, s.ammo + (s.phase === "core" ? 7 : 14));
    g.note("Боезапас пополнен", 1.2);
    sample("rack", 0.34);
    w.nextSupply = g.t + 3.4;
  }
  return q;
}
export function crate(a, w) {
  const mine = w.floor === -3;
  const q = (w.supply = mine
    ? { x: -9.1, y: 0.76, z: -3.97 }
    : { x: 3.37, y: 0.76, z: 12 });
  const c = (q.root = a.group(w.scene, q.x, 0, q.z));
  const light = a.basic(0xffbf57);
  a.box(c, 0, 0.24, 0, 0.82, 0.45, 0.53, 0xc65a1c, 0.04);
  a.box(c, 0, 0.48, 0, 0.87, 0.09, 0.56, 0xef7224, 0.02);
  for (const s of [-1, 1])
    a.box(c, s * 0.29, 0.28, 0, 0.062, 0.5, 0.574, 0x293340);
  for (let i = -1; i <= 1; i++)
    a.box(c, i * 0.096, 0.29, 0, 0.049, 0.19, 0.546, light);
  a.shadow(c, 0, 0, 1.65, 1.22);
  a.bake(c);
  a.ticks.push((t, g) => {
    const phase = g.s.phase;
    c.visible =
      (mine ? phase === "core" : phase === "boss" || phase === "pad") &&
      g.s.ammo <= 7 &&
      t >= (w.nextSupply || 0);
    if (!c.visible) return;
    if (!mine) g.once("drop", "pilot", "drop");
    if (!w.supplyAt || t < w.supplyAt) w.supplyAt = t;
    c.position.y = mine ? 0 : Math.max(0, 4 - 7 * (t - w.supplyAt) ** 2);
    light.color.setScalar(0.68 + 0.3 * Math.sin(t * 5));
  });
}
