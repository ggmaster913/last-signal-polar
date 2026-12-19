import * as T from "three";
import { pi, half, H, S, M, W, O, Y } from "./deckKit.js";
import { ink, steam, vein, spill } from "./deckOrgan.js";
const enamel = 0x99b9bb,
  sea = 0x166773;
function mimic(a, r) {
  const { group: g, block } = r;
  const {
    box,
    group,
    orb,
    rod,
    flare,
    glass,
    bake,
    green,
    ticks,
    sign,
    rand,
    ice,
  } = a;
  const dark = ink(a);
  block(0, -0.922, 4.75, 3.036);
  box(g, 0, 1.912, -2.441, 4.591, 3.824, 0.236, sea);
  for (let i = -5; i <= 5; i++)
    box(g, i * 0.414, 1.897, -2.273, 0.039, 3.663, 0.053, ice);
  for (let s of [-1, 1]) {
    box(g, 2.308 * s, 1.882, -0.955, 0.037, 3.681, 3.013, glass);
    for (let z of [-2.383, 0.539]) {
      box(g, 2.298 * s, 1.843, z, 0.164, 3.685, 0.225, H);
      box(g, 2.298 * s, 1.841, z + 0.116, 0.056, 3.435, 0.022, ice);
    }
    for (let j = 0; j < 5; j++)
      box(g, s * (2.111 - 0.129 * j), 1.191, 0.62, 0.08, 0.051, 0.012, W);
  }
  box(g, 0, 1.846, 0.531, 4.473, 3.664, 0.024, glass);
  for (let y of [0.141, 3.618]) box(g, 0, y, 0.51, 4.754, 0.247, 0.296, H);
  sign(g, 0, 3.612, 0.673, 2.31, 0.228, "ОБЪЕКТ   /   М–06");
  spill(a, g, 0, -0.926, 0.981, 1.9);
  const spine = group(g, 0, 0.13, -0.899);
  // Elongated humanoid cast, tethered to the liquid. Forearms and head move
  // independently of the central mass, with a delayed second breath.
  const head = group(spine, 0, 2.038, 0);
  orb(head, 0, 0.138, 0.036, 0.219, 0.312, 0.231, dark);
  orb(head, 0, 0.027, 0.108, 0.16, 0.213, 0.188, dark);
  let armRaised = 0;
  for (let s of [-1, 1]) {
    orb(head, s * 0.083, 0.135, 0.287, 0.028, 0.012, 0.019, green);
    rod(spine, [0, 1.871, 0], [s * 0.415, 1.767, 0], 0.121, dark, 0.13);
    rod(
      spine,
      [s * 0.411, 1.777, 0],
      [s * 0.578, 1.165, 0.076],
      0.126,
      dark,
      0.081,
    );
    orb(spine, s * 0.405, 1.774, 0, 0.145, 0.143, 0.142, dark);
    const arm = group(spine, s * 0.574, 1.167, 0.08);
    rod(arm, [0, 0.02, 0], [s * 0.078, -0.568, 0.133], 0.09, dark, 0.054);
    orb(arm, s * 0.086, -0.587, 0.132, 0.076, 0.116, 0.048, dark);
    for (let k = 0; k < 5; k++) {
      const x = s * (0.023 + k * 0.029);
      vein(
        a,
        arm,
        [
          [x, -0.602, 0.146],
          [x * 1.27, -0.746, 0.183],
          [x * 1.42, -0.831 + Math.abs(k - 2) * 0.032, 0.215],
        ],
        0.014,
        dark,
        7,
      );
    }
    bake(arm);
    ticks.push(
      (t) =>
        (arm.rotation.x =
          -0.178 -
          0.172 * Math.sin(t * 1.417 + s * 0.242) -
          (s > 0 ? armRaised : 0)),
    );
  }
  orb(spine, 0, 1.524, 0, 0.37, 0.458, 0.226, dark);
  orb(spine, 0, 1.014, 0, 0.277, 0.455, 0.175, dark);
  rod(spine, [0, 0.189, 0], [0, 1.183, 0], 0.393, dark, 0.219, 21);
  rod(spine, [0, 1.849, 0], [0, 2.156, 0.045], 0.131, dark, 0.131);
  for (let i = 0; i < 18; i++) {
    let s = i % 2 ? 1 : -1,
      x = rand() * 0.28 * s,
      z = rand() * 0.421 - 0.21;
    vein(
      a,
      spine,
      [
        [x, 1.25, z],
        [x * 1.035, 0.841, z * 1.144],
        [x * 1.661, 0.417, z * 1.18],
        [x * 2.78, 0.015, z * 2.12],
      ],
      0.018 + rand() * 0.021,
      dark,
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = s * (0.06 + i * 0.049),
        z = 0.245 - i * 0.017;
      vein(
        a,
        spine,
        [
          [x * 2.15, 0.014, z * 1.76],
          [x * 1.32, 0.755, z],
          [x * 0.91, 1.19, z],
          [x * 1.22, 1.74, z * 0.85],
          [x * 0.29, 2.108, 0.074],
        ],
        0.018 + i * 0.002,
        dark,
        19,
      );
    }
    vein(
      a,
      spine,
      [
        [s * 0.51, 1.51, 0.037],
        [s * 0.54, 0.84, 0.046],
        [s * 0.65, 0.38, 0.208],
        [s * 0.84, 0.007, 0.11],
      ],
      0.012,
      dark,
    );
  }
  bake(head);
  bake(spine);
  const pulse = flare(g, 0, 1.839, -1.37, 5.1, 0x29fff4);
  const delayed = [];
  ticks.push((t, dt, done, viewer) => {
    if (viewer && delayed.at(-1)?.t !== t)
      delayed.push({
        t,
        duck: viewer.duck || 0,
        jump: viewer.y || 0,
        offset: viewer.z - r.z,
        near: Math.abs(viewer.x - r.side * 13) < 6,
      });
    while (delayed.length > 1 && delayed[1].t < t - 0.64) delayed.shift();
    const pose = delayed[0],
      active = pose?.near && !done.includes("mirror");
    const follow = (a, b) => T.MathUtils.damp(a, b, 8, dt);
    head.rotation.y = follow(
      head.rotation.y,
      active ? T.MathUtils.clamp(pose.offset * r.side * 0.33, -0.78, 0.78) : 0,
    );
    spine.position.y = follow(
      spine.position.y,
      0.13 + (active ? 0.46 * pose.jump - 0.39 * pose.duck : 0),
    );
    armRaised = follow(armRaised, done.includes("mirror") ? 2.21 : 0);

    const inhale = (0.5 + 0.5 * Math.sin(t * 1.714)) ** 1.62;
    spine.scale.set(
      1 + 0.062 * inhale,
      0.986 + 0.048 * inhale,
      1 + 0.074 * inhale,
    );
    spine.rotation.z = 0.032 * Math.sin(t * 0.621);
    head.rotation.x = 0.098 + inhale * 0.107;
    head.rotation.z =
      0.18 * Math.sin(t * 0.68) + (done.includes("mirror") ? 0.295 : 0);
    pulse.material.opacity = 0.596 + 0.2 * inhale;
  });
}
export function research(a, r) {
  const { group: g, block, id } = r;
  const {
    box,
    cyl,
    rod,
    orb,
    sign,
    screen,
    table,
    ring,
    group,
    flare,
    glass,
    ice,
    green,
    white,
    red,
    pipe,
    ticks,
    glowTube,
    rand,
    shadow,
  } = a;
  const dark = ink(a);
  function tube(x, z, h, diam, infected = true) {
    const p = group(g, x, 0, z);
    block(x, z, diam + 0.14, diam + 0.14);
    cyl(p, 0, h * 0.5, 0, diam / 2, h, glass, diam / 2, 28);
    for (let y of [0.177, h - 0.177]) {
      cyl(p, 0, y, 0, diam * 0.566, 0.351, S);
      cyl(p, 0, y + 0.074, 0, diam * 0.58, 0.058, infected ? green : ice);
      cyl(p, 0, y - 0.116, 0, diam * 0.581, 0.034, H);
    }
    for (let k of [-1, 1])
      box(p, k * diam * 0.5, h * 0.5, 0, 0.075, h, 0.084, enamel);
    box(p, 0, h * 0.5, -diam * 0.481, 0.074, h, 0.074, ice);
    const sample = group(p, 0, h * 0.5, 0);
    if (infected) {
      orb(sample, 0, 0, 0, 0.27 * diam, 0.24 * h, 0.272 * diam, dark);
      for (let j = 0; j < 9; j++) {
        let path = [];
        for (let k = 0; k < 9; k++) {
          const y = (k - 4) * 0.08,
            t = j * 2.41 + y * 8;
          path.push([
            Math.cos(t) * diam * 0.28,
            h * y,
            Math.sin(t) * diam * 0.28,
          ]);
        }
        vein(a, sample, path, 0.021, dark);
      }
    }
    for (let i = 0; i < 14; i++)
      orb(
        sample,
        (rand() - 0.5) * diam * 0.62,
        (rand() - 0.5) * h * 0.52,
        (rand() - 0.5) * diam * 0.6,
        0.019,
        0.019,
        0.019,
        ice,
      );
    const phase = rand() * 6.28;
    a.bake(sample);
    ticks.push((t) => {
      sample.position.y = h * 0.5 + 0.081 * Math.cos(t * 1.32 + phase);
      sample.rotation.y = t * 0.281 + phase;
    });
  }
  for (let s of [-1, 1]) {
    box(g, s * 4.992, 1.679, 2.512, 4.186, 3.358, 0.043, glass);
    for (let u of [-1, 1]) {
      box(g, s * 4.992, 1.685 + u * 1.609, 2.512, 4.314, 0.141, 0.145, sea);
      box(g, s * 4.992, 1.685 + u * 1.533, 2.512, 4.29, 0.042, 0.173, ice);
      box(g, s * 4.992 + u * 2.111, 1.678, 2.512, 0.104, 3.321, 0.164, sea);
    }
    block(s * 4.992, 2.512, 4.301, 0.169);
    for (let k = -3; k <= 3; k++)
      box(g, s * 4.992 + k * 0.492, 1.354, 2.56, 0.351, 0.053, 0.012, W);
    for (let i = 0; i < 2; i++) {
      const x = s * (3.406 + i * 2.702);
      pipe(g, [x, 4.389, -2.437], [x, 4.389, 9.353], 0.158, sea, 6);
      pipe(
        g,
        [x + 0.316, 4.389, -2.437],
        [x + 0.316, 4.389, 9.353],
        0.112,
        M,
        6,
      );
    }
    if (id === "cryo" || id === "mirror") {
      for (let k = 0; k < 3; k++)
        tube(
          s * (3.628 + 1.279 * k),
          -0.943,
          3.522,
          0.997,
          k !== 1 || id === "cryo",
        );
      steam(a, g, 4.02 * s, 0.286, 0.079, 0xb2e9ff, 1.4);
    } else {
      table(r, s * 4.963, -0.022, 3.457, 1.478, 0.983, W);
      for (let k = -2; k <= 2; k++) {
        const x = s * 4.963 + 0.531 * k;
        cyl(g, x, 1.373, 0, 0.168, 0.751, glass);
        cyl(g, x, 1.246, 0, 0.163, 0.501, k === 1 ? dark : sea);
        cyl(g, x, 1.761, 0, 0.181, 0.098, H);
        box(g, x, 1.331, 0.166, 0.199, 0.186, 0.014, W);
      }
      glowTube(g, s * 4.961, 1.98, -2.514, 3.212);
    }
    const x = 4.526 * s;
    const base = table(r, x, 4.981, 3.437, 1.372, 1.041, enamel);
    box(base,-.465,.5,0,2.29,.91,1.243,sea);
    for (let k = 0; k < 3; k++) {
      const v = k * 0.756 - 1.201;
      box(base, v, 0.537, 0.626, 0.738, 0.826, 0.053, W);
      box(base, v, 0.793, 0.673, 0.294, 0.043, 0.071, H);
    }
    screen(base, 0.719, 1.443, 0, 1.152, 0);
    for (let k = 0; k < 6; k++) {
      cyl(
        base,
        -1.35 + k * 0.162,
        1.261,
        0,
        0.064,
        0.413,
        k === 2 ? dark : green,
      );
      cyl(base, -1.35 + k * 0.162, 1.477, 0, 0.066, 0.079, S);
    }
    box(base, -0.915, 1.127, 0, 1.159, 0.189, 0.247, M);
  }
  for (let z of [1, 5.502, 8.746]) {
    const radius = z > 8 ? 1.011 : 1.651;
    ring(g, 0, 3.932, z, radius, 0.102, S, half);
    ring(g, 0, 3.866, z, radius, 0.06, ice, half);
    for (let s of [-1, 1])
      rod(g, [radius * s, 3.931, z], [radius * s, 4.645, z], 0.026, M);
  }
  if (id === "lablog") {
    const p = table(r, 0, 0, 3.343, 1.216, 0.913, W);
    box(p, 0, 1.116, -0.016, 0.32, 0.426, 0.239, H);
    screen(p, 0, 1.421, 0.042, 1.317, 2);
    box(p, 0, 0.945, 0.389, 1.207, 0.054, 0.392, H);
    for (let j = 0; j < 16; j++)
      box(
        p,
        -0.51 + j * 0.067,
        0.981,
        0.385,
        0.058,
        0.024,
        0.215,
        j % 3 ? M : S,
      );
    for (let k = 0; k < 3; k++) {
      cyl(p, 1.03 + k * 0.124, 0.991, 0.146 + k * 0.143, 0.179, 0.147, glass);
      cyl(p, 1.03 + k * 0.124, 0.946, 0.146 + k * 0.143, 0.159, 0.038, dark);
    }
    cyl(p, -1.098, 1.194, 0, 0.129, 0.56, sea);
    sign(g, 0, 2.54, -2.411, 3.436, 0.515, "Л. БЕЛОВА   /   ЖУРНАЛ");
  } else if (id === "cryo") {
    for (let i = -1; i <= 1; i++) tube(i * 1.412, -0.289, 2.61, 1.109, i !== 1);
    sign(g, 0, 2.991, -0.39, 2.994, 0.402, "КРИО   •   −196 °С");
    box(g, 0, 2.949, -0.698, 3.071, 0.611, 0.15, H);
    for (let i of [-1, 1])
      pipe(g, [i * 1.056, 2.523, -0.642], [i * 1.056, 4.602, -0.642], 0.1, M);
  } else if (id === "mirror") mimic(a, r);
  else {
    block(0, -1.169, 5.436, 2.641);
    box(g, 0, 1.849, -1.217, 5.434, 3.69, 2.534, S);
    box(g, -0.552, 1.642, 0.073, 2.887, 3.284, 0.082, H);
    for (let s of [-1, 1]) {
      box(g, -0.552 + s * 0.634, 1.593, 0.12, 1.242, 3.121, 0.088, sea);
      for (let j = 0; j < 7; j++)
        box(
          g,
          -0.552 + s * 0.635,
          0.31 + j * 0.406,
          0.175,
          1.164,
          0.366,
          0.046,
          S,
        );
      box(g, -0.552 + s * 1.402, 1.652, 0.13, 0.08, 3.102, 0.147, red);
    }
    box(g, -0.847, 1.85, 0.237, 1.423, 0.596, 0.081, H);
    box(g, -0.847, 1.85, 0.282, 1.319, 0.457, 0.031, 0x101b27);
    sign(
      g,
      -0.539,
      3.404,
      0.15,
      2.992,
      0.401,
      "ИЗОЛЯТОР   •   ЗАКРЫТО",
      "#ff9262",
    );
    box(g, 0.014, 1.372, 0.237, 0.435, 0.641, 0.123, H);
    for (let k = 0; k < 7; k++)
      box(g, 0, 1.333 + k * 0.036, 0.31, 0.258, 0.018, 0.02, M);
    box(g, 0, 1.177, 0.31, 0.167, 0.073, 0.031, green);
    for (let x of [-2.4, 2.4]) a.hazard(g, x, 0.692, 0.14, 0.587, 0.216);
  }
}
