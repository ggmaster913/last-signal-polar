import * as T from "three";
import { studio } from "../art.js";
import { navigate } from "./nav.js";
import { wake } from "./ecology.js";
import { sample } from "./score.js";

// Isolated rehearsals, kept out of the story until its branch is chosen.
export function scanner(g) {
  const w = g.world,
    a = studio(w.scene);
  const { group, box, basic, root } = a;
  const frame = group(root, 0, 0, -12);
  const lamps = basic(0x71fff1).clone();
  for (const s of [-1, 1]) {
    box(frame, s * 2.39, 1.52, 0, 0.37, 3.04, 0.47, 0x354553);
    for (const z of [-0.24, 0.24])
      box(frame, s * 2.34, 1.55, z, 0.081, 2.88, 0.022, lamps);
  }
  box(frame, 0, 2.96, 0, 4.76, 0.46, 0.54, 0x20303a);
  box(frame, 0, 2.736, 0, 4.44, 0.048, 0.43, lamps);
  for (let sign of [1, -1]) {
    const tag = a.paint(
      512,
      80,
      (ctx, width, height) => {
        ctx.fillStyle = "#101e25";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#d6e0e5";
        ctx.font = "bold 44px Arial";
        ctx.textAlign = "center";
        ctx.fillText("БИОКОНТРОЛЬ", 256, 57);
      },
      true,
    );
    a.quad(
      frame,
      0,
      2.985,
      0.281 * sign,
      2.17,
      0.339,
      tag,
      sign < 0 ? Math.PI : 0,
    );
  }
  a.bake(root);
  for (const s of [-1, 1])
    w.walls.push([2.39 * s - 0.19, -12.24, 2.39 * s + 0.19, -11.76]);
  w.nav = navigate(w);
  g.flow = null;
  g.navAt = 0;
  const beam = a.light(0, 2.6, -12, 0x86d4ff, 2, 5);
  const mob = w.pool.spawn(0, { x: 0, z: -21 }, 0);
  mob.awake = false;
  mob.home = { x: 0, z: -21 };
  mob.yaw = Math.PI;
  g.mobs = [mob];
  let state = 0,
    stamp = 0;
  const tick = w.tick;
  w.tick = (game, dt) => {
    tick(game, dt);
    if (g.s.phase !== "leave") return;
    if (!state && g.p.z >= -12.15) {
      state = 1;
      lamps.color.setHex(0x55ffb4);
      beam.color.copy(lamps.color);
      beam.intensity = 10;
      sample("rack", 0.19, 1.46);
      g.note("Биоконтроль   /   Допуск", 1.14);
    }
    if (state === 1 && g.ally.z >= -12.52) {
      state = 2;
      stamp = g.t;
      lamps.color.setHex(0xff3529);
      beam.color.copy(lamps.color);
      g.fx("sir");
      g.note("Биоконтроль   /   Повторить сканирование", 1.46);
      if (!g.focus)
        g.focus = {
          start: g.t,
          yaw: g.p.yaw,
          pitch: g.p.pitch,
          x: g.ally.x,
          y: 1.55,
          z: -12,
          duration: 1.66,
        };
    }
    if (state === 2) {
      beam.intensity = 13 + 9 * Math.sin((g.t - stamp) * 13);
      if (g.t - stamp > 1.17) {
        state = 3;
        wake(mob);
        mob.alert = 1.6;
      }
    }
  };
}
export function matriarch(g, m, restore = false) {
  const body = m.art.root.getObjectByName("trunk");
  const existing = body.getObjectByName("matriarch");
  if (existing) {
    existing.visible = true;
    m.crownRig = existing;
    return;
  }
  const a = studio(g.world.scene);
  const crown = a.group(body);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const h = i * 0.18;
      const hinge = [s * (0.87 + 0.28 * Math.sin(i)), 0.9 - h, -0.46];
      a.rod(
        crown,
        [s * 0.22, 0.43 - h * 0.4, -0.17],
        hinge,
        0.092,
        0x191726,
        0.047,
      );
      a.rod(
        crown,
        hinge,
        [s * (1.16 + 0.19 * Math.cos(i)), 1.54 - h * 2.16, -0.22],
        0.05,
        0x84472c,
        0.006,
      );
      a.orb(crown, ...hinge, 0.083, 0.086, 0.084, a.basic(0xff7c36));
    }
  }
  a.bake(crown);
  crown.name = "matriarch";
  m.crownRig = crown;
  if (!restore) m.hp = 18;
  m.damage = 39;
  m.elite = true;
}
export function rage(g, m) {
  const crown = m.crownRig;
  crown.rotation.z = Math.sin(g.t * 3) * 0.07;
  crown.scale.setScalar(
    Math.max(0.01, 1 - m.dead) * (0.97 + Math.sin(g.t * 5) * 0.032),
  );
  if (m.hp <= 8 && m.hp > 0 && !m.fury) {
    m.fury = true;
    m.speed = 3.36;
    m.nextSpit = 0;
    g.fx("snarl", m);
  }
}
