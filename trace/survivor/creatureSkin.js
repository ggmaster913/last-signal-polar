import * as T from "three";
import {
  node,
  seal,
  grid,
  form,
  strand,
  panel,
  sin,
  cos,
  tau,
  pi,
  abs,
  mix,
} from "../signal/actorForm.js";

const tar = 0x13171c,
  char = 0x282927,
  ivory = 0x938970,
  blue = 0x24313a,
  ochre = 0x72472d,
  tape = 0x6c715b;
const skin = [0x493e34, 0x938872, 0x3b3830],
  ridge = [0x72604d, 0xbbb49d, 0x635846];

function filament(p, c, path, r, end = 0.001, n = 8, depth = 1) {
  strand(
    p,
    c,
    path,
    (u) => mix(r, end, u) * (0.93 + 0.09 * cos(5 * pi * u)),
    depth,
    [0.052, 0, 1],
    n,
    6,
  );
}
function loft(p, c, rows, n = 24, irregular = 0.08) {
  form(p, c, rows, n, (q, a, t, i) => {
    const wav =
      sin(a * 5 + i * 0.33) +
      0.52 * sin(a * 9 + i * 0.69) +
      0.22 * cos(a * 15 - i);
    const size = 1 + irregular * wav;
    q[0] *= size;
    q[2] += rows[i][2] * irregular * wav;
    q[1] += 0.084 * rows[i][1] * sin(a * 3 + t * 2);
    q[3] *= 0.81 + 0.18 * wav + 0.09 * sin(9 * a + 7 * i);
  });
}
function web(p, c, base, tip, r, count, spread) {
  const [x, y, z] = base,
    [X, Y, Z] = tip;
  for (let j = 0; j < count; j++) {
    const u = j * 2.4;
    const offset = cos(u) * spread;
    filament(
      p,
      c,
      [
        base,
        [
          x * 0.64 + X * 0.36 + offset * 0.47,
          y * 0.64 + Y * 0.36 + sin(u) * spread * 0.45,
          z * 0.64 + Z * 0.36 + offset * 0.68,
        ],
        [
          x * 0.24 + X * 0.76 + offset,
          y * 0.24 + Y * 0.76 + sin(u) * spread,
          z * 0.24 + Z * 0.76 + sin(u) * spread * 0.38,
        ],
        [
          X + offset * 0.44,
          Y - spread * (0.5 + 0.29 * sin(u)),
          Z + offset * 0.84,
        ],
      ],
      r * (0.54 + 0.39 * cos(j * 1.71)),
      0.001,
      9,
    );
  }
}
// A small slit of light under an irregular cartilaginous cage.
function core(p, kind, z) {
  const frame = node(p, 0, 0, z);
  const w = kind === 0 ? 0.047 : 0.054;
  frame.scale.set(0.98, 0.83, 1);
  form(
    frame,
    tar,
    [
      [-0.148, 0.004, 0.001],
      [-0.091, w, 0.029],
      [0.018, w * 1.24, 0.052],
      [0.112, w, 0.034],
      [0.168, 0.01, 0.002],
    ],
    13,
  );
  for (let s of [-1, 1]) {
    filament(
      frame,
      ridge[kind],
      [
        [0, -0.162, 0.006],
        [s * w * 0.84, -0.09, 0.049],
        [s * w, 0.022, 0.06],
        [s * 0.042, 0.119, 0.045],
        [s * 0.006, 0.176, -0.018],
      ],
      0.014,
      0.006,
    );
    for (let j = 0; j < 5; j++) {
      const y = (j - 2) * 0.048;
      filament(
        frame,
        tar,
        [
          [s * w * 1.31, y, -0.021],
          [s * w * 0.81, y + 0.013, 0.041],
          [
            s * w * (0.07 + 0.21 * sin(j * 2)),
            y - 0.013,
            0.069 - 0.013 * abs(j - 2),
          ],
        ],
        0.012,
        0.002,
        5,
      );
    }
  }
  seal(frame);
  const glow = node(frame, 0, 0, 0.042);
  glow.name = "ember";
  loft(
    glow,
    0xffffff,
    [
      [-0.112, 0.001, 0.002],
      [-0.063, 0.021, 0.014, 0.004, 1, 0.007],
      [-0.025, 0.028, 0.017, 0, 1, -0.008],
      [0.006, 0.041, 0.025],
      [0.047, 0.022, 0.019, 0.002, 1, 0.009],
      [0.092, 0.017, 0.016],
      [0.127, 0.001, 0.001],
    ],
    12,
    0.19,
  );
  seal(glow);
}
function leech(body, detail, head) {
  // Arched carapace narrowing into a crumpled underside.
  loft(
    body,
    skin[0],
    [
      [-0.54, 0.005, 0.01, -0.296],
      [-0.465, 0.124, 0.182, -0.297],
      [-0.37, 0.218, 0.301, -0.204],
      [-0.287, 0.292, 0.451, -0.094],
      [-0.142, 0.313, 0.48, -0.076],
      [0.002, 0.279, 0.438, -0.064],
      [0.081, 0.279, 0.32, -0.102],
      [0.147, 0.176, 0.23, -0.1],
      [0.211, 0.073, 0.138, -0.153],
      [0.225, 0.001, 0.002, -0.172],
    ],
    32,
    0.096,
  );
  for (let s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      let z = -0.48 + j * 0.118,
        x = 0.32 - 0.012 * (3 - j) ** 2;
      filament(
        body,
        j % 2 ? skin[0] : ridge[0],
        [
          [0, 0.143, z - 0.044],
          [s * x * 0.65, 0.104, z],
          [s * x, -0.015, z + 0.039],
          [s * x * 1.12, -0.17, z + 0.055],
          [s * 0.091, -0.368, z + 0.018],
        ],
        0.043,
        0.012,
        9,
        0.62,
      );
      if (j < 5)
        filament(
          detail,
          ridge[0],
          [
            [s * x, 0.006, z],
            [s * x * 1.21, 0.169, z - 0.08],
            [s * x * 1.38, 0.228 + 0.073 * sin(j), z - 0.25],
          ],
          0.029,
        );
    }
    web(
      detail,
      char,
      [s * 0.196, 0.071, -0.239],
      [s * 0.276, -0.296, -0.764],
      0.024,
      7,
      0.139,
    );
  }
  // Sucker with a central dark throat and two rings of inward-curving cilia.
  grid(
    head,
    tar,
    42,
    8,
    (u, v) => {
      const a = u * tau,
        r = 0.012 + 0.18 * v,
        flute = 0.013 * sin(13 * a);
      return [
        r * cos(a) * (1 + 0.08 * sin(3 * a)),
        r * 1.16 * sin(a),
        0.034 + 0.16 * v + 0.054 * sin(v * pi) + flute,
        0.14 + 0.65 * v,
      ];
    },
    true,
  );
  for (let row = 0; row < 2; row++) {
    const path = [];
    for (let j = 0; j <= 36; j++) {
      const a = (j / 36) * tau,
        r = 0.173 + 0.022 * row + 0.009 * sin(3 * a);
      path.push([
        r * cos(a),
        r * 1.13 * sin(a),
        0.195 - 0.057 * row + 0.017 * sin(7 * a),
      ]);
    }
    strand(
      head,
      row ? skin[0] : ridge[0],
      path,
      (t) => 0.028 + 0.008 * sin(t * 17 * tau),
      1,
      [0, 0, 1],
      48,
      7,
    );
    for (let j = 0; j < 23; j++) {
      const a = (tau * (j + 0.38 * row)) / 23,
        r = 0.159 - 0.044 * row,
        s = cos(a),
        c = 1.151 * sin(a);
      filament(
        head,
        j % 6 ? ivory : 0x655640,
        [
          [s * r, c * r, 0.185 - row * 0.034],
          [s * r * 0.8, c * r * 0.8, 0.214 - row * 0.047],
          [
            s * r * (0.51 + 0.16 * sin(j * 1.12)),
            c * r * 0.55,
            0.174 - row * 0.057,
          ],
        ],
        0.011,
        0.0005,
        4,
      );
    }
  }
  for (let s of [-1, 1])
    web(
      head,
      skin[0],
      [s * 0.162, 0.024, 0.13],
      [s * 0.289, -0.032, 0.363],
      0.019,
      5,
      0.101,
    );
  for (let s of [-1, 1]) {
    web(
      detail,
      skin[0],
      [s * 0.193, 0.111, 0.14],
      [s * 0.258, -0.154, 0.35],
      0.019,
      7,
      0.107,
    );
    web(
      detail,
      ridge[0],
      [s * 0.13, 0.135, -0.181],
      [s * 0.297, 0.054, -0.294],
      0.017,
      4,
      0.058,
    );
  }
  core(body, 0, 0.425);
}

