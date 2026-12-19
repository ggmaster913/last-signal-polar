import * as T from "three";
export const pi = Math.PI,
  half = pi / 2,
  H = 0x101c28,
  S = 0x44596a,
  M = 0x899baa,
  W = 0xe0ddd2,
  O = 0xc8551d,
  Y = 0xe9ab43;
export function kit(a) {
  const {
    group,
    box,
    rod,
    quad,
    tile,
    cyl,
    paint,
    basic,
    stripe,
    glow,
    shadow,
    rand,
    ticks,
    scene,
    floor,
  } = a;
  const ice = basic(0x9cfbff),
    hot = basic(0xffb957),
    white = basic(0xffefd7),
    red = basic(0xff4126),
    green = basic(0x6bffd1);
  const lamp = basic(stripe);
  const glass = new T.MeshPhongMaterial({
    color: 0x66e5ff,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: T.DoubleSide,
    specular: 0xc4fdff,
    shininess: 65,
  });
  const signCache = new Map();
  function sign(
    g,
    x,
    y,
    z,
    w,
    h,
    text,
    color = "#f8eee2",
    bg = "#112434",
    angle = 0,
  ) {
    const key = text + bg + color;
    if (!signCache.has(key)) {
      const width = text.length > 9 ? 512 : 256;
      const height = Math.max(48, Math.min(256, Math.round((width * h) / w)));
      signCache.set(
        key,
        paint(
          width,
          height,
          (c, W, H) => {
            c.fillStyle = bg;
            c.fillRect(0, 0, W, H);
            c.textBaseline = "middle";
            c.textAlign = "center";
            c.font = "bold " + Math.floor(0.76 * H) + "px Arial, sans-serif";
            c.fillStyle = color;
            c.fillText(text, W * 0.5, H * 0.54, W * 0.92);
          },
          true,
        ),
      );
    }
    return quad(g, x, y, z, w, h, signCache.get(key), angle);
  }
  const haze = glow(stripe, 0.35),
    blueHaze = glow(0x4bd9ff, 0.26),
    warm = glow(0xff8e35, 0.32);
  function flare(g, x, y, z, size, color, opacity = 0.57) {
    const m = new T.SpriteMaterial({
      map: haze.map,
      color,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      opacity,
    });
    const s = new T.Sprite(m);
    s.raycast = () => {};
    g.add(s);
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    return s;
  }
  const bars = paint(256, 64, (c, w, h) => {
    c.fillStyle = "#142331";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ed9f39";
    for (let i = -1; i < 5; i++) {
      c.beginPath();
      c.moveTo(i * 64, 0);
      c.lineTo(i * 64 + 33, 0);
      c.lineTo(i * 64 + 78, h);
      c.lineTo(i * 64 + 45, h);
      c.fill();
    }
  });
  function hazard(g, x, y, z, w, h, rot = 0) {
    return quad(g, x, y, z, w, h, bars, rot);
  }
  const screens = ["#55efdd", "#ffa666", "#a6caff"].map((ink, i) =>
    paint(
      512,
      304,
      (c, w, h) => {
        c.fillStyle = "#0b202d";
        c.fillRect(0, 0, w, h);
        c.strokeStyle = ink + "36";
        c.lineWidth = 1;
        for (let j = 0; j < 25; j++) {
          c.beginPath();
          c.moveTo(j * 24, 60);
          c.lineTo(j * 24, h - 40);
          c.stroke();
          c.beginPath();
          c.moveTo(0, 60 + j * 24);
          c.lineTo(w, 60 + j * 24);
          c.stroke();
        }
        c.fillStyle = ink;
        c.fillRect(0, 0, w, 44);
        c.fillStyle = "#082331";
        c.font = "bold 26px monospace";
        c.fillText(
          [
            "ПОЛЮС   /   ТЕЛЕМЕТРИЯ",
            "ДИЗЕЛЬ    /    РЕЗЕРВ",
            "АРХИВ    •    ВИДЕО",
          ][i],
          15,
          31,
        );
        c.fillStyle = ink;
        if (i === 2) {
          c.beginPath();
          c.moveTo(219, 93);
          c.lineTo(323, 154);
          c.lineTo(219, 216);
          c.fill();
          c.font = "bold 20px monospace";
          c.fillText("00 : 00 : 00", 12, 244);
        } else {
          c.lineWidth = 3;
          c.strokeStyle = ink;
          c.beginPath();
          for (let x = 12; x < w - 10; x++)
            c.lineTo(
              x,
              151 +
                Math.sin(x * 0.062) * 32 +
                Math.cos(x * 0.184) * 19 +
                (rand() - 0.5) * 13,
            );
          c.stroke();
        }
        for (let j = 0; j < 32; j++)
          c.fillRect(13 + j * 15, 265, 11, rand() * 18 + 6);
      },
      true,
    ),
  );
  function screen(g, x, y, z, w, index = 0) {
    box(g, x, y, z, w, 0.66 * w, 0.145, H, 0.039);
    quad(g, x, y, z + 0.074, w * 0.92, w * 0.548, screens[index]);
    box(g, x - w * 0.405, y - w * 0.301, z + 0.076, 0.058, 0.01, 0.01, green);
  }
  function console(r, x, z, index = 1) {
    const g = group(r.group, x, 0, z);
    r.block(x, z, 1.86, 0.87);
    box(g, 0, 0.497, 0, 1.638, 0.994, 0.769, S);
    for (const s of [-1, 1]) {
      box(g, 0.802 * s, 0.564, 0, 0.097, 1.12, 0.896, H);
      box(g, 0.802 * s, 0.564, 0.453, 0.059, 0.856, 0.013, O);
    }
    box(g, 0, 1.012, 0.021, 1.843, 0.139, 0.92, M);
    box(g, 0, 1.149, 0.18, 1.58, 0.194, 0.619, H, 0.044).rotation.x = 0.185;
    for (let k = 0; k < 9; k++) {
      box(
        g,
        k * 0.142 - 0.577,
        1.242,
        0.177,
        0.092,
        0.041,
        0.108,
        k % 4 ? S : hot,
      );
      box(
        g,
        k * 0.142 - 0.577,
        1.209,
        0.339,
        0.092,
        0.052,
        0.094,
        k % 5 ? M : red,
      );
    }
    screen(g, 0, 1.66, -0.195, 1.193, index);
    box(g, 0, 0.525, 0.396, 1.392, 0.595, 0.041, H);
    for (let j = 0; j < 6; j++)
      box(g, 0, 0.297 + 0.088 * j, 0.434, 1.116, 0.03, 0.05, S);
    return g;
  }
  function table(r, x, z, w = 2.2, d = 1, h = 0.926, c = M) {
    const g = group(r.group, x, 0, z);
    r.block(x, z, w, d);
    const side = r.side;
    (a.tables ??= []).push([
      side * (13 - z),
      r.z + side * x,
      (-side * Math.PI) / 2,
      h,
      w,
      d,
    ]);
    box(g, 0, h - 0.059, 0, w, 0.118, d, c, 0.03);
    box(g, 0, h - 0.147, 0, w - 0.043, 0.072, d - 0.03, H);
    for (const s of [-1, 1]) {
      for (const u of [-1, 1])
        box(
          g,
          s * (w * 0.5 - 0.103),
          h * 0.475,
          u * (d * 0.5 - 0.097),
          0.085,
          h * 0.95,
          0.085,
          S,
        );
      box(g, s * (w * 0.5 - 0.103), 0.115, 0, 0.106, 0.088, d, H);
    }
    return g;
  }
  function casing(g, x, y, z, w, h, d, c = S) {
    box(g, x, y, z, w, h, d, c, 0.044);
    for (let s of [-1, 1]) {
      box(g, x + s * w * 0.379, y, z, 0.059, h + 0.013, d + 0.021, H);
      box(
        g,
        x + s * w * 0.38,
        y + h * 0.16,
        z + d * 0.5 + 0.017,
        0.081,
        0.103,
        0.033,
        M,
      );
    }
    box(g, x, y + h * 0.299, z, w + 0.035, 0.043, d + 0.025, H);
    box(g, x, y, z + d * 0.501, 0.255, 0.112, 0.014, W);
  }
  function pipe(g, p1, p2, r, c = M, n = 2) {
    rod(g, p1, p2, r, c, r, 14);
    for (let j = 0; j < n; j++) {
      const end = (t) =>
        p1.map(
          (q, i) =>
            q +
            (p2[i] - q) * ((j + 0.24) / n) +
            (t * (p2[i] - q)) / Math.hypot(...p2.map((x, k) => x - p1[k])),
        );
      rod(g, end(-0.041), end(0.041), r * 1.18, H, r * 1.18, 14);
      rod(g, end(-0.016), end(0.016), r * 1.2, c, r * 1.2, 14);
    }
  }
  function ring(g, x, y, z, r, t, c, rot = 0) {
    const m = a.mesh(g, new T.TorusGeometry(r, t, 7, 36), x, y, z, c);
    m.rotation.x = rot;
    return m;
  }
  function fan(g, x, y, z, r, rate) {
    const wheel = group(g, x, y, z);
    rod(g, [x, y, z - 0.18], [x, y, z - 0.11], r, H, r, 32);
    ring(g, x, y, z, r, 0.065, M);
    for (let j = 0; j < 8; j++) {
      const blade = group(wheel);
      blade.rotation.z = (j * pi) / 4;
      box(
        blade,
        0,
        r * 0.534,
        0,
        r * 0.269,
        r * 0.823,
        r * 0.073,
        S,
      ).rotation.y = 0.34;
    }
    cyl(wheel, 0, 0, 0.021, r * 0.235, 0.18, O).rotation.x = half;
    for (let j = -3; j <= 3; j++)
      box(
        g,
        x + r * j * 0.244,
        y,
        z + 0.163,
        0.022,
        2 * r * Math.sqrt(1 - (j * 0.244) ** 2),
        0.026,
        H,
      );
    a.bake(wheel);
    const pos = wheel.getWorldPosition(new T.Vector3());
    // Each wheel has eight blades. Modulate the rushing air at blade pass frequency.
    (a.emitters ??= []).push({
      kind: "fan",
      x: pos.x,
      y: pos.y,
      z: pos.z,
      range: 10,
      gain: 0.64,
      rate: (Math.abs(rate) * 8) / (6 * Math.PI),
    });
    ticks.push((t) => (wheel.rotation.z = t * rate));
  }
  function glowTube(g, x, y, z, w, c = ice) {
    box(g, x, y, z, w + 0.16, 0.154, 0.18, H);
    box(g, x, y, z + 0.07, w, 0.078, 0.076, c);
    quad(g, x, y, z + 0.13, w * 1.9, 1.4, c === ice ? blueHaze : warm);
  }
  Object.assign(a, {
    ice,
    hot,
    red,
    green,
    white,
    lamp,
    glass,
    flare,
    sign,
    screen,
    console,
    table,
    pipe,
    casing,
    ring,
    fan,
    hazard,
    glowTube,
    blueHaze,
    haze,
    warm,
  });
}
export function architecture(a, rooms) {
  const {
    scene,
    root,
    floor,
    height: h,
    stripe,
    base,
    panels,
    group,
    box,
    wall,
    sign,
    rod,
    light,
    tile,
    shadow,
    white,
    ice,
    hot,
    red,
    lamp,
    glowTube,
    flare,
    pipe,
    paint,
    rand,
    haze,
  } = a;
  const home = floor === 2,
    bio = floor === -2,
    mine = floor === -3;
  scene.background = new T.Color(mine ? 0x092437 : 0x0c1925);
  scene.fog = new T.FogExp2(
    mine ? 0x12334a : home ? 0x292638 : bio ? 0x153541 : 0x18222d,
    mine ? 0.049 : home ? 0.022 : 0.034,
  );
  scene.add(
    new T.HemisphereLight(
      home ? 0xffecd8 : 0xd5eaff,
      home ? 0xd99b76 : 0x7897ab,
      home ? 1.22 : bio ? 1.04 : 0.773,
    ),
  );
  const moon = new T.DirectionalLight(home ? 0xa8deff : 0xc7ebff, 0.61);
  moon.position.set(-5, 9, 4);
  scene.add(moon);
  box(root, 0, -0.12, -13, 31.6, 0.24, 30, base);
  box(root, 0, h + 0.089, -13, 31.63, 0.18, 30, base);
  function panel(x, z, len, rot = 0) {
    const g = group(root, x, 0, z, rot);
    wall(x, z, rot ? 0.399 : len, rot ? len : 0.399);
    box(g, 0, h / 2, 0, len, h, 0.245, H);
    const n = Math.ceil(len / 1.684),
      w = len / n;
    for (let k = 0; k < n; k++) {
      let u = w * (k + 0.5) - len / 2;
      box(g, u, h * 0.5, 0, w - 0.03, h - 0.16, 0.328, panels);
      box(g, u, 0.545, 0, w - 0.033, 0.92, 0.356, base);
      box(g, u, 1.102, 0, w - 0.025, 0.125, 0.367, stripe);
      box(g, u, h - 0.403, 0, w - 0.014, 0.653, 0.361, base);
    }
    box(g, 0, 0.098, 0, len, 0.196, 0.397, H);
    for (let i = 0; i < n; i += 2)
      shadow(g, w * (i + 1) - len / 2, 0, w * 3.5, 1.32);
  }
  panel(0, 2, 31.6);
  panel(0, -28, 31.6);
  for (let s of [-1, 1]) {
    panel(s * 15.8, -13, 30, half);
    for (let [z, len] of [
      [-0.75, 5.5],
      [-13, 11],
      [-25.25, 5.5],
    ])
      panel(s * 3, z, len, half);
    panel(s * 11.575, -13, 8.45);
    panel(s * 3.6, -13, 1.2);
  }
  const number = floor === 2 ? "02" : "−0" + Math.abs(floor);
  for (let s of [-1, 1]) {
    const g = group(root, 1.75 * s, 0, 1.802, pi);
    for (let side of [-1, 1]) {
      box(g, side * 1.23, 1.6, 0, 0.22, 3.2, 0.21, H);
      box(g, side * 0.564, 1.465, 0.022, 1.102, 2.93, 0.1, S);
      box(g, side * 0.57, 1.329, 0.081, 0.921, 2.33, 0.05, base);
      box(g, side * 0.991, 1.46, 0.111, 0.064, 2.82, 0.041, lamp);
      box(g, side * 0.56, 1.983, 0.119, 0.768, 0.386, 0.034, H);
      a.hazard(g, side * 0.556, 0.303, 0.126, 0.877, 0.164);
    }
    box(g, 0, 3.06, 0.017, 2.54, 0.32, 0.257, H);
    sign(g, 0, 3.06, 0.151, 2.33, 0.31, s < 0 ? "↕   ЛИФТ" : "↗   ЛЕСТНИЦА");
    box(g, 0, 1.441, 0.055, 0.398, 0.414, 0.05, H);
    box(g, 0, 1.441, 0.087, 0.217, 0.217, 0.017, s < 0 ? ice : hot);
    light(1.75 * s, 2.95, 0.9, s < 0 ? 0xa5deff : 0xffb34f, 3, 4);
  }
  sign(root, 0, 2.274, -27.796, 4.61, 2.71, number, "#f6d68e");
  for (let r of rooms) {
    const { group: g, side, z, title, i } = r;
    for (let s of [-1, 1]) {
      wall(side * 3, z + 2.054 * s, 0.565, 0.27);
      box(g, 2.054 * s, h / 2, 10, 0.266, h, 0.565, H);
      box(g, 1.943 * s, 1.7, 10, 0.067, 3.39, 0.573, lamp);
    }
    box(g, 0, (h + 3.44) / 2, 10, 4.18, h - 3.44, 0.44, base);
    box(g, 0, 3.47, 10, 4.1, 0.158, 0.658, H);
    sign(
      g,
      0,
      3.823,
      10.237,
      3.79,
      0.484,
      "0" + (i + 1) + "   " + title.toUpperCase(),
    );
    sign(
      g,
      0,
      3.824,
      9.746,
      3.654,
      0.488,
      "КОРИДОР   /   " + number,
      "#d3fffb",
      "#142739",
      pi,
    );
    sign(g, -2.664 * side, 2.253, 10.187, 1.16, 1.44, "0" + (i + 1), "#ffdd95");
    light(
      side * 11.325,
      3.051,
      z,
      home ? 0xffb060 : bio ? 0x75fcff : mine ? 0x60ccff : 0xff8136,
      home ? 14 : 18,
      8.7,
    );
    glowTube(g, 0, 3.094, -2.457, 3.68, home || floor === -1 ? hot : ice);
  }
  const mat = paint(512, 512, (c, w, h) => {
    c.fillStyle = home
      ? "#885e43"
      : bio
        ? "#526876"
        : mine
          ? "#305268"
          : "#343f49";
    c.fillRect(0, 0, w, h);
    if (home) {
      for (let i = 0; i < 12; i++) {
        c.fillStyle = "hsl(24 28% " + (29 + rand() * 13) + "%)";
        c.fillRect(0, i * 43, 512, 41);
        for (let k = 0; k < 35; k++) {
          c.fillStyle = k % 2 ? "#522c1929" : "#f1c28e12";
          c.fillRect(rand() * 512, i * 43 + rand() * 41, rand() * 370, 1);
        }
      }
    } else {
      c.strokeStyle = "#0e2232";
      c.lineWidth = 4;
      c.strokeRect(0, 0, 512, 512);
      for (let x of [15, 497])
        for (let y of [15, 497]) {
          c.fillStyle = "#142531";
          c.beginPath();
          c.arc(x, y, 5, 0, pi * 2);
          c.fill();
        }
      if (!bio)
        for (let j = 0; j < 20; j++)
          for (let k = 0; k < 20; k++) {
            c.fillStyle = "#9aaabb33";
            c.fillRect(25 * j + 7, 25 * k + 5, 4, 14);
          }
    }
    const img = c.getImageData(0, 0, w, h);
    for (let j = 0; j < img.data.length; j += 4) {
      const v = (rand() - 0.5) * 18;
      for (let k = 0; k < 3; k++) img.data[j + k] += v;
    }
    c.putImageData(img, 0, 0);
  });
  mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping;
  mat.map.repeat.set(16, 16);
  mat.specular.set(bio ? 0x424951 : 0x222931);
  tile(root, 0, 0.003, -13, 31.6, 30, mat);
  for (let s of [-1, 1]) {
    const col = group(root, s * 5.775, 0, -13);
    for (let i of [-1, 1]) {
      box(col, i * 1.574, 1.798, 0, 0.16, 3.6, 0.418, H);
      wall(s * 5.775 + i * 1.574, -13, 0.16, 0.418);
    }
    box(col, 0, (h + 3.02) / 2, 0, 3.257, h - 3.02, 0.376, base);
    for (let i of [-1, 1]) {
      const next = rooms.find(
        (r) => r.side === s && Math.sign(r.z + 13) === -i,
      );
      sign(
        col,
        0,
        3.352,
        i * 0.198,
        2.86,
        0.414,
        next.title.toUpperCase(),
        "#e2f4fb",
        "#122635",
        i === 1 ? 0 : pi,
      );
    }
    for (const x of [1.601, 1.822, 2.367]) {
      box(
        root,
        s * x,
        0.007,
        -13,
        x === 1.601 ? 0.07 : 0.031,
        0.006,
        29.5,
        x > 2 ? M : stripe,
      );
    }
    for (let z = -1; z > -28; z -= 1)
      box(root, s * 2.106, 0.008, z, 0.185, 0.008, 0.219, M);
    for (let i = 0; i < 3; i++)
      pipe(
        root,
        [s * (1.78 + 0.281 * i), h - 0.189, -27.72],
        [s * (1.78 + 0.281 * i), h - 0.189, 1.707],
        0.111,
        i === 0 ? stripe : M,
        14,
      );
  }
  const tint = home ? 0xffc276 : bio ? 0x80ffff : mine ? 0x9aeeff : 0xff6434;
  for (let z of [-2.34, -8.8, -13, -17.32, -23.68, -27.26]) {
    const g = group(root, 0, 0, z);
    for (let s of [-1, 1]) {
      wall(s * 2.56, z, 0.48, 0.528);
      box(g, s * 2.673, h * 0.48, 0, 0.292, h * 0.96, 0.427, H);
      box(g, s * 2.452, 0.493, 0, 0.274, 0.964, 0.528, S);
      rod(g, [s * 2.664, 2.743, 0], [s * 1.88, 3.774, 0], 0.206, S, 0.201, 6);
      box(g, s * 2.49, 2.027, 0, 0.065, 1.282, 0.167, lamp);
      box(g, s * 2.631, 2.04, 0.229, 0.122, 1.14, 0.027, lamp);
      tile(g, s * 2.322, 0.017, 0, 1.544, 3.18, haze);
    }
    if (mine) {
      for (let k = 0; k < 11; k++) {
        const len = 0.17 + 0.31 * Math.abs(Math.cos(k * 5 + z));
        a.cyl(
          g,
          (k - 5) * 0.432,
          3.681 - len / 2,
          -0.261,
          0.023,
          len,
          0x6fabc8,
          0.118,
          5,
        );
      }
    }
    if (bio) {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++)
          box(g, 2.623 * s, 1.257 - 0.127 * k, 0.235, 0.193, 0.05, 0.058, ice);
      }
    }
    if (floor === -1) {
      for (const s of [-1, 1]) {
        pipe(
          g,
          [s * 2.552, 0.55, 0.333],
          [s * 2.552, 3.446, 0.333],
          0.082,
          O,
          5,
        );
      }
    }
    box(g, 0, 3.887, 0, 5.258, 0.358, 0.552, H);
    box(g, 0, 3.683, 0, 2.468, 0.126, 0.372, home ? white : lamp);
    if (z !== -13) flare(g, 0, 3.621, 0, 2.606, tint, 0.371);
    if (z === -2.34 || z === -13 || z === -23.68) {
      const lightSource = light(0, 3.182, z, tint, 9, 8);
      if (z === -13)
        a.ticks.push(
          (t) =>
            (lightSource.intensity =
              7.2 +
              1.6 * Math.sin(t * 2.12) -
              (Math.sin(t * 1.64) > 0.952
                ? 4 * Math.abs(Math.sin(t * 44))
                : 0)),
        );
    }
  }
  for (const [z, i] of [
    [-3.63, 0],
    [-18.618, 2],
  ]) {
    const g = group(root, 0, 0, z);
    box(g, 0, 3.152, 0, 4.34, 0.56, 0.154, H);
    for (let s of [-1, 1]) {
      const room = rooms.find((r) => r.side === s && Math.abs(r.z - z) < 4);
      sign(
        g,
        s * 1.065,
        3.152,
        0.089,
        2.06,
        0.342,
        s < 0 ? "◀  " + room.title : room.title + "  ▶",
        s < 0 ? "#ffc071" : "#cceeff",
      );
      rod(g, [s * 1.74, 3.433, 0], [s * 1.74, h, 0], 0.026, M);
    }
    sign(
      g,
      0,
      3.138,
      -0.088,
      3.068,
      0.363,
      "↑   ЛИФТ   /   ЛЕСТНИЦА",
      "#fff2ce",
      "#142735",
      pi,
    );
  }
  for (let s of [-1, 1]) {
    if (floor !== -2 || s > 0)
      sign(
        root,
        s * 2.799,
        2.03,
        floor === -2 ? -10.57 : -11.316,
        2.43,
        1.91,
        number,
        "#fff0d5",
        "#263744",
        -s * half,
      );
    sign(
      root,
      s * 2.798,
      2.016,
      -15.362,
      2.37,
      0.545,
      a.name.toUpperCase(),
      "#ffe6a0",
      "#112736",
      -s * half,
    );
  }
  // Enamel inset at the lift lobby is legible from both approaches.
  const floorMark = paint(
    512,
    384,
    (c, w, h) => {
      c.fillStyle = "#182c3a";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#c69b59";
      c.lineWidth = 9;
      c.strokeRect(7, 7, w - 14, h - 14);
      c.textAlign = "center";
      c.fillStyle = "#ffe6b0";
      c.font = "bold 218px Arial";
      c.fillText(number, 256, 234);
      c.font = "bold 42px Arial";
      c.fillText(a.name.toUpperCase(), 256, 314, 451);
    },
    true,
  );
  tile(root, 0, 0.015, -2.478, 2.488, 1.946, floorMark);
  for (const { group: g, z, side } of rooms) {
    for (let i of [-1, 1]) {
      box(g, i * 2.84, h - 0.18, 3.66, 0.218, 0.362, 12, base);
      for (let j of [-1, 1])
        box(
          g,
          i * 2.84,
          h - 0.367,
          2.921 + j * 3,
          0.111,
          0.034,
          4.507,
          home ? white : lamp,
        );
      box(g, i * 1.881, 0.007, 5.49, 0.04, 0.005, 8.831, stripe);
    }
    for (let v of [3, 6, 9]) {
      for (let s of [-1, 1])
        box(g, s * 0.274, 0.009, v, 0.694, 0.007, 0.074, stripe).rotation.y =
          -s * 0.572;
    }
    for (let s of [-1, 1]) {
      const frame = group(g, s * 4.582, 0, -2.541);
      sign(frame, 0, 2.521, 0, 2.036, 1.08, number, "#d2d9dc", "#203344");
    }
    shadow(g, 0, -2.42, 14.11, 2.67);
  }
}
