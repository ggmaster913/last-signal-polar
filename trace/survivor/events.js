import * as T from "three";
import { navigate } from "./nav.js";
import { studio } from "../art.js";
import { steam, vein } from "../signal/deckOrgan.js";
import { createAlice } from "./alice.js";
import { sample } from "./score.js";
const { sin, cos, atan2, PI } = Math;
const smooth = T.MathUtils.smootherstep;
export function trackGates(w, g, state) {
  const { s } = g,
    slide = s.slid ? 1 : s.phase === "barricade" ? smooth(g.hold, 0, 1) : 0,
    up = s.raised ? 1 : s.phase === "bridge" ? smooth(g.hold, 0, 1) : 0;
  state.depot = { slid: slide, raised: up };
  const mask = (s.slid ? 1 : 0) + (s.raised ? 2 : 0);
  if (mask !== w.gateMask) {
    w.gateMask = mask;
    w.baseWalls ??= w.walls;
    w.walls = [...w.baseWalls];
    if (!s.slid) w.walls.push([-1.17, -16.84, 1.225, -15.96]);
    else w.walls.push([-3.77, -16.84, -1.36, -15.96]);
    if (!s.raised) w.walls.push([-1.42, -32.06, 1.42, -26.88]);
    w.nav = navigate(w);
    g.flow = null;
    g.navAt = 0;
    g.route = null;
  }
}
function sparks(a, x, z, h, fire = false) {
  const { scene, group, box, basic, bake } = a;
  const g = group(scene, x, h, z),
    m = basic(fire ? 0xff7641 : 0xe3edf4);
  if (!fire) {
    box(g, 0, 0.1, 0, 1.52, 0.16, 0.422, 0x272e39);
    box(g, 0, 0, 0, 1.39, 0.05, 0.223, m);
    vein(
      a,
      g,
      [
        [0.34, 0.06, 0.04],
        [0.51, -0.25, 0.07],
        [0.62, -0.31, 0.04],
      ],
      0.016,
      0x1d1512,
    );
    bake(g);
  }
  const n = fire ? 43 : 17,
    pos = new T.BufferAttribute(new Float32Array(n * 3), 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", pos);
  const debris = new T.Points(
    geometry,
    new T.PointsMaterial({
      map: a.glow(0xffffff).map,
      size: fire ? 0.39 : 0.085,
      color: fire ? 0xff7b22 : 0xffc582,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  g.add(debris);
  debris.frustumCulled = false;
  const light = a.light(
    x,
    h + (fire ? 0.42 : -0.17),
    z,
    fire ? 0xff5615 : 0xbcd4ff,
    0,
    5,
  );
  a.ticks.push((t, game) => {
    const phase = (t + x + 60) % 5.78;
    const arc = phase < 0.68 || game.dramatic?.impact > 0;
    const on = !arc || sin(t * 43) > 0.24;
    light.intensity = fire ? 3.31 + 0.59 * sin(t * 17) : on ? 3.21 : 0.06;
    m.color.setHex(on ? 0xdaf2ff : 0x19202b);
    debris.visible = fire || arc;
    if (!debris.visible) return;
    for (let j = 0; j < n; j++) {
      let f = (t * (0.9 + 0.06 * (j % 7)) + j * 0.36) % 1;
      pos.setXYZ(
        j,
        fire
          ? sin(j * 16) * 0.56 * (1 - f) + 0.13 * sin(f * 4 + j)
          : 0.62 + f * cos(j * 22),
        fire ? 1.52 * f : -0.31 + f * 0.48 - f * f * 3.37,
        cos(5 * j) * (fire ? 0.31 : 0.46 * f),
      );
    }
    pos.needsUpdate = true;
  });
}
function glance(g, x, y, z, duration) {
  if (g.focus || g.film) return;
  g.focus = { start: g.t, yaw: g.p.yaw, pitch: g.p.pitch, x, y, z, duration };
}
export function view(g) {
  const f = g.focus;
  if (!f) return;
  const time = g.t - f.start,
    p = g.p;
  if (time > f.duration) {
    g.focus = null;
    return;
  }
  const a =
    smooth(time, 0, 0.63) * (1 - smooth(time, f.duration - 0.48, f.duration));
  const target = atan2(p.x - f.x, p.z - f.z);
  p.yaw = f.yaw + a * atan2(sin(target - f.yaw), cos(target - f.yaw));
  p.pitch =
    f.pitch +
    a * (atan2(f.y - 1.58, Math.hypot(p.x - f.x, p.z - f.z)) - f.pitch);
}
export function effects(w, a, fallen) {
  const { scene, group, box, bake, root, orb } = a;
  const floor = w.floor;
  const stage = group(scene);
  if (floor === -4) {
    sparks(a, -0.54, -4, 3.25);
    sparks(a, -6.1, -23.1, 0.08, true);
    const sculpt = studio(scene),
      body = fallen(sculpt, 0, 0, 0);
    bake(body);
    let drag;
    a.ticks.push((t, g) => {
      if (!drag) {
        drag = w.pool.spawn(2, { x: 5.42, z: -6 }, 0);
        drag.art.busy = true;
        drag.yaw = PI;
        drag.scale = 1.22;
        drag.gallery = true;
        drag.stride = 0;
      }
      if (!g.seen.has("tow") && g.p.z < -5.35 && g.p.z > -13) {
        g.seen.add("tow");
        w.tow = t;
        sample("metal_footstep.3", 0.43, 0.56, 0.81);
        glance(g, 5.32, 1.04, -7.8, 3.26);
        g.say("max", "glass");
      }
      const u =
        w.tow === undefined
          ? g.seen.has("tow")
            ? 6
            : 0
          : Math.min(6, t - w.tow);
      const move = u * 1.74 - 0.112 * sin(u * 6);
      drag.stride = move;
      drag.z = -5.73 - move;
      if (u < 5.7 && (u || !drag.posed)) {
        drag.art.animate(drag, t);
        drag.posed = true;
      }
      drag.art.root.visible = body.visible = u < 5.7;
      body.position.set(5.84 + 0.036 * sin(u * 5), 0.018, drag.z + 1.37);
      body.rotation.set(0.19, 0.075 * sin(u * 3), 0.03);
      if (g.focus && w.tow !== undefined) g.focus.z = drag.z + 0.38;
      if (g.s.phase === "barricade" && g.p.z < -11.9)
        g.once("cabinet", "max", "cabinet");
      if (g.s.phase === "handle" && g.p.z < -18.3)
        g.once("latch", "max", "latch");
      if (g.s.phase === "bridge") g.once("cart", "max", "cart");
    });
  } else if (floor === 1) {
    sparks(a, -1.66, -2.11, 2.82);
    a.ticks.push((t, g) => {
      if (g.s.phase === "radio" && g.p.z < 4.8 && g.p.z > 1.8)
        g.once("ooze", "max", "ooze");
    });
  } else if (floor === -1) {
    sparks(a, 0, -11, 3.69);
    sparks(a, 7.87, -7.9, 0.11, true);
    a.ticks.push((t, g) => {
      if (g.s.phase === "store" && g.p.x < -0.7 && g.p.z < -3.2)
        g.once("blind", "max", "blind");
    });
  } else if (floor === -2) {
    sparks(a, -1, -13, 3.2);
    const filaments = group(scene);
    for (let i = 0; i < 9; i++) {
      const arm = group(filaments, 0, 0, 0, (i * PI * 2) / 9);
      let from = [0, 0.026, 0.05];
      for (let j = 1; j <= 6; j++) {
        const to = [
          0.084 * sin(i + j * 1.6),
          0.024 + 0.013 * cos(j),
          j * (0.164 + 0.045 * sin(i * 7)),
        ];
        a.rod(arm, from, to, 0.048 - 0.0065 * j, 0x15101c, 0.044 - 0.0065 * j);
        from = to;
      }
    }
    bake(filaments);
    let active = false;
    a.ticks.push((t, g) => {
      const ally = g.ally,
        remaining = ally?.seizure || 0;
      filaments.visible = remaining > 0;
      if (remaining && !active && !g.mobs.some((m) => m.hp > 0 && m.awake))
        glance(g, ally.x, 0.94, ally.z, 1.82);
      active = remaining > 0;
      if (active) {
        filaments.position.set(ally.x, 0.013, ally.z);
        const u = 0.04 + 0.96 * sin((PI * remaining) / 1.86) ** 1.35;
        filaments.scale.set(u, 1, u);
        filaments.rotation.y = 0.29 * sin(t * 6);
      }
    });
    a.light(-8, 3.24, -5, 0xddeeee, 15, 9);
    a.light(9, 3.3, -5, 0xb5e6ff, 13, 9);
    const shadow = createAlice(scene);
    shadow.root.position.set(0.23, 0, -15.4);
    shadow.root.rotation.y = PI * 0.98;
    shadow.root.traverse((o) => {
      if (o.isMesh) o.material = new T.MeshBasicMaterial({ color: 0x070a0f });
    });
    const back = a.light(0, 2, -17, 0xbbd9e1, 6, 7);
    a.ticks.push((t, g, dt) => {
      if (!g.seen.has("figure") && g.p.z < -1.83 && g.p.z > -9) {
        g.seen.add("figure");
        w.figure = t;
        glance(g, 0, 1.46, -15.4, 1.96);
      }
      const u =
        w.figure === undefined ? (g.seen.has("figure") ? 9 : 0) : t - w.figure;
      shadow.root.visible = u < 1.17;
      if (u < 1.17)
        shadow.update({ t, dt, distance: 10, mode: "idle", speed: 0 });
      if (u > 1.13 && u < 1.55) {
        back.intensity = 0;
        g.blink = t + 0.08;
        g.once("hey", "max", "figure");
      } else back.intensity = 9;
    });
  } else if (floor === -3) {
    sparks(a, 1.2, -9.3, 3.41);
    const light = a.light(-11.7, 2.25, -5.5, 0xc73828, 3, 6);
    a.ticks.push((t, g) => {
      const active = !["haul", "upMine"].includes(g.s.phase);
      light.intensity = active
        ? 2.45 +
          1.12 * sin(t * 3) +
          8 * Math.max(0, 1 - (t - (w.burstAt ?? -5)) * 5)
        : 0;
      if (g.p.x < -4 && g.p.z > -12 && g.s.phase === "core")
        g.once("organ", "max", "colony");
    });
  } else if (floor === 2) {
    sparks(a, 7, -21, 3.43);
    const mug = group(stage, -1.53, 0.94, -8.56);
    box(stage, -1.55, 0.47, -8.55, 0.81, 0.9, 0.64, 0x654839, 0.038);
    w.walls.push([-1.97, -8.88, -1.13, -8.24]);
    a.cyl(mug, 0, 0.081, 0, 0.083, 0.15, 0xe3d7af);
    a.cyl(mug, 0, 0.16, 0, 0.073, 0.003, 0x311a11);
    vein(
      a,
      mug,
      [
        [0.07, 0.124, 0],
        [0.134, 0.119, 0],
        [0.132, 0.05, 0],
        [0.07, 0.037, 0],
      ],
      0.012,
      0xe3d7af,
    );
    steam(a, mug, 0, 0.15, 0, 0xdacbc4, 0.225);
    a.light(-1.5, 1.71, -8.52, 0xffc988, 1.21, 3);
    a.ticks.push((t, g) => {
      if (
        g.p.z < -6.1 &&
        g.p.z > -9.8 &&
        g.p.x < 0.82 &&
        !g.mobs.some((m) => m.awake && m.hp > 0)
      )
        g.once("coffee", "max", "hot");
    });
  }
  bake(stage);
  w.nav = navigate(w);
}