function blind(body, fine, head) {
  // Twisted lumbar column, concave flanks, a shoulder raised above the other.
  loft(
    body,
    skin[1],
    [
      [-0.405, 0.025, 0.02, -0.08],
      [-0.355, 0.166, 0.122, -0.072],
      [-0.292, 0.202, 0.137, -0.051],
      [-0.217, 0.158, 0.11, -0.048],
      [-0.143, 0.129, 0.115, -0.04],
      [-0.039, 0.17, 0.132, -0.019],
      [0.062, 0.207, 0.161, -0.021],
      [0.174, 0.254, 0.173, -0.033],
      [0.261, 0.333, 0.162, -0.053],
      [0.312, 0.326, 0.126, -0.053],
      [0.36, 0.209, 0.119, -0.054],
      [0.409, 0.138, 0.103, -0.018],
      [0.494, 0.092, 0.088, 0.057],
      [0.556, 0.081, 0.084, 0.134],
      [0.636, 0.065, 0.062, 0.16],
      [0.66, 0.004, 0.004, 0.161],
    ],
    32,
    0.052,
  );
  for (let s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const y = 0.282 - j * 0.056,
        w = 0.273 - 0.018 * j;
      filament(
        body,
        0x8d7d64,
        [
          [0, y + 0.032, -0.157],
          [s * w * 0.83, y + 0.013, -0.117],
          [s * w, y - 0.038, 0.01],
          [s * w * 0.72, y - 0.076, 0.103 - j * 0.006],
          [s * 0.045, y - 0.103, 0.135 - j * 0.006],
        ],
        0.023,
        0.008,
        10,
        0.47,
      );
    }
    filament(
      body,
      skin[1],
      [
        [s * 0.315, 0.249, -0.018],
        [s * 0.187, 0.371, -0.084],
        [s * 0.075, 0.482, 0.071],
        [s * 0.058, 0.589, 0.189],
      ],
      0.068,
      0.018,
      11,
    );
    for (let j = 0; j < 8; j++) {
      let x = s * (0.058 + 0.011 * j);
      filament(
        fine,
        j % 2 ? 0x605d51 : ridge[1],
        [
          [s * 0.094, 0.659, 0.124],
          [x, 0.484, 0.117 - j * 0.01],
          [x * 1.28, 0.382, 0.049],
          [x * 1.69, 0.285, 0.117],
          [s * 0.047, 0.125, 0.171],
        ],
        0.005 + j * 0.001,
        0.002,
        12,
      );
    }
    web(
      fine,
      0x665c4c,
      [s * 0.224, 0.234, -0.125],
      [s * 0.25, -0.43, -0.122],
      0.01,
      7,
      0.081,
    );
  }
  for (let k = 0; k < 9; k++) {
    const y = 0.391 - 0.08 * k;
    filament(
      fine,
      0x605d51,
      [
        [0, y, -0.141],
        [0.021 * sin(k), y - 0.02, -0.187],
        [0.027 * sin(k), y + 0.065, -0.208],
      ],
      0.036,
    );
  }
  // The face has no eye sockets. A membrane stretches over a split jaw.
  loft(
    head,
    skin[1],
    [
      [-0.224, 0.009, 0.009, 0.089],
      [-0.197, 0.067, 0.083, 0.066],
      [-0.126, 0.109, 0.103, 0.031],
      [-0.061, 0.126, 0.121, 0.012],
      [0.021, 0.141, 0.139, 0.004],
      [0.091, 0.14, 0.152, -0.008],
      [0.164, 0.117, 0.144, -0.023],
      [0.21, 0.079, 0.113, -0.039],
      [0.242, 0.036, 0.044, -0.051],
      [0.25, 0.001, 0.001, -0.052],
    ],
    36,
    0.032,
  );
  grid(head, 0x060709, 14, 20, (u, v) => {
    const x = (u - 0.5) * (0.088 + 0.017 * sin(v * 13)) * sin(v * pi) ** 0.52;
    return [
      x + 0.009 * cos(v * 5),
      -0.227 + 0.256 * v,
      0.169 - 0.028 * v + 0.01 * sin(v * 3) - x * x,
      0.45,
    ];
  });
  for (let s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = s * (0.052 + j * 0.018);
      filament(
        head,
        j % 2 ? skin[1] : 0x716c5e,
        [
          [s * 0.009, -0.219, 0.169],
          [x * 0.8, -0.174, 0.17 - 0.007 * j],
          [x, -0.101, 0.16 - j * 0.011],
          [x * 0.69, -0.028, 0.151 - 0.006 * j],
          [x * 0.3, 0.017 + j * 0.018, 0.145 - j * 0.003],
        ],
        0.012,
        0.0015,
        11,
        0.64,
      );
    }
    for (let j = 0; j < 8; j++) {
      const y = -0.188 + j * 0.021;
      filament(
        head,
        j % 2 ? 0x574f3e : 0x948974,
        [
          [s * 0.034, y, 0.171 + 0.034 * y],
          [s * 0.017, y + 0.016, 0.179 + 0.034 * y],
          [s * 0.011 * sin(j), y + 0.026, 0.169 + 0.034 * y],
        ],
        0.0048,
        0.001,
        4,
      );
    }
    for (let j = 0; j < 6; j++) {
      filament(
        head,
        0xbab29a,
        [
          [0.104 * s, 0.111 - 0.004 * j, 0.086],
          [0.114 * s, 0.051 + 0.005 * j, 0.092],
          [0.126 * s, -0.007 + 0.003 * j, 0.062],
          [0.124 * s, -0.069 + j * 0.007, -0.014],
        ],
        0.004,
        0.001,
      );
    }
  }
  web(
    fine,
    0x69604c,
    [0.217, 0.317, 0.032],
    [0.287, 0.07, 0.094],
    0.008,
    8,
    0.046,
  );
  for (let j = 0; j < 6; j++) {
    const v = j / 6;
    filament(
      head,
      0x574f41,
      [
        [0.082, 0.185, 0.065],
        [-0.006 + 0.069 * v, 0.157, 0.101],
        [-0.066 + 0.071 * v, 0.094, 0.131],
        [-0.095 + 0.068 * v, 0.06, 0.112],
      ],
      0.0024,
      0.0005,
      12,
    );
  }
  core(body, 1, 0.171);
}
function worker(body, fine, head) {
  // Torn oilcloth over an asymmetrical mass. The left arm has burst its seam.
  loft(
    body,
    ochre,
    [
      [-0.456, 0.005, 0.001, -0.081],
      [-0.379, 0.231, 0.188, -0.07],
      [-0.302, 0.251, 0.178, -0.058],
      [-0.257, 0.243, 0.182, -0.034],
      [-0.194, 0.254, 0.162, -0.024],
      [-0.115, 0.23, 0.177, -0.018],
      [-0.069, 0.27, 0.196],
      [0.046, 0.28, 0.209],
      [0.114, 0.312, 0.216],
      [0.192, 0.334, 0.203],
      [0.259, 0.349, 0.193, -0.04],
      [0.306, 0.274, 0.172, -0.062],
      [0.346, 0.209, 0.142, -0.079],
      [0.356, 0.01, 0.01],
    ],
    28,
    0.081,
  );
  for (let i = 0; i < 2; i++) {
    const y = i ? 0.182 : -0.222,
      w = i ? 0.339 : 0.261,
      h = i ? 0.223 : 0.196;
    loft(
      body,
      i ? tape : tar,
      [
        [y - 0.034, w, h],
        [y - 0.018, w + 0.014, h + 0.014],
        [y + 0.024, w + 0.012, h + 0.014],
        [y + 0.037, w, h],
      ],
      26,
      0.043,
    );
  }
  for (let s of [-1, 1]) {
    strand(
      body,
      blue,
      [
        [0.168 * s, -0.287, 0.149],
        [0.184 * s, 0.04, 0.189],
        [0.227 * s, 0.232, 0.184],
        [0.218 * s, 0.345, -0.04],
        [0.164 * s, 0.229, -0.184],
        [0.143 * s, -0.233, -0.18],
      ],
      0.04,
      0.34,
      [0, 0, 1],
      17,
      7,
    );
    for (let k = 0; k < 8; k++) {
      const x = s * (0.028 + k * 0.026);
      panel(body, k % 3 ? ochre : blue, [
        [x, -0.238, 0.208 - x * x],
        [x + s * 0.041, -0.266, 0.209 - x * x],
        [x - 0.031, -0.366 - 0.079 * sin(k), 0.19 - x * x],
      ]);
    }
  }
  filament(
    body,
    tar,
    [
      [0, 0.265, 0],
      [-0.083, 0.382, 0.07],
      [-0.156, 0.476, 0.13],
    ],
    0.171,
    0.124,
  );
  loft(
    head,
    blue,
    [
      [-0.212, 0.01, 0.01, 0.04],
      [-0.189, 0.155, 0.127, 0.018],
      [-0.099, 0.194, 0.192],
      [-0.012, 0.209, 0.202],
      [0.092, 0.189, 0.209],
      [0.172, 0.161, 0.144],
      [0.204, 0.079, 0.083],
      [0.217, 0.004, 0.003],
    ],
    26,
  );
  loft(
    head,
    tar,
    [
      [-0.145, 0.003, 0.004, 0.108],
      [-0.103, 0.134, 0.095, 0.101],
      [0.012, 0.154, 0.114, 0.106],
      [0.097, 0.119, 0.101, 0.118],
      [0.124, 0.013, 0.003, 0.12],
    ],
    20,
  );
  const rim = [];
  for (let j = 0; j <= 30; j++)
    rim.push([
      0.162 * cos((tau * j) / 30),
      0.134 * sin((tau * j) / 30) - 0.008,
      0.177 + 0.012 * sin(j),
    ]);
  strand(head, 0x605442, rim, 0.018, 1, [0, 0, 1], 32);
  for (let j = 0; j < 9; j++) {
    const a = 0.29 + j * 0.593 + 0.29 * sin(j * 4.6);
    const x = 0.161 * cos(a),
      y = 0.13 * sin(a);
    panel(head, j % 3 ? 0x434747 : 0x6c7465, [
      [x, y, 0.191],
      [x - 0.046 * sin(a), y + 0.048 * cos(a), 0.194],
      [x * (0.62 + 0.23 * sin(j)) - 0.029, y * (0.56 + 0.26 * cos(j)), 0.229],
    ]);
  }
  // Filter hose pulled tight across the shoulder and the remains of a hood.
  strand(
    head,
    0x252523,
    [
      [-0.08, -0.087, 0.166],
      [-0.157, -0.184, 0.224],
      [-0.26, -0.202, 0.144],
      [-0.314, -0.228, -0.008],
      [-0.189, -0.188, -0.133],
    ],
    0.035,
    1,
    [0, 0, 1],
    18,
    9,
  );
  for (let i = 0; i < 6; i++) {
    const y = -0.161 + i * 0.047;
    filament(
      head,
      0x383837,
      [
        [-0.133, y, 0.144],
        [-0.203, y + 0.021, 0.047],
        [-0.187, y + 0.053, -0.074],
      ],
      0.019,
      0.008,
    );
  }
  for (let j = 0; j < 9; j++) {
    const x = 0.013 * j;
    const y = -0.072 + 0.096 * sin(j * 0.73);
    filament(
      head,
      0x0a0b10,
      [
        [-0.047 + x, y, 0.19],
        [0.006 + x, y - 0.042, 0.212],
        [0.06 + x, y - 0.038, 0.221],
        [0.047 + x, y + 0.017, 0.227],
      ],
      0.016,
      0.001,
    );
  }
  web(
    head,
    tar,
    [0.018, -0.031, 0.218],
    [0.11, -0.216, 0.268],
    0.017,
    12,
    0.122,
  );
  // A black fan of warped bone and frayed webbing emerging from one sleeve.
  for (let j = 0; j < 12; j++) {
    const a = j * 0.185 - 0.721,
      x = 0.393 + 0.277 * sin(a),
      y = 0.277 + 0.41 * cos(2 * a);
    filament(
      body,
      j % 2 ? char : tar,
      [
        [0.158, -0.079, 0.162],
        [0.343, 0.091, 0.04],
        [x * 0.86, 0.235 + 0.08 * sin(j), -0.067],
        [x + 0.084, y, -0.104],
        [x + 0.175, y + 0.115, -0.213],
      ],
      0.074 - 0.002 * j,
      0.002,
      9,
    );
    web(
      fine,
      skin[2],
      [0.168, 0.084, 0.186],
      [x + 0.075, y, -0.094],
      0.013,
      3,
      0.123,
    );
  }
  for (let j = 0; j < 14; j++) {
    const y = 0.172 - j * 0.026;
    filament(
      body,
      j % 3 ? tar : 0x474336,
      [
        [0.312, 0.261, -0.072],
        [0.324, 0.118, 0.193],
        [0.182, y, 0.215],
        [0.039 + 0.05 * sin(j), y - 0.094, 0.203],
      ],
      0.029,
      0.002,
      8,
    );
  }
  for (let j = 0; j < 6; j++) {
    filament(
      body,
      0x37312b,
      [
        [-0.269, 0.242, 0.109],
        [-0.171 + j * 0.009, 0.184, 0.198],
        [-0.183 + j * 0.008, 0.034, 0.198],
        [-0.218, -0.128, 0.14],
      ],
      0.007,
      0.002,
    );
    const x = -0.08 - j * 0.019;
    panel(body, j % 2 ? 0x2d3132 : 0x4c4537, [
      [x, 0.084, 0.222],
      [x + 0.024, 0.102, 0.218],
      [x - 0.018, 0.018, 0.225],
      [x - 0.028, -0.018, 0.216],
    ]);
  }
  panel(body, 0x121b23, [
    [-0.196, 0.112, 0.228],
    [-0.083, 0.115, 0.23],
    [-0.082, 0.064, 0.229],
    [-0.19, 0.067, 0.227],
  ]);
  for (let i = 0; i < 5; i++) {
    const x = -0.186 + i * 0.019;
    panel(body, 0xa99a75, [
      [x, 0.097, 0.233],
      [x + 0.012, 0.097, 0.233],
      [x + 0.01, 0.087, 0.233],
      [x, 0.087, 0.233],
    ]);
  }
  web(
    fine,
    char,
    [0.084, 0.119, 0.218],
    [-0.172, -0.243, 0.189],
    0.009,
    8,
    0.096,
  );
  core(body, 2, 0.232);
}
export function trunk(kind, chest, head) {
  const fine = node(chest);
  fine.name = "husk";
  [leech, blind, worker][kind](chest, fine, head);
  seal(chest);
  seal(fine);
  seal(head);
}

