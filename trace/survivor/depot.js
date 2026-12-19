import { archiveFloor } from "./materials.js";
import * as T from "three";
import { studio } from "../art.js";
import { steam, vein } from "../signal/deckOrgan.js";
import { createAlice } from "./alice.js";
import { sample } from "./score.js";
const { PI, sin, cos } = Math;
const iron = 0x374653,
  black = 0x141b21,
  bone = 0xb8b7a9,
  red = 0xa34128,
  brass = 0xbf843b;
function plate(a, g, x, y, z, text, width, angle = 0, color = "#f7ddaa") {
  const mat = a.paint(
    768,
    164,
    (c, w, h) => {
      c.fillStyle = "#111c24";
      c.fillRect(0, 0, w, h);
      c.fillStyle = color;
      c.font = "bold 97px Arial";
      c.textAlign = "center";
      c.fillText(text, w * 0.5, h * 0.72, w * 0.92);
    },
    true,
  );
  a.quad(g, x, y, z, width, width * 0.214, mat, angle);
}
export function depot(scene) {
  const a = studio(scene),
    { group, box, rod, basic, root, bake, wall, light, cyl } = a;
  const amber = basic(0xff9651),
    cold = basic(0xcbe4ed);
  scene.add(new T.HemisphereLight(0xc8dfed, 0x7d7d74, 1.09));
  const partition = (x, z, w, d, c = iron) => {
    box(root, x, 2.04, z, w, 4.14, d, c);
    wall(x, z, w, d);
    for (const y of [0.24, 1.18, 3.68])
      box(
        root,
        x,
        y,
        z,
        w + 0.034,
        y === 1.18 ? 0.094 : 0.25,
        d + 0.04,
        y === 1.18 ? brass : black,
      );
  };
  partition(0, 1.55, 31, 0.28);
  partition(0, -48, 31, 0.28);
  for (let s of [-1, 1]) {
    partition(15 * s, -23, 0.3, 50);
    partition(s * 8, -17, 14, 0.29);
    partition(s * 8, -26.5, 14, 0.26);
    partition(s * 8, -38, 14, 0.25);
    // A real open service shaft. Guard rails on the far lip keep the
    // accessible floor and the navigation mesh in agreement.
    wall(s * 8, -29.5, 13.92, 5.08);
    for (const z of [-26.84, -32.12]) {
      rod(root, [s * 1.21, 0.97, z], [s * 14.75, 0.97, z], 0.05, brass);
      for (let j = 0; j < 8; j++)
        rod(
          root,
          [s * (1.22 + j * 1.9), -0.11, z],
          [s * (1.22 + j * 1.9), 0.97, z],
          0.044,
          iron,
        );
    }
    for (let j = 0; j < 5; j++) {
      const x = s * (2.68 + j * 2.72);
      rod(root, [x, -6, -31.8], [x, 4, -31.8], 0.134, iron);
      rod(root, [x, -3.48, -31.7], [x + 2.64 * s, 3.6, -31.7], 0.083, iron);
      box(root, x, 2.93, -31.65, 0.24, 0.47, 0.12, j % 2 ? amber : cold);
      cyl(root, x, -3.4, -29.5, 0.51, 4.86, black);
      for (const y of [-1.47, -2.62, -3.9])
        cyl(root, x, y, -29.5, 0.55, 0.13, brass);
    }
    for (const h of [-0.97, -1.47, -2.2])
      rod(
        root,
        [0, h, -28.61],
        [s * 14.9, h, -28.61],
        0.172,
        h === -1.47 ? red : iron,
      );
    for (const z of [-19, -25, -34, -40]) partition(s * 3.5, z, 0.25, 3.04);
  }
  // End the partition before the sliding track. The cabinet parks in an alcove.
  partition(-2.42, -7.32, 0.26, 16.34);
  partition(-3.31, -15.49, 1.98, 0.22);
  partition(-4.18, -16.18, 0.24, 1.51);
  for (const z of [-16.73, -16.1])
    box(root, -1.27, 0.022, z, 5.08, 0.044, 0.062, brass);

  const glass = new T.MeshPhongMaterial({
    color: 0x8ab5c4,
    opacity: 0.13,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    specular: 0x1c2733,
  });
  box(root, 2.37, 1.87, -8.01, 0.07, 3.81, 17.74, glass);
  wall(2.37, -8.01, 0.12, 17.74);
  for (const y of [0.22, 3.59])
    box(root, 2.37, y, -8.01, 0.42, 0.61, 17.74, black);
  for (let i = 0; i < 5; i++)
    box(root, 2.37, 2, -1.11 - i * 3.8, 0.184, 4, 0.14, iron);
  for (let i = 0; i < 85; i++)
    box(
      root,
      2.31,
      2.7 + a.rand() * 0.79,
      -1 - a.rand() * 15,
      0.003,
      a.rand() * 0.97,
      0.01,
      glass,
    );
  for (let j = 0; j < 7; j++) {
    box(root, 9.1, 1.34, -2 - j * 2, 0.81, 2.68, 1.84, bone);
    for (let k = 0; k < 4; k++) {
      box(root, 8.64, 0.38 + 0.62 * k, -2 - j * 2, 0.12, 0.54, 1.66, iron);
      box(root, 8.555, 0.37 + 0.62 * k, -2 - j * 2, 0.08, 0.091, 0.35, brass);
    }
  }
  plate(a, root, 8.48, 3.02, -8, "04   /   КРИОАРХИВ", 4, -PI / 2);
  light(5, 2.9, -7.6, 0xe7faff, 62, 11);
  light(6, 1.81, -12, 0xff5121, 24, 6);
  for (let k = 0; k < 4; k++) {
    const z = k === 0 ? -7.7 : k === 1 ? -21.64 : k === 2 ? -35.24 : -43.01;
    const w = 29.8;
    if (k === 0) box(root, 0, -0.109, -7.8, w, 0.19, 18.35, 0x435563);
    else if (k === 1) box(root, 0, -0.11, -22, w, 0.19, 10.05, 0x695748);
    else if (k === 2) box(root, 0, -0.11, -35.0, w, 0.19, 6.0, 0x3e504e);
    else box(root, 0, -0.11, -43, w, 0.19, 10.0, 0x495764);
    if (k > 0)
      for (let s of [-1, 1]) {
        light(
          s * 8,
          3.2,
          z,
          k === 1 ? 0xffb065 : k === 2 ? 0x72b6ea : 0xccfff7,
          24,
          11,
        );
        for (let i = 0; i < 5; i++) {
          const x = s * (4.26 + i * 2.18);
          if (k === 1) {
            box(root, x, 1.35, -25.71, 1.851, 2.7, 0.71, black);
            for (let j = 0; j < 4; j++) {
              box(root, x, 0.24 + j * 0.68, -25.16, 1.77, 0.055, 0.82, brass);
              for (let n = 0; n < 3; n++)
                box(
                  root,
                  x - 0.56 + n * 0.57,
                  0.47 + j * 0.68,
                  -25.16,
                  0.53,
                  0.423,
                  0.66,
                  (n + i) % 2 ? iron : 0x846145,
                );
            }
          } else {
            // Keep the drain console and the low shelf clear of the tank row.
            if (k === 3 && s < 0 && i >= 2) continue;
            const tankZ = k === 2 ? -36.94 : -45.89;
            wall(x, tankZ, 1.58, 1.58);
            a.shadow(root, x, tankZ, 2.88, 2.64);
            cyl(root, x, 1.53, tankZ, 0.779, 3.14, iron);
            for (const y of [0.43, 1.34, 2.44])
              cyl(root, x, y, tankZ, 0.835, 0.12, k === 2 ? brass : bone);
            rod(root, [x, 3, tankZ], [x, 3.99, tankZ], 0.178, brass);
          }
        }
      }
  }
  box(root, 0, 4.17, -23, 31, 0.34, 51, black);
  for (let j = 0; j < 24; j++) {
    const z = 0.51 - j * 2;
    box(root, 0, 3.89, z, 30, 0.226, 0.153, iron);
    for (let s of [-1, 1]) {
      box(root, s * 0.86, 3.726, z, 0.071, 0.04, 1.82, j % 3 ? cold : amber);
      if (z > -27 || z < -32)
        box(root, s * 1.16, 0.003, z, 0.051, 0.008, 1.56, brass);
    }
    if (j % 3 === 0) light(0, 3.14, z, j % 2 ? 0xffb573 : 0xc1deff, 18, 8);
  }
  for (let j = 0; j < 4; j++)
    rod(
      root,
      [-2.1 + j * 0.29, 3.56, 1],
      [-2.1 + j * 0.29, 3.56, -48],
      0.087,
      j === 0 ? red : iron,
    );
  const mover = group(scene, 0, 0, -16.42);
  rod(mover, [1.229, 1.15, 0], [1.229, 1.63, 0], 0.041, amber);
  for (const y of [1.15, 1.63])
    rod(mover, [1.149, y, 0], [1.229, y, 0], 0.038, brass);

  box(mover, 0, 1.38, 0, 2.33, 2.76, 0.78, iron, 0.06);
  for (let j = -1; j < 2; j++) {
    box(mover, j * 0.752, 1.38, 0.39, 0.724, 2.56, 0.05, 0x855440);
    for (let i = 0; i < 8; i++)
      box(mover, j * 0.752, 2.38 - i * 0.048, 0.43, 0.364, 0.024, 0.04, black);
    box(mover, j * 0.752 + 0.215, 1.346, 0.45, 0.062, 0.301, 0.069, bone);
  }
  plate(a, mover, 0, 1.77, 0.44, "С-14", 0.54);
  bake(mover);
  const tram = group(scene, 0, 0, -29.5);
  box(tram, 0, -0.11, 0, 2.371, 0.193, 5.124, iron);
  for (let j = 0; j < 20; j++)
    box(tram, 0, 0.008, -2.356 + j * 0.25, 2.288, 0.023, 0.18, 0x65727a);
  for (let s of [-1, 1]) {
    rod(tram, [s * 1.12, 1.07, -2.41], [s * 1.12, 1.07, 2.41], 0.054, brass);
    for (let j = -2; j <= 2; j++)
      rod(tram, [s * 1.12, 0, j], [s * 1.12, 1.07, j], 0.046, brass);
    wall(s * 1.145, -29.5, 0.161, 5.16);
    box(root, s * 0.91, -0.47, -29.51, 0.17, 0.23, 5.82, brass);
  }
  box(root, 0, -6.31, -29.5, 30, 0.21, 6, black);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 10; j++)
      box(
        tram,
        side * 0.947,
        0.026,
        -2.31 + 0.51 * j,
        0.19,
        0.015,
        0.25,
        j % 2 ? black : brass,
      );
    rod(
      tram,
      [side * 1.12, 0.52, -2.41],
      [side * 1.12, 0.52, 2.41],
      0.027,
      iron,
    );
    for (const z of [-2.4, 2.4]) {
      cyl(tram, side * 1.12, 1.1, z, 0.066, 0.132, amber);
      cyl(root, side * 1.08, -1.69, z - 29.5, 0.136, 2.66, iron);
    }
  }
  light(0, -1, -29.6, 0xd34323, 10, 6);
  archiveFloor(a, tram);
  for (const s of [-1, 1]) {
    light(3.1 * s, 1.43, -30.4, s < 0 ? 0xeb8438 : 0x6acfff, 52, 9);
    for (let i = 0; i < 5; i++) {
      const x = s * (2.68 + i * 2.72);
      box(root, x, 0.39, -31.64, 0.148, 1.58, 0.116, black);
      for (let j = 0; j < 3; j++)
        box(
          root,
          x,
          0.24 + 0.26 * j,
          -31.55,
          0.088,
          0.16,
          0.072,
          s === 1 ? cold : amber,
        );
    }
    for (const z of [-27.06, -31.85]) {
      box(root, s * 7.9, -0.15, z, 13.3, 0.24, 0.13, iron);
      for (let j = 0; j < 13; j++)
        box(
          root,
          s * (1.6 + j),
          -0.125,
          z + 0.094,
          0.5,
          0.13,
          0.025,
          j % 2 ? brass : black,
        );
    }
  }
  bake(tram);
  for (const side of [-1, 1]) {
    wall(side * 1.015, -38, 0.17, 0.48);
    box(root, side * 1.015, 0.74, -38, 0.17, 1.48, 0.46, iron);
  }
  box(root, 0, 1.99, -38, 2.2, 1.46, 0.39, red);
  for (let i = 0; i < 11; i++)
    box(root, -1 + i * 0.2, 1.45, -37.78, 0.076, 0.3, 0.048, black).rotation.z =
      0.4;
  const targets = {};
  function device(id, x, z, txt, hue) {
    const front = z < -46 || id === "handle" || id === "bridge" ? 0 : PI;
    const b = group(scene, x, 0, z, front);
    box(b, 0, 0.89, 0, 0.97, 1.74, 0.45, iron);
    box(b, 0, 1.26, 0.277, 0.79, 0.61, 0.126, black);
    const led = hue.clone();
    lamps[id] = led;
    box(b, 0, 1.26, 0.348, 0.53, 0.123, 0.032, led);
    plate(a, b, 0, 1.66, 0.238, txt, 0.902);
    wall(x, z, 1, 0.55);
    targets[id] = { x, z: z + cos(front) * 0.46, y: 1.31 };
    return b;
  }
  const lamps = {};
  const handle = device("handle", -11.6, -24, "СТОПОР   /   01", amber);
  const lever = group(handle, 0, 1.31, 0.41);
  rod(lever, [-0.24, -0.19, 0], [0.24, 0.22, 0], 0.047, red);

  const control = device("bridge", 2.165, -26.04, "ПЛАТФОРМА", cold);
  const winch = group(control, 0, 0.87, 0.304);
  rod(winch, [0, 0, 0], [0, 0.32, 0.28], 0.036, brass);
  rod(winch, [-0.17, 0.32, 0.28], [0.17, 0.32, 0.28], 0.051, red);
  plate(a, root, -1.93, 2.87, -32.67, "−04   /   ДРЕНАЖ   →", 3.42);
  box(root, -1.93, 2.87, -32.72, 3.53, 0.81, 0.072, black);
  for (const x of [-3.48, -0.38])
    rod(root, [x, 3.16, -32.72], [x, 4, -32.72], 0.034, iron);
  const crank = device("crank", 11, -34, "ИНСТРУМЕНТ", amber);
  const tool = group(crank, 0, 1.017, 0.394);
  rod(tool, [-0.29, 0, 0], [0.29, 0, 0], 0.049, brass);
  rod(tool, [0.29, 0, 0], [0.29, -0.25, 0], 0.045, brass);
  rod(tool, [0.29, -0.25, 0], [0.29, -0.25, 0.19], 0.06, red);

  const valve = group(
    device("bleed", -11, -46.7, "СЛИВ", cold),
    0,
    0.87,
    0.456,
  );
  for (let i = 0; i < 8; i++) {
    const point = (j) => [
      cos((j * PI) / 4) * 0.277,
      sin((j * PI) / 4) * 0.277,
      0,
    ];
    rod(valve, point(i), point(i + 1), 0.036, red);
    if (!(i % 2)) rod(valve, [0, 0, 0], point(i), 0.021, iron);
  }

  device("lift", 0, -47.3, "СЕРВИСНЫЙ ЛИФТ", amber);
  targets.barricade = { x: 1.78, z: -16.42, y: 1.312 };
  for (let j = 0; j < 4; j++) {
    const x = -9 + j * 2,
      z = -43.1;
    rod(root, [x, 0, z], [x, 3.99, z], 0.23, iron);
    wall(x, z, 0.51, 0.51);
    for (let i = 0; i < 5; i++)
      cyl(root, x, 0.43 + i * 0.78, z, 0.26, 0.09, brass);
  }
  steam(a, root, -10, 0.35, -45, 0x93cedb, 0.9);
  bake(root);
  return {
    walls: a.walls,
    targets,
    spawn: { x: 0, z: 0, yaw: 0 },
    special: [{ x: 0, z: -38, w: 1, d: 0.24, under: 1.26 }],
    room(x, z) {
      return z > -17
        ? "Стеклянная галерея"
        : z > -27
          ? x < 0
            ? "Мастерская"
            : "Грузовой зал"
          : z > -38
            ? "Настил над шахтой"
            : "Дренажная";
    },
    update(t, dt, state) {
      for (const fn of a.ticks) fn(t, dt);
      const u = state.depot || {};
      const done = state.done || [];
      for (const [id, m] of Object.entries(lamps))
        m.color.setHex(done.includes(id) ? 0x63e5b6 : 0xff9c4e);
      lever.rotation.z =
        -1.5 * (done.includes("handle") ? 1 : state.progress?.handle || 0);
      winch.rotation.x = 1.42 * (u.raised || 0);
      tool.visible = !done.includes("crank");
      valve.rotation.z = done.includes("bleed")
        ? 5
        : state.progress?.bleed * 5 || 0;
      mover.position.x = -2.59 * (u.slid || 0);
      tram.position.y = -2.36 * (1 - (u.raised || 0));
    },
  };
}
// The cabin is stationary. Shaft beams and floor numbers run past behind the lattice.
export function cabin(scene, from, to, friend) {
  const a = studio(scene),
    { root, group, box, rod, bake, light, basic } = a;
  scene.background = new T.Color(0x040507);
  scene.add(new T.HemisphereLight(0xb1d7ee, 0x705349, 0.66));
  const white = basic(0xffdeb0),
    led = basic(0xff8146),
    wall = 0x424c51;
  for (let s of [-1, 1]) {
    box(root, s * 1.69, 1.57, 0, 0.2, 3.16, 4.52, wall);
    for (let i = 0; i < 8; i++) {
      const z = 1.75 - i * 0.505;
      box(
        root,
        s * 1.563,
        1.5,
        z,
        0.07,
        2.93,
        0.434,
        i % 2 ? 0x465056 : 0x313e47,
      );
      for (let j = 0; j < 3; j++)
        box(root, s * 1.51, 0.55 + j * 0.84, z, 0.085, 0.079, 0.087, black);
    }
    rod(root, [s * 1.38, 0.96, -1.98], [s * 1.38, 0.96, 1.87], 0.057, brass);
    box(root, s * 1.31, 1.51, -1.97, 0.66, 3.16, 0.23, iron);
    box(root, s * 1.02, 1.52, -1.836, 0.076, 3.06, 0.09, brass);
    box(root, s * 1.35, 2.91, 0.1, 0.136, 0.04, 3.58, white);
  }
  box(root, 0, 1.6, 2, 3.6, 3.2, 0.2, wall);
  box(root, 0, -0.17, 0, 3.52, 0.31, 4.37, black);
  box(root, 0, 3.15, 0, 3.67, 0.285, 4.21, black);
  for (let i = 0; i < 31; i++)
    box(root, 0, 0, -2.06 + i * 0.135, 3.29, 0.03, 0.104, iron);
  for (let j = 0; j < 6; j++)
    box(root, 0, 2.95, -1.84 + j * 0.62, 3, 0.067, 0.092, iron);
  plate(a, root, 0, 2.655, -1.77, "ПОЛЮС   /   ГРУЗОВОЙ", 1.69);
  box(root, 0, 2.66, -1.94, 2.12, 0.82, 0.257, black);
  const panels = [];
  for (let i = 0; i < 6; i++) {
    const floor = [2, 1, -1, -2, -3, -4][i],
      y = 2.14 - i * 0.232;
    const m = basic(0x33404d);
    panels.push({ floor, m });
    box(root, 1.285, y, -1.79, 0.283, 0.191, 0.082, m);
    plate(a, root, 1.285, y, -1.737, String(floor), 0.242);
  }
  const doors = [];
  for (let s of [-1, 1]) {
    const d = group(scene);
    for (let j = 0; j < 10; j++)
      box(d, s * (0.034 + j * 0.108), 1.16, -2, 0.031, 2.38, 0.069, iron);
    for (let j = 0; j < 6; j++)
      box(d, s * 0.54, 0.132 + j * 0.42, -2.014, 1.08, 0.031, 0.07, iron);
    box(d, 0, 1.13, -1.96, 0.067, 2.39, 0.125, brass);
    bake(d);
    doors.push({ d, s });
  }
  const shaft = group(scene);
  for (let i = -3; i <= 3; i++) {
    const y = i * 3.62;
    box(shaft, 0, y, -3.46, 5, 0.27, 1.33, iron);
    box(shaft, 0, y + 0.36, -3.01, 1.64, 0.079, 0.1, led);
    box(shaft, 0, y + 1.8, -3.52, 0.137, 4.56, 0.2, iron).rotation.z = 0.72;
  }
  bake(shaft);
  for (let j = 0; j < 5; j++)
    rod(
      root,
      [-1 + j * 0.45, -8, -2.82],
      [-1 + j * 0.45, 12, -2.82],
      0.026,
      0x8f918d,
    );
  const beam = light(0, 2.61, -0.49, 0xffd4a1, 3.42, 5),
    cool = light(0, 1.55, -2.37, 0x86d8ff, 0, 5);
  bake(root);
  if (friend) light(-0.43, 1.89, 0.31, 0xffcbaf, 1.56, 3.2);
  const ally = friend ? createAlice(scene) : null;
  const rail = new T.Vector3(-1.36, 1.057, -0.39);
  const smooth = T.MathUtils.smootherstep;
  return {
    spawn: { x: 0.21, z: 0.46, yaw: -0.22, pitch: 0.035 },
    targets: {},
    walls: [],
    length: 2,
    update(t, dt, { ride: r }) {
      const k = smooth(r, 0.82, 5.06),
        slide = 1 - smooth(r, 0, 0.78) + smooth(r, 5.24, 6.09);
      for (const { d, s } of doors) d.position.x = s * slide * 1.08;
      const y = k * Math.sign(from - to) * 14.48;
      shaft.position.y = y % 3.62;
      for (const { floor, m } of panels)
        m.color.setHex(
          floor === Math.round(T.MathUtils.lerp(from, to, k))
            ? 0xff5516
            : 0x1b303b,
        );
      beam.intensity =
        2.7 + 0.21 * sin(r * 22) - (r > 2.5 && r < 2.85 ? 2.47 : 0);
      cool.intensity = 0.28 + 3.22 * Math.pow(Math.abs(cos(y * 0.864)), 7);
      if (ally) {
        ally.root.position.set(-0.88, 0.024, -0.73);
        ally.root.rotation.y =
          0.45 + 0.14 * smooth(r, 0.74, 2.16) - 0.17 * smooth(r, 3.25, 4.72);
        ally.root.rotation.z = 0.017 * sin(r * 4) * sin(k * PI);
        ally.update({
          t,
          dt,
          distance: 1.6,
          speed: 0,
          look: new T.Vector3(
            -0.48 + 0.72 * smooth(r, 0.42, 2.14),
            1.17 + 0.48 * smooth(r, 0.98, 1.96),
            0.46,
          ),
          mode: "limp",
          rail,
          braceWall: 1,
          fold: 0.12 + 0.05 * sin(r * 2.7),
          twist: -0.28 + 0.58 * smooth(r, 2.4, 4.2),
        });
      }
    },
  };
}
