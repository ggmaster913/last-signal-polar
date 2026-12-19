import * as T from "three";
import { studio } from "../art.js";
import { polar } from "./polar.js";

export function station(scene) {
  const a = studio(scene);
  polar(scene, a);
  const {
    box,
    group,
    root,
    wall,
    paint,
    basic,
    quad,
    tile,
    rod,
    cyl,
    orb,
    rand,
    light,
    glow,
  } = a;
  const coal = 0x172635,
    steel = 0x40556a,
    gray = 0x8497a0,
    white = 0xdfe3d8,
    red = 0xc94315,
    amber = basic(0xffb14b),
    ice = basic(0x9afcff),
    pale = basic(0xfff3cf),
    ruby = basic(0xff3a18);
  const doors = {},
    targets = {};
  const fill = new T.DirectionalLight(0xfff1ce, 0.53);
  fill.position.set(-5, 5, 9);
  scene.add(fill);
  const sign = (
    g,
    x,
    y,
    z,
    w,
    h,
    text,
    color = "#f6f4e8",
    bg = "#152134",
    rot = 0,
    lit = false,
  ) => {
    let mat = paint(
      1024,
      Math.ceil((1024 * h) / w),
      (c, u, v) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, u, v);
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.fillStyle = color;
        c.font = "900 " + Math.floor(v * 0.76) + "px Arial, sans-serif";
        c.fillText(text, u / 2, v * 0.53, u * 0.93);
      },
      lit,
    );
    return quad(g, x, y, z, w, h, mat, rot);
  };
  const lamp = (g, x, y, z, s, col) => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glow(col).map,
        color: col,
        blending: T.AdditiveBlending,
        opacity: 0.64,
        depthWrite: false,
        transparent: true,
      }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(s);
    g.add(sprite);
    return sprite;
  };
  function mark(id, x, y, z, label) {
    const bulb = lamp(scene, x, y, z, 1.4, 0xffb446);
    const dot = new T.Mesh(new T.OctahedronGeometry(0.046), basic(0xffedb1));
    dot.position.set(x, y, z);
    scene.add(dot);
    targets[id] = { x, y, z, label, bulb, dot };
  }
  function gap(id, x, z, angle, title) {
    const frame = group(root, x, 0, z, angle);
    for (const s of [-1, 1]) {
      box(frame, 1.39 * s, 1.56, 0, 0.3, 3.12, 0.58, coal);
      box(frame, 1.31 * s, 1.55, 0, 0.09, 3.07, 0.604, red);
      box(frame, 1.41 * s, 1.55, 0, 0.036, 2.86, 0.61, gray);
      box(frame, 1.385 * s, 0.31, 0, 0.34, 0.62, 0.65, steel);
    }
    box(frame, 0, 3.1, 0, 3.1, 0.25, 0.6, coal);
    box(frame, 0, 0.018, 0, 2.68, 0.045, 0.67, steel);
    const led = basic(0xff541f);
    box(frame, 0, 2.948, 0, 2.5, 0.049, 0.63, led);
    for (const side of [-1, 1])
      sign(
        frame,
        0,
        3.32,
        0.31 * side,
        2.9,
        0.39,
        title,
        "#f8faf0",
        "#192835",
        side < 0 ? Math.PI : 0,
        true,
      );
    const leaf = group(scene, x, 0, z, angle);
    box(leaf, 0, 1.49, 0, 2.58, 3, 0.16, steel);
    for (const s of [-1, 1]) {
      box(leaf, 0, 1.49, 0.084 * s, 2.22, 2.66, 0.025, gray);
      box(leaf, 0, 1.45, 0.104 * s, 2.13, 2.48, 0.029, coal);
      for (let i = 0; i < 6; i++)
        box(leaf, 0, 0.44 + i * 0.406, 0.13 * s, 2.09, 0.39, 0.064, steel);
      box(leaf, 0, 1.68, 0.17 * s, 1.19, 0.48, 0.044, coal);
      box(leaf, 0, 1.68, 0.2 * s, 1.02, 0.31, 0.013, 0x0c202e);
      for (let i = -5; i <= 5; i++)
        box(
          leaf,
          i * 0.176,
          0.386,
          0.17 * s,
          0.082,
          0.235,
          0.02,
          0xf79027,
        ).rotation.z = -0.53;
    }
    a.bake(leaf);
    doors[id] = { leaf, led, x, z, side: !!angle, open: 0 };
  }
  // The same coordinates define walkable space and the openings in every wall.
  function facade(parent, x, z, len, angle, external = false) {
    const g = group(parent, x, 0, z, angle),
      n = Math.ceil(len / 0.96),
      u = len / n;
    wall(x, z, angle % Math.PI ? 0.32 : len, angle % Math.PI ? len : 0.32);
    box(g, 0, 2, 0, len, 4, 0.3, coal);
    for (let i = 0; i < n; i++) {
      const xx = -len / 2 + u * (i + 0.5);
      for (const s of [-1, 1]) {
        const outside = external && s === 1;
        box(g, xx, 2, 0.16 * s, u - 0.023, 3.9, 0.05, outside ? red : 0x627683);
        box(g, xx, 0.61, 0.19 * s, u - 0.016, 0.86, 0.045, coal);
        box(
          g,
          xx,
          1.18,
          0.198 * s,
          u - 0.017,
          0.093,
          0.05,
          outside ? white : red,
        );
        box(g, xx, 3.64, 0.19 * s, u - 0.018, 0.59, 0.07, steel);
        box(
          g,
          xx - u * 0.45,
          2,
          0.204 * s,
          0.021,
          3.3,
          0.043,
          outside ? 0x792718 : steel,
        );
        if (outside)
          for (let j = 0; j < 4; j++)
            box(
              g,
              xx + u * (j - 1) * 0.2,
              2,
              0.19,
              0.04,
              3.14,
              0.056,
              0xb23a18,
            );
      }
    }
    if (external) {
      box(g, 0, 3.96, 0.18, len, 0.18, 0.62, coal);
      box(g, 0, 4.08, 0.21, len, 0.116, 0.73, 0xbed6e4);
      for (let i = 0; i < len * 4; i++) {
        let h = 0.054 + rand() ** 3 * 0.55;
        cyl(
          g,
          (rand() - 0.5) * len,
          4 - h * 0.5,
          0.51,
          0.006,
          h,
          0x94b5c5,
          0.05,
          6,
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const r = s > 0 ? 0 : Math.PI,
      z = s > 0 ? 0 : -10;
    for (const side of [-1, 1]) facade(root, side * 3.64, z, 4.72, r, true);
    gap(
      s > 0 ? "front" : "back",
      0,
      z,
      0,
      s > 0 ? "01   /   ВХОД" : "04   /   ПЕРЕХОД",
    );
    for (const k of [-1, 1])
      facade(root, s * 6, -5 + k * 3.15, 3.7, (s * Math.PI) / 2);
    gap(
      s > 0 ? "radio" : "lab",
      s * 6,
      -5,
      Math.PI / 2,
      s > 0 ? "03   /   РАДИОРУБКА" : "02   /   ЛАБОРАТОРИЯ",
    );
    facade(root, s * 14, -5, 10, (s * Math.PI) / 2, true);
    facade(root, s * 10, 0, 8, 0, true);
    facade(root, s * 10, -10, 8, Math.PI, true);
    for (let i = 0; i < 3; i++) {
      const x = (7.51 + i * 2.47) * s;
      box(root, x, 2.13, 0.255, 1.98, 1.46, 0.19, coal);
      box(
        root,
        x,
        2.14,
        0.36,
        1.79,
        1.23,
        0.04,
        basic(i === 2 ? 0x1d4863 : 0xffb360),
      );
      for (let j = 0; j < 7; j++)
        box(root, x, 1.65 + 0.16 * j, 0.393, 1.82, 0.061, 0.039, steel);
      box(root, x, 1.39, 0.37, 2.08, 0.09, 0.34, white);
      box(root, x, 2.14, 0.428, 0.08, 1.29, 0.06, coal);
      if (i !== 2) lamp(root, x, 2.16, 0.65, 3.3, 0xfb733c);
    }
    for (let i = 0; i < 3; i++)
      rod(
        root,
        [s * 5.9, 4.27 + i * 0.2, -0.5],
        [s * 13.45, 4.27 + i * 0.2, -0.5],
        0.086,
        i === 2 ? red : steel,
      );
    for (let j = 0; j < 4; j++) {
      box(root, s * (6.54 + j * 2.25), 4.34, -0.5, 0.07, 0.78, 0.48, coal);
    }
    for (let i = 0; i < 4; i++)
      cyl(root, s * (2.2 + i * 0.16), 4.82, -6, 0.033, 1.54 + i * 0.41, steel);
  }
  box(root, 0, 4.02, -5, 28.4, 0.18, 10.3, 0xcbdde5);
  box(root, 0, 3.9, -5, 28, 0.12, 9.95, coal);
  for (const x of [-6, 6]) box(root, x, 3.67, -5, 0.48, 0.53, 10, steel);
  box(root, 0, 3.65, -0.13, 3.46, 0.94, 0.74, steel);
  box(root, 0, 3.71, 0.6, 4.56, 0.2, 2.6, coal);
  box(root, 0, 3.84, 0.6, 4.62, 0.12, 2.68, white);
  box(root, 0, 3.59, 1.69, 3.72, 0.083, 0.115, pale);
  lamp(root, 0, 3.42, 1.69, 3, 0xff9f4f);
  sign(root, -3.89, 2.5, 0.26, 3.32, 0.93, "ПОЛЮС", "#fbf1d2", "#9b2f13");
  sign(
    root,
    -3.89,
    1.76,
    0.26,
    3.32,
    0.4,
    "ПОЛЯРНАЯ СТАНЦИЯ",
    "#f7e7cb",
    "#172635",
  );
  sign(root, 4.18, 2.2, 0.264, 2.7, 1.95, "07", "#ffeecc", "#ab3815");
  const panel = group(root, 1.971, 1.39, 0.43);
  box(panel, 0, 0, 0, 0.74, 1.12, 0.32, coal, 0.05);
  box(panel, 0, 0.04, 0.168, 0.625, 0.89, 0.036, red);
  sign(
    panel,
    0,
    0.37,
    0.205,
    0.53,
    0.166,
    "⚡  СЕТЬ",
    "#141e26",
    "#ffd053",
    0,
    true,
  );
  for (let i of [-1, 1])
    box(panel, i * 0.18, -0.047, 0.203, 0.07, 0.55, 0.06, coal);
  const handle = group(scene, 1.971, 1.37, 0.69);
  for (let s of [-1, 1])
    rod(handle, [s * 0.18, 0, 0], [s * 0.18, -0.22, 0.16], 0.029, gray);
  rod(handle, [-0.24, -0.22, 0.16], [0.24, -0.22, 0.16], 0.048, amber);
  mark("power", 1.97, 1.44, 0.96, "Включить питание");
  const floor = paint(512, 512, (c, w, h) => {
    c.fillStyle = "#344653";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#101f2b";
    c.lineWidth = 7;
    c.strokeRect(0, 0, w, h);
    for (let x of [22, 490])
      for (let y of [22, 490]) {
        c.fillStyle = "#192539";
        c.beginPath();
        c.arc(x, y, 6, 0, 7);
        c.fill();
      }
    for (let j = 0; j < 6000; j++) {
      c.fillStyle = rand() > 0.5 ? "#ffffff0b" : "#00000013";
      c.fillRect(rand() * w, rand() * h, rand() * 42, 2);
    }
    c.fillStyle = "#263b46";
    for (let j = 0; j < 8; j++) c.fillRect(128 + j * 34, 208, 16, 90);
  });
  floor.map.wrapS = floor.map.wrapT = T.RepeatWrapping;
  floor.map.repeat.set(21, 8);
  tile(root, 0, 0, -5, 28, 10, floor);
  for (let i = 0; i < 11; i++) {
    const x = -12.5 + i * 2.5;
    box(root, x, 3.77, -5, 0.126, 0.17, 9.89, steel);
    for (let z of [-2, -8]) {
      box(root, x, 3.65, z, 1.87, 0.18, 0.45, coal);
      box(root, x, 3.53, z, 1.61, 0.084, 0.29, i % 3 ? ice : pale);
      tile(
        root,
        x,
        0.019,
        z,
        3.67,
        4.94,
        glow(i % 3 ? 0x3da8d7 : 0xfc9e53, 0.18),
      );
    }
  }
  for (let i = 0; i < 5; i++)
    rod(
      root,
      [-13.8, 3.51, -9.38 + i * 0.177],
      [13.8, 3.51, -9.38 + i * 0.177],
      0.067,
      i === 1 ? red : gray,
    );
  for (let s of [-1, 1]) {
    box(root, 0, 0.012, -5 + s * 0.94, 23, 0.01, 0.045, 0xe0802e);
    box(root, s * 1.05, 0.012, -5, 0.045, 0.01, 9.8, 0xe0802e);
    for (let i = 0; i < 4; i++) {
      const x = (3.04 + 0.82 * i) * s;
      box(root, x, 1.49, -9.39, 0.785, 2.92, 0.64, steel);
      box(root, x, 1.51, -9.053, 0.706, 2.79, 0.06, i === 1 ? 0xb94a21 : gray);
      for (let j = 0; j < 6; j++)
        box(root, x, 2.24 + j * 0.07, -9.014, 0.49, 0.032, 0.036, coal);
      box(root, x - 0.213, 1.32, -8.98, 0.067, 0.39, 0.079, coal);
      wall(x, -9.39, 0.82, 0.86);
    }
    for (let i = 0; i < 3; i++) {
      const x = (9 + i * 1.07) * s;
      box(root, x, 1.46, -9.25, 1, 2.87, 1, coal);
      for (let j = 0; j < 10; j++) {
        box(root, x, 0.29 + j * 0.25, -8.71, 0.92, 0.204, 0.082, steel);
        for (let k = 0; k < 4; k++)
          box(
            root,
            x + 0.28 - k * 0.07,
            0.29 + j * 0.25,
            -8.66,
            0.037,
            0.035,
            0.014,
            rand() < 0.42 ? ice : amber,
          );
      }
      wall(x, -9.19, 1, 1.11);
    }
    for (let i = 3; i < 5; i++) {
      const x = (i > 2 ? 9.4 : 3.3) * s + ((i % 3) - 1) * 0.93;
      box(root, x, 0.417, -0.91, 0.87, 0.81, 0.91, i % 2 ? steel : red, 0.05);
      for (let k of [-1, 1])
        box(root, x + k * 0.29, 0.42, -0.91, 0.079, 0.84, 0.938, coal);
      wall(x, -0.91, 0.87, 0.97);
    }
  }
  function desk(x, z, rot) {
    const f = group(root, x, 0, z, rot);
    if (z > -10) (a.tables ??= []).push([x, z, rot, 1.09, 2.92, 1.08]);
    box(f, -0.48, 0.48, 0, 1.91, 0.87, 0.92, coal);
    box(f, 0.92, 0.48, -0.315, 1.01, 0.87, 0.21, coal);
    box(f, 0, 0.934, 0, 3, 0.117, 1.14, gray);
    for (const s of [-1, 1]) {
      box(f, s * 1.26, 0.51, 0, 0.13, 0.93, 1.06, red);
      if (s < 0)
        for (let j = 0; j < 6; j++)
          box(f, s * 0.77, 0.22 + j * 0.095, 0.474, 0.66, 0.036, 0.034, steel);
      if (s < 0) box(f, s * 0.88, 0.807, 0.484, 0.71, 0.03, 0.027, ice);
    }
    wall(x, z, rot ? 1.17 : 3, rot ? 3 : 1.17);
    return f;
  }
  const hub = desk(0, -5.23, 0);
  box(hub, 0, 1.33, 0, 1.98, 0.76, 0.37, coal, 0.056);
  const eyeMat = basic(0x81fbff);
  for (let j = 0; j < 3; j++)
    cyl(
      hub,
      0,
      1.37,
      0.21 + j * 0.025,
      0.345 - 0.044 * j,
      0.05,
      [gray, coal, eyeMat][j],
      0.345 - 0.044 * j,
      44,
    ).rotation.x = Math.PI / 2;
  orb(hub, 0, 1.37, 0.27, 0.228, 0.228, 0.052, coal);
  const pupil = orb(hub, 0, 1.37, 0.34, 0.089, 0.089, 0.034, ice);
  sign(
    hub,
    -0.623,
    1.4,
    0.191,
    0.474,
    0.19,
    "И Р И С",
    "#83fffc",
    "#0f1b23",
    0,
    true,
  );
  for (let j = 0; j < 4; j++)
    box(
      hub,
      0.66,
      1.21 + 0.084 * j,
      0.204,
      0.44 - j * 0.052,
      0.018,
      0.036,
      ice,
    );
  mark("iris", 0, 1.36, -4.75, "Связаться с ИРИС");
  const lab = desk(-11.6, -5, Math.PI / 2),
    radio = desk(11.6, -5, -Math.PI / 2);
  const specimen = group(scene, -11.6, 1.49, -5);
  cyl(lab, 0, 1.04, 0, 0.49, 0.1, coal);
  cyl(lab, 0, 1.117, 0, 0.37, 0.054, ice);
  cyl(lab, 0, 1.99, 0, 0.467, 0.105, coal);
  cyl(lab, 0, 1.92, 0, 0.377, 0.04, ice);
  for (let s of [-1, 1]) cyl(lab, s * 0.423, 1.52, 0, 0.027, 0.85, gray);
  for (let j = 0; j < 7; j++) {
    const crystal = new T.Mesh(
      new T.OctahedronGeometry(1),
      new T.MeshPhongMaterial({
        flatShading: true,
        color: 0x31abc8,
        emissive: 0x103c61,
        shininess: 96,
      }),
    );
    crystal.position.set(Math.sin(j * 5) * 0.135, 0, Math.cos(j * 5) * 0.139);
    crystal.scale.set(0.126, 0.21 + rand() * 0.142, 0.125);
    crystal.rotation.z = j * 0.22 - 0.65;
    specimen.add(crystal);
  }
  lamp(lab, 0, 1.45, 0.18, 1.23, 0x168fbf);
  for (let i = 0; i < 6; i++) {
    cyl(lab, 0.86 + i * 0.078, 1.129, 0.1, 0.032, 0.29, 0xb8edfa);
    cyl(lab, 0.86 + i * 0.078, 1.281, 0.1, 0.036, 0.03, red);
  }
  sign(
    lab,
    0,
    0.657,
    0.468,
    1.23,
    0.192,
    "КЕРН   /   07",
    "#eef3fb",
    "#153e4e",
    0,
    true,
  );
  mark("lab", -11.15, 1.45, -5, "Исследовать образец");
  box(radio, 0, 1.418, 0, 2.12, 0.878, 0.51, steel, 0.052);
  box(radio, -0.34, 1.42, 0.27, 1.24, 0.66, 0.06, coal);
  const wave = paint(
    512,
    256,
    (c, w, h) => {
      c.fillStyle = "#04292e";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#145058";
      for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h);
      for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2);
      c.strokeStyle = "#7effdc";
      c.lineWidth = 5;
      c.beginPath();
      for (let x = 0; x < w; x++)
        c.lineTo(x, 128 + 85 * Math.sin(x / 9) * Math.cos(x / 36));
      c.stroke();
    },
    true,
  );
  quad(radio, -0.34, 1.43, 0.31, 1.134, 0.538, wave);
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 2; k++)
      cyl(
        radio,
        0.52 + 0.26 * k,
        1.196 + j * 0.21,
        0.288,
        0.081,
        0.107,
        j === 2 ? red : coal,
      ).rotation.x = Math.PI * 0.5;
  mark("radio", 11.18, 1.42, -5, "Настроить приёмник");
  // The transition panels are installed by annex().
  mark("fuse", 2.19, 1.43, -8.96, "Снять блокировку");
  const tx = desk(0, -21.47, 0);
  box(tx, 0, 1.38, 0, 1.58, 0.78, 0.34, red);
  box(tx, 0, 1.4, 0.186, 1.43, 0.64, 0.057, coal);
  sign(
    tx,
    0,
    1.51,
    0.218,
    1.2,
    0.26,
    "МАЯК  /  07",
    "#a6fff9",
    "#0c343e",
    0,
    true,
  );
  for (let i = 0; i < 9; i++)
    box(
      tx,
      0.48 - 0.12 * i,
      1.239,
      0.223,
      0.074,
      0.067,
      0.03,
      i % 3 ? ice : amber,
    );
  for (let s of [-1, 1]) {
    cyl(tx, 1.3 * s, 1.5, -0.28, 0.061, 3, steel);
    box(tx, 1.3 * s, 2.95, -0.28, 0.23, 0.28, 0.23, amber);
    lamp(tx, 1.3 * s, 2.95, -0.28, 2.6, 0xff842c);
  }
  mark("tx", 0, 1.46, -21.11, "Прослушать последний сигнал");
  light(0, 2.65, -20, 0xffac59, 13, 6);
  const key = light(0.2, 2.46, -4, 0x54edff, 7, 7),
    west = light(-10.9, 2.44, -5, 0x2bbcff, 8, 6),
    east = light(10.6, 2.42, -5, 0xff924e, 9, 6);
  const gate = light(0, 2.57, -10.63, 0x70dfff, 7, 6);
  const hikers = Array.from({ length: 6 }, (_, i) => {
    const l = lamp(scene, 3.75 + i * 1.46, 1.1, -30 + i * 0.33, 2.62, 0xffbd65);
    const core = orb(
      scene,
      l.position.x,
      1,
      l.position.z,
      0.076,
      0.076,
      0.076,
      pale,
    );
    return { l, core };
  });
  a.bake(root);
  return {
    targets,
    doors,
    tables: a.tables,
    walls: a.walls,
    update(t, dt, s, active, instant = false, rescue = -1) {
      hikers.forEach(({ l, core }, i) => {
        l.visible = core.visible = rescue > 0.88 + i * 0.44;
        if (!l.visible) return;
        l.position.y =
          1.24 + 0.18 * Math.sin(i * 2.89) + 0.044 * Math.cos(t * 6 + i);
        core.position.y = l.position.y;
        l.material.opacity = 0.79 + 0.18 * Math.sin(t * 3 + i);
      });
      for (let tick of a.ticks) tick(t, dt);
      const alert = s.mode === "manual" && !s.override;
      key.color.setHex(alert ? 0xff420d : 0x53d9ff);
      key.intensity = s.power ? (alert ? 8 + 3 * Math.sin(t * 4) : 8) : 0;
      eyeMat.color.setHex(alert ? 0xff501f : 0x76edff);
      gate.intensity = s.back ? 9 : 0;
      west.intensity = s.labDoor ? 4 : 0;
      east.intensity = s.radioDoor ? 9 : 0;
      pupil.position.x = Math.sin(t * 0.86) * 0.07;
      specimen.rotation.y = t * 0.4;
      specimen.position.y = 1.51 + 0.04 * Math.cos(t * 2.6);
      handle.rotation.x = s.power ? -1.95 : 0;
      for (const [id, d] of Object.entries(doors)) {
        const open = !!{
          front: s.power,
          back: s.back,
          lab: s.labDoor,
          radio: s.radioDoor,
        }[id];
        d.open = T.MathUtils.clamp(
          d.open + (open ? 1 : -1) * (instant ? 1 : dt * 1.14),
          0,
          1,
        );
        d.led.color.setHex(open ? 0x74fff2 : 0xff521f);
        d.leaf.position.y = 3.18 * d.open;
        d.leaf.visible = d.open < 1;
      }
      for (let [k, v] of Object.entries(targets)) {
        if (!v.dot) continue;
        v.dot.visible = v.bulb.visible = false;
        v.bulb.material.opacity = 0.49 + 0.18 * Math.sin(t * 3);
        v.dot.rotation.y = t * 2;
      }
    },
  };
}
