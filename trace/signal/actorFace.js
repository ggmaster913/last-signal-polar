import {
  V,
  node,
  orb,
  form,
  grid,
  strand,
  seam,
  seal,
  pi,
  tau,
  sin,
  cos,
  pow,
  smooth,
  abs,
  exp,
  mix,
} from "./actorForm.js";
import { Color, MathUtils } from "three";

const gaussian = (x, w) => exp((-x * x) / (w * w));
function hairdo(p, { hair, mark, lida }) {
  const shine = mark ? 0x66443c : lida ? 0x5c3234 : 0x483332;
  const mid = mark ? 0x45302a : lida ? 0x321d28 : 0x2b2026;
  // A continuous hairline, with individual sculpted clumps flowing from a part.
  grid(
    p,
    hair,
    64,
    24,
    (u, v) => {
      const a = u * tau,
        front = cos(a);
      const edge =
        mix(2.61, 1.57, smooth(front, -0.74, 0.05)) -
        0.53 * smooth(front, 0.12, 0.62);
      const phi = edge * (1 - v) + 0.004;
      return [
        0.925 * sin(phi) * sin(a),
        0.225 + 1.089 * cos(phi),
        -0.087 + 1.022 * sin(phi) * front,
        0.81 + 0.17 * cos(a * 25 + phi * 4),
      ];
    },
    true,
  );
  function lock(
    pts,
    width,
    depth = 0.55,
    normal = [0, 0, 1],
    color = mid,
    line = true,
  ) {
    const radius = (t) =>
      width * (0.015 + pow(sin(t * pi), 0.52) * (1.13 - 0.42 * t));
    strand(p, color, pts, radius, depth, normal, 16, 10);
    if (line) {
      const offsets = pts.map((q, i) => {
        const v = i / (pts.length - 1);
        return V(...q)
          .addScaledVector(V(...normal), radius(v) * depth * 0.986)
          .toArray();
      });
      strand(
        p,
        shine,
        offsets,
        (v) => 0.003 + width * 0.043 * sin(pi * v),
        0.45,
        normal,
        14,
        5,
      );
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let z = 0.34 - i * 0.19;
      lock(
        [
          [s * 0.29, 1.24, z - 0.12],
          [s * 0.73, 0.88, z],
          [s * 0.894, 0.342, z],
          [s * 0.822, -0.17 - i * 0.052, z - 0.278],
        ],
        0.186,
        0.54,
        [s, 0, 0],
        i % 2 ? hair : mid,
      );
    }
  }
  if (lida) {
    // A waved, asymmetrical bob. The ends curl in under the jaw.
    grid(p, hair, 46, 18, (u, v) => {
      let a = 1.175 + u * 3.934,
        r = 0.82 + 0.215 * sin(v * 2.96);
      return [
        sin(a) * r,
        -1.14 + 1.74 * v + 0.08 * cos(12 * a) * (1 - v),
        -0.14 + cos(a) * r,
        0.75 + 0.22 * cos(a * 21 + v * 3),
      ];
    });
    for (let i = 0; i <= 16; i++) {
      const a = 1.207 + i * 0.24,
        x = sin(a),
        z = cos(a);
      lock(
        [
          [x * 0.47, 1.17, z * 0.5],
          [x * 0.905, 0.644, z * 0.925 - 0.08],
          [x * 1.001, -0.175, z - 0.11],
          [x * 1.058, -0.81, z * 1.035 - 0.08],
          [x * 0.844, -1.193 + 0.111 * sin(i * 1.8), z * 0.98 + 0.032],
        ],
        0.26,
        0.448,
        [x, 0, z],
        i % 3 ? mid : hair,
      );
    }
    for (let s of [-1, 1]) {
      lock(
        [
          [0.198, 1.204, 0.452],
          [0.652 * s, 0.94, 0.663],
          [s * 0.82, 0.451, 0.415],
          [s * 0.865, -0.31, 0.428],
          [s * 0.948, -0.855, 0.43],
          [s * 0.66, -1.065, 0.452],
        ],
        0.163,
        0.57,
        [s * 0.7, 0, 0.7],
      );
    }
    for (let i = 0; i < 4; i++) {
      const k = i * 0.081;
      lock(
        [
          [0.299, 1.094 + k * 0.638, 0.39 - k],
          [0.112, 0.845 + k, 0.884 - k * 0.5],
          [-0.49, 0.57 + k, 0.922 - k * 0.31],
          [-0.805, 0.33 + k, 0.54],
          [-0.902, -0.31, 0.406],
        ],
        0.168,
        0.63,
        [0, 0, 1],
        i % 2 ? hair : mid,
      );
    }
  } else if (mark) {
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      lock(
        [
          [0.65, 0.46, 0.344],
          [0.364, 0.757 + 0.425 * t, 0.785 - 0.545 * t],
          [-0.221, 0.704 + 0.548 * t, 0.842 - 0.632 * t],
          [-0.639, 0.647 + 0.299 * t, 0.596 - 0.578 * t],
          [-0.848, 0.31 + 0.296 * t, 0.281 - 0.64 * t],
        ],
        0.191,
        0.58,
        [0, 0.31, 1],
        i % 2 ? mid : hair,
      );
    }
    for (let i = 0; i < 4; i++) {
      let k = 0.047 * i;
      lock(
        [
          [0.618, 0.482, 0.421],
          [0.476, 0.704 + k, 0.712 - k],
          [0.031, 0.662 + k, 0.836 - k * 0.68],
          [-0.369, 0.55 + k, 0.774 - k * 0.82],
          [-0.744, 0.444 + k, 0.414],
        ],
        0.042,
        0.62,
        [0, 0, 1],
        i === 1 ? 0x715149 : mid,
        false,
      );
    }
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++)
        lock(
          [
            [s * 0.788, 0.52, 0.32 - i * 0.043],
            [s * 0.889, 0.258, 0.182 - i * 0.044],
            [s * 0.823, -0.136, 0.093 - i * 0.057],
          ],
          0.024,
          0.64,
          [s, 0, 0],
          0x816b61,
          false,
        );
  } else {
    for (let i = 0; i < 6; i++) {
      const k = i * 0.101;
      lock(
        [
          [-0.672, 0.696, 0.262],
          [-0.348, 0.935 + k * 0.59, 0.803 - k * 0.47],
          [0.137, 0.828 + k, 0.995 - k * 0.7],
          [0.622, 0.576 + k * 0.721, 0.799 - k * 0.514],
          [0.883, 0.252 + k * 0.37, 0.246],
        ],
        0.223,
        0.613,
        [0, 0.34, 1],
        i % 2 ? mid : hair,
      );
    }
    lock(
      [
        [-0.44, 0.919, 0.677],
        [-0.153, 0.71, 0.959],
        [0.331, 0.512, 0.931],
        [0.493, 0.277, 0.779],
      ],
      0.135,
      0.74,
    );
    lock(
      [
        [-0.352, 0.915, 0.495],
        [-0.75, 0.736, 0.566],
        [-0.848, 0.282, 0.446],
        [-0.792, 0.036, 0.351],
      ],
      0.153,
      0.67,
    );
  }
}

