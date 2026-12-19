import * as T from "three";
import { face } from "../signal/actorFace.js";
import {
  node,
  orb,
  seam,
  strand,
  grid,
  form,
  panel,
  seal,
  pi,
  sin,
  cos,
  tau,
  abs,
  mix,
  smooth,
  V,
} from "../signal/actorForm.js";
import { skin } from "./aliceCoat.js";

function cap(p) {
  const wool = 0x234044,
    thread = 0x4d6762;
  // Broad watch cap cuff, with a slight tilt and ear coverage.
  form(
    p,
    wool,
    [
      [0.436, 1.025, 1.115, -0.056],
      [0.568, 1.083, 1.127, -0.056],
      [0.87, 1.017, 1.074, -0.08],
      [1.147, 0.854, 0.896, -0.109],
      [1.37, 0.62, 0.696, -0.162],
      [1.485, 0.381, 0.46, -0.232],
      [1.52, 0.133, 0.254, -0.278],
      [1.516, 0.003, 0.002, -0.304],
    ],
    64,
    (q, a, v) => {
      q[1] += 0.068 * sin(a) + 0.087 * cos(a);
      q[3] *= 0.72 + 0.15 * cos(24 * a + v) + 0.12 * sin(a * 6);
    },
  );
  form(
    p,
    wool,
    [
      [0.374, 0.942, 1.051, -0.056, 0.42],
      [0.416, 1.094, 1.138, -0.056],
      [0.493, 1.114, 1.156, -0.056],
      [0.769, 1.08, 1.137, -0.07],
      [0.803, 1.029, 1.087, -0.07],
    ],
    112,
    (q, a, v, i) => {
      q[1] += 0.08 * sin(a) + 0.089 * cos(a);
      q[3] *= 0.79 + 0.21 * cos(56 * a);
    },
  );
  for (let i = 0; i < 2; i++) {
    const points = [];
    for (let j = 0; j < 41; j++) {
      const a = (j / 40) * tau;
      points.push([
        sin(a) * (1.098 - 0.017 * i),
        0.476 + 0.278 * i + 0.08 * sin(a) + 0.09 * cos(a),
        cos(a) * (1.151 - 0.013 * i) - 0.058,
      ]);
    }
    seam(p, thread, points, 0.012);
  }
  // Small woven mountain emblem on the cuff.
  const badge = node(p, 0.42, 0.714, 1.006);
  badge.rotation.set(-0.037, 0.395, 0.056);
  panel(badge, 0x1d282a, [
    [-0.191, -0.114, 0],
    [0.191, -0.114, 0],
    [0.191, 0.114, 0],
    [-0.191, 0.114, 0],
  ]);
  panel(badge, 0xeca657, [
    [-0.146, -0.076, 0.006],
    [-0.039, 0.078, 0.006],
    [0.069, -0.076, 0.006],
  ]);
  panel(badge, 0xeee1c1, [
    [-0.017, -0.076, 0.012],
    [0.064, 0.024, 0.012],
    [0.149, -0.076, 0.012],
  ]);
  seal(badge);
  for (let s of [-1, 1]) {
    const lock = [
      [s * 0.754, 0.516, 0.548],
      [s * 0.733, 0.108, 0.569],
      [s * 0.716, -0.226, 0.49],
      [s * 0.757, -0.635, 0.422],
      [s * 0.703, -0.849, 0.384],
    ];
    strand(p, 0x3b2222, lock, (v) => 0.069 * (1 - v * v), 0.65);
    strand(
      p,
      0x764633,
      lock.map(([x, y, z]) => [x, y, z + 0.029]),
      (v) => 0.011 * (1 - v * v),
    );
  }
  seal(p);
}

