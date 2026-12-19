import { pi, half, H, S, M, W, O, Y } from "./deckKit.js";
import { steam, spill, ink, vein } from "./deckOrgan.js";
export function machinery(a, r) {
  const { group: g, id, block } = r;
  const {
    box,
    cyl,
    rod,
    orb,
    shadow,
    sign,
    pipe,
    ring,
    hot,
    ice,
    red,
    green,
    glowTube,
    hazard,
    casing,
    ticks,
    fan,
    flare,
    group,
    rand,
  } = a;
  const rust = 0x96471d;
  const valve = (x, y, z, radius, color) => {
    const wheel = group(g, x, y, z);
    ring(wheel, 0, 0, 0, radius, 0.049, color);
    rod(wheel, [0, 0, 0.068], [0, 0, -0.436], 0.105, H);
    for (let k = 0; k < 6; k++)
      rod(
        wheel,
        [0, 0, 0],
        [radius * Math.cos((k * pi) / 3), radius * Math.sin((k * pi) / 3), 0],
        0.022,
        color,
      );
    rod(wheel, [0, 0, 0.075], [0, 0, 0.099], 0.055, M, 0.055, 6);
    box(wheel, 0, radius, 0.06, 0.076, 0.085, 0.043, ice);
    a.bake(wheel);
    ticks.push((t, dt, done) => {
      wheel.rotation.z +=
        ((done.includes(id) ? -2.56 : 0) -
          (done.includes("reset") ? 1.82 : 0) -
          wheel.rotation.z) *
        (1 - Math.exp(-dt * 5));
    });
  };
  function motor(x, z, h, r, color) {
    const p = group(g, x, 0, z);
    block(x, z, 2 * r, 2 * r);
    cyl(p, 0, h / 2, 0, r, h, color, r, 26);
    for (let f of [0.07, 0.21, 0.81, 0.95]) {
      cyl(p, 0, h * f, 0, r + 0.076, 0.168, H, r + 0.073, 26);
      cyl(p, 0, h * f + 0.056, 0, r + 0.079, 0.044, M, r + 0.08, 26);
    }
    orb(p, 0, h, 0, r, 0.35, r, S);
    pipe(p, [0, h, 0], [0, 5.572, 0], 0.192, S);
    for (let k = 0; k < 7; k++)
      box(
        p,
        -0.35,
        0.312 * h + k * 0.22,
        r + 0.014,
        0.066,
        0.148,
        0.076,
        k < 4 ? hot : H,
      );
    hazard(p, 0, 0.707 * h, r + 0.031, r * 1.01, 0.139);
    valve(x, h * 0.467, z + r + 0.168, 0.276, O);
  }
  for (let s of [-1, 1]) {
    const x = 4.92 * s;
    for (let k = 0; k < 3; k++) {
      pipe(
        g,
        [s * (2.713 + k * 0.51), 4.96, -2.442],
        [s * (2.713 + k * 0.51), 4.96, 9.61],
        0.2,
        k ? S : rust,
        7,
      );
      pipe(
        g,
        [s * 6.96, 1.2 + k * 0.53, -2.44],
        [s * 6.96, 1.2 + k * 0.53, 5.34],
        0.18,
        k === 1 ? O : M,
        5,
      );
    }
    for (let z of [-1.639, 3.027, 8.807]) {
      box(
        g,
        s * 6.3,
        z < 8 ? 2.84 : 4.39,
        z,
        0.344,
        z < 8 ? 5.6 : 2.42,
        0.447,
        H,
      );
      if (z < 8) block(s * 6.3, z, 0.344, 0.447);
      rod(g, [s * 6.303, 3.675, z], [s * 4.784, 5.353, z], 0.171, M, 0.171, 4);
      box(g, s * 6.147, 2.1, z + 0.242, 0.088, 1.319, 0.072, hot);
    }
    const bulb = flare(g, s * 2.231, 2.79, -1.994, 2.472, 0xff3e12);
    box(g, 2.231 * s, 2.79, -2.197, 0.199, 0.331, 0.213, red);
    ticks.push(
      (t) =>
        (bulb.material.opacity =
          0.32 + 0.54 * Math.max(0, Math.cos(t * 3.16 + s + 2 * r.i))),
    );
    for (let z of [2.691, 8.977]) {
      box(g, 0, 5.23, z, 14.316, 0.332, 0.381, S);
      box(g, 0, 4.985, z, 4.94, 0.117, 0.252, H);
      box(g, 0, 4.909, z, 3.92, 0.077, 0.115, hot);
    }
  }
  for (let z of [-1.355, 4.867]) steam(a, g, -3.081, 0.26, z, 0xaaccd8, 1.3);
  if (id === "turbine") {
    for (let s of [-1, 1]) {
      motor(s * 4.677, 4.379, 3.974, 0.967, S);
      const x = s * 4.398;
      block(x, 0.214, 3.119, 4.119);
      box(g, x, 0.234, 0.114, 3.17, 0.467, 4.17, H);
      rod(g, [x, 1.931, -1.631], [x, 1.931, 1.921], 1.451, S, 1.451, 28);
      for (let j = 0; j < 7; j++) {
        let z = j * 0.47 - 1.246;
        rod(
          g,
          [x, 1.931, z],
          [x, 1.931, z + 0.162],
          1.552,
          j % 2 ? O : H,
          1.552,
          29,
        );
      }
      ring(g, x, 1.931, 1.936, 1.357, 0.122, Y);
      fan(g, x, 1.931, 2.047, 1.212, s * 2.52);
    }
    a.console(r, 0, 0);
    for (let j = 0; j < 4; j++)
      pipe(
        g,
        [-6.58, 3.733 + j * 0.289, -1.829],
        [6.58, 3.733 + j * 0.289, -1.829],
        0.111,
        j % 2 ? M : rust,
        7,
      );
    sign(g, 0, 2.383, -2.462, 3.604, 0.557, "ГЕНЕРАТОР   /   01");
  } else if (id === "store") {
    for (let s of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const x = s * 4.57,
          z = 0.063 + j * 4.038;
        block(x, z, 3.22, 1.483);
        for (let k of [-1, 1])
          for (let u of [-1, 1])
            box(g, x + k * 1.62, 2.12, z + 0.706 * u, 0.106, 4.24, 0.116, O);
        for (let i = 0; i < 4; i++) {
          box(g, x, 0.12 + i * 1.064, z, 3.411, 0.119, 1.52, S);
          for (let k = 0; k < 2; k++)
            if (rand() < 0.91)
              casing(
                g,
                x - 0.805 + 1.602 * k,
                0.594 + i * 1.064,
                z,
                1.416,
                0.804,
                1.25,
                rand() > 0.5 ? 0x827354 : 0x384b4f,
              );
        }
        sign(
          g,
          x,
          3.348,
          z + 0.792,
          2.238,
          0.354,
          "ЯЧЕЙКА   /   " + (j + (s > 0 ? 26 : 18)),
          "#ffd17b",
        );
      }
    }
    block(0, 0, 1.861, 1.234);
    casing(g, 0, 0.452, 0, 1.861, 0.9, 1.234, 0x606248);
    const lid = group(g, 0, 0.92, -0.602);
    box(lid, 0, 0.065, 0.606, 1.87, 0.136, 1.22, Y, 0.024);
    hazard(lid, 0, 0.062, 1.22, 1.45, 0.102);
    a.bake(lid);
    const jumper = group(g, 0, 1.12, 0.02);
    box(jumper, 0, 0, 0, 0.91, 0.243, 0.36, H, 0.03);
    for (const s of [-1, 1]) box(jumper, s * 0.43, 0, 0, 0.081, 0.27, 0.39, Y);
    sign(jumper, 0, 0, 0.192, 0.516, 0.166, "М–17");
    const ping = flare(jumper, 0, 0.096, 0.244, 0.69, 0x88ecff);
    a.bake(jumper);
    ticks.push((t, dt, done) => {
      const taken = done.includes(id);
      jumper.visible = !taken;
      lid.rotation.x +=
        (-1.83 * Number(taken) - lid.rotation.x) * (1 - Math.exp(-dt * 6));
      ping.material.opacity = 0.41 + 0.23 * Math.cos(t * 4);
    });
    sign(g, 0, 2.522, -2.52, 3.339, 0.574, "АВАРИЙНЫЙ   ЗАПАС");
  } else if (id === "pipes") {
    for (let s of [-1, 1]) {
      box(g, s * 4.145, 2.114, -1.724, 3.689, 4.228, 1.632, S);
      block(4.145 * s, -1.724, 3.689, 1.632);
      fan(g, s * 4.145, 2.184, -0.69, 1.564, s * 1.655);
      hazard(g, s * 4.145, 0.362, -0.871, 2.976, 0.224);
      for (let i = 0; i < 3; i++) {
        let x = s * (3.5 + i * 0.991);
        pipe(
          g,
          [x, 0.217, 4.84],
          [x, 4.675, 4.84],
          0.281,
          i === 1 ? M : rust,
          4,
        );
        valve(x, 1.571, 5.409, 0.32, Y);
      }
      block(4.491 * s, 4.84, 2.874, 0.704);
      box(g, 4.489 * s, 0.16, 4.84, 3.211, 0.32, 1.2, H);
    }
    for (let j = -1; j <= 1; j++) {
      pipe(
        g,
        [j * 1.12, 0.012, -0.262],
        [j * 1.12, 5.6, -0.262],
        0.357,
        j ? S : rust,
        6,
      );
      valve(1.12 * j, 1.35, 0.351, j ? 0.328 : 0.481, j ? S : O);
      sign(
        g,
        1.12 * j,
        2.186,
        0.145,
        0.566,
        0.266,
        j ? "ЗАКР" : "СБРОС",
        j ? "#afbfca" : "#ffb765",
      );
    }
    block(0, -0.091, 3.102, 1.095);
    steam(a, g, 1.673, 0.384, 0.036, 0xd6fff2, 1.627);
  } else {
    for (let s of [-1, 1]) {
      motor(s * 4.593, 0.07, 3.948, 1.13, 0x294e62);
      motor(s * 4.693, 4.228, 2.445, 0.731, rust);
      pipe(
        g,
        [s * 2.935, 0.477, -1.591],
        [s * 2.935, 0.477, 5.257],
        0.197,
        M,
        4,
      );
      block(s * 2.935, 1.833, 0.422, 6.851);
    }
    pipe(g, [0, 1.41, -0.469], [0, 5.469, -0.469], 0.46, 0x4c6571, 5);
    cyl(g, 0, 1.482, -0.469, 0.581, 0.206, rust);
    cyl(g, 0, 1.364, -0.469, 0.548, 0.062, H);
    block(0, -0.569, 1.27, 1.19);
    spill(a, g, 0, -0.209, 1.16, 1.56);
    for (let i = 0; i < 7; i++) {
      let x = (rand() - 0.5) * 0.636,
        z = rand() * 0.357 - 0.298;
      vein(
        a,
        g,
        [
          [x, 1.441, z - 0.206],
          [x - 0.087, 0.872, z - 0.118],
          [x + 0.16, 0.275, z],
        ],
        0.039 + rand() * 0.067,
        ink(a),
      );
    }
    const bead = orb(
      a.scene,
      r.side * 13.038,
      1.387,
      r.z + 0.325,
      0.046,
      0.084,
      0.046,
      ink(a),
    );
    ticks.push(
      (t) => (bead.position.y = 1.384 - 1.178 * ((t * 0.981) % 1) ** 2),
    );
    sign(g, -1.779, 2.177, -2.433, 2.033, 0.494, "ДРЕНАЖ");
  }
}
