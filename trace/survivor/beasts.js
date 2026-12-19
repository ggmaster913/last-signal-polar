const { sin, cos } = Math;
import { sample, footfall, groundType } from "./score.js";
import { rage } from "./variants.js";
import { grasp } from "./struggle.js";
import { sense } from "./ecology.js";
import { makeCreature } from "./creatures.js";
import { durability, fireGlob } from "./combat.js";
import { dist } from "./nav.js";
export function swarm(w) {
  const pool = [];
  return {
    reset() {
      for (const item of pool) item.busy = item.root.visible = false;
    },
    spawn(kind, q, wait, drop = false) {
      let art = pool.find((m) => m.kind === kind && !m.busy);
      if (!art) {
        art = makeCreature(w, kind);
        pool.push(art);
      }
      const old = art.root.getObjectByName("matriarch");
      if (old) old.visible = false;
      art.busy = art.root.visible = true;
      const scale = [0.92, 1.01, 1.27, 0.91][kind];
      const m = {
        kind,
        art,
        x: q.x,
        z: q.z,
        stride: 0,
        scale,
        yaw: 0,
        dead: 0,
        drop: drop ? 2.22 : 0,
        wait,
        stun: 0,
        reel: 0,
        strike: 0,
        hp: durability[kind],
        damage: [22, 33, 46, 19][kind],
        speed: [4.07, 2.74, 1.93, 2.98][kind],
        wind: 0,
        tell: [0.62, 0.81, 1.05, 0.86][kind],
        reach: [1.32, 1.45, 1.71, 1.31][kind],
        cool: 0,
      };
      m.center = (kind ? 1.14 : 0.71) * scale;
      art.animate(m, 0);
      return m;
    },
  };
}
// A quick lateral bound or a feint
// followed by a straight rush. Never steer off the navigation path in cover.
function skitter(m, w, t, d, heading, seen) {
  if (
    !seen ||
    d < 1.78 ||
    d > 11 ||
    m.wind > 0 ||
    m.drop > 0 ||
    m.stun > 0 ||
    m.reel > 0.12
  ) {
    m.bound = null;
    return 0;
  }
  if (!m.bound || t >= m.bound.next) {
    const reverse = Math.random() < 0.66;
    const sign = m.bound
      ? (reverse ? -1 : 1) * m.bound.side
      : Math.random() < 0.5
        ? -1
        : 1;
    const duration = 0.24 + Math.random() * 0.14;
    const side = sign || 1;
    m.bound = {
      side,
      start: t,
      duration,
      feint: Math.random() < 0.42,
      next: t + duration + 0.38 + Math.random() * 0.56,
    };
    for (const dir of [side, -side]) {
      const a = heading + dir * 1.04;
      const end = { x: m.x + sin(a) * 1.48, z: m.z + cos(a) * 1.48 };
      if (w.free(end.x, end.z) && w.nav.clear(m, end, 0.22)) {
        m.bound.side = dir;
        m.bound.open = true;
        break;
      }
    }
  }
  const b = m.bound,
    u = (t - b.start) / b.duration;
  if (!b.open || u > 1) return 0;
  const arc = Math.sin(Math.PI * u);
  return b.side * arc * (b.feint ? 1.39 * Math.cos(Math.PI * u) : 1.13);
}
export function hunt(m, g, dt, c) {
  const { p, world: w, t, mobs, flow } = g;
  if (m.crownRig) rage(g, m);
  m.crown = Math.max(0, (m.crown || 0) - dt);
  m.reel = Math.max(0, m.reel - dt);
  m.alert = Math.max(0, (m.alert || 0) - dt);
  if (m.push > 0.04) {
    const x = m.x + m.dx * dt * m.push,
      z = m.z + m.dz * dt * m.push;
    if (w.free(x, z)) {
      m.x = x;
      m.z = z;
    }
    m.push *= Math.exp(-dt * 9);
  }
  m.strike = Math.max(0, m.strike - dt * 2.7);
  if (m.hp <= 0) {
    if (m.dead >= 1) return;
    m.dead = Math.min(1, m.dead + dt / (m.kind === 0 ? 0.68 : 1.04));
    m.art.animate(m, t);

    return;
  }
  if (g.grab?.m === m) {
    m.art.animate(m, t);
    return;
  }
  // Once the rotor clears the landing area only Alice should transform.
  if (m.repelled) {
    const radius = Math.max(0.01, Math.hypot(m.x - 6, m.z - 12));
    if (radius < 11) {
      const dx = (m.x - 6) / radius,
        dz = (m.z - 12) / radius;
      const turn = Math.atan2(dx, dz) - m.yaw;
      m.yaw += Math.atan2(sin(turn), cos(turn)) * Math.min(1, dt * 7);
      const step = Math.max(0, cos(turn)) * dt * 2.4;
      const x = m.x + step * dx,
        z = m.z + step * dz;
      if (w.free(x, z)) {
        m.x = x;
        m.z = z;
        m.stride += step;
      }
    }
    m.art.animate(m, t);
    return;
  }
  if (m.elite && g.s.phase === "boss" && m.hp > 0 && g.age < 1.85) {
    const u = Math.max(0, Math.min(1, (g.age - 0.37) / 1.33));
    m.scale = 0.01 + 1.45 * u * u * (3 - 2 * u);
    m.art.animate(m, t);
    m.stun = 0;
    if (g.age < 1.7) return;
  }
  const d = dist(m, p);
  m.wait -= dt;
  m.cool -= dt;
  m.stun -= dt;
  if (m.wait <= 0 && m.drop > 0) m.drop = Math.max(0, m.drop - dt * 5.2);
  if (m.wait > 0) {
    m.art.root.visible = false;
    return;
  }
  const seen = w.nav.clear(m, p, 0.2);
  if (g.preview) {
    if (m.wind > 0) {
      m.wind -= dt;
      if (m.wind <= 0) m.strike = 0.49;
    }
    m.art.animate(m, t);
    return;
  }
  if (!sense(m, g, dt, seen)) return;
  if (g.grab && d < 2.1) {
    m.wind = 0;
    m.spit = null;
    m.cool = 0.26;
    m.art.animate(m, t);
    return;
  }
  if (m.announce) {
    if ((g.nextCall || 0) < t) {
      g.fx("approach", m);
      g.nextCall = t + 0.82;
    }
    m.announce = false;
  }
  if (d < 19 && m.stride > (m.nextStep || 0)) {
    m.nextStep = m.stride + (m.kind === 0 ? 1.22 : 1.07);
    const pan =
      ((m.x - p.x) * cos(p.yaw) - (m.z - p.z) * sin(p.yaw)) / Math.max(1, d);
    sample(
      footfall(groundType(w, g.s, m), "creatures"),
      (0.07 + 0.13 * (1 - d / 19)) * (seen ? 1 : 0.64),
      [0.91, 0.74, 0.59, 0.78][m.kind],
      pan,
    );
  }
  const q = seen ? p : w.nav.path(m, p, flow);
  const heading = Math.atan2(q.x - m.x, q.z - m.z);
  const side = m.kind === 0 ? skitter(m, w, t, d, heading, seen) : 0;
  const angle = heading + side;
  m.yaw +=
    Math.atan2(sin(angle - m.yaw), cos(angle - m.yaw)) * Math.min(1, dt * 10);
  if (!(m.wind > 0)) m.spit = null;
  if (m.stun > 0 || m.reel > 0.12 || m.drop > 0 || m.wait > 0) {
    if (m.stun > 0) m.wind = 0;
  } else if (m.wind > 0) {
    m.wind -= dt;
    if (m.latch && d > 1.0 && seen) {
      const step = Math.min(3.35 * dt, d - 1);
      const x = m.x + step * sin(angle),
        z = m.z + step * cos(angle);
      if (w.free(x, z)) {
        m.x = x;
        m.z = z;
        m.stride += step;
      }
    }
    if (m.wind <= 0) {
      m.strike = 0.49;
      m.cool = 0.92;
      if (m.spit) fireGlob(m, g);
      else if (d < m.reach + 0.32 && w.nav.clear(m, p)) {
        if (!m.latch || !grasp(g, m)) c.hurt(m);
      } else c.fx("miss", m);
    }
  } else if (
    (m.kind === 3 || m.kind === 2) &&
    seen &&
    d > 3 &&
    d < (m.kind === 3 ? 14 : 9) &&
    m.cool <= 0 &&
    (m.nextSpit || 0) <= t
  ) {
    m.spit = { x: p.x, y: 1.22 + p.y - 0.44 * p.duck, z: p.z };
    m.latch = false;
    m.wind = m.windLength = m.tell;
    m.nextSpit = t + (m.elite ? 2.85 : m.kind === 3 ? 3.41 : 6.4);
    c.fx("approach", m);
  } else if (m.kind === 3 && seen && d > 4.5 && d < 10) {
    // Hold a firing lane between volleys.
  } else if (d < m.reach && seen && m.cool <= 0) {
    m.latch = (m.kind === 1 || m.kind === 3) && g.t >= g.grace;
    m.swingSide = -(m.swingSide || 1);
    m.wind = m.windLength =
      (m.latch ? 0.34 : m.kind === 0 ? 0.34 : 0.59) * g.mode.wind;
    c.fx("snarl", m);
  } else if (!seen || d > m.reach * 0.88) {
    const v =
      m.speed *
      (1 + 0.22 * Math.abs(side)) *
      g.mode.speed *
      dt *
      (m.alert > 0 ? 1.25 : 1) *
      (m.cool > 0.76 ? 0.36 : 1);
    const dx = Math.sin(angle) * v,
      dz = Math.cos(angle) * v;
    let x = m.x + dx,
      z = m.z + dz;
    for (const other of mobs) {
      if (other === m || other.hp <= 0) continue;
      const r = dist(other, m);
      if (r > 0.01 && r < 0.89) {
        x += ((m.x - other.x) / r) * dt * 1.32;
        z += ((m.z - other.z) / r) * dt * 1.32;
      }
    }
    const oldX = m.x,
      oldZ = m.z;
    if (w.free(x, m.z)) m.x = x;
    else if (w.free(m.x + dx, m.z)) m.x += dx;
    if (w.free(m.x, z)) m.z = z;
    else if (w.free(m.x, m.z + dz)) m.z += dz;
    m.stride += Math.hypot(m.x - oldX, m.z - oldZ);
  }
  m.art.animate(m, t);
}
