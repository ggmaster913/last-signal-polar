import * as T from "three";
import { grasp } from "./struggle.js";
import { dist } from "./nav.js";
import { amplitude } from "./voice.js";
import { footfall, groundType, sample } from "./score.js";

const { damp, clamp, smootherstep } = T.MathUtils;
export function chasing(g) {
  return (
    g.s.abandoned &&
    g.s.floor === -2 &&
    g.s.pursuit >= 5.16 &&
    g.ally &&
    g.world.actor?.root.visible
  );
}
// Use the same dispersed ray as the shot. Compare against closer enemies
// before applying recoil. Alice is never a destructible resident of the level.
const eye = new T.Vector3(),
  spot = new T.Vector3();
export function stopPursuer(g, ray, nearest) {
  if (!chasing(g)) return 0;
  const { ally: a, world: w, p } = g;
  if (!w.nav.clear(p, a)) return 0;
  const d = dist(a, p);
  if (d >= nearest || d > 24) return 0;
  w.actor.head.getWorldPosition(eye);
  const head = ray.distanceSqToPoint(eye) < 0.185 ** 2;
  const along =
    (ray.direction.x * (a.x - p.x) + ray.direction.z * (a.z - p.z)) /
    (ray.direction.x ** 2 + ray.direction.z ** 2);
  if (!head) {
    if (along <= 0 || along >= nearest) return 0;
    ray.at(along, spot);
    if (
      spot.y < 0.015 ||
      spot.y > eye.y + 0.04 ||
      dist(spot, a) > (spot.y < 0.8 ? 0.245 : 0.34)
    )
      return 0;
  }
  a.stun = Math.max(a.stun || 0, head ? 2.45 : 1.24);
  a.reel = head ? 0.49 : 0.36;
  a.push = head ? 7.2 : 3.85;
  a.dx = ray.direction.x;
  a.dz = ray.direction.z;
  a.side = -(a.side || 1);
  a.wind = 0;
  a.speed = 0;
  g.hits = head ? 0.26 : 0.18;
  g.precise = head;
  g.fx("hit", a);
  g.once("stagger", "max", "stagger");
  return head ? eye.distanceTo(ray.origin) : along;
}
export function pursuit(g, dt) {
  const { s, ally: a, world: w, p, t } = g;
  s.pursuit = (s.pursuit || 0) + dt;
  const time = s.pursuit,
    up = smootherstep(time, 4.4, 5.16);
  const held = g.grab?.alice;
  if (time >= 4.4 && !a.thrown) {
    a.thrown = true;
    g.fx("snarl", a);
    g.fx("hit", a);
    g.shake = 0.38;
    g.say("max", "pursuit");
  }
  a.stun = Math.max(0, (a.stun || 0) - dt);
  a.reel = Math.max(0, (a.reel || 0) - dt);
  let moved = 0,
    turn = 0;
  if (up === 1 && !held) {
    const prevX = a.x,
      prevZ = a.z;
    const visible = w.nav.clear(a, p, 0.2),
      q = visible ? p : w.nav.path(a, p, g.flow);
    const yaw = Math.atan2(q.x - a.x, q.z - a.z);
    turn = Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw));
    a.yaw += turn * (1 - Math.exp(-dt * 13));
    const range = dist(a, p),
      contact = visible && range < 1.38;
    const hurry =
      4.05 + 0.71 * Math.sin(5.5 * time) + 0.45 * Math.sin(2.6 * time);
    const pace = (visible ? hurry : 3.83) * g.mode.speed;
    a.speed = damp(a.speed || 0, contact || a.stun ? 0 : pace, 11, dt);
    const step = Math.min(dt * a.speed, Math.max(0, range - 0.99));
    const dx = Math.sin(yaw) * step + (a.dx || 0) * (a.push || 0) * dt;
    const dz = Math.cos(yaw) * step + (a.dz || 0) * (a.push || 0) * dt;
    a.push = (a.push || 0) * Math.exp(-dt * 9);
    if (w.free(a.x + dx, a.z)) a.x += dx;
    if (w.free(a.x, a.z + dz)) a.z += dz;
    moved = Math.hypot(a.x - prevX, a.z - prevZ);
    a.distance = (a.distance || 0) + moved;
    if (!a.stun && a.distance > (a.nextStep || 0.35)) {
      a.nextStep = a.distance + 1.12;
      const pan =
        ((a.x - p.x) * Math.cos(p.yaw) - (a.z - p.z) * Math.sin(p.yaw)) /
        Math.max(range, 0.1);
      sample(
        footfall(groundType(w, s, a), "alice"),
        (0.31 - 0.011 * Math.min(20, range)) * (visible ? 1 : 0.56),
        0.92 + 0.13 * Math.random(),
        pan,
      );
    }
    if (!a.stun && contact && t >= g.grace) {
      a.wind = (a.wind || 0) + dt;
      if (a.wind > 0.26 * g.mode.wind && !g.grab && grasp(g, a, true)) {
        a.wind = a.speed = 0;
      }
    } else a.wind = 0;
  }
  const body = w.actor;
  body.root.visible = true;
  body.root.position.set(a.x, 0, a.z);
  body.root.rotation.y = a.yaw;
  const impact = held ? g.grab.kick : clamp(a.reel / 0.32, 0, 1);
  body.update({
    t,
    dt,
    rise: up,
    mode:
      up === 0
        ? "trapped"
        : up < 1
          ? "rise"
          : moved > 0.001 && !a.stun
            ? "run"
            : "idle",
    speed: a.stun ? 0 : moved / Math.max(0.001, dt),
    distance: a.distance || 0,
    look: g.camera.position,
    infected: clamp((time - 1.6) / 1.6, 0, 1),
    lunge: held ? 1 : clamp((a.wind || 0) / 0.24, 0, 1),
    twist:
      clamp(turn, -1, 1) * 0.52 +
      impact * (held ? g.grab.m.escapeSide || 1 : a.side || 1) * 0.34,
    flinch: held ? impact * 0.39 : impact,
    mouth: g.speaker === "alice" ? amplitude() : 0,
  });
}