// Meshes are authored along -Y. One pair of deformable, overlapping
// segments per limb; no separate caps or exposed ball joints.
export function limb(kind, upper, lower, foot, s, index) {
  const leg = kind !== 0 && index === 0;
  const boot = kind === 2 && leg;
  const clothed = boot || (kind === 2 && s < 0);
  const c = clothed ? blue : skin[kind];
  const r =
    kind === 0
      ? index === 0
        ? s < 0
          ? 0.095
          : 0.067
        : 0.058
      : leg
        ? boot
          ? 0.133
          : 0.087
        : kind === 1
          ? 0.061
          : s > 0
            ? 0.132
            : 0.094;
  function segment(g, distal) {
    const width = r * (distal ? 0.81 : 1);
    const shape = distal
      ? [0.09, 0.44, 0.61, 0.57, 0.88, 1, 0.874, 0.809, 0.08]
      : [0.12, 0.7, 0.66, 0.7, 0.89, 1, 1.13, 0.867, 0.08];
    loft(
      g,
      c,
      shape.map((a, j) => [
        -1.121 + j * 0.156,
        width * a,
        width * a * 1.09,
        width * (distal ? -0.37 : 0.28) * sin((j * pi) / 8),
        j === 1 ? 0.66 : 1,
      ]),
      11,
      clothed ? 0.117 : 0.087,
    );
    if (clothed) {
      const y = distal ? -0.644 : -0.385;
      loft(
        g,
        distal ? tar : tape,
        [
          [y - 0.08, width, width],
          [y - 0.056, width * 1.159, width * 1.164],
          [y + 0.057, width * 1.16, width * 1.172],
          [y + 0.08, width, width],
        ],
        12,
        0.04,
      );
      for (let j = 0; j < 6; j++) {
        const a = (tau * j) / 6,
          x = sin(a) * width,
          z = cos(a) * width;
        panel(g, j % 3 ? blue : 0x3b3f3d, [
          [x, -0.54, z],
          [x + 0.52 * z, -0.436, z - 0.54 * x],
          [x * 1.31, -0.931 + 0.123 * cos(j), z * 1.22],
        ]);
      }
    } else {
      for (let j = 0; j < (kind === 2 ? 7 : 3); j++) {
        const a = j * 2.4;
        const x = sin(a) * width,
          z = cos(a) * width;
        filament(
          g,
          j % 2 ? ridge[kind] : c,
          [
            [x * 0.62, 0, z * 0.77],
            [x, -0.281, z + (distal ? -0.23 : 0.278) * r],
            [x * 0.95, -0.611, z * 0.77],
            [x * 0.436, -1.035, z * 0.52],
          ],
          width * 0.167,
          width * 0.037,
          6,
          0.57,
        );
      }
    }
    if (!leg && (!distal || kind === 2)) {
      filament(
        g,
        kind === 1 ? ridge[1] : char,
        [
          [0, -0.678, -width * 0.316],
          [s * width * 0.47, -0.919, -width * 0.88],
          [s * width, -1.133, -width * 2.94],
        ],
        width * 0.528,
        0.001,
        6,
      );
    }
    seal(g);
  }
  segment(upper, false);
  segment(lower, true);
  if (boot) {
    loft(
      foot,
      0x302f2d,
      [
        [-0.088, 0.002, 0.002, 0.049],
        [-0.083, 0.104, 0.172, 0.057],
        [-0.046, 0.108, 0.181, 0.055],
        [0.022, 0.098, 0.164, 0.041],
        [0.072, 0.094, 0.098, 0],
        [0.153, 0.094, 0.092, 0],
        [0.159, 0.008, 0.008],
      ],
      16,
      0.032,
    );
    loft(
      foot,
      tar,
      [
        [-0.095, 0.101, 0.174, 0.057],
        [-0.062, 0.109, 0.181, 0.056],
        [-0.048, 0.102, 0.175, 0.054],
      ],
      15,
      0.012,
    );
  } else if (leg || kind === 0) {
    const count = kind === 0 ? 3 : 5;
    for (let i = 0; i < count; i++) {
      let x = (i - (count - 1) / 2) * 0.043,
        z = 0.183 - 0.27 * abs(x);
      filament(
        foot,
        c,
        [
          [0, 0.048, 0],
          [x * 0.56, -0.021, 0.03],
          [x, -0.045, z * 0.64],
          [x * 1.33, -0.068, z],
        ],
        0.034,
        0.003,
        6,
      );
    }
  } else {
    loft(
      foot,
      c,
      [
        [-0.179, 0.021, 0.012],
        [-0.13, 0.082, 0.046],
        [-0.093, 0.076, 0.052],
        [0.003, 0.049, 0.046],
        [0.047, 0.031, 0.032],
        [0.052, 0.001, 0.001],
      ],
      13,
    );
    for (let j = 0; j < (kind === 1 ? 5 : 8); j++) {
      const x = s * (j - 2) * 0.029,
        d = 0.327 + 0.088 * sin(j * 1.62) + 0.043 * kind;
      filament(
        foot,
        j % 2 ? c : ridge[kind],
        [
          [x * 0.76, -0.097, 0.006],
          [x * 1.287, -0.176, 0.032],
          [x * 1.84, -d * 0.79, 0.047 + 0.037 * sin(j)],
          [x * 1.91 - 0.04 * s, -d, 0.139],
          [x * 1.41 - 0.078 * s, -d - 0.034, 0.178],
        ],
        kind === 1 ? 0.022 : 0.034,
        0.001,
        9,
      );
    }
  }
  seal(foot);
}

