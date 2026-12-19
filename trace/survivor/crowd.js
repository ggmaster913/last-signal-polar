import { dist } from "./nav.js";

// React only to enemies Max can actually see or hear nearby. A calm line
// belongs to a won fight, not to enemies losing the trail through a wall.
export function crowd(g) {
  const { t, s, p, world: w } = g;
  if (
    g.death ||
    g.grab ||
    g.focus ||
    g.film ||
    g.heal ||
    ["wake", "sprint", "choose", "board", "reveal"].includes(s.phase)
  )
    return;
  const event = (g.crowd ??= { next: 0, inspect: 0 });
  if (t < event.inspect) return;
  event.inspect = t + 0.17;
  let nearby = 0,
    close = 0,
    attacking = 0;
  const directions = [];
  let split = false;
  for (const m of g.mobs) {
    if (!m.awake || m.repelled || m.hp <= 0 || m.wait > 0) continue;
    attacking++;
    const d = dist(m, p);
    if (d > 10.5 || !w.nav.clear(p, m)) continue;
    nearby++;
    if (d < 5.4) close++;
    const heading = Math.atan2(m.x - p.x, m.z - p.z);
    if (d < 7.5) {
      if (directions.some((other) => Math.cos(heading - other) < -0.3))
        split = true;
      directions.push(heading);
    }
  }
  if (nearby >= 3 && !event.pack) {
    event.pack = g.mobs.filter((m) => m.awake && m.hp > 0 && !m.repelled);
  }
  if (event.pack && !attacking) {
    if (event.pack.every((m) => m.hp <= 0)) event.relief = t + 4;
    event.pack = null;
  }
  if (attacking) event.relief = 0;
  if (t < event.next) return;
  const options = [];
  if (nearby >= 3) {
    if (s.ammo <= nearby) options.push("lastRounds");
    if (split) options.push("pincer");
    if (close >= 3) options.push("rush");
    options.push("crowd");
  } else if (event.relief > t) options.push("clearCrowd");
  const line = options.find((k) => !g.seen.has("crowd." + k));
  if (line && g.remark(line, "max")) {
    g.seen.add("crowd." + line);
    event.next = t + (line === "clearCrowd" ? 12 : 8);
  }
}