export function face(parent, style) {
  const { lida, mark, hair, skin } = style;
  const head = node(parent, 0, 0.696, 0);
  const p = node(head, 0, 0, 0.019);
  p.scale.setScalar(lida ? 0.11 : 0.116);
  const width = mark ? 1.074 : lida ? 0.97 : 1;
  const blush = new Color(lida ? 0xcc534b : 0xb04934);
  const rows = [
    [-1.053, 0.035, 0.061, 0.378],
    [-1.021, 0.218, 0.245, 0.25],
    [-0.948, 0.338, 0.392, 0.186],
    [-0.82, lida ? 0.466 : 0.548, 0.516, 0.1],
    [-0.65, lida ? 0.579 : 0.651, 0.627, 0.022],
    [-0.418, 0.726, 0.731, -0.009],
    [-0.221, 0.81, 0.807, -0.046],
    [0.003, 0.825, 0.844, -0.053],
    [0.26, 0.839, 0.876, -0.06],
    [0.577, 0.818, 0.868, -0.083],
    [0.869, 0.7, 0.781, -0.126],
    [1.086, 0.479, 0.61, -0.125],
    [1.21, 0.233, 0.246, -0.09],
    [1.247, 0.007, 0.004, -0.09],
  ];
  const profile = (y) => {
    let i = 1;
    while (i < rows.length - 1 && rows[i][0] < y) i++;
    const f = MathUtils.clamp(
      (y - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]),
      0,
      1,
    );
    const a = f * f * (3 - 2 * f);
    return [1, 2, 3].map((k) =>
      mix(rows[i - 1][k], rows[i][k], mix(f, a, 0.14)),
    );
  };
  function sculpt(x, y) {
    const side = abs(x);
    const nose =
      gaussian(x, 0.093 + 0.018 * gaussian(y + 0.32, 0.093)) *
      (0.153 * gaussian(y + 0.158, 0.327) +
        (mark ? 0.227 : lida ? 0.138 : 0.198) * gaussian(y + 0.298, 0.102));
    const wing =
      0.093 * gaussian(side - 0.106, 0.069) * gaussian(y + 0.34, 0.065);
    const cheek =
      0.073 * gaussian(side - 0.44, 0.205) * gaussian(y + 0.221, 0.167);
    const orbit = -0.066 * gaussian(side - 0.336, 0.211) * gaussian(y, 0.129);
    const brow =
      0.048 * gaussian(side - 0.339, 0.279) * gaussian(y - 0.152, 0.09);
    const mouth = 0.085 * gaussian(x, 0.29) * gaussian(y + 0.566, 0.148);
    const chin = 0.088 * gaussian(x, 0.257) * gaussian(y + 0.86, 0.169);
    return nose + wing + cheek + orbit + brow + mouth + chin;
  }
  function front(x, y) {
    const [w, h, z] = profile(y);
    return (
      z + h * Math.sqrt(Math.max(0, 1 - (x / (w * width)) ** 2)) + sculpt(x, y)
    );
  }
  grid(
    p,
    skin,
    88,
    72,
    (u, v) => {
      const y = -1.053 + 2.3 * v,
        [w, h, z] = profile(y),
        a = u * tau,
        x = w * sin(a) * width;
      const mask = smooth(cos(a), 0.04, 0.51);
      const flush =
        (gaussian(abs(x) - 0.455, 0.22) * gaussian(y + 0.239, 0.163) * 0.37 +
          gaussian(x, 0.16) * gaussian(y + 0.319, 0.094) * 0.25) *
        mask;
      const shadow =
        1 -
        mask *
          (0.255 * gaussian(abs(x) - 0.35, 0.23) * gaussian(y - 0.025, 0.162) +
            0.21 * gaussian(x, 0.154) * gaussian(y + 0.404, 0.049)) -
        0.28 * smooth(-y, 0.87, 1.07);
      return [
        x,
        y,
        z + h * cos(a) + sculpt(x, y) * mask,
        shadow,
        new Color(skin).lerp(blush, flush),
      ];
    },
    true,
  );
  const eyes = [],
    brows = [],
    pupils = [];
  for (const s of [-1, 1]) {
    if (lida)
      for (let i = 0; i < 17; i++) {
        const x = s * (0.243 + 0.294 * abs(sin(i * 4.283 + s))),
          y = -0.191 - 0.094 * abs(cos(i * 42.271 + s * 0.59));
        const size = 0.004 + 0.0065 * abs(sin(i * 14.5));
        orb(
          p,
          0xcc8469,
          x,
          y,
          front(x, y) + 0.001,
          size,
          0.93 * size,
          0.004,
          0,
          6,
        );
      }
    const X = 0.344 * s * width;
    orb(
      p,
      skin,
      0.825 * width * s,
      -0.147,
      -0.006,
      0.135,
      0.214,
      0.117,
      -0.15 * s,
    );
    orb(p, 0xba654b, 0.872 * width * s, -0.144, 0.069, 0.065, 0.124, 0.039);
    if (lida) {
      orb(p, 0xffcf76, 0.889 * s, -0.331, 0.091, 0.049, 0.049, 0.05);
      orb(p, 0xffedc9, 0.898 * s, -0.461, 0.133, 0.049, 0.113, 0.05);
    }
    const irisColor = lida ? 0x406e67 : mark ? 0x694329 : 0x457088;
    const eye = node(p, X, 0, 0);
    eyes.push(eye);
    const w = lida ? 0.204 : 0.189,
      h = lida ? 0.105 : 0.086;
    const edge = (q, top) =>
      0.021 * q + (top ? 1 : -0.708) * h * pow(Math.max(0, 1 - q * q), 0.79);
    const glass = (q, y) =>
      front(X + s * w * q, y) +
      0.023 +
      0.052 * (1 - q * q) -
      0.015 * (y / h) ** 2;
    grid(eye, 0xffefd7, 34, 9, (u, v) => {
      const q = (2 * u - 1) * s,
        y = mix(edge(q, false), edge(q, true), v);
      return [w * q * s, y, glass(q, y), 1 - 0.32 * v * v];
    });
    const pupil = node(eye);
    pupils.push(pupil);
    const Z = glass(-0.068, 0);
    const radius = h * 0.863;
    orb(
      pupil,
      0x241b20,
      -s * 0.012,
      0.009,
      Z,
      radius,
      0.993 * radius,
      0.024,
      0,
      20,
    );
    orb(
      pupil,
      irisColor,
      -s * 0.012,
      0.007,
      Z + 0.008,
      radius * 0.91,
      radius * 0.95,
      0.024,
      0,
      20,
    );
    orb(
      pupil,
      0x100f18,
      -s * 0.012,
      0.018,
      Z + 0.019,
      radius * 0.58,
      radius * 0.694,
      0.019,
      0,
      16,
    );
    orb(
      pupil,
      0xfffdfa,
      -s * 0.012 + 0.025,
      0.048,
      Z + 0.039,
      0.023,
      0.023,
      0.011,
    );
    orb(
      pupil,
      0xfceaba,
      -s * 0.012 - 0.028,
      -0.018,
      Z + 0.034,
      0.009,
      0.009,
      0.009,
    );
    for (let top of [true, false]) {
      const curve = [];
      for (let i = 0; i <= 10; i++) {
        const q = i * 0.2 - 1,
          y = edge(q, top);
        curve.push([w * s * q, y, glass(q, y) + 0.006]);
      }
      strand(
        eye,
        top ? hair : 0x8e4e42,
        curve,
        (v) => (top ? 0.021 : 0.009) * (0.412 + 0.748 * sin(pi * v)),
        0.91,
        [0, 0, 1],
        16,
      );
      if (top)
        strand(
          p,
          0xa25940,
          curve.map(([x, y]) => [
            X + x,
            y + 0.057,
            front(X + x, y + 0.057) + 0.005,
          ]),
          (v) => 0.009 * sin(pi * v),
          0.71,
        );
    }
    seal(pupil);
    seal(eye);
    const brow = node(p, 0, 0, 0);
    brows.push(brow);
    const arc = [];
    for (let i = 0; i <= 10; i++) {
      let f = i / 10,
        x = s * (0.127 + 0.481 * f) * width,
        y = 0.197 + 0.067 * sin(f * pi) + 0.018 * f + (lida ? 0.045 : 0);
      arc.push([x, y, front(x, y) + 0.019]);
    }
    strand(
      brow,
      hair,
      arc,
      (f) =>
        (mark ? 0.059 : lida ? 0.032 : 0.044) *
        (0.22 + 0.84 * pow(sin(pi * f), 0.49)) *
        (1.27 - 0.72 * f),
      0.62,
      [0, 0, 1],
      16,
    );
    seal(brow);
    orb(
      p,
      0x854232,
      0.099 * s,
      -0.367,
      front(0.099, -0.367),
      0.042,
      0.017,
      0.013,
      -0.212 * s,
    );
  }
  if (mark) {
    // Beard follows the chin, with tapered cheek line and separate moustache.
    grid(p, hair, 56, 20, (u, v) => {
      const a = (u - 0.5) * 3.73;
      const y = -1.15 + v * (0.364 + 0.6 * pow(abs(sin(a * 0.827)), 1.6));
      const [w, h, z] = profile(Math.max(-0.951, y));
      const f = 0.012 + 0.988 * smooth(y, -1.157, -0.988);
      return [
        (width * w + 0.06) * sin(a) * f,
        y,
        (z + h * cos(a) + 0.104) * f + 0.39 * (1 - f),
        0.8 + 0.15 * cos(41 * a),
      ];
    });
    for (let s of [-1, 1]) {
      const path = [
        [0.002, -0.471, 0.82],
        [0.148, -0.466, 0.791],
        [0.266, -0.523, 0.722],
        [0.345, -0.747, 0.612],
      ];
      strand(
        p,
        hair,
        path.map(([x, y, z]) => [x * s, y, z]),
        (t) => 0.045 + 0.038 * sin(t * pi),
        0.62,
      );
      strand(
        p,
        hair,
        [
          [s * 0.802, 0.134, 0.196],
          [s * 0.817, -0.254, 0.19],
          [s * 0.684, -0.569, 0.381],
          [s * 0.441, -0.793, 0.517],
        ],
        (t) => 0.061 + 0.103 * t,
        0.66,
        [s * 0.62, 0, 0.59],
      );
    }
  }
  const widthLip = lida ? 0.226 : 0.222,
    lipColor = lida ? 0x9c2d3d : 0x995347;
  const lower = node(p),
    cavity = node(p, 0, -0.579, 0);
  const lip = (x) => front(x, -0.566) + 0.013;
  grid(cavity, 0x421720, 26, 5, (u, v) => {
    const q = u * 2 - 1,
      x = q * widthLip;
    return [x, -0.143 * v * (1 - q * q * q * q), lip(x) + 0.004];
  });
  grid(cavity, 0xf5dcc6, 19, 2, (u, v) => {
    const q = (u * 2 - 1) * 0.79,
      x = q * widthLip;
    return [x, -0.032 * v * (1 - q * q), lip(x) + 0.006];
  });
  for (const top of [true, false]) {
    grid(
      top ? p : lower,
      top ? lipColor : lida ? 0xc54a54 : 0xbe7060,
      32,
      7,
      (u, v) => {
        const q = u * 2 - 1,
          x = q * widthLip;
        const y =
          -0.58 -
          0.006 * q * q +
          (1 - q * q) *
            (top ? 0.066 + 0.028 * gaussian(abs(q) - 0.34, 0.19) : -0.078) *
            v;
        return [
          x,
          y,
          lip(x) + 0.012 + 0.021 * sin(v * pi) * (1 - q * q),
          1 - 0.23 * v,
        ];
      },
    );
  }
  seal(cavity);
  seal(lower);
  hairdo(p, style);
  seal(p);
  const lips = lower.children[0].geometry.attributes.position;
  const lipBase = lips.array.slice();
  const corners = cavity.children[0].geometry.attributes.position;
  const rest = corners.array.slice();

  const surface = p.children.find((child) => child.isMesh).geometry.attributes
      .position,
    chin = [],
    upperLip = [];
  for (let i = 0; i < surface.count; i++) {
    const y = surface.getY(i);
    const w = smooth(-y, 0.614, 0.874) * smooth(surface.getZ(i), -0.02, 0.395);
    if (w > 0) chin.push([i, y, w]);
    const q = abs(surface.getX(i) / widthLip);
    if (
      y > -0.61 &&
      y < -0.449 &&
      q < 1.05 &&
      surface.getZ(i) > lip(surface.getX(i)) + 0.006
    )
      upperLip.push([i, y, q * q]);
  }
  cavity.scale.y = 0.01;
  return {
    head,
    express(time, voice, blink, emotion) {
      const open = pow(voice, 0.72);
      // Move the lip along a bow so the commissures stay attached on vowels.
      const cornerDrop = 0.001 + 0.044 * open + 0.037 * abs(emotion);
      const pos = lips;
      for (let i = 0; i < pos.count; i++) {
        const q = lipBase[i * 3] / widthLip;
        pos.setY(
          i,
          lipBase[3 * i + 1] - 0.129 * open * (1 - q ** 4) - cornerDrop * q * q,
        );
        pos.setZ(i, lipBase[3 * i + 2] + 0.011 * open * (1 - q * q));
      }
      pos.needsUpdate = true;
      for (let i = 0; i < corners.count; i++) {
        const q = rest[3 * i] / widthLip;
        corners.setY(i, rest[3 * i + 1] * (open + 0.018) - cornerDrop * q * q);
      }
      corners.needsUpdate = true;
      const skinPos = surface;
      for (const [i, y, q] of upperLip) skinPos.setY(i, y - cornerDrop * q);
      for (const [i, y, w] of chin) skinPos.setY(i, y - 0.057 * open * w);
      skinPos.needsUpdate = true;
      cavity.scale.set(1, 1, 1);
      for (let i = 0; i < 2; i++) {
        const glance =
          0.018 * sin(time * 0.85) + 0.013 * Math.tanh(4 * sin(time * 2.25));
        pupils[i].position.set(
          glance,
          0.009 * cos(time * 1.273),
          glance * (i ? -0.41 : 0.41),
        );
        eyes[i].scale.y = (1 - 0.943 * blink) * (1 + 0.18 * emotion);
        brows[i].position.y =
          0.017 * sin(time * 2.75 + i * 0.58) + emotion * 0.078 + voice * 0.032;
        brows[i].rotation.z = (i ? 1 : -1) * (-0.085 * emotion);
      }
    },
  };
}