// Stable mottling in bind space, modulated by a tileable granular albedo.
// MeshLambertMaterial intentionally has no specular response.
export function hideMap() {
  const size = 128,
    pixels = new Uint8Array(size * size * 4);
  let seed = 723;
  for (let i = 0; i < size * size; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const n = (seed >>> 0) / 4294967296;
    const c = Math.round(252 - 164 * n ** 4);
    pixels.set([c, c, c, 255], i * 4);
  }
  const texture = new T.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.minFilter = T.LinearMipMapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return new T.MeshLambertMaterial({
    map: texture,
    vertexColors: true,
    side: T.DoubleSide,
    emissive: 0x020306,
  });
}
export function finish(m, material) {
  const { position: pos, color: c } = m.geometry.attributes;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const warp =
      sin(22 * x + 7 * cos(11 * y - 4 * z)) +
      cos(23 * z + 7 * y) +
      0.67 * cos(72 * x - 42 * y + 57 * z);
    const shade = Math.max(
      0.068,
      0.635 + 0.181 * warp - 0.172 * abs(sin(57 * x + 33 * y - 47 * z)),
    );
    c.setXYZ(i, c.getX(i) * shade, c.getY(i) * shade, c.getZ(i) * shade);
    uv[i * 2] = (x + z * 0.72) * 3.5;
    uv[i * 2 + 1] = (y - z * 0.47) * 3.5;
  }
  m.geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
  m.material = material;
  m.castShadow = pos.count >= 160;
  m.receiveShadow = true;
}
