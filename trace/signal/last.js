import * as T from "three";
import { studio } from "../art.js";
const iron = 0x25384b,
  black = 0x101d2a,
  orange = 0xc34a1a,
  white = 0xe6e4d5,
  steel = 0x627889;
function build(scene) {
  const a = studio(scene);
  scene.add(new T.HemisphereLight(0xabcaf3, 0x756651, 0.77));
  scene.fog = new T.FogExp2(0x081527, 0.034);
  const label = (g, x, y, z, w, h, msg, warm = false, rot = 0) => {
    const mat = a.paint(
      768,
      Math.max(76, Math.ceil((768 * h) / w)),
      (c, W, H) => {
        c.fillStyle = warm ? "#97351b" : "#112439";
        c.fillRect(0, 0, W, H);
        c.fillStyle = warm ? "#ffdda4" : "#adf4ff";
        c.font = "bold " + H * 0.72 + "px Arial";
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.fillText(msg, W / 2, H * 0.53, W * 0.91);
      },
      true,
    );
    a.quad(g, x, y, z, w, h, mat, rot);
  };
  return Object.assign(a, {
    label,
    bone: a.basic(0xfff2ce),
    amber: a.basic(0xff8831),
    cyan: a.basic(0x77fff8),
  });
}
export function passage(scene, stair, from, to) {
  const { root, box, rod, bone, label, light, bake, amber } = build(scene);
  const s = to > from ? 1 : -1;
  const count = stair ? (from === 2 && to === -1 ? 48 : 24) : 0;
  const length = stair ? count * 0.345 + 2 : 2;
  const y = (z) => s * 0.16 * T.MathUtils.clamp((-z - 1) / 0.345, 0, count);
  const top = s * count * 0.16;
  for (let side of [-1, 1]) {
    box(
      root,
      side * 1.69,
      1 + top / 2,
      -length / 2,
      0.16,
      7 + Math.abs(top),
      length + 4,
      iron,
    );
    for (let j = 0; j < length; j++) {
      const h = y(-j);
      box(root, side * 1.585, 1.58 + h, -j, 0.05, 3.44, 0.948, steel);
      box(
        root,
        side * 1.53,
        1.75 + h,
        -j,
        0.034,
        0.074,
        0.98,
        j % 3 ? orange : amber,
      );
      if (j % 3 === 0)
        box(root, side * 1.53, 1.48 + h, -j, 0.06, 2.92, 0.062, black);
    }
    rod(root, [side * 1.37, 1, 1], [side * 1.37, 1, -1], 0.055, orange);
    if (stair)
      rod(
        root,
        [side * 1.37, 1, -1],
        [side * 1.37, 1 + top, 1 - length],
        0.053,
        orange,
      );
  }
  for (let j = 0; j < count; j++) {
    const h = (j + 0.5) * s * 0.16,
      z = -1 - (j + 0.5) * 0.345;
    box(root, 0, h - 0.114, z, 3.32, 0.225, 0.346, j % 2 ? steel : iron);
    box(
      root,
      0,
      h + 0.006,
      z + 0.142,
      3.29,
      0.012,
      0.043,
      j % 4 === 0 ? amber : orange,
    );
  }
  for (const [z, h] of [
    [0.465, 0],
    [-length, top],
  ]) {
    box(root, 0, h - 0.086, z, 3.32, 0.17, 2.99, black);
    box(root, 0, h + 1.48, z < 0 ? z - 0.82 : 1.39, 3.4, 4.95, 0.28, iron);
  }
  const door = new T.Group();
  scene.add(door);
  door.position.set(0, top, -length - 0.616);
  for (const side of [-1, 1]) {
    box(door, side * 0.65, 1.32, 0, 1.26, 2.66, 0.19, steel);
    box(door, side * 0.14, 1.36, 0.115, 0.033, 2.5, 0.06, amber);
  }
  label(
    root,
    0,
    top + 2.89,
    -length - 0.45,
    2.44,
    0.38,
    (to ? "ЭТАЖ   " + to : "АНГАР") + "   /   ПОЛЮС",
  );
  label(door, 0, 1.54, 0.156, 1.16, 0.83, to ? String(to) : "А", true);
  for (let j = 0; j <= length; j += 2) {
    const h = y(-j);
    box(root, 0, h + 3.71, -j, 3.42, 0.3, 2.21, black);
    box(root, 0, h + 3.35, -j, 1.84, 0.051, 0.19, bone);
  }
  for (let z = 0; z > -length - 1; z -= 6)
    light(0, 2.72 + y(z), z, 0xffc28e, 7, 5.6);
  bake(root);
  return {
    walls: [
      [-5, -28, -1.28, 4],
      [1.28, -28, 5, 4],
      [-5, 0.96, 5, 4],
    ],
    targets: {},
    spawn: { x: 0, z: 0, yaw: 0, pitch: stair ? s * 0.31 : 0 },
    length,
    y,
    update(t, dt, state, id, snap) {
      door.position.y =
        top + 3.21 * T.MathUtils.smoothstep(state.ride, 1.76, 2.48);
    },
  };
}
