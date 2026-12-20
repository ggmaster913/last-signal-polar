import { studio } from "../art.js";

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
