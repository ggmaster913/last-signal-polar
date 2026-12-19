import { furnish } from "./library.js";
import * as T from "three";
import { dist } from "./nav.js";
import { sample } from "./score.js";
const { PI, sin, cos } = Math;
const presets = {
  // Position, angle, appearance. These are room fixtures, not loose boxes.
  1: [
    [-4.66, -0.51, PI, "steel"],
    [4.55, -0.51, PI, "steel"],
    [9.55, 5.24, 0, "field"],
    [9.55, 18.76, PI, "field"],
    [-9.55, 5.24, 0, "field"],
  ],
  "-1": [
    [-2.46, -2.83, PI / 2, "steel"],
    [2.46, -11, -PI / 2, "tool"],
    [-2.46, -15.75, PI / 2, "steel"],
    [2.46, -25, -PI / 2, "tool"],
    [-2.44, -8.78, PI / 2, "tool"],
    [2.44, -14.5, -PI / 2, "steel"],
  ],
  "-2": [
    [2.46, -1.7, -PI / 2, "lab"],
    [-2.46, -15, PI / 2, "lab"],
    [2.46, -25, -PI / 2, "lab"],
  ],
  "-3": [
    [-2.46, -1.7, PI / 2, "field"],
    [2.46, -11, -PI / 2, "tool"],
    [2.36, -1.69, -PI / 2, "steel"],
    [2.46, -25, -PI / 2, "field"],
  ],
  "-4": [
    [-1.96, -3, PI / 2, "steel"],
    [-14.51, -22, PI / 2, "tool"],
    [14.51, -22, -PI / 2, "steel"],
    [2.26, -37.54, 0, "tool"],
    [-2.35, -47.53, 0, "lab"],
  ],
  2: [
    [-2.46, -1.7, PI / 2, "wood"],
    [2.46, -10, -PI / 2, "wood"],
    [-2.46, -25, PI / 2, "lab"],
  ],
};
// Equipment bays form blind corners around the helipad. The same geometry drives collision.
function bays(a, w) {
  for (const [x, z, dir] of [
    [-9.55, 4.8, 1],
    [-9.55, 19.2, -1],
    [9.55, 4.8, 1],
    [9.55, 19.2, -1],
  ]) {
    const frame = a.group(w.scene, x, 0, z, dir === 1 ? 0 : PI);
    const metal = 0x38434a;
    a.box(frame, 0, 1.43, 0, 6.24, 2.86, 0.21, metal);
    w.walls.push([x - 3.12, z - 0.105, x + 3.12, z + 0.105]);
    a.box(frame, 0, 2.86, -1.55, 6.46, 0.18, 3.63, 0x8e9eaf);
    a.box(frame, 0, 2.97, -1.55, 6.48, 0.095, 3.63, 0xc0cdda);
    for (const k of [-1, 1]) {
      a.box(frame, k * 3.02, 1.37, -2.98, 0.17, 2.83, 0.17, metal);
      const X = x + k * 3.02,
        Z = z - dir * 2.98;
      w.walls.push([X - 0.09, Z - 0.09, X + 0.09, Z + 0.09]);
      a.box(frame, k * 2.9, 1.4, 0.136, 0.14, 2.9, 0.17, 0x913f26);
    }
    for (let i = -9; i <= 9; i++)
      a.box(frame, 0.29 * i, 1.42, 0, 0.052, 2.76, 0.28, 0x44515f);
    a.box(frame, 0, 2.48, 0.23, 1.4, 0.084, 0.11, a.basic(0xffbb87));
    a.light(x, 2.24, z + 0.91 * dir, 0xffbb87, 3.7, 4.6);
    for (const side of [-1, 1]) {
      a.box(frame, side * 1.01, 1.04, 0.186, 0.046, 1.94, 0.039, 0x192432);
      a.box(frame, side * 1.01, 1.26, 0.33, 0.175, 0.18, 0.33, 0x34434a);
    }
    a.box(frame, 0, 1.93, 0.36, 2.23, 0.082, 0.67, 0x233038);
    a.box(frame, 0, 1.983, 0.38, 2.28, 0.036, 0.69, 0x88969c);
    a.bake(frame);
    furnish(frame, "k-furniture-radio", -0.59, 2.016, 0.37, 0.54);
    furnish(frame, "k-survival-bottle", 0.71, 2.016, 0.42, 0.104);
    furnish(frame, "k-survival-barrel", -2.13, 0, 0.59, 0.72);
    const bx = x - 2.13 * dir,
      bz = z + 0.59 * dir;
    w.walls.push([bx - 0.36, bz - 0.36, bx + 0.36, bz + 0.36]);
    if (x < 0 && dir < 0)
      furnish(frame, "k-survival-bedroll-packed", -0.31, 0, 0.52, 0.72);
  }
}
const themes = {
  steel: [0x485460, 0x7c878c],
  tool: [0x4e3d38, 0x963d28],
  wood: [0x563b2e, 0x946447],
  lab: [0x637c84, 0xd3dfdc],
  field: [0x2e3937, 0x616854],
};
export function furniture(a, w) {
  const all = [],
    { group, box, rod, orb, bake, basic } = a;
  if (w.floor === 1) bays(a, w);
  if (w.floor === -4) {
    for (const [x, z, width, model] of [
      [-10, -25.65, 2.4, "k-survival-workbench"],
      [7, -25.67, 1.72, "k-factory-machine-fortified"],
      [-9, -47.19, 1.72, "k-furniture-bookcaseopenlow"],
    ]) {
      furnish(w.scene, model, x, 0, z, width);
      w.walls.push([x - width / 2, z - 0.62, x + width / 2, z + 0.62]);
    }
  }
  const mounts = [...presets[w.floor]];
  for (const [x, z, yaw, h, width, depth] of w.tables || []) {
    // Dining tables have fixed stools on both sides.
    if (width < 1.45 || h < 0.82 || (w.floor === 2 && width === 2.941))
      continue;
    const theme =
      w.floor === -2 || (w.floor === 2 && x < 0 && z < -14)
        ? "lab"
        : w.floor === 2
          ? "wood"
          : "steel";
    const dx = width * 0.5 - 0.62,
      dz = depth * 0.5 - 0.295;
    mounts.push([
      x + cos(yaw) * dx + sin(yaw) * dz,
      z - sin(yaw) * dx + cos(yaw) * dz,
      yaw,
      theme,
      h - 0.195,
    ]);
  }
  const probe = new T.Raycaster(),
    forward = new T.Vector3(),
    cursor = new T.Vector2(),
    surfaces = [];
  for (const [x, z, yaw, theme, under] of mounts) {
    const [shell, front] = themes[theme];
    const high = under || (theme === "steel" ? 1.28 : 1.07);
    const parent = group(w.scene, x, 0, z, yaw);
    parent.name = "storage";
    const size = under ? 0.78 : 1.01;
    if (!under) {
      const dx = Math.abs(cos(yaw)) > 0.7 ? 0.5 : 0.32,
        dz = 0.82 - dx;
      w.walls.push([x - dx, z - dz, x + dx, z + dz]);
    }
    const bottom = under ? high - 0.55 : 0.1;
    for (const k of [-1, 1])
      box(
        parent,
        k * (size - 0.04) * 0.5,
        (bottom + high) * 0.5,
        0,
        0.048,
        high - bottom,
        0.599,
        shell,
      );
    for (const y of [high, bottom])
      box(parent, 0, y, 0, size, 0.055, 0.622, shell);
    box(
      parent,
      0,
      (bottom + high) * 0.5,
      -0.278,
      size,
      high - bottom,
      0.032,
      shell,
    );
    if (!under) {
      box(parent, 0, 0.05, 0, size - 0.06, 0.1, 0.55, 0x19202a);
      a.shadow(parent, 0, 0, size * 1.15, 0.96);
      if (theme === "lab")
        for (let n = 0; n < 3; n++)
          flask(parent, -0.24 + 0.14 * n, high + 0.029, -0.1, n);
      if (theme === "tool")
        for (let n = 0; n < 6; n++)
          box(
            parent,
            -0.28 + n * 0.058,
            high + 0.049,
            0,
            0.038,
            0.027,
            0.26,
            0x9b9b87,
          ).rotation.y = n * 0.07;
      if (theme === "wood")
        box(
          parent,
          0.07,
          high + 0.058,
          0.02,
          0.42,
          0.066,
          0.28,
          0x8a4d35,
          0.01,
        );
    }
    bake(parent);
    if (!under) {
      const top = high + 0.03;
      const idx = mounts.findIndex((m) => m[0] === x && m[1] === z);
      if (theme === "lab")
        furnish(parent, "k-survival-bottle", 0.27, top, -0.07, 0.111);
      else if (theme === "tool")
        furnish(
          parent,
          idx % 2 ? "k-furniture-radio" : "k-furniture-laptop",
          0.19,
          top,
          -0.01,
          0.49,
        );
      else if (theme === "field")
        furnish(parent, "k-survival-bedroll-packed", 0.05, top, -0.01, 0.72);
      else if (theme === "wood")
        furnish(
          parent,
          idx
            ? "k-furniture-lamproundtable"
            : "k-furniture-kitchencoffeemachine",
          -0.28,
          top,
          -0.06,
          0.3,
        );
      else if (w.floor === 1 || w.floor === -4)
        furnish(parent, "k-furniture-radio", 0.02, top, 0, 0.47);
      else if (w.floor === -1 && idx === 0) {
        furnish(parent, "k-furniture-computerscreen", 0.02, top, -0.146, 0.58);
        furnish(parent, "k-furniture-computerkeyboard", 0.03, top, 0.144, 0.43);
      } else furnish(parent, "k-space-desk-computer", 0, top, 0, 0.81);
    }
    const index = mounts.findIndex((p) => p[0] === x && p[1] === z);
    const rows = under ? 2 : high > 1.5 ? 3 : 2;
    const height = (high - bottom - 0.07) / rows;
    for (let row = 0; row < rows; row++) {
      const y = high - 0.036 - height * (0.5 + row);
      const draw = group(parent, 0, y, 0);
      const id = w.floor + "/" + index + "/" + row;
      const pick =
        index === 0
          ? 0
          : index % 4 === 2
            ? -1
            : (Math.floor(index / 2) + index + Math.abs(w.floor)) % rows;
      const type =
        row === pick
          ? index % 5 === 3 && w.floor !== 1
            ? "med"
            : "cell"
          : (index + row) % 3 === 1
            ? "misc"
            : "empty";
      const slab = box(
        draw,
        0,
        0,
        0.297,
        size - 0.081,
        height - 0.013,
        0.049,
        front,
        0.009,
      );
      const d = {
        id,
        x,
        z,
        y,
        yaw,
        type,
        count: theme === "field" ? 7 : 4 + (index % 3),
        draw,
        slab,
        open: 0,
      };
      all.push(d);
      const back = box(
        parent,
        0,
        y,
        0.242,
        size - 0.082,
        height - 0.013,
        0.019,
        0x1b242a,
      );
      back.userData.drawer = d;
      surfaces.push(back);
      const inner = group(draw),
        base = -height / 2 + 0.042;
      box(inner, 0, base, 0, size - 0.12, 0.038, 0.535, 0x212a32);
      for (const k of [-1, 1])
        box(
          inner,
          k * (size * 0.5 - 0.073),
          base + 0.061,
          0,
          0.025,
          0.14,
          0.545,
          shell,
        );
      box(inner, 0, base + 0.059, -0.255, size - 0.12, 0.143, 0.03, shell);
      const grip = group(draw);
      box(grip, 0, 0.03, 0.339, 0.289, 0.058, 0.061, 0x1d2228, 0.011);
      box(grip, 0, 0.035, 0.37, 0.253, 0.022, 0.013, 0x9b9c91);
      bake(inner);
      bake(grip);
      d.glint = basic(0xffd093);
      const edge = box(draw, 0, 0.062, 0.37, 0.199, 0.009, 0.013, d.glint);
      const payload = group(draw, 0, base + 0.026, 0.078, -0.26);
      if (type === "cell") {
        box(payload, 0, 0.043, 0, 0.108, 0.08, 0.228, 0x1e2631, 0.009);
        for (let k of [-1, 1])
          box(payload, 0, 0.048, 0.077 * k, 0.118, 0.085, 0.027, 0xb1925f);
        box(payload, 0, 0.086, 0, 0.065, 0.009, 0.066, 0xdad6bd);
      } else if (type === "med") {
        box(payload, 0, 0.043, 0, 0.246, 0.083, 0.147, 0xeee5d5, 0.019);
        for (let k = 0; k < 2; k++)
          box(
            payload,
            0,
            0.088,
            0,
            k ? 0.09 : 0.031,
            0.005,
            k ? 0.031 : 0.09,
            0xb33e28,
          );
      } else if (type === "misc") {
        if (theme === "lab")
          for (let i = 0; i < 2; i++)
            flask(payload, i * 0.11 - 0.06, 0, 0, i, 0.56);
        else
          for (let i = 0; i < 5; i++)
            box(
              payload,
              0,
              0.009 + i * 0.007,
              0,
              0.269,
              0.008,
              0.174,
              i % 2 ? 0xc4bd9e : 0x9a9d9e,
            ).rotation.y = i * 0.043;
      }
      bake(payload);
      d.payload = payload;
      draw.traverse((o) => {
        if (o.isMesh) {
          o.userData.drawer = d;
          surfaces.push(o);
        }
      });
      a.ticks.push((t, g, dt) => {
        d.taken = g.s.taken.includes(id);
        const isOpen = g.s.opened.includes(id);
        d.open = T.MathUtils.damp(d.open, Number(isOpen), 10, dt);
        back.visible = d.open > 0.1;
        draw.position.z = 0.482 * d.open;
        slab.scale.y = 1 - 0.63 * d.open;
        slab.position.y = -height * 0.296 * d.open;
        grip.position.y = slab.position.y - 0.027 * d.open;
        inner.position.y = -height * 0.05 * d.open;
        payload.position.y = base + 0.026 + 0.051 * d.open;
        payload.visible = !d.taken && d.open > 0.06;
        edge.visible = !isOpen && !d.taken;
        d.glint.color
          .setHex(0xffd197)
          .multiplyScalar(0.44 + 0.25 * sin(t * 2.25 + index));
      });
    }
  }
  function flask(p, x, y, z, n, scale = 1) {
    const f = group(p, x, y, z);
    f.scale.setScalar(scale);
    rod(f, [0, 0, 0], [0, 0.147, 0], 0.043, n % 2 ? 0x80acac : 0x9b684a, 0.036);
    rod(f, [0, 0.147, 0], [0, 0.199, 0], 0.021, 0xc1cbb5);
    rod(f, [0, 0.199, 0], [0, 0.224, 0], 0.026, 0x41424a);
  }
  w.lookInDrawer = (camera, p) => {
    probe.setFromCamera(cursor, camera);
    probe.far = 1.96;
    const pick = probe
      .intersectObjects(surfaces, false)
      .find((h) => h.object.visible && h.object.parent.visible);
    if (!pick) return;
    const d = pick.object.userData.drawer;
    const face = (p.x - d.x) * sin(d.yaw) + (p.z - d.z) * cos(d.yaw);
    if (dist(p, d) > 2.14 || face < 0.32) return;
    // Stop the occlusion segment at the cabinet front, before its solid footprint.
    const dx = pick.point.x - p.x,
      dz = pick.point.z - p.z;
    const depth = -dx * sin(d.yaw) - dz * cos(d.yaw);
    const k = depth > 0 ? Math.min(1, (face - 0.321) / depth) : 1;
    if (!w.nav.clear(p, { x: p.x + k * dx, z: p.z + k * dz })) return;
    return d;
  };
  return all;
}
export function searchDrawer(g, d, pressed, holding, saveGame, noise) {
  const s = g.s,
    opened = s.opened.includes(d.id),
    med = d.type === "med";
  if (!opened) {
    if (pressed) {
      // Only one drawer in a narrow pedestal can be extended at a time.
      const unit = d.id.slice(0, d.id.lastIndexOf("/") + 1);
      s.opened = s.opened.filter((k) => !k.startsWith(unit));
      s.opened.push(d.id);
      sample("chest_open", 0.34, 1.04);
      noise(g, 3.4);
      g.needRelease = holding;
      g.search = 0;
    }
    return "<kbd>E</kbd> Выдвинуть ящик";
  }
  if (d.open < 0.94) return "Открывается…";
  if (d.taken || d.type === "empty" || d.type === "misc") {
    if (pressed) {
      s.opened.splice(s.opened.indexOf(d.id), 1);
      sample("chest_open", 0.16, 1.35);
    }
    return (
      (d.type === "misc" ? "Ничего полезного" : "Пусто") +
      "　<kbd>E</kbd> Закрыть"
    );
  }
  const amount = med ? 1 : Math.min(d.count, 24 - s.ammo);
  if (med ? s.kits >= 2 : !amount) return "Нет места";
  if (pressed && !g.needRelease) {
    g.opening = d;
    g.search = 0;
  }
  g.search =
    holding && g.opening === d && !g.needRelease
      ? Math.min(1, g.search + g.delta / 0.54)
      : 0;
  if (g.search >= 1) {
    if (med) s.kits++;
    else {
      s.ammo += amount;
    }
    g.note(med ? "Аптечка  +1" : "Боезапас  +" + amount, 1.45);
    s.taken.push(d.id);
    d.taken = true;
    g.search = 0;
    g.opening = null;
    g.fx("fold");
    g.needRelease = true;
    if (!g.mobs.some((v) => v.awake && v.hp > 0) && s.phase !== "pad")
      saveGame();
    return "";
  }
  return (
    "<kbd>E</kbd> Удерживай · Взять " +
    (med ? "аптечку" : "магазин  +" + amount) +
    '<div class="bar"><i style="width:' +
    Math.floor(g.search * 100) +
    '%"></i></div>'
  );
}