// Read the existing sculpt at construction time so the veins hug both cheeks.
// Only the facial surface participates; the fringe and eyebrows sit above it.
function traces(p) {
  const mesh = p.children.find((o) => o.isMesh);
  const source = mesh.geometry;
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", source.attributes.position);
  geo.setIndex(
    new T.BufferAttribute(source.index.array.subarray(0, 88 * 72 * 6), 1),
  );
  const surface = new T.Mesh(geo, mesh.material);
  const ray = new T.Raycaster(V(), V(0, 0, -1));
  function point(x, y) {
    ray.ray.origin.set(x, y, 2);
    const hit = ray.intersectObject(surface, false)[0];
    return [x, y, (hit?.point.z ?? 0.53) + 0.008];
  }
  const dark = node(p),
    sections = [];
  for (let s of [-1, 1]) {
    const runs = [
      [
        [0.238, -0.046],
        [0.273, -0.163],
        [0.251, -0.21],
        [0.346, -0.287],
        [0.338, -0.39],
        [0.407, -0.474],
        [0.412, -0.59],
        [0.525, -0.69],
      ],
      [
        [0.375, -0.05],
        [0.427, -0.104],
        [0.476, -0.204],
        [0.603, -0.232],
        [0.667, -0.328],
        [0.694, -0.445],
      ],
      [
        [0.484, 0.019],
        [0.581, 0.053],
        [0.611, 0.144],
        [0.674, 0.258],
        [0.648, 0.406],
        [0.692, 0.571],
      ],
      [
        [0.349, -0.286],
        [0.438, -0.309],
        [0.464, -0.378],
        [0.54, -0.41],
      ],
      [
        [0.478, -0.207],
        [0.556, -0.124],
        [0.622, -0.141],
      ],
      [
        [0.277, 0.068],
        [0.223, 0.117],
        [0.243, 0.241],
        [0.161, 0.278],
        [0.121, 0.411],
        [0.191, 0.6],
      ],
      [
        [0.34, -0.39],
        [0.236, -0.458],
        [0.209, -0.561],
      ],
    ];
    for (let [j, run] of runs.entries()) {
      if (s === 1 && j === 6) continue;
      const path = run.map(([x, y], i) =>
        point(
          s * (x + 0.026 * sin(3.14 * i * 0.53 + s + j)),
          y + 0.014 * sin(i * 4.7 + s),
        ),
      );
      const delay = [0, 0.045, 0.06, 0.33, 0.39, 0.17, 0.54][j] + 0.033 * s;
      for (let k = 0; k < run.length * 3; k++) {
        sections.push({
          index: sections.length * 30,
          arrival: mix(delay, 1, (k + 1) / (run.length * 3)),
        });
      }
      strand(
        dark,
        0x0c1020,
        path,
        (v) => (j >= 3 ? 0.01 : 0.021) * (0.96 - 0.87 * v),
        0.95,
        [0, 0, 1],
        run.length * 3,
        5,
      );
    }
  }
  seal(dark);
  dark.visible = false;
  // Each ring is five quads. Interleaving rings lets one draw call expose
  // all the branches progressively, starting at the corners of the eyes.
  const lattice = dark.children[0].geometry;
  const buffer = lattice.index.array;
  const original = buffer.slice();
  sections.sort((a, b) => a.arrival - b.arrival);
  sections.forEach(({ index }, i) =>
    buffer.set(original.subarray(index, index + 30), i * 30),
  );
  // Recolour vertices rather than drawing new eyeballs over the lids.
  const patches = [];
  for (let eye of p.children.filter(
    (o) => o.isGroup && abs(o.position.x) > 0.32 && abs(o.position.x) < 0.35,
  )) {
    eye.traverse((m) => {
      if (!m.isMesh) return;
      const attr = m.geometry.attributes.color;
      const base = attr.array.slice(),
        ink = base.slice();
      for (let i = 0; i < attr.count; i++) {
        const catchlight = m.parent !== eye && base[i * 3] > 0.83;
        ink[i * 3] = catchlight ? 0.64 : 0.002;
        ink[i * 3 + 1] = catchlight ? 0.79 : 0.005;
        ink[i * 3 + 2] = catchlight ? 0.79 : 0.011;
      }
      patches.push({ attr, base, ink });
    });
  }
  let last = 0;
  return (amount) => {
    const on = Math.round(96 * smooth(amount, 0.04, 0.984)) / 96;
    if (on === last) return;
    last = on;
    dark.visible = on > 0;
    lattice.setDrawRange(0, 30 * Math.floor(sections.length * on));
    const fill = smooth(on, 0, 0.61);
    for (const { attr, base, ink } of patches) {
      for (let i = 0; i < base.length; i++)
        attr.array[i] = mix(base[i], ink[i], fill);
      attr.needsUpdate = true;
    }
  };
}
export function portrait(parent) {
  const { head, express } = face(parent, {
    skin,
    hair: 0x351f1d,
    lida: true,
    mark: false,
  });
  const p = head.children[0];
  p.scale.set(0.104, 0.105, 0.104);
  // Desaturate lipstick and replace the light earring drops with dark studs.
  const v = new T.Color(),
    lip = new T.Color(0xb97560);
  p.traverse((m) => {
    if (!m.isMesh) return;
    const attr = m.geometry.attributes.color;
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      v.fromBufferAttribute(attr, i);
      // Comb the forelock under the cuff instead of clipping through the knit.
      if (m.parent === p && pos.getY(i) > 0.195) {
        const tuck = 1 - 0.221 * smooth(pos.getY(i), 0.214, 0.47);
        pos.setX(i, pos.getX(i) * tuck);
        pos.setZ(i, pos.getZ(i) * tuck);
      }
      if (
        abs(pos.getX(i)) > 0.832 &&
        pos.getY(i) < -0.275 &&
        pos.getZ(i) > 0.059 &&
        v.r > 0.8
      )
        v.setHex(0x745446);
      if (
        abs(pos.getX(i)) < 0.23 &&
        pos.getY(i) < -0.464 &&
        v.r > 0.21 &&
        v.g < 0.081 &&
        v.b < 0.115
      )
        v.lerp(lip, 0.51);
      if (m.parent === p && i < 88 * 73 && pos.getZ(i) > 0.26) {
        // Frost shadow beneath the cap, fatigue beneath the eyes and windburn.
        const x = pos.getX(i),
          y = pos.getY(i);
        const socket = Math.exp(
          -((abs(x) - 0.35) ** 2 / 0.027 + (y + 0.144) ** 2 / 0.004),
        );
        const grime = Math.exp(
          -((x - 0.48) ** 2 / 0.015 + (y + 0.35 + x * 0.14) ** 2 / 0.007),
        );
        v.multiplyScalar(
          1 -
            0.23 * socket -
            0.37 * smooth(y, 0.246, 0.571) -
            0.42 * grime * abs(sin(i * 131.417)),
        );
      }
      attr.setXYZ(i, v.r, v.g, v.b);
    }
  });
  const stain = traces(p);
  cap(node(p));
  return { head, express, stain };
}
