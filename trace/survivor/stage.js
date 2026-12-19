import { snowCover } from "./materials.js";
import * as T from "three";
import { sample } from "./score.js";
import { sidearmModel } from "./grip.js";
import { studio } from "../art.js";
import { loadFloor, blocked } from "../signal/explore.js";
import { spill, steam, vein, ink } from "../signal/deckOrgan.js";
import { navigate } from "./nav.js";
import { furniture } from "./storage.js";
import { depot } from "./depot.js";
import { crate } from "./survival.js";
import { effects, trackGates } from "./events.js";
import { swarm } from "./beasts.js";
import { createAlice } from "./alice.js";
const { sin, cos, PI } = Math;
const iron = 0x344250,
  coal = 0x131a24,
  rust = 0xb03e23,
  white = 0xc7c3ad;
export function fallen(a, x, z, r) {
  const { group, orb, rod, box } = a,
    g = group(a.root, x, 0, z, r);
  a.shadow(g, 0, 0, 0.86, 2.22);
  orb(g, 0, 0.205, -0.21, 0.295, 0.184, 0.431, rust);
  for (let s of [-1, 1]) {
    const end = s < 0 ? 0.13 : 0.34;
    rod(g, [0.123 * s, 0.18, 0.04], [s * end, 0.146, 0.5], 0.14, iron, 0.1);
    rod(
      g,
      [s * end, 0.146, 0.5],
      [s * end + 0.12, 0.09, 0.92],
      0.102,
      iron,
      0.09,
    );
    box(
      g,
      s * end + 0.13,
      0.132,
      0.96,
      0.162,
      0.24,
      0.25,
      coal,
      0.036,
    ).rotation.z = -0.49 * s;
    rod(
      g,
      [0.222 * s, 0.198, -0.452],
      [0.39 * s, 0.095, -0.168],
      0.113,
      rust,
      0.088,
    );
    rod(
      g,
      [0.39 * s, 0.095, -0.168],
      [s * 0.57, 0.09, -0.146 - s * 0.285],
      0.093,
      rust,
      0.071,
    );
    orb(g, s * 0.594, 0.083, -0.142 - s * 0.302, 0.085, 0.077, 0.11, coal);
    rod(g, [s * 0.29, 0.169, -0.351], [s * 0.32, 0.146, -0.311], 0.115, white);
  }
  orb(g, 0, 0.211, -0.663, 0.203, 0.202, 0.21, coal);
  orb(g, -0.048, 0.328, -0.692, 0.174, 0.1, 0.142, 0x566372);
  box(g, 0, 0.379, -0.269, 0.23, 0.028, 0.157, iron);
  for (let i = 0; i < 4; i++)
    vein(
      a,
      g,
      [
        [0.36, 0.06, -0.84],
        [0.24, 0.238, -0.63],
        [0.04, 0.414, -0.54 + i * 0.038],
        [-0.227, 0.196, -0.36 + i * 0.089],
        [-0.44, 0.044, -0.28],
      ],
      0.021,
      ink(a),
    );
  return g;
}
function chopper(a) {
  const { group, orb, rod, box, bake, basic } = a;
  const hull = group(a.scene, 8, 0, 12, -0.04),
    glass = 0x142432;
  hull.name = "polar-rescue-07";
  const stripe = 0xe7ac4c,
    frame = 0x5c7281;
  const insignia = a.paint(512, 256, (c) => {
    c.fillStyle = "#ad3b23";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#f1ead6";
    c.font = "bold 180px Arial";
    c.fillText("07", 260, 195);
    c.fillRect(44, 103, 166, 50);
    c.fillRect(102, 45, 50, 166);
  });
  orb(hull, 0, 1.55, 0, 1.18, 1.13, 2.56, white);
  orb(hull, 0, 1.28, 0.12, 1.19, 0.73, 2.59, rust);
  const canopy = new T.MeshPhongMaterial({
    color: 0x264259,
    specular: 0x98cbdc,
    shininess: 22,
    emissive: 0x06121b,
  });
  orb(hull, 0, 1.81, 1.33, 1.077, 0.796, 1.316, canopy);
  for (let i = 0; i < 8; i++) {
    const rim = (theta) => [
      0,
      1.81 + 0.815 * cos(theta),
      1.33 + 1.336 * sin(theta),
    ];
    rod(hull, rim(0.19 + i * 0.205), rim(0.395 + i * 0.205), 0.033, frame);
  }
  rod(hull, [0, 2.54, 1.32], [0, 1.68, 2.73], 0.056, iron);
  rod(hull, [0, 1.51, -1.14], [0, 2.27, -6.12], 0.669, white, 0.168);
  box(hull, 0, 2.72, -5.83, 0.158, 2.027, 0.59, rust, 0.07).rotation.x = -0.38;
  box(hull, 0, 2.25, -4.89, 2.38, 0.086, 0.53, coal);
  box(hull, 0, 2.53, -0.444, 1.34, 0.66, 2.42, iron, 0.26);
  rod(hull, [0, 2.7, 0], [0, 3.37, 0], 0.114, coal);
  const lamp = basic(0xff4517);
  // Split canopy, chin radar, exhaust fairings and a roof-mounted rescue hoist.
  orb(hull, 0, 0.84, 1.8, 0.34, 0.31, 0.36, iron);
  rod(hull, [0, 1.27, 2.38], [0, 1.95, 2.64], 0.035, frame);
  rod(hull, [0, 2.64, -1.62], [0, 3.31, -2.16], 0.028, white, 0.009);
  for (let i = 0; i < 4; i++)
    rod(
      hull,
      [0, 2.09 + i * 0.017, -4.87 - i * 0.11],
      [0, 2.11 + i * 0.017, -4.98 - i * 0.11],
      0.297 - i * 0.01,
      i % 2 ? rust : white,
      0.285 - i * 0.01,
    );
  for (let s of [-1, 1]) {
    const side = group(hull);
    for (let i = 0; i < 6; i++) {
      const rim = (theta) => [
        0.788 * s,
        1.81 + 0.566 * cos(theta),
        1.33 + 0.94 * sin(theta),
      ];
      rod(side, rim(0.12 + 0.33 * i), rim(0.45 + 0.33 * i), 0.037, white);
    }
    rod(side, [0.75 * s, 1.54, 2.23], [0, 1.49, 2.57], 0.041, iron);
    rod(side, [0.835 * s, 1.36, 2.04], [0.84 * s, 1.36, 2.89], 0.015, frame);
    box(
      side,
      1.014 * s,
      1.91,
      0.956,
      0.092,
      0.843,
      0.794,
      iron,
      0.045,
    ).rotation.z = s * 0.152;
    box(
      side,
      1.063 * s,
      1.93,
      0.974,
      0.088,
      0.683,
      0.646,
      canopy,
      0.042,
    ).rotation.z = s * 0.152;
    box(side, 1.23 * s, 1.86, -0.27, 0.064, 0.94, 1.52, white, 0.03);
    box(side, 1.27 * s, 1.87, -0.27, 0.06, 0.74, 1.36, iron, 0.029);
    box(side, 1.302 * s, 1.87, -0.27, 0.026, 0.64, 1.26, canopy, 0.013);
    box(side, 1.244 * s, 1.32, -0.27, 0.057, 0.17, 1.56, rust);
    box(side, 1.285 * s, 1.34, 0.27, 0.078, 0.067, 0.25, frame, 0.025);
    rod(
      side,
      [s * 0.6, 2.51, 0.71],
      [s * 0.6, 2.51, -1.54],
      0.317,
      white,
      0.262,
    );
    rod(
      side,
      [s * 0.6, 2.51, -1.52],
      [s * 0.6, 2.54, -1.91],
      0.203,
      iron,
      0.183,
    );
    rod(side, [s * 0.6, 2.54, -1.91], [s * 0.6, 2.54, -1.921], 0.143, coal);
    for (let i = 0; i < 8; i++)
      box(side, s * 0.915, 2.56, 0.55 - i * 0.09, 0.03, 0.257, 0.038, coal);
    box(side, s * 1.175, 2.326, -0.27, 0.14, 0.064, 1.98, frame);
    box(side, s * 1.23, 1.98, -1.42, 0.093, 0.65, 0.6, white, 0.039);
    box(side, s * 1.29, 1.98, -1.42, 0.035, 0.48, 0.44, glass);
    box(side, s * 1.248, 1.22, -1.34, 0.067, 0.68, 0.57, rust);
    a.quad(side, 1.287 * s, 1.25, -1.34, 0.535, 0.268, insignia, (s * PI) / 2);
    rod(side, [1.34 * s, 0.45, -1.15], [1.34 * s, 0.45, 0.56], 0.044, frame);
    for (const z of [-1, 0.5])
      rod(side, [1.34 * s, 0.45, z], [0.83 * s, 0.85, z], 0.042, iron);
    for (const z of [-1.12, 0.58])
      box(side, s * 1.202, 1.56, z, 0.086, 1.63, 0.036, stripe);
    for (let i = 0; i < 8; i++)
      box(
        side,
        s * 1.331,
        1.12,
        -0.98 + 0.2 * i,
        0.016,
        0.105,
        0.093,
        stripe,
      ).rotation.x = 0.38;
    orb(
      side,
      s * 1.16,
      2.33,
      -0.94,
      0.075,
      0.061,
      0.084,
      basic(s < 0 ? 0xff3d1d : 0x50edce),
    );
    for (let z of [-1, 1])
      rod(hull, [0.51 * s, 1, z], [0.941 * s, 0.124, z], 0.061, iron);
    rod(hull, [s * 0.941, 0.124, -1.83], [s * 0.941, 0.124, 1.87], 0.081, iron);
    rod(hull, [s * 0.941, 0.124, 1.87], [s * 0.941, 0.31, 2.24], 0.081, iron);
    box(hull, 1.156 * s, 1.49, -0.266, 0.099, 1.68, 1.71, coal, 0.04);
    box(hull, 1.266 * s, 1.12, -0.266, 0.119, 0.12, 1.7, iron);
    box(hull, 1.233 * s, 1.63, -1.25, 0.042, 0.76, 0.67, rust);
    orb(hull, s * 0.89, 2.29, -0.78, 0.14, 0.14, 0.14, lamp);
  }
  box(hull, -1.08, 2.55, -0.26, 0.78, 0.26, 0.38, iron, 0.058);
  rod(hull, [-1.42, 2.52, -0.26], [-1.42, 2.21, -0.26], 0.03, stripe);
  orb(hull, -1.42, 2.2, -0.26, 0.071, 0.11, 0.07, coal);
  for (const s of [-1, 1]) {
    rod(hull, [s * 0.13, 2.82, -0.26], [s * 0.44, 3.23, 0.1], 0.031, frame);
    rod(hull, [0, 3.16, 0], [s * 0.54, 3.32, 0], 0.06, frame);
  }
  a.cyl(hull, 0, 3.32, 0, 0.395, 0.15, iron, 0.27);
  orb(hull, 0, 0.942, 2.2, 0.165, 0.141, 0.148, basic(0xfff3d3));
  bake(hull);
  const rotor = group(hull, 0, 3.31, 0),
    tail = group(hull, -0.23, 2.72, -5.83);
  for (let j = 0; j < 4; j++)
    box(
      group(rotor, 0, 0, 0, (j * PI) / 2),
      2.77,
      0,
      0,
      5.54,
      0.036,
      0.237,
      coal,
    );
  for (let j = 0; j < 4; j++) {
    const blade = group(rotor, 0, 0, 0, (j * PI) / 2);
    box(blade, 5.36, 0.007, 0, 0.36, 0.046, 0.255, stripe);
    box(blade, 0.79, 0.016, 0, 1.16, 0.093, 0.14, frame);
    if (j < 2)
      box(tail, 0, 0, 0, 0.07, 0.131, 2.04, coal).rotation.x = (j * PI) / 2;
  }
  orb(tail, 0, 0, 0, 0.137, 0.157, 0.157, stripe);
  bake(tail);
  bake(rotor);
  const disc = a.mesh(
    hull,
    new T.RingGeometry(1, 5.5, 64),
    0,
    3.31,
    0,
    basic(0x9caec2, {
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.048,
      depthWrite: false,
    }),
  );
  disc.rotation.x = PI / 2;
  const pool = a.tile(
    a.scene,
    8,
    14.4,
    4.7,
    6.8,
    a.glow(0xffe6b5, 0.53),
    0,
    0.037,
  );
  const shadow = a.shadow(a.scene, 8, 12, 4.1, 6.26, 0.027);
  shadow.material = shadow.material.clone();
  const wash = new T.BufferGeometry();
  const dust = new T.BufferAttribute(new Float32Array(3 * 860), 3);
  const speeds = Float32Array.from(
    { length: dust.count },
    () => 0.48 + Math.random() * 0.54,
  );
  wash.setAttribute("position", dust);
  const powder = new T.Points(
    wash,
    new T.PointsMaterial({
      color: 0xc9dce9,
      size: 0.115,
      map: pool.material.map,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    }),
  );
  powder.frustumCulled = false;
  powder.position.set(8, 0, 12);
  a.scene.add(powder);
  return (t, left, source, depart = 0) => {
    hull.visible = shadow.visible = left <= 9;
    pool.visible = powder.visible = left < 5;
    if (!hull.visible) {
      source.gain = 0;
      return;
    }
    const f = Math.max(0, left / 9);
    const u = Math.max(0, (depart - 0.55) / 4.25);
    const height = 15 * f * f + 7.6 * u * u;
    hull.position.set(
      8 + f * 8 - 1.8 * u * u,
      height + 0.014 + 0.033 * sin(t * 4) * Math.min(1, height),
      12 + f * 11 + 6.9 * u * u * u,
    );
    hull.rotation.x = 0.114 * u;
    hull.rotation.y = -0.04 - 0.37 * u * u;
    pool.material.opacity = 0.53 / (1 + 0.4 * height);
    pool.position.z = 14.4 + 5 * u * u * u;
    if (powder.visible) {
      powder.material.opacity = 0.86 / (1 + 0.34 * height);
      for (let i = 0; i < dust.count; i++) {
        const k = (i * 0.618 + t * speeds[i]) % 1;
        const a = i * 2.4 + 0.84 * k,
          radius = 1.3 + 6.6 * k;
        dust.setXYZ(
          i,
          cos(a) * radius,
          0.05 + sin(k * PI) * (0.24 + 0.089 * (i % 13)),
          sin(a) * radius,
        );
      }
      dust.needsUpdate = true;
    }
    source.x = hull.position.x;
    source.y = hull.position.y + 3.31;
    source.z = hull.position.z;
    source.gain = 0.59 * (1 - T.MathUtils.smoothstep(left, 8, 11));
    hull.rotation.z = 0.007 * cos(t * 3) + f * 0.1 + 0.103 * u;
    rotor.rotation.y = t * 29;
    tail.rotation.x = t * 31;
    lamp.color.setHex(sin(t * 9) > 0.55 ? 0xff6235 : 0x4c1006);
    shadow.material.opacity = 0.93 / (1 + height * 0.48);
    return hull.position;
  };
}
export const sidearm = { x: 0.31, z: -2.53, y: 0.076 };
function surface(a, w) {
  const prop = a.group(w.scene, sidearm.x, sidearm.y, sidearm.z, -0.46);
  const lamp = a.light(sidearm.x, 0.64, sidearm.z, 0xffd095, 1.3, 1.82);
  const ring = new T.Mesh(
    new T.RingGeometry(0.265, 0.272, 48),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      color: 0xffe6aa,
    }),
  );
  ring.rotation.x = -PI / 2;
  ring.position.y = -0.018;
  prop.add(ring);
  w.sidearmLoading = sidearmModel().then((model) => {
    const gun = model.clone();
    gun.rotation.x = PI / 2;
    gun.scale.setScalar(1.58);
    gun.position.sub(
      new T.Box3().setFromObject(gun).getCenter(new T.Vector3()),
    );
    prop.add(gun);
    w.sidearmReady = true;
  });
  a.ticks.push((t, g) => {
    prop.visible = g.s.phase === "wake";
    const pulse = 0.5 + 0.5 * sin(t * 3);
    const u = prop.visible ? g.hold || 0 : 0;
    prop.position.y = sidearm.y + 0.32 * u * u;
    prop.rotation.z = 0.27 * u;
    ring.visible = u < 0.06;
    ring.material.opacity = 0.19 + 0.26 * pulse;
    lamp.intensity = prop.visible ? 1.18 + 0.28 * pulse : 0;
  });
  const { box, orb, group, rod, basic, rand, root } = a;
  const glow = basic(0xffcd7c);
  for (let i = 0; i < 95; i++) {
    const s = i % 2 === 0 ? 1 : -1,
      z = 21 + rand() * 31;
    orb(
      root,
      s * (3.5 + rand() * 13),
      -0.37,
      z,
      1 + rand() * 4,
      0.46 + rand() * 1.15,
      1 + rand() * 4,
      0x93afc9,
    );
  }
  const sled = group(root, 1.43, 0.68, 35, 0.51);
  sled.rotation.z = -1.244;
  box(sled, 0, 0, 0, 1.12, 0.79, 2.61, rust, 0.18);
  box(sled, 0, 0.46, 0.48, 0.96, 0.21, 1.22, coal, 0.07);
  for (let s of [-1, 1]) {
    rod(sled, [s * 0.45, 0, 0], [s * 0.62, -0.64, -0.9], 0.074, iron);
    box(sled, s * 0.62, -0.66, -0.6, 0.2, 0.091, 2.44, iron);
    box(sled, s * 0.32, 0.147, 1.271, 0.22, 0.19, 0.1, glow);
  }
  a.light(1, 1, 36.7, 0xffbe73, 4, 6);
  fallen(a, -0.62, 31.3, 2.1);
  fallen(a, -2.38, -3.35, 0.14);
  for (const [x, z] of [
    [-1.47, 31],
    [0.8, 2.9],
    [-1.46, -3.14],
    [7, -6.67],
  ])
    spill(a, root, x, z, 0.76, 0.39);
  for (let i = 0; i < 40; i++)
    box(
      root,
      0.23 * sin(i * 0.73) + (i % 2 ? 0.15 : -0.15),
      0.009,
      19 + 0.61 * i,
      0.164,
      0.013,
      0.32,
      0x6c8397,
    ).rotation.y = 0.2 * sin(i);
  snowCover(a);
  const rows = [];
  for (const [x, z] of [
    [3.64, 8.44],
    [3.64, 15.36],
  ]) {
    box(root, x, 0.63, z, 0.45, 1.32, 0.5, iron, 0.04);
    const led = a.basic(0x56372a).clone();
    rows.push(led);
    box(root, x, 1.184, z, 0.48, 0.24, 0.56, led);
    a.shadow(root, x, z, 1.45, 1.39);
    for (let i = 0; i < 6; i++) {
      const px = 4.2 + i * 1.52,
        pz = z < 12 ? 7.47 : 16.53;
      a.cyl(root, px, 0.036, pz, 0.154, 0.082, iron);
      a.cyl(root, px, 0.098, pz, 0.093, 0.055, led);
    }
    box(root, x, 1.45, z, 0.25, 0.15, 0.29, white);
  }
  const pads = [
    a.light(3.64, 1.64, 8.44, 0xffce85, 0, 9),
    a.light(3.64, 1.64, 15.36, 0xffce85, 0, 9),
  ];
  const copter = chopper(a);
  const rotorVoice = { kind: "rotor", x: 8, z: 12, y: 3.4, range: 45, gain: 0 };
  w.sources.push(rotorVoice);
  a.ticks.push((t, g) => {
    rows.forEach((led, i) =>
      led.color.setHex(
        g.s.lamps > i
          ? sin(4 * t + i) > -0.64
            ? 0xffde96
            : 0xe98e35
          : 0x573129,
      ),
    );
    pads[0].intensity = g.s.lamps > 0 ? 8 : 0;
    pads[1].intensity = g.s.lamps > 1 ? 10 : 0;
    copter(t, g.s.lamps === 2 ? g.left : 100, rotorVoice);
    // Keep the port-side door and the player's route to the winch clear.
    const landed = g.s.lamps === 2 && g.left <= 0.65;
    if (landed !== !!w.landed) {
      w.landed = landed;
      w.apron ??= w.walls;
      w.walls = landed
        ? [
            ...w.apron,
            [6.68, 10.03, 9.32, 14.18],
            [7.1, 14.17, 8.86, 14.7],
            [7.35, 8.06, 8.76, 10.05],
            [7.72, 5.92, 8.58, 8.07],
          ]
        : w.apron;
      w.nav = navigate(w);
      g.navAt = 0;
      g.flow = null;
      g.route = null;
      if (landed)
        for (const obj of [g.p, g.ally, ...g.mobs]) {
          if (
            !obj ||
            obj.x < 6.4 ||
            obj.x > 9.6 ||
            obj.z < 5.6 ||
            obj.z > 15 ||
            w.free(obj.x, obj.z)
          )
            continue;
          Object.assign(obj, w.nav.point(obj));
        }
    }
  });
  const flakes = new Float32Array(1500 * 3);
  for (let i = 0; i < flakes.length; i++) flakes[i] = rand() * 23 - 11.5;
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(flakes, 3));
  const snow = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xdaeafa,
      size: 0.035,
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
      map: a.glow(0xffffff).map,
    }),
  );
  a.scene.add(snow);
  function snowfall(t, dt, p) {
    snow.position.set(p.x, 1 + (p.y || 0), p.z);
    snow.visible = p.z > 2;
    if (!snow.visible) return;
    for (let i = 0; i < flakes.length; i += 3) {
      flakes[i] += dt * (2.36 + sin(t + i));
      flakes[i + 1] -= dt * (1 + (i % 5) * 0.22);
      if (flakes[i] > 11.5) flakes[i] -= 23;
      if (flakes[i + 1] < -2) flakes[i + 1] += 13;
    }
    geo.attributes.position.needsUpdate = true;
  }
  a.ticks.push((t, g, dt) => snowfall(t, dt, g.p));
  w.depart = (g, seconds, dt) => {
    const pos = copter(g.t, 0, rotorVoice, seconds);
    const u = seconds / 4.8,
      cam = g.camera;
    if (w.actor) w.actor.root.visible = false;
    w.spark.intensity = 0;
    rows.forEach((m) => m.color.setHex(0xffcd74));
    pads[0].intensity = 17;
    pads[1].intensity = 23;
    snowfall(g.t, dt, pos);
    cam.position.set(-0.65 - 3.1 * u, 2.61 + 1.62 * u, 19.1 - 7.5 * u);
    cam.lookAt(pos.x, pos.y + 1.65 - 0.55 * u, pos.z - 1.08);
    cam.fov = 39 + 6 * u;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    w.lights(cam, g.t, { flash: false }, null);
    w.spot.position.set(pos.x - 5, pos.y + 6, pos.z + 4);
    w.spot.target.position.copy(pos);
    w.spot.intensity = 105;
    w.spot.angle = 0.74;
    w.spot.castShadow = false;
  };
}
export const captive = { x: -6.2, z: -20.5 };
export function build(s) {
  const w = loadFloor(s.floor, null, false, s.floor === -4 ? depot : null);
  w.maxZ = 47.5;
  w.free = (x, z) => !blocked(w, x, z, 0.195);
  const a = studio(w.scene);
  a.scene = w.scene;
  const { root, box, group, rand } = a;
  const materials = new Set();
  w.scene.traverse((o) => {
    if (o.isLight && o !== w.spot)
      o.intensity *= o.isPointLight ? 0.18 : s.floor === 1 ? 0.41 : 0.205;
    if (o.material?.isMeshBasicMaterial && !materials.has(o.material)) {
      materials.add(o.material);
      o.material.color.multiplyScalar(o.material.fog ? 0.365 : 0.17);
    }
  });
  w.scene.fog = new T.FogExp2(0x16202b, s.floor === 1 ? 0.028 : 0.045);
  w.sources = (
    {
      1: [
        ["wind", 0, 1.3, 36, 21, 0.29],
        ["wind", 1, 2.1, 19, 17, 0.32],
        ["engine", 0, 1.6, -7.85, 10, 0.21, 1.43],
        ["wind", 0.1, 2, 6, 12, 0.29],
        ["wind", 9, 2, 15, 12, 0.31],
      ],
      [-1]: [
        ["fire", 7.87, 0.6, -7.9, 7, 0.74],
        ["engine", 11.6, 1.8, -5.5, 12, 0.68],
        ["engine", 10, 1.4, -20, 7, 0.28, 0.73],
      ],
      [-4]: [
        ["fire", -6.1, 0.7, -23.1, 8, 0.78],
        ["wind", 0, -1, -29.4, 9, 0.72],
        ["engine", 0.8, 2, -10, 11, 0.22, 0.93],
        ["steam", -10, 0.9, -45, 8, 0.35],
      ],
      [-3]: [
        ["wind", 0, 2, -10, 21, 0.29],
        ["engine", 11.6, 2, -5.5, 8, 0.48, 0.83],
      ],
      [-2]: [["engine", -6, 2, -6, 9, 0.39, 1.4]],
      2: [
        ["wind", 2.5, 2, -9, 12, 0.33],
        ["engine", 10, 2, -20, 11, 0.26, 1.28],
      ],
    }[s.floor] || []
  ).map(([kind, x, y, z, range, gain, rate]) => ({
    kind,
    x,
    y,
    z,
    range,
    gain,
    rate,
  }));
  if (w.emitters) w.sources.push(...w.emitters);
  w.cases = furniture(a, w);
  if ([1, -3].includes(w.floor)) crate(a, w);
  if (s.floor === 1) surface(a, w);
  else {
    if (w.floor !== -4) fallen(a, 1.97, -12.74, 0.27);
    for (let i = 0; i < 4; i++)
      spill(
        a,
        root,
        (i % 2 ? 1 : -1) * (1.85 + rand()),
        -4 - i * 6.25,
        0.87,
        0.46,
      );
  }
  for (let i = 0; i < 52; i++) {
    const x = (rand() - 0.5) * 5,
      z = s.floor === 1 ? rand() * 11 - 7 : -rand() * 26;
    box(
      root,
      x,
      0.026,
      z,
      0.04 + rand() * 0.13,
      0.04 + rand() * 0.086,
      0.09 + rand() * 0.53,
      i % 3 ? iron : white,
    ).rotation.y = rand() * 6;
  }
  if (s.floor === -2) {
    const { x, z } = captive;
    const girder = group(w.scene, x + 0.63, 0.385, z, PI / 2);
    girder.name = "isolation-girder";
    for (let j of [-1, 1])
      box(girder, 0, 0.117 * j, 0, 2.42, 0.047, 0.158, iron);
    box(girder, 0, 0, 0, 2.4, 0.19, 0.063, rust);
    for (let i = -6; i <= 6; i++)
      a.orb(girder, i * 0.18, 0.023, 0.032, 0.014, 0.014, 0.011, iron);
    // Broken masonry supports the far end as Max levers up the near flange.
    for (let i = 0; i < 3; i++)
      box(
        root,
        x + 0.62,
        0.04 + i * 0.074,
        z + 1.08,
        0.46 - i * 0.053,
        0.081,
        0.43 - i * 0.04,
        0x41494b,
      ).rotation.y = 0.17 * i;
    a.bake(girder);
    a.ticks.push((t, g) => {
      const launched = g.s.abandoned
        ? T.MathUtils.smootherstep(g.s.pursuit || 0, 4.4, 5.09)
        : 0;
      const up =
        g.s.friend || g.s.phase === "arm" ? 1 : launched || g.lifting || 0;
      girder.visible = !(
        g.s.phase === "rescue" &&
        !g.alternate &&
        g.hold > 0.097 &&
        g.hold < 0.96
      );
      const roll = launched || T.MathUtils.smootherstep(up, 0.76, 1);
      girder.position.set(
        x + 0.63 + roll * 1.22 + launched * 1.1,
        0.38 - 0.22 * roll + sin(up * PI) * (launched ? 2.16 : 0.79),
        z,
      );
      girder.rotation.z =
        0.04 * (1 - roll) + 0.58 * sin(PI * up) + launched * PI;
    });
    a.light(x + 0.85, 2.44, z, 0xff9651, 5, 5);
  }
  if (s.floor === -2 || s.floor === 1) {
    const sign = a.paint(
      1024,
      384,
      (c, W, H) => {
        c.fillStyle = "#291a1b";
        c.fillRect(0, 0, W, H);
        c.textAlign = "center";
        c.fillStyle = "#ff946d";
        c.font = "bold 140px Arial";
        c.fillText("КАРАНТИН", 512, 148);
        c.fillStyle = "#ffe4ba";
        c.font = "bold 64px Arial";
        c.fillText("НЕ ВЫВОЗИТЬ НОСИТЕЛЕЙ", 512, 253);
        c.fillText("В НАСЕЛЁННЫЕ ЗОНЫ", 512, 335);
      },
      true,
    );
    if (s.floor === 1) {
      // Low, free-standing warning below the existing nameplates.
      const notice = a.group(root, -3.88, 0.89, 0.53);
      for (const x of [-1.17, 1.17])
        box(notice, x, -0.31, 0, 0.066, 1.18, 0.08, iron);
      box(notice, 0, 0, 0.063, 2.95, 1.125, 0.074, coal);
      a.quad(notice, 0, 0, 0.108, 2.83, 1.058, sign);
      w.walls.push([-5.34, 0.28, -2.41, 0.63]);
    } else a.quad(root, -2.795, 1.98, -10.57, 2.45, 0.92, sign, PI / 2);
  }
  w.nav = navigate(w);
  const alarm = a.light(0, 2.47, s.floor === 1 ? -0.64 : -9, 0xff1804, 0, 10);
  w.spark = a.light(0, 0, 0, 0x9cddff, 0, 6);
  a.bake(root);
  effects(w, a, fallen);
  // A single shadow map follows the flashlight. Decals and luminous surfaces skip it.
  w.spot.castShadow = true;
  w.spot.shadow.mapSize.set(
    w.floor === 1 ? 512 : 640,
    w.floor === 1 ? 512 : 640,
  );
  w.spot.shadow.autoUpdate = false;
  const oldEye = new T.Vector3(1e3, 0, 0),
    oldLook = new T.Vector3(),
    look = new T.Vector3();
  let shadowAt = 0;

  w.shadowFrame = (camera, t, active) => {
    w.spot.shadow.autoUpdate = false;
    if (!active) {
      shadowAt = 0;
      return;
    }
    camera.getWorldDirection(look);
    if (
      t >= shadowAt ||
      (!w.galleryShot &&
        t >= shadowAt - 0.061 &&
        (oldEye.distanceToSquared(camera.position) > 0.0025 ||
          oldLook.dot(look) < 0.9999))
    ) {
      oldEye.copy(camera.position);
      oldLook.copy(look);
      shadowAt = t + (w.galleryShot ? 0.115 : w.dynamicShadow ? 0.041 : 0.077);
      w.spot.shadow.needsUpdate = true;
    }
  };
  w.spot.shadow.camera.near = 0.16;
  w.spot.shadow.bias = -0.00026;
  w.spot.shadow.normalBias = 0.024;
  w.spot.shadow.radius = 1.65;
  w.spot.distance = 17;
  w.spot.penumbra = 0.76;
  // A single seamless, low-contrast patina texture. UVs are projected once per floor.
  const patina = a.paint(256, 256, (c, W, H) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 8700; i++) {
      c.fillStyle = i % 3 ? "#1d263510" : "#5746381b";
      c.fillRect(
        a.rand() * W,
        a.rand() * H,
        1 + a.rand() * 2,
        i % 31 === 0 ? 11 : 1 + a.rand() * 2,
      );
    }
    for (let j = 0; j < 37; j++) {
      c.save();
      c.translate(a.rand() * W, a.rand() * H);
      c.rotate(a.rand() * 2.7);
      c.fillStyle = "#0c141a26";
      c.fillRect(0, 0, 0.9, 2 + a.rand() * 16);
      c.restore();
    }
  }).map;
  patina.wrapS = patina.wrapT = T.RepeatWrapping;
  w.scene.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.isMeshBasicMaterial)
      return;
    o.receiveShadow = true;
    o.castShadow = true;
    // Static vertex shading, baked once into the merged geometry.
    const pos = o.geometry.attributes.position,
      col = o.geometry.attributes.color;
    if (
      !col ||
      !o.userData.baked ||
      pos.count < 500 ||
      o.geometry.userData.shaded
    )
      return;
    o.geometry.userData.shaded = true;
    const uv = o.geometry.attributes.uv,
      n = o.geometry.attributes.normal;
    if (uv && n && !o.material.map) o.material.map = patina;
    for (let j = 0; j < pos.count; j++) {
      if (uv && n) {
        const x = Math.abs(n.getX(j)) > 0.65 ? pos.getZ(j) : pos.getX(j);
        const y = Math.abs(n.getY(j)) > 0.65 ? pos.getZ(j) : pos.getY(j);
        uv.setXY(j, x * 0.54, y * 0.54);
      }
      const k = 0.72 + 0.28 * Math.min(1, Math.max(0, pos.getY(j) * 1.75));
      col.setXYZ(j, k * col.getX(j), k * col.getY(j), k * col.getZ(j));
    }
  });
  w.pool = swarm(w);
  if (
    s.friend ||
    s.floor === -2 ||
    (s.floor === 1 &&
      s.phase !== "wake" &&
      s.phase !== "down" &&
      s.phase !== "radio")
  )
    w.actor = createAlice(w.scene);
  if (w.actor)
    w.actor.root.traverse((o) => {
      if (o.isMesh && !o.material.transparent) o.castShadow = true;
    });
  const state = {
    power: true,
    radioDoor: true,
    labDoor: true,
    back: false,
    mode: "manual",
    override: false,
    done: [],
  };
  // Keep the shader light count fixed across the gallery and the machine rooms.
  // Lights outside the current section cannot illuminate the nearby floor.
  const localLights =
    w.floor === -4
      ? w.scene.children.filter(
          (l) => l.isPointLight && l !== w.spark && l !== alarm,
        )
      : [];
  let lastZone = Infinity;
  w.tick = (g, dt) => {
    w.dynamicShadow = !!(g.hold || g.mobs.some((m) => m.awake && m.hp > 0));
    if (localLights.length && Math.abs(g.p.z - lastZone) > 1.5) {
      lastZone = g.p.z;
      localLights.sort(
        (a, b) =>
          Math.abs(a.position.z - lastZone) - Math.abs(b.position.z - lastZone),
      );
      localLights.forEach((l, i) => (l.visible = i < 6));
    }

    if (w.floor === -4) {
      trackGates(w, g, state);
      w.galleryShot = !!g.focus && w.tow !== undefined;
    }
    state.observer = g.p;
    state.done = g.s.completed ?? [];
    state.progress = {
      [g.s.phase]: g.hold,
      wounds: g.s.wounds || 0,
      at: w.burstAt,
      impact: w.impactLocal,
    };
    if (w.floor === -3) {
      const ids = ["drill", "winch", "cavern", "recorder"];
      state.done = ids.slice(
        0,
        Math.max(
          0,
          ["drill", "drain", "core", "haul", "upMine"].indexOf(g.s.phase),
        ),
      );
    }
    const action = {
      pump: "drive",
      pipes: "jack",
      turbine: "engine",
      start: "engine",
      barricade: "drive",
      handle: "rack",
      bridge: "jack",
      drill: "drill",
      drain: "drive",
      core: "jack",
      haul: "gate",
      bleed: "jack",
      lab: "gate",
      escape: "drive",
      rescue: "drive",
      office: "rack",
    }[g.s.phase];
    if (
      action &&
      !g.alternate &&
      g.hold > 0.035 &&
      w.lastAction !== g.s.phase
    ) {
      sample(action, action === "drill" ? 0.13 : 0.245, 1);
      w.lastAction = g.s.phase;
    } else if (!g.hold) w.lastAction = null;
    w.spot.castShadow = true;

    state.override = g.s.power;
    w.update(g.t, dt, state, null, true);
    alarm.intensity = (g.s.power ? 1.5 : 16) * (1 + 0.94 * sin(5 * g.t));
    for (const fn of a.ticks) fn(g.t, g, dt);
  };
  w.update(0, 0, state, null, true);
  return w;
}
