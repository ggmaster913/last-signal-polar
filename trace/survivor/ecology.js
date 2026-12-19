import { matriarch } from "./variants.js";
import { dist } from "./nav.js";
import { sample } from "./score.js";
// Live inhabitants for each visit. No per-objective respawns.
const residents = {
  store: [
    [1, -6, -5],
    [0, 7, -21],
    [0, 1, -23],
    [2, -7, -20],
    [0, 11, -5],
  ],
  barricade: [
    [1, 9, -22],
    [0, -8, -42],
    [3, 8, -42],
  ],
  drill: [
    [1, 7, -5],
    [0, -1, -15],
    [0, -8, -6],
    [2, 1, -20],
    [3, -7, -22],
    [0, 7, -22],
  ],
  reset: [
    [0, -8, -21],
    [0, 7, -21],
    [2, 8, -5],
  ],
  lab: [
    [1, 7, -6],
    [0, 2, -24],
    [2, 9, -20],
    [0, 1, -15],
  ],
  ward: [
    [1, -7, -5],
    [3, 8, -6],
    [2, 8, -21],
    [0, 0, -23],
  ],
  call: [
    [1, -9, -5],
    [0, -8, 3],
    [2, -10.8, 2.3],
    [3, -10, 20.8],
    [0, 10.8, 20.8],
    [1, 8, 2.6],
    [0, 10.8, 2.2],
    [2, -7.6, 20.7],
    [0, 8, 20.7],
  ],
};
const phases = {
  pump: "store",
  pipes: "store",
  turbine: "store",
  fail: "store",
  mine: "store",
  handle: "barricade",
  bridge: "barricade",
  crank: "barricade",
  bleed: "barricade",
  lower: "barricade",
  drain: "drill",
  core: "drill",
  haul: "drill",
  upMine: "drill",
  start: "reset",
  cry: "reset",
  rescue: "lab",
  arm: "lab",
  escape: "lab",
  leave: "lab",
  office: "ward",
  return: "ward",
  lamp1: "call",
  lamp2: "call",
  pad: "call",
};
export function snapshot(g) {
  return g.mobs.map(
    ({
      kind,
      x,
      z,
      yaw,
      hp,
      awake,
      home,
      scale,
      damage,
      speed,
      center,
      dead,
      repelled,
      elite,
      callAt,
    }) => ({
      kind,
      x,
      z,
      yaw,
      hp,
      awake,
      home,
      scale,
      damage,
      speed,
      center,
      dead,
      repelled,
      elite,
      callAt,
    }),
  );
}
export function populate(g, records) {
  const w = g.world,
    beat = g.s.phase;
  g.dramatic = { rest: 13, impact: 0, elapsed: 0, style: "quiet", event: 0 };
  g.crew = true;
  g.flow = null;
  g.navAt = 0;
  g.fighting = false;
  const scene = phases[beat] || beat;
  const list =
    records ??
    (residents[scene] || []).map(([kind, x, z], i) => {
      const pt = w.nav.point({ x, z });
      return {
        kind,
        ...pt,
        home: pt,
        yaw: x > 0 ? -Math.PI / 2 : Math.PI / 2,
        awake: false,
      };
    });
  g.mobs = list.map((data) => {
    const m = Object.assign(w.pool.spawn(data.kind, data, 0), data);
    if (m.hp <= 0) m.dead = 1;
    if (m.elite) matriarch(g, m, true);
    m.art.animate(m, g.t);
    return m;
  });
}
export function wake(m) {
  if (m.hp <= 0 || m.repelled) return;
  if (!m.awake) m.announce = true;
  m.awake = true;
  m.forget = 6;
  m.callAt = 0;
}
export function noise(g, radius) {
  const { world: w, p } = g;
  for (const m of g.mobs) {
    if (m.hp <= 0 || m.wait > 0) continue;
    const r = dist(m, p);
    if (
      r <
      radius * (m.kind === 1 ? 1.28 : 1) * (w.nav.clear(m, p) ? 0.999 : 0.68)
    ) {
      wake(m);
      m.alert = 1.8;
    }
  }
}
export function cue(g, phase) {
  if (!g.crew) populate(g);
  const r = {
    pump: 14,
    turbine: 9,
    fail: 31,
    handle: 12,
    bridge: 20,
    crank: 4,
    drain: 35,
    core: 8,
    upMine: 16,
    cry: 24,
    escape: 8,
    leave: 27,
    return: 16,
    lamp1: 8,
    lamp2: 6,
  };
  if (r[phase]) noise(g, r[phase]);
  if (phase === "pad") {
    // Movement from both snow banks as the landing lights flare.
    for (const [x, z] of [
      [-12, 7],
      [12, 22],
    ]) {
      const pt = g.world.nav.point({ x, z }),
        bug = g.world.pool.spawn(0, pt, 0);
      Object.assign(bug, { awake: false, announce: true, home: pt });
      g.mobs.push(bug);
    }
    let i = 0;
    for (const m of g.mobs)
      if (!m.awake && m.hp > 0 && m.z > 0) m.callAt = 0.2 + 1.15 * i++;
  }
  if (phase === "boss") {
    // Don't require tracking down sleepers left inside the station.
    for (const resident of g.mobs) {
      if (resident.z <= 0 && !resident.awake) resident.repelled = true;
      else if (!resident.repelled) wake(resident);
    }
    if (!g.s.friend) {
      const door = g.world.nav.point({ x: 0, z: 2.6 });
      g.ally = {
        ...door,
        yaw: Math.atan2(g.p.x - door.x, g.p.z - door.z),
        rise: 1,
        help: 0,
      };
    }
    const m = g.world.pool.spawn(2, { x: g.ally.x, z: g.ally.z }, 0);
    g.fx("approach", m);
    Object.assign(m, {
      scale: 0.01,
      stun: 1.82,
      center: 1.66,
      hp: 12,
      speed: 2.26,
      damage: 48,
      awake: true,
      home: { x: 6, z: 12 },
    });
    g.mobs.push(m);
    matriarch(g, m);
  }
}
export function direct(g, dt) {
  const d = g.dramatic;
  if (!d) return;
  d.elapsed += dt;
  d.rest -= dt;
  d.impact = Math.max(0, d.impact - dt);
  if (g.mobs.some((m) => m.awake && m.hp > 0)) d.elapsed = 0;
  if (
    d.rest > 0 ||
    g.focus ||
    ["boss", "pad", "sprint", "choose", "board"].includes(g.s.phase)
  )
    return;
  d.rest = 19 + Math.random() * 12;
  if (g.s.hp < 43 || g.s.ammo < 4 || g.tries > 0 || d.elapsed < 9) {
    d.style = "rest";
    return;
  }
  const patrol = g.mobs.find(
    (m) =>
      !m.awake &&
      m.hp > 0 &&
      m.kind !== 1 &&
      dist(m, g.p) > 5 &&
      dist(m, g.p) < 15,
  );
  if (patrol && d.event % 2 === 1) {
    patrol.roam = 4.5;
    d.style = "patrol";
  } else {
    d.style = "flicker";
    d.impact = 0.86;
    sample("metal_footstep.2", 0.17, 0.61, d.event % 2 ? 0.72 : -0.7);
  }
  d.event++;
}
export function sense(m, g, dt, seen) {
  const { p, t, world: w, s } = g;
  if (m.repelled) return false;
  if (m.wait > 0) return true;
  const r = dist(p, m),
    quiet = p.duck > 0.52;
  const facing = Math.cos(m.yaw - Math.atan2(p.x - m.x, p.z - m.z)) > 0.28;
  const hear =
    g.walkSpeed > (quiet ? 2 : 1) &&
    r <
      (quiet ? 1.1 : g.walkSpeed > 3 ? 9.3 : 4.22) *
        (m.kind === 1 ? 1.43 : 1) *
        (seen ? 1 : 0.57);
  const sight = m.kind !== 1 && seen && facing && r < (quiet ? 4.25 : 10.6);
  if ((m.callAt && g.age > m.callAt) || (seen && r < 1.37) || hear || sight)
    wake(m);
  if (m.awake && s.phase !== "pad" && s.phase !== "boss") {
    m.forget = (m.forget ?? 6) - dt;
    if (m.forget < 0 && r > 4 && !sight && !hear) {
      m.awake = false;
      m.wind = 0;
      m.home = { x: m.x, z: m.z };
    }
  }
  if (m.awake) return true;
  m.roam = Math.max(0, (m.roam || 0) - dt);
  if (m.roam > 0) {
    const q = w.nav.path(m, p, g.flow);
    m.yaw = Math.atan2(q.x - m.x, q.z - m.z);
    const x = m.x + Math.sin(m.yaw) * dt * 0.85,
      z = m.z + Math.cos(m.yaw) * dt * 0.85;
    if (w.free(x, z)) {
      m.x = x;
      m.z = z;
      m.stride += dt * 0.85;
    }
  } else m.yaw += dt * 0.28 * Math.sin(t * 0.86 + m.x);
  if (!m.sampleAt || t > m.sampleAt) {
    m.art.animate(m, t);
    m.sampleAt = t + (r > 12 ? 0.115 : 0.04);
  }
  return false;
}
