import * as T from "three";
import { pi, half, H, S, M, W, O, Y } from "./deckKit.js";
const wood = 0x935437,
  spruce = 0x265450,
  wine = 0xad342e;
function windows(a) {
  const { paint, rand, ticks } = a;
  const sky = paint(
    1024,
    384,
    (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      ["#09253d", "#418099", "#9bbfcb", "#c0dee3"].forEach((v, i) =>
        grad.addColorStop(i / 3, v),
      );
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ["#56819a", "#325572", "#85b6c6"][i];
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 8)
          c.lineTo(
            x,
            180 +
              i * 65 +
              Math.sin(x * 0.012 + i * 5) * 46 +
              Math.sin(x * 0.029) * 19 +
              rand() * 13,
          );
        c.lineTo(w, h);
        c.fill();
      }
      c.strokeStyle = "#203853";
      c.lineWidth = 5;
      for (let k = 0; k < 8; k++) {
        const y = 79 + 28 * k;
        for (let s of [-1, 1]) {
          c.beginPath();
          c.moveTo(718 + s * (y - 30) * 0.14, y);
          c.lineTo(718 - s * (y - 4) * 0.14, y + 28);
          c.stroke();
        }
      }
      c.fillStyle = "#f97a4f";
      c.fillRect(711, 62, 14, 17);
      c.fillStyle = "#c3e1ef";
      c.fillRect(0, 334, 1024, 50);
    },
    true,
  );
  const snow = paint(
    512,
    256,
    (c, w, h) => {
      for (let i = 0; i < 774; i++) {
        c.fillStyle = "rgba(237,253,255," + (0.05 + 0.69 * rand()) + ")";
        c.save();
        c.translate(rand() * w, rand() * h);
        c.rotate(-0.38);
        c.fillRect(-2, 0, rand() * 19, rand() * 1.7 + 0.36);
        c.restore();
      }
    },
    true,
  );
  snow.transparent = true;
  snow.depthWrite = false;
  snow.map.wrapS = snow.map.wrapT = T.RepeatWrapping;
  ticks.push((t) => snow.map.offset.set(t * 0.89, -t * 0.55));
  return { sky, snow };
}
export function quarters(a, r) {
  const { group: g, block, id } = r;
  const {
    box,
    cyl,
    orb,
    rod,
    sign,
    quad,
    tile,
    table,
    group,
    rand,
    shadow,
    paint,
    screen,
    light,
    ring,
    hot,
    white,
    green,
    blueHaze,
    glowTube,
  } = a;
  a.view ??= windows(a);
  const clinic = id === "ward";
  for (let s of [-1, 1]) {
    const win = group(g, s * 4.492, 0, -2.439);
    box(win, 0, 2.14, 0, 4.32, 2.63, 0.225, H);
    quad(win, 0, 2.14, 0.12, 4.113, 2.43, a.view.sky);
    quad(win, 0, 2.14, 0.123, 4.113, 2.43, a.view.snow);
    for (let j of [-1, 1])
      box(win, 0.782 * j, 2.14, 0.158, 0.066, 2.51, 0.099, H);
    box(win, 0, 0.881, 0.166, 4.529, 0.108, 0.398, M);
    tile(win, 0, 0.016, 1.618, 5.631, 6, blueHaze);
  }
  for (const u of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const side = group(g, 6.782 * u, 0, 3.92 + i * 1.614, -u * half);
      block(6.782 * u, 3.92 + i * 1.614, 0.817, 1.594);
      box(side, 0, 1.364, 0, 1.575, 2.728, 0.797, clinic ? W : wood);
      for (let s of [-1, 1]) {
        box(
          side,
          s * 0.389,
          1.384,
          0.414,
          0.752,
          2.494,
          0.046,
          clinic ? M : spruce,
        );
        for (let k = 0; k < 5; k++)
          box(
            side,
            s * 0.389,
            2.117 + k * 0.074,
            0.445,
            0.381,
            0.024,
            0.018,
            H,
          );
        box(side, s * 0.092, 1.215, 0.484, 0.038, 0.364, 0.078, Y);
      }
      sign(side, 0, 2.881, 0.041, 1.16, 0.219, "БЛОК  /  " + (10 + i));
    }
  // A low pendant casts a warm pool over the evidence.
  const shade = clinic ? W : spruce;
  for (let u of [-1, 1]) {
    rod(g, [u * 1.351, 4.63, 0.66], [u * 1.351, 2.954, 0.66], 0.023, H);
    cyl(g, u * 1.351, 2.875, 0.66, 0.419, 0.37, shade, 0.135);
    cyl(g, u * 1.351, 2.682, 0.66, 0.406, 0.028, clinic ? white : hot);
    a.flare(g, u * 1.351, 2.63, 0.66, 2.4, clinic ? 0xd7ffff : 0xffad5c);
  }
  function mug(p, x, z, color) {
    cyl(p, x, 0.997, z, 0.083, 0.198, color, 0.1);
    cyl(p, x, 1.099, z, 0.094, 0.006, 0x362424);
    ring(p, x + 0.1, 1.018, z, 0.056, 0.014, color);
  }
  function stool(x, z) {
    cyl(g, x, 0.523, z, 0.351, 0.093, wood);
    cyl(g, x, 0.588, z, 0.334, 0.087, spruce);
    for (let k of [-1, 1])
      for (let j of [-1, 1])
        rod(
          g,
          [x + k * 0.243, 0.014, z + j * 0.243],
          [x + k * 0.155, 0.491, z + 0.155 * j],
          0.029,
          H,
        );
    block(x, z, 0.563, 0.563);
  }
  function files(p, y, z, x, n) {
    for (let i = 0; i < n; i++) {
      let color = [wine, M, wood, spruce, Y][i % 5];
      box(p, x + i * 0.127, y + 0.208, z, 0.119, 0.414, 0.301, color);
      box(p, x + i * 0.127, y + 0.276, z + 0.153, 0.069, 0.16, 0.013, W);
      box(p, x + i * 0.127, y + 0.092, z + 0.154, 0.032, 0.034, 0.011, H);
    }
  }
  if (id === "mess") {
    for (let j = 0; j < 5; j++) {
      const x = j * 1.27 - 2.54;
      box(g, x, 0.527, -1.846, 1.245, 1.05, 0.875, spruce);
      box(g, x, 1.064, -1.846, 1.283, 0.067, 0.946, W);
      box(g, x, 0.833, -1.381, 0.463, 0.047, 0.062, Y);
      if (j === 1 || j === 3) {
        cyl(g, x, 1.284, -1.818, 0.283, 0.354, j === 1 ? wine : M);
        cyl(g, x, 1.473, -1.818, 0.301, 0.046, H);
        cyl(g, x, 1.527, -1.818, 0.072, 0.077, Y);
      }
    }
    block(0, -1.846, 6.42, 0.957);
    sign(g, 0, 2.31, -2.516, 3.39, 0.678, "СТОЛОВАЯ", "#ffe0a7", "#3e251f");
    for (let x of [-4.558, 4.558]) {
      for (let z of [0.16, 4.641]) {
        table(r, x, z, 2.941, 1.261, 0.891, wood);
        for (let i of [-1, 1]) {
          for (let j of [-1, 1]) stool(x + i * 0.698, z + j * 0.973);
          cyl(g, x + i * 0.695, 0.93, z, 0.264, 0.043, W);
          if (z < 2) mug(g, x + 0.215 * i, z, i === 1 ? W : wine);
        }
      }
    }
    const p = table(r, 0, 0, 2.938, 1.227, 0.898, wood);
    for (let x of [-1, 1]) {
      stool(x, -0.871);
      mug(p, x * 0.538, 0.098, x < 0 ? wine : W);
    }
    const rec = group(p, 0, 0.978, 0.214, -0.185);
    box(rec, 0, 0, 0, 0.289, 0.154, 0.441, H, 0.042);
    box(rec, 0, 0.076, -0.016, 0.254, 0.021, 0.368, M);
    for (let k = 0; k < 7; k++)
      box(rec, 0, 0.09, -0.109 + 0.016 * k, 0.191, 0.01, 0.009, H);
    for (let i = -1; i <= 1; i++)
      box(
        rec,
        i * 0.078,
        0.098,
        0.119,
        0.061,
        0.021,
        0.071,
        i === 1 ? a.red : H,
      );
    box(rec, 0, 0, 0.223, 0.152, 0.033, 0.008, green);
  } else if (id === "bunk") {
    for (let x of [-4.89, 4.89]) {
      block(x, 0.053, 2.049, 3.747);
      box(g, x, 0.29, 0.053, 2.047, 0.57, 3.741, wood);
      box(g, x, 0.675, 0.083, 2.002, 0.226, 3.584, W, 0.099);
      box(g, x, 0.837, -1.249, 1.596, 0.266, 0.703, W, 0.117);
      box(
        g,
        x,
        0.822,
        0.602,
        2.11,
        0.19,
        2.651,
        x < 0 ? 0x244662 : spruce,
        0.093,
      );
      for (let k = 0; k < 4; k++)
        box(g, x, 0.921, 1.112 + 0.124 * k, 2.063, 0.017, 0.053, Y);
      box(g, x, 0.67, -1.779, 2.149, 1.34, 0.135, wood);
    }
    table(r, -4.839, 4.631, 2.64, 0.953, 1, wood);
    files(g, 1, 4.668, -5.939, 12);
    table(r, 4.872, 4.602, 2.23, 1.042, 0.908, wood);
    for (let j = 0; j < 3; j++)
      box(
        g,
        4.88,
        0.986 + 0.107 * j,
        4.6,
        1.22,
        0.123,
        0.743,
        j === 1 ? M : W,
        0.047,
      );
    const photo = paint(
      384,
      430,
      (c, w, h) => {
        c.fillStyle = "#74abab";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#daefe2";
        c.beginPath();
        c.ellipse(130, 423, 332, 159, 0, 0, 7);
        c.fill();
        const disc = (x, y, r, color) => {
          c.fillStyle = color;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        };
        disc(306, 81, 47, "#ffd296");
        disc(175, 403, 144, "#c84d3e");
        disc(175, 207, 112, "#5a3424");
        disc(175, 212, 89, "#ffca9f");
        disc(175, 146, 95, "#e8a13c");
        disc(175, 61, 34, "#fff0ce");
        c.fillStyle = "#e8a13c";
        c.fillRect(62, 151, 222, 26);
        c.fillStyle = "#ffca9f";
        c.fillRect(100, 180, 144, 60);
        for (let x of [144, 206]) {
          disc(x, 219, 10, "#482534");
          disc(x + 3, 216, 3, "#fff");
        }
        c.strokeStyle = "#8f2929";
        c.lineWidth = 6;
        c.beginPath();
        c.arc(175, 238, 27, 0.29, pi - 0.29);
        c.stroke();
        c.fillStyle = "#f8dfbe";
        c.font = "italic bold 39px Georgia";
        c.fillText("Папе   ♥", 93, 381);
      },
      true,
    );
    table(r, 0, 0, 2.46, 1.147, 0.893, wood);
    box(g, 0, 1.227, 0.112, 0.594, 0.658, 0.072, W);
    quad(g, 0, 1.227, 0.152, 0.522, 0.576, photo);
    const paper = new T.MeshPhongMaterial({
      color: 0xf02b14,
      side: T.DoubleSide,
    });
    const crane = group(g, -0.687, 0.955, 0.286, 0.227);
    for (let s of [-1, 1]) {
      const geo = new T.BufferGeometry();
      geo.setAttribute(
        "position",
        new T.Float32BufferAttribute(
          [
            0,
            0,
            -0.128,
            0,
            0.082,
            0.116,
            s * 0.248,
            0.29,
            -0.058,
            0,
            0,
            -0.128,
            s * 0.108,
            -0.037,
            0.018,
            0,
            0.082,
            0.116,
            0,
            0.082,
            0.116,
            s * 0.108,
            -0.037,
            0.018,
            s * 0.248,
            0.29,
            -0.058,
          ],
          3,
        ),
      );
      geo.computeVertexNormals();
      a.mesh(crane, geo, 0, 0, 0, paper);
    }
    rod(crane, [0, 0.02, 0], [0, 0.249, 0.174], 0.049, wine, 0.022, 4);
    rod(crane, [0, 0.249, 0.174], [0, 0.2, 0.263], 0.029, wine, 0.002, 4);
    rod(crane, [0, 0.06, -0.02], [0, 0.221, -0.304], 0.052, wine, 0.003, 4);
    sign(g, 0, 2.236, -2.51, 3, 0.623, "А. ГРОМОВ  /  04");
    files(g, 0.901, -0.201, 0.427, 5);
  } else if (id === "office") {
    const map = paint(
      768,
      424,
      (c, w, h) => {
        c.fillStyle = "#11314a";
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 7; j++) {
          c.strokeStyle = "#5e9f9c";
          c.lineWidth = 2;
          c.beginPath();
          c.arc(368, 212, 32 + j * 31, 0, pi * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(62, 36 + j * 57);
          c.lineTo(694, 36 + j * 57);
          c.stroke();
        }
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          for (let i = 0; i < 121; i++) {
            let angle = (i * pi) / 60,
              r = 88 + rand() * 21 + 18 * k + 27 * Math.sin(3 * angle);
            c.lineTo(
              368 + r * Math.cos(angle) * 1.77,
              214 + r * Math.sin(angle),
            );
          }
          c.strokeStyle = "#a2e7d4";
          c.stroke();
        }
        c.strokeStyle = "#f95";
        c.lineWidth = 6;
        c.beginPath();
        for (let x of [205, 302, 351, 492, 534]) {
          let y = 100 + rand() * 181;
          c.lineTo(x, y);
          c.fillStyle = "#fda";
          c.fillRect(x - 8, y - 8, 16, 16);
        }
        c.stroke();
        c.fillStyle = "#eae8cb";
        c.font = "bold 23px monospace";
        c.fillText("ПОЛЮС   /   СХЕМА ПЕРЕХОДА", 20, 32);
      },
      true,
    );
    quad(g, 0, 2.219, -2.344, 3.749, 2.041, map);
    for (let s of [-1, 1]) {
      const x = s * 4.91;
      block(x, 1.85, 2.781, 0.843);
      box(g, x, 1.622, 1.55, 2.781, 3.244, 0.137, H);
      for (let j = 0; j < 6; j++) {
        box(g, x, 0.188 + j * 0.567, 1.87, 2.781, 0.092, 0.714, wood);
        files(g, 0.237 + j * 0.567, 1.912, x - 1.164, 18);
      }
      a.casing(g, x, 0.554, 4.47, 1.893, 1.091, 1.163, spruce);
      block(x, 4.47, 1.893, 1.163);
    }
    const desk = table(r, 0, 0, 3.536, 1.425, 0.906, wood);
    box(desk, 0, 1.104, 0, 0.32, 0.42, 0.24, H);
    screen(desk, 0, 1.452, 0, 1.394, 0);
    box(desk, 0, 0.953, 0.472, 1.004, 0.062, 0.317, H);
    for (let k = -6; k <= 6; k++)
      for (let j = 0; j < 3; j++)
        box(desk, k * 0.068, 0.989, 0.393 + j * 0.085, 0.058, 0.022, 0.063, M);
    files(desk, 0.907, 0, -1.44, 5);
    mug(desk, 1.224, 0.181, W);
  } else {
    const bed = (x, z) => {
      table(r, x, z, 1.78, 3.319, 0.71, W);
      box(g, x, 0.818, z, 1.648, 0.242, 3.174, 0x3b848d, 0.103);
      box(
        g,
        x,
        1.13,
        z - 1.232,
        1.642,
        0.337,
        1.154,
        0x3d8692,
        0.111,
      ).rotation.x = 0.65;
      for (let s of [-1, 1]) {
        box(g, x + s * 0.956, 0.944, z, 0.088, 0.07, 1.976, M);
        rod(g, [x + s * 0.939, 0.55, z], [x + s * 0.939, 1.02, z], 0.038, H);
      }
      cyl(g, x, 2.884, z, 0.729, 0.182, M);
      cyl(g, x, 2.772, z, 0.654, 0.069, white);
      cyl(g, x, 3.761, z, 0.048, 1.688, H);
      glowTube(g, x, 1.812, -2.474, 2.334);
    };
    bed(-4.527, 0.061);
    bed(4.62, 0.08);
    for (let x of [-4.58, 4.56]) {
      table(r, x, 4.7, 2.739, 1, 1, W);
      a.casing(g, x, 1.34, 4.699, 1.27, 0.669, 0.872, M);
    }
    sign(g, 0, 2.28, -2.443, 2.377, 0.78, "✚   МЕДБЛОК", "#eafff8", "#00665e");
    table(r, 0, 0, 2.412, 1.017, 0.889, W);
    a.casing(g, 0, 1.167, -0.096, 1.433, 0.542, 0.678, 0x0c141c);
    box(g, 0, 1.136, -0.096, 1.488, 0.104, 0.746, 0xff680e);
    box(g, 0, 1.483, -0.087, 0.449, 0.08, 0.134, H);
    for (let x of [-1, 1])
      box(g, x * 0.219, 1.436, -0.086, 0.058, 0.095, 0.134, H);
  }
}
