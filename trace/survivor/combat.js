import * as T from "three";
import { dist } from "./nav.js";
import { wake, noise } from "./ecology.js";
export const durability = [2, 4, 6, 4];
export function shove(g, dt) {
  g.swing = Math.max(0, (g.swing || 0) - dt);
  g.rest = Math.max(0, (g.rest || 0) - dt);
  if (g.strikeKey) {
    g.strikeKey = false;
    if (
      !g.rest &&
      !g.reload &&
      !g.focus &&
      !g.hold &&
      !["wake", "sprint", "choose"].includes(g.s.phase)
    ) {
      g.swing = 0.62;
      g.rest = 0.93;
      g.cd = 0.62;
      g.fire = false;
    }
  }
  if (g.swing > 0.305 || g.swing + dt <= 0.305) return;
  const p = g.p;
  const dx = -Math.sin(p.yaw),
    dz = -Math.cos(p.yaw);
  const target = g.mobs
    .filter(
      (m) =>
        !m.repelled &&
        m.hp > 0 &&
        m.wait <= 0 &&
        dist(m, p) < 2.06 &&
        g.world.nav.clear(p, m) &&
        (m.x - p.x) * dx + (m.z - p.z) * dz > 0.57 * dist(m, p),
    )
    .sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (!target) {
    g.fx("miss");
    return;
  }
  wake(target);
  noise(g, 4);
  target.hp -= 1;
  g.shoveAt = g.t;
  target.push = target.kind === 2 ? 3.9 : 8.4;
  target.dx = dx;
  target.dz = dz;
  target.reel = 0.31;
  target.stun = target.kind === 2 ? 0.29 : 0.48;
  target.wind = 0;
  target.spit = null;
  g.shake = 0.13;
  g.hits = 0.16;
  g.precise = false;
  if (target.hp <= 0) {
    g.fx("die", target);
    g.s.kills++;
    g.killed = 0.32;
  } else g.fx("hit", target);
}
export function fireGlob(m, g) {
  const w = g.world;
  if (!w.globs) w.globs = [];
  let o = w.globs.find((x) => !x.visible);
  if (!o) {
    o = new T.Mesh(
      new T.IcosahedronGeometry(0.104, 1),
      new T.MeshBasicMaterial({ color: 0xc2df6b }),
    );
    const veil = new T.Mesh(
      new T.IcosahedronGeometry(0.155, 1),
      new T.MeshBasicMaterial({
        color: 0xb8ff68,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    o.add(veil);
    w.scene.add(o);
    w.globs.push(o);
  }
  o.visible = true;
  o.scale.setScalar(m.kind === 2 ? 1.38 : 1);
  m.art.head.getWorldPosition(o.position);
  o.userData = {
    from: o.position.clone(),
    to: m.spit,
    duration: Math.max(0.44, dist(m, m.spit) / (m.kind === 2 ? 7.4 : 9.2)),
    elapsed: 0,
    heavy: m.kind === 2,
  };
  m.spit = null;
  g.fx("snarl", m);
}
export function flight(g, dt) {
  for (const o of g.world.globs || []) {
    if (!o.visible) continue;
    const q = o.userData;
    q.elapsed += dt;
    const s = Math.min(1, q.elapsed / q.duration);
    o.position.lerpVectors(q.from, q.to, s);
    o.position.y += 0.35 * Math.sin(Math.PI * s);
    const r = q.heavy ? 0.58 : 0.42;
    if (!g.world.nav.clear(q.from, o.position, 0.18)) {
      o.visible = false;
      continue;
    }
    if (
      dist(o.position, g.p) < r &&
      Math.abs(o.position.y - (0.94 + g.p.y - 0.42 * g.p.duck)) <
        0.76 - 0.25 * g.p.duck
    ) {
      g.hurt({ damage: q.heavy ? 24 : 16, x: o.position.x, z: o.position.z });
      o.visible = false;
    }
    if (s >= 1) o.visible = false;
  }
}
