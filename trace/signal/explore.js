import * as T from "three";
import { station } from "./station.js";
import { deck } from "./decks.js";
import { passage } from "./last.js";
import { studio } from "../art.js";
const point = (x, y, z) => ({ x, y, z });
function dispose(scene) {
  const used = new Set();
  scene.traverse((o) => {
    if (o.userData.sharedProp) return;
    if (o.geometry) used.add(o.geometry);
    for (const m of [].concat(o.material || [])) {
      used.add(m);
      if (m.map) used.add(m.map);
    }
  });
  for (const obj of used) obj.dispose();
  scene.clear();
}
function annex(scene, w) {
  const a = studio(scene),
    { root, box, rod, paint, quad, bake, basic, wall } = a;
  for (const s of [-1, 1]) {
    const text = s < 0 ? "ЛИФТ" : "ЛЕСТНИЦА";
    const sign = paint(
      512,
      148,
      (c, u, v) => {
        c.fillStyle = "#102535";
        c.fillRect(0, 0, u, v);
        c.fillStyle = s < 0 ? "#9dffed" : "#ffc355";
        c.font = "bold 78px Arial";
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.fillText(text, u / 2, v / 2, 487);
      },
      true,
    );
    const post = 2.026 * s;
    box(root, post, 1.51, -9.491, 1.025, 3.012, 0.78, 0x263645);
    box(root, post, 1.51, -9.072, 0.94, 2.95, 0.069, 0x121f2b);
    quad(root, post, 2.17, -9.021, 0.94, 0.276, sign);
    box(root, post, 1.48, -9.08, 0.45, 0.61, 0.2, 0x102031);
    box(
      root,
      post,
      1.48,
      -8.97,
      0.31,
      0.21,
      0.04,
      basic(s < 0 ? 0x76ffdf : 0xff9909),
    );
    wall(post, -9.48, 1.024, 0.82);
    w.targets[s < 0 ? "lift" : "stairs"] = {
      ...point(post, 1.46, -8.93),
      label: text,
    };
  }
  const red = 0xb13716,
    navy = 0x192e43,
    ice = 0xbcd5e6,
    cold = basic(0x75daf3),
    warm = basic(0xffba58);
  box(root, -2.15, 5.62, -5.42, 17.42, 3.2, 6.84, navy);
  box(root, -2.15, 5.54, -1.98, 17.46, 2.43, 0.09, red);
  box(root, -2.15, 7.21, -5.42, 17.8, 0.18, 7.21, ice);
  for (let k = 0; k < 11; k++) {
    const x = -10.04 + k * 1.57;
    box(root, x, 5.58, -1.84, 1.36, 1.64, 0.17, navy);
    box(
      root,
      x,
      5.58,
      -1.73,
      1.15,
      1.38,
      0.11,
      k === 4 || k === 7 || k === 8 ? warm : 0x325470,
    );
    box(root, x, 5.58, -1.67, 0.052, 1.4, 0.052, navy);
    for (let j = 0; j < 4; j++)
      box(root, x, 6.21 - j * 0.14, -1.59, 1.21, 0.077, 0.064, navy);
    box(root, x, 4.76, -1.68, 1.46, 0.089, 0.32, ice);
  }
  for (const s of [-1, 1]) {
    for (let k = s < 0 ? 1 : 0; k < 7; k++)
      wall(2.67 * s, 1.1 + k * 2.85, 0.12, 0.12);
    for (let k = 0; k < 9; k++) {
      box(root, s * 14, 1.04, k * 2.62, 0.15, 2.07, 0.15, navy);
      box(root, s * 14, 2.08, k * 2.62, 0.15, 0.15, 0.15, cold);
      if (k > 0)
        rod(
          root,
          [s * 14, 1.39, k * 2.62],
          [s * 14, 1.39, (k - 1) * 2.62],
          0.055,
          navy,
        );
    }
  }
  for (let i = 0; i <= 12; i++) {
    const x = -14 + (i * 28) / 12;
    if (Math.abs(x) < 2) continue;
    box(root, x, 0.71, 21.72, 0.11, 1.44, 0.11, navy);
    box(root, x, 1.44, 21.72, 0.15, 0.17, 0.15, warm);
    if (i && Math.abs(x - 28 / 12) > 2)
      rod(root, [x, 0.91, 21.72], [x - 28 / 12, 0.91, 21.72], 0.04, navy);
  }
  const pad = paint(768, 768, (c, w, h) => {
    c.fillStyle = "#48657c";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f2dfaa";
    c.lineWidth = 24;
    c.beginPath();
    c.arc(384, 384, 325, 0, 2 * Math.PI);
    c.stroke();
    c.fillStyle = "#fff6de";
    c.font = "bold 418px Arial";
    c.fillText("H", 234, 520);
    for (let j = 0; j < 13000; j++) {
      c.fillStyle = "#dadaed26";
      c.fillRect(
        a.rand() * w,
        a.rand() * h,
        1 + a.rand() * 55,
        1 + a.rand() * 7,
      );
    }
  });
  a.tile(root, 8, 0.004, 12, 9.2, 9.2, pad);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      box(root, 8 + 4.5 * i, 0.09, 12 + 4.5 * j, 0.22, 0.16, 0.22, warm);
  const recovery = a.group(root, -3.9, 0, 0);
  for (let s of [-1, 1]) {
    rod(
      recovery,
      [0.89 * s, 0.04, 15],
      [0.89 * s, 0.04, 17.31],
      0.069,
      0x26394e,
    );
    box(recovery, s * 0.89, 0.24, 16.14, 0.14, 0.41, 2.12, 0xb34020);
  }
  box(recovery, 0, 0.14, 16.18, 1.8, 0.16, 2.1, 0x243647);
  wall(-3.9, 16.18, 1.96, 2.1);
  bake(root);
  w.walls.push(...a.walls);
  w.room = (x, z) =>
    x > 3.5 && z > 6
      ? "Вертолётная площадка"
      : z > 0.1
        ? "Южный вход"
        : x < -6
          ? "Лаборатория"
          : x > 6
            ? "Радиорубка"
            : "Диспетчерская";
}
function addObstacles(scene, w, floor) {
  w.special = [];
  if (![1, -1, 0].includes(floor)) return;
  const { root, box, bake, basic } = studio(scene);
  const z = floor === 1 ? 7 : floor === 0 ? -8 : -10;
  const x = floor === 1 ? 1.16 : -1.46;
  box(root, x, 0.26, z, 1.72, 0.52, 0.64, 0x28394b, 0.047);
  for (let i of [-1, 1])
    box(root, x + i * 0.63, 0.26, z, 0.073, 0.54, 0.68, 0xed661f);
  box(root, x, 0.529, z, 1.44, 0.012, 0.043, basic(0xffaf40));
  w.special.push({ x, z, w: 0.86, d: 0.334, top: 0.53 });
  if (floor === -1) {
    box(root, 1.77, 1.64, z, 2.12, 0.63, 0.54, 0x984123);
    for (let j = 0; j < 9; j++)
      box(
        root,
        0.84 + j * 0.24,
        1.51,
        z,
        0.116,
        0.34,
        0.59,
        0x1a2934,
      ).rotation.z = 0.35;
    w.special.push({ x: 1.77, z, w: 1.06, d: 0.31, under: 1.29 });
  }
  bake(root);
}
export function loadFloor(floor, from = null, stairs = false, custom = null) {
  const scene = new T.Scene(),
    moving = from !== null;
  const w = custom
    ? custom(scene)
    : moving
      ? passage(scene, stairs, from, floor)
      : floor === 1
        ? station(scene)
        : deck(scene, floor);
  if (floor === 1 && !moving) annex(scene, w);
  w.scene = scene;
  w.floor = floor;
  w.travel = moving;
  w.stair = moving && stairs;
  if (!moving && !custom) addObstacles(scene, w, floor);
  w.dispose = () => dispose(scene);
  w.spot = new T.SpotLight(0xd9ecff, 37, 20, 0.46, 0.69, 1.46);
  scene.add(w.spot, w.spot.target);
  const dot = new T.Mesh(
    new T.OctahedronGeometry(0.063),
    new T.MeshBasicMaterial({ color: 0xffda88 }),
  );
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: studio(scene).glow(0xffffff).map,
      color: 0xffaa36,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  scene.add(dot, halo);
  halo.scale.setScalar(1.28);
  w.lights = (camera, t, s, v) => {
    dot.visible = halo.visible = !!v;
    if (v) {
      dot.position.set(v.x, v.y + 0.12 * Math.sin(t * 1.65), v.z);
      halo.position.copy(dot.position);
      dot.rotation.y = t * 1.74;
      halo.material.opacity = 0.45 + 0.24 * Math.sin(t * 2);
    }
    w.spot.intensity = s.flash ? 37 : 0;
    if (s.flash) {
      w.spot.position.copy(camera.position);
      camera.getWorldDirection(w.spot.target.position).add(camera.position);
    }
  };
  return w;
}
export function blocked(w, x, z, r = 0.235) {
  if (!w.travel && w.floor === 1) {
    if (z > (w.maxZ || 21.3) || z < -9.64 || Math.abs(x) > 13.65) return true;
    for (const d of Object.values(w.doors))
      if (
        d.open < 0.8 &&
        Math.abs(x - d.x) < (d.side ? 0.42 : 1.54) &&
        Math.abs(z - d.z) < (d.side ? 1.54 : 0.42)
      )
        return true;
  }
  for (const [a, b, c, d] of w.walls)
    if (x > a - r && x < c + r && z > b - r && z < d + r) return true;
  return false;
}
export function obstacle(w, x, z) {
  return w.special?.find(
    (q) => Math.abs(x - q.x) < q.w + 0.2 && Math.abs(z - q.z) < q.d + 0.2,
  );
}
export function move(w, p, keys, dt, sound, motion) {
  let on = obstacle(w, p.x, p.z);
  const low =
    keys.has("ControlLeft") ||
    keys.has("ControlRight") ||
    keys.has("KeyC") ||
    on?.under;
  p.duck = T.MathUtils.damp(p.duck || 0, low ? 1 : 0, 17, dt);
  const f = keys.has("KeyW") - keys.has("KeyS"),
    r = keys.has("KeyD") - keys.has("KeyA");
  const speed =
    (low
      ? 1.62
      : keys.has("ShiftLeft") || keys.has("ShiftRight")
        ? 4.92
        : 2.78) / Math.max(1, Math.hypot(f, r));
  const dx = (r * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * speed * dt,
    dz = (-f * Math.cos(p.yaw) - r * Math.sin(p.yaw)) * speed * dt;
  const a = p.x,
    b = p.z;
  const high = on?.top || 0;
  if (p.jump && !low && p.y <= high + 0.008) {
    p.vy = 4.41;
    sound("fold");
  }
  p.jump = false;
  p.vy -= 11.6 * dt;
  p.y += p.vy * dt;
  const can = (x, z) => {
    if (blocked(w, x, z)) return false;
    const o = obstacle(w, x, z);
    return !o || (o.top ? p.y >= o.top - 0.012 : p.duck > 0.75 && p.y < 0.04);
  };
  if (can(a + dx, b)) p.x += dx;
  if (can(p.x, b + dz)) p.z += dz;
  const bottom = obstacle(w, p.x, p.z)?.top || 0;
  if (p.y <= bottom) {
    if (p.vy < -2.45) sound("land");
    p.y = bottom;
    p.vy = 0;
  }
  const walked = Math.hypot(p.x - a, p.z - b);
  p.step += walked * 6.4;
  motion(
    {
      ground: p.y === bottom,
      step: p.step,
      vx: (p.x - a) / dt,
      vz: (p.z - b) / dt,
    },
    dt,
  );
  return walked;
}
