import * as T from "three";
import { pi, half, H, S, M, W, O, Y } from "./deckKit.js";
import { ink, steam, vein, spill } from "./deckOrgan.js";
function chamber(a, r) {
  const { group: g, block } = r;
  const {
    mesh,
    rand,
    cyl,
    box,
    rod,
    ice,
    white,
    flare,
    hazard,
    sign,
    shadow,
    tile,
    blueHaze,
  } = a;
  const iceColors = [0x174368, 0x296581, 0x5589a5, 0x20465c, 0x416a7e];
  const facets = [
    new T.IcosahedronGeometry(1, 0),
    new T.DodecahedronGeometry(1, 0),
  ];
  function rock(x, y, z, w, h, d) {
    const m = mesh(
      g,
      facets[rand() < 0.45 ? 0 : 1],
      x,
      y,
      z,
      iceColors[Math.floor(rand() * 5)],
      w,
      h,
      d,
    );
    m.rotation.set(rand() * 0.369 - 0.18, rand() * pi, rand() * 0.26 - 0.13);
  }
  for (let i = 0; i < 15; i++) {
    let x = i - 7;
    rock(x, 2.731, -2.878, 2.01, 4.739, 0.79 + rand() * 0.54);
    rock(x, 6.662, 0.1, 2.283, 1.415 + rand(), 3.924);
    for (let k = 0; k < 5; k++) {
      let h = 0.417 + rand() * 1.78;
      cyl(
        g,
        x + rand() - 0.5,
        5.862 - h * 0.5,
        -1.443 + rand() * 2.475,
        0.011,
        h,
        0x80b3c7,
        0.114 + rand() * 0.222,
        6,
      );
    }
  }
  block(0, -2.162, 14.385, 1.357);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -1.981 + i * 1.043;
      rock(s * 7.575, 2.322, z, 1.473, 4.146, 1.89);
      rock(s * 6.947, 0.114, z, 0.826 + rand() * 0.41, 1.661 * rand(), 1.42);
      rock(s * 4.998, 6.297, z, 3.677, 1.252 + rand(), 2.47);
    }
    block(s * 6.704, 1.864, 1.4, 7.746);
    for (let i = 0; i < 2; i++) {
      rock(s * 7.438, 5.538, 7.86 + i, 1.78, 2.036, 2.849);
      rock(s * 5.133, 3.3, 9.89, 2.078, 4.376, 0.766);
      block(s * 5.133, 9.524, 4.083, 0.779);
    }
    for (let j = 0; j < 8; j++) {
      let z = rand() * 6 - 1.172,
        x = s * (5.552 + rand() * 0.694);
      cyl(
        g,
        x,
        0.691,
        z,
        0.14 + rand() * 0.252,
        1.58 + rand(),
        0x6eb0c7,
        0.026,
        6,
      ).rotation.z = s * 0.341;
    }
    tile(g, s * 4.307, 0.014, 1.431, 4.9, 8.422, blueHaze);
    for (let z of [2.025, 5.536, 9.286]) {
      const x = s * (z > 9 ? 2.493 : 3.294);
      box(g, x, 2.361, z, 0.333, 4.722, 0.364, H);
      box(g, x, 2.224, z + 0.166, 0.137, 4.448, 0.065, S);
      box(g, x, 0.355, z, 0.566, 0.71, 0.603, S);
      hazard(g, x, 0.441, z + 0.309, 0.568, 0.262);
      rod(g, [x, 3.287, z], [s * 1.416, 4.721, z], 0.153, S, 0.153, 6);
      block(x, z, 0.561, 0.606);
      if (s === 1) {
        box(g, 0, 4.727, z, Math.abs(x) * 2 + 0.162, 0.274, 0.37, H);
        box(g, 0, 4.582, z, 3.237, 0.096, 0.234, white);
        flare(g, 0, 4.421, z, 3.4, 0x69d6fc, 0.324);
      }
    }
    for (let i = 0; i < 21; i++)
      box(g, 1.641 * s, 0.017, 0.864 + i * 0.439, 0.163, 0.026, 0.311, H);
    box(g, 1.768 * s, 0.028, 5.35, 0.052, 0.042, 9.43, Y);
    const lamp = a.group(g, s * 2.147, 0, 1.183);
    lamp.rotation.y = -s * 0.42;
    for (let d of [-1, 1])
      rod(lamp, [0, 0.32, d * 0.24], [0, 0.967, 0], 0.043, M);
    box(lamp, 0, 0.166, 0, 0.474, 0.329, 0.652, Y);
    rod(lamp, [0, 0.864, 0.186], [0, 0.864, -0.23], 0.264, H);
    rod(lamp, [0, 0.864, -0.241], [0, 0.864, -0.272], 0.225, white);
    flare(lamp, 0, 0.854, -0.46, 1.875, 0xbfefff, 0.65);
    block(s * 2.147, 1.183, 0.582, 0.69);
    steam(a, g, s * 4.638, 0.03, 2.544, 0x76b4c4, 0.847);
  }
  for (let i = 0; i < 10; i++) {
    const x = rand() * 5.119 - 2.561;
    vein(
      a,
      g,
      [
        [x, 0.022, 2.68],
        [x - 0.382, 0.019, 3.319],
        [x + 0.18, 0.017, 4.321],
        [x + 0.06, 0.022, 4.546],
      ],
      0.012,
      0x193750,
      7,
    );
  }
}

function shards(a, parent, x, y, z, color) {
  const n = 39,
    pos = new T.BufferAttribute(new Float32Array(3 * n), 3),
    geo = new T.BufferGeometry();
  geo.setAttribute("position", pos);
  const cloud = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size: 0.087,
      transparent: true,
      depthWrite: false,
    }),
  );
  cloud.position.set(x, y, z);
  parent.add(cloud);
  cloud.frustumCulled = false;
  cloud.visible = false;
  return (age) => {
    cloud.visible = age >= 0 && age < 0.78;
    if (!cloud.visible) return;
    for (let i = 0; i < n; i++)
      pos.setXYZ(
        i,
        Math.sin(i * 9.5) * age * 2.84,
        age * (0.5 + (i % 6) * 0.66 - 5.8 * age),
        (0.8 + Math.cos(i * 13.8)) * age * 1.32,
      );
    pos.needsUpdate = true;
    cloud.material.opacity = 1 - age / 0.78;
  };
}
// One instanced burst for the whole shell. The last rupture leaves fragments
// on the floor, while the preceding strikes open persistent branching fissures.
function fracture(a, parent) {
  const chips = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshPhongMaterial({ flatShading: true, specular: 0x96bac3 }),
    76,
  );
  chips.frustumCulled = false;
  chips.userData.baked = true;
  parent.add(chips);
  const pose = new T.Object3D();
  for (let i = 0; i < chips.count; i++)
    chips.setColorAt(
      i,
      new T.Color([0x0b121a, 0x4d95bc, 0xc0e5ef, 0x173147][i % 4]),
    );
  const cracks = Array.from({ length: 4 }, (_, j) => {
    const root = a.group(parent);
    const glow = a.basic(0xff7241, {
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    for (let i = 0; i < 4; i++) {
      const angle = j * 2.4 + i * 0.29,
        points = [];
      for (let k = 0; k < 8; k++) {
        const r = 0.13 + k * 0.21,
          phase = angle + 0.13 * Math.cos(k * 10 + i);
        const x = r * Math.cos(phase),
          y = 1.28 * r * Math.sin(phase);
        points.push([x, y, 0.84 - 0.084 * r * r]);
      }
      vein(a, root, points, 0.011 + i * 0.003, glow, 13);
    }
    a.bake(root);
    return { root, glow };
  });
  let settled = false;
  return (age, hits, size, impact, broken) => {
    const final = broken && hits >= 5;
    cracks.forEach(({ root, glow }, i) => {
      root.visible = i < hits && size > 0.09;
      if (!root.visible) return;
      root.position.y = 2.21;
      root.scale.setScalar(
        size *
          (i === hits - 1
            ? 0.35 + 0.65 * T.MathUtils.smoothstep(age, 0, 0.24)
            : 1),
      );
      glow.opacity = i === hits - 1 ? 0.65 + 0.35 * Math.exp(-age * 6) : 0.42;
      glow.color.setHex(i === hits - 1 ? 0xff7c39 : 0xff3934);
    });
    chips.visible = hits > 0 && (final || age < 0.7);
    if (!chips.visible) {
      settled = false;
      return;
    }
    if (settled && final && age >= 1.58) return;
    settled = final && age >= 1.58;
    chips.count = final ? 76 : 24;
    const time = Math.min(age, 1.58);
    for (let i = 0; i < chips.count; i++) {
      const angle = i * 2.4 + hits,
        r = final ? 1.45 + (i % 7) * 0.38 : 0.9 + (i % 5) * 0.44;
      const up = (final ? 1.2 : 0.13) + 0.46 * (i % 9);
      const start = final ? 2.21 : (impact?.y ?? 2.21);
      const land = (up + Math.sqrt(up * up + 19.6 * (start - 0.04))) / 9.8;
      const u = Math.min(time, land),
        bounce = Math.max(0, time - land);
      const k =
        (final ? 0.105 : 0.045) *
        (1 + 0.23 * (i % 5)) *
        (final ? 1 : 1 - T.MathUtils.smoothstep(time, 0.34, 0.7));
      pose.position.set(
        (final ? 0 : impact?.x || 0) + Math.cos(angle) * r * u,
        Math.max(0.052, start + up * u - 4.9 * u * u) +
          0.18 * Math.abs(Math.sin(bounce * 16)) * Math.exp(-bounce * 6),
        0.5 + (0.7 + Math.abs(Math.sin(angle)) * 1.65) * u,
      );
      pose.rotation.set(angle + u * 7, i + u * 11, angle + u * 6);
      pose.scale.set(0.56 * k, 1.37 * k, 0.37 * k);
      if (bounce > 0) {
        pose.rotation.z = pi / 2;
        pose.rotation.x = 0;
      }
      pose.updateMatrix();
      chips.setMatrixAt(i, pose.matrix);
    }
    chips.instanceMatrix.needsUpdate = true;
  };
}
function entity(a, r) {
  const { group: g, block } = r;
  const { group, rand, box, cyl, orb, rod, ice, bake, ticks, glass, flare } = a;
  const dark = ink(a),
    nerve = a.basic(0xff5662);
  const organism = group(g);
  const p = group(organism, 0, 2.212, -0.389);
  orb(p, 0, 0, 0, 1.062, 1.493, 0.714, dark);
  for (let k = 0; k < 22; k++) {
    let x = rand() - 0.5,
      y = (rand() - 0.5) * 2.04;
    orb(
      p,
      x,
      y,
      0.426,
      0.182 + rand() * 0.31,
      0.355 + rand() * 0.29,
      0.205,
      dark,
    );
  }
  const pulse = flare(organism, 0, 2.283, 0.524, 2.47, 0xff4056);
  for (let i = 0; i < 26; i++) {
    const angle = i * 2.39996;
    const x = Math.cos(angle),
      y = Math.sin(angle);
    const path = [];
    for (let k = 0; k < 14; k++) {
      const t = k / 13,
        u = 0.28 + t * 2.68,
        b = 0.411 * Math.sin(8.1 * t + angle * 3) * Math.sin(t * pi);
      path.push([
        (x * u - y * b) * 1.71,
        Math.max(0.037, 2.208 + (y * u + x * b) * 1.453),
        -0.264 - 0.336 * t + 0.198 * Math.sin(14 * t + angle),
      ]);
    }
    vein(a, organism, path, 0.064 + rand() * 0.069, dark, 28);
    vein(
      a,
      organism,
      path.map(([x, y, z]) => [x + 0.034, y, z + 0.116]),
      0.014 + rand() * 0.018,
      i % 3 ? ice : nerve,
      28,
    );
    if (i % 2)
      vein(
        a,
        organism,
        path.slice(6).map(([x, y, z], k) => [x + 0.085 * k, y + 0.14 * k, z]),
        0.022,
        ice,
      );
  }
  for (let i = 0; i < 9; i++) {
    let path = [];
    for (let k = 0; k < 17; k++) {
      const t = k / 16;
      path.push([
        0.49 * Math.sin(t * 2 * pi + i) * Math.sin(pi * t),
        -1.009 + t * 2.145,
        0.207 + 0.563 * Math.sin(t * pi),
      ]);
    }
    vein(a, p, path, 0.021, i % 2 ? nerve : ice, 25);
  }
  const shell = new T.MeshPhongMaterial({
    color: 0x589abb,
    transparent: true,
    opacity: 0.274,
    specular: 0x5797ae,
    shininess: 31,
    flatShading: true,
    depthWrite: false,
  });
  const iceBlock = a.mesh(
    g,
    new T.IcosahedronGeometry(1, 1),
    0,
    2.189,
    -0.282,
    shell,
    2.723,
    3.682,
    1.049,
  );
  iceBlock.rotation.y = 0.07;
  iceBlock.userData.baked = true;
  for (let j of [-1, 1]) {
    box(g, j * 4.256, 2.165, 0.004, 2.911, 4.497, 0.183, glass);
    for (let k = 0; k < 10; k++) {
      const x = j * (2.5 + rand() * 2.887);
      cyl(
        g,
        x,
        1.143,
        0.419,
        0.31,
        1.436 + rand() * 3,
        glass,
        0.017,
        6,
      ).rotation.z = j * 0.196;
    }
  }
  block(0, -0.256, 11.76, 1.864);
  bake(p);
  bake(organism);
  const wound = group(g, 0, 1.53, -0.42);
  cyl(wound, 0, 0, 0, 0.62, 0.48, 0x2d4347).rotation.x = pi / 2;
  cyl(wound, 0, 0, 0.243, 0.49, 0.05, 0x060f15).rotation.x = pi / 2;
  bake(wound);
  let size = 1;
  const fragments = fracture(a, g);
  ticks.push((t, dt, done, observer, progress) => {
    const hits = progress?.wounds || 0,
      finished = done.includes("cavern");
    const age = t - (progress?.at ?? -10);
    const shock = hits ? Math.exp(-age * 7.8) : 0;
    const goal = finished ? 0.69 * shock : 1 - 0.118 * hits;
    size = dt ? T.MathUtils.damp(size, goal, finished ? 6.6 : 17, dt) : goal;
    fragments(age, hits, size, progress?.impact, finished);
    organism.scale.setScalar(size);
    organism.rotation.y = 0.17 * shock * Math.sin(age * 24 + hits);
    organism.position.z = -0.31 * shock * Math.sin(age * 23);
    organism.position.y = 2.21 * (1 - size);
    iceBlock.scale.set(2.723 * size, 3.682 * size, 1.049 * size);
    shell.opacity = (0.274 + 0.49 * shock) * size;
    organism.visible = size > 0.018;
    iceBlock.visible = organism.visible;
    wound.visible = finished;
    pulse.visible = organism.visible;
    if (!organism.visible) return;

    const beat =
      Math.pow(0.5 + 0.5 * Math.cos((2.791 + hits * 0.7) * t), 5) +
      shock * 1.35;
    p.scale.set(
      1 + 0.046 * beat,
      1 + 0.033 * beat,
      1 + 0.07 * beat - 0.32 * shock,
    );
    p.rotation.z =
      0.027 * Math.sin(t * 0.917) + 0.23 * shock * Math.sin(age * 27 + hits);
    nerve.color.setRGB(
      0.46 + beat * 0.54,
      0.024 + 0.083 * beat,
      0.086 + 0.077 * beat,
    );
    pulse.material.opacity = 0.38 + 0.41 * beat;
  });
}
export function deep(a, r) {
  const { group: g, block, id } = r;
  const {
    rod,
    sign,
    cyl,
    box,
    orb,
    hazard,
    pipe,
    hot,
    ice,
    red,
    group,
    ticks,
    flare,
    ring,
  } = a;
  chamber(a, r);
  if (id === "cavern") {
    entity(a, r);
    return;
  }
  for (let x of [-4.627, 4.627]) {
    for (let k = 0; k < 3; k++)
      a.casing(
        g,
        x,
        0.474 + k * 0.919,
        3.745,
        1.967,
        0.913,
        1.296,
        k === 1 ? S : 0x876038,
      );
    block(x, 3.745, 1.974, 1.31);
    box(g, x, 1.481, 4.468, 1.054, 0.284, 0.043, Y);
    sign(g, x, 1.481, 4.498, 0.964, 0.228, "СЕКТОР  " + (r.i + 1));
  }
  if (id === "drill") {
    for (let s of [-1, 1]) {
      const x = s * 2.561;
      block(x, -0.406, 0.819, 1.116);
      for (let j of [-1, 1])
        pipe(
          g,
          [x + 0.292 * j, 0, -0.246],
          [x + 0.292 * j, 5.347, -0.246],
          0.126,
          M,
          5,
        );
      for (let k = 0; k < 7; k++)
        box(g, x, 0.273 + 0.716 * k, -0.246, 0.84, 0.155, 0.467, O);
      rod(g, [x, 0.031, -0.428], [x + s * 1.327, 2.768, -0.558], 0.158, Y);
    }
    box(g, 0, 4.622, -0.625, 5.814, 0.842, 1.094, O);
    hazard(g, 0, 4.612, -0.053, 3.967, 0.254);
    cyl(g, 0, 3.262, -0.749, 0.574, 2.651, S);
    cyl(g, 0, 2.559, -0.749, 0.743, 0.728, H);
    const blade = group(g, 0, 0, -0.749);
    cyl(blade, 0, 1.045, 0, 0.146, 2.09, M, 0.447);
    let path = [];
    for (let k = 0; k < 121; k++) {
      let t = k / 120,
        theta = t * pi * 12;
      path.push([
        (t * 0.37 + 0.161) * Math.cos(theta),
        0.144 + t * 1.93,
        (t * 0.37 + 0.161) * Math.sin(theta),
      ]);
    }
    vein(a, blade, path, 0.107, Y, 144);
    a.bake(blade);
    const chips = shards(a, g, 0, 0.33, -0.74, 0xcdeafe);
    const plug = group(g, 0, 0, -0.74);
    for (let j = 0; j < 12; j++)
      orb(
        plug,
        0.54 * Math.sin(j * 2.4),
        0.08,
        0.54 * Math.cos(j * 2.4),
        0.31,
        0.24 + 0.19 * Math.sin(j) ** 2,
        0.32,
        ice,
      );
    a.bake(plug);
    let elapsed = 0,
      vel = 0;
    ticks.push((t, dt, done, observer, progress) => {
      const on = done.includes(id);
      elapsed = on ? (dt ? elapsed + dt : 2) : 0;
      const u = on ? 1 : progress?.drill || 0;
      const rpm =
        T.MathUtils.smoothstep(u, 0, 0.38) *
        (1 - T.MathUtils.smoothstep(elapsed, 0.12, 1.14));
      vel = T.MathUtils.damp(vel, 18 * rpm, 13, dt);
      blade.rotation.y += dt * vel;
      blade.position.y =
        0.48 -
        0.81 * T.MathUtils.smootherstep(u, 0.22, 0.93) +
        0.71 * T.MathUtils.smootherstep(elapsed, 0.25, 1.14) +
        0.012 * rpm * Math.sin(t * 56);
      plug.scale.y = Math.max(
        0.08,
        1 - 0.94 * T.MathUtils.smoothstep(u, 0.45, 1),
      );
      chips((u - 0.61) * 1.6 + elapsed);
    });
    a.table(r, 0, 0.392, 1.967, 0.719, 0.913, S);
    box(g, 0, 1.149, 0.391, 0.861, 0.468, 0.309, H, 0.056);
    sign(
      g,
      0,
      1.249,
      0.551,
      0.683,
      0.135,
      "КАНАЛ  /  08",
      "#ffeac9",
      "#713115",
    );
    for (let k = 0; k < 6; k++)
      box(g, -0.34 + k * 0.064, 1.087, 0.552, 0.023, 0.148, 0.024, M);
    rod(g, [0.302, 1.31, 0.368], [0.397, 1.985, 0.351], 0.023, H, 0.012);
    rod(g, [0.239, 1.087, 0.549], [0.239, 1.087, 0.614], 0.087, O);
    box(g, 0.869, 1.156, 0.393, 0.103, 0.492, 0.137, red);
  } else {
    const cx = id === "recorder" ? -0.926 : 0;
    block(cx, -0.616, 4.188, 1.735);
    box(g, cx, 1.955, -1.335, 4.045, 3.91, 0.154, H);
    const gate = group(g);
    for (let k = -10; k <= 10; k++)
      box(gate, cx + k * 0.19, 1.937, 0.017, 0.053, 3.857, 0.061, S);
    for (let k = 0; k < 4; k++)
      box(gate, cx, 0.218 + k * 1.146, 0.017, 4.138, 0.083, 0.106, M);
    for (let s of [-1, 1]) {
      box(g, cx + s * 2.116, 2.092, -0.739, 0.262, 4.185, 1.726, S);
      box(g, cx + s * 2.061, 1.955, 0.138, 0.077, 3.692, 0.077, hot);
      pipe(
        g,
        [cx + s * 1.616, 3.987, -0.283],
        [cx + s * 1.616, 6.641, -0.283],
        0.078,
        M,
      );
      box(
        gate,
        cx + s * 0.965,
        1.935,
        0.084,
        0.062,
        4.034,
        0.083,
        S,
      ).rotation.z = s * 0.447;
    }
    a.bake(gate);
    const drum = group(g, cx, 4.34, -0.24);
    cyl(drum, 0, 0, 0, 0.243, 2.8, S).rotation.z = pi / 2;
    const cables = [];
    for (const side of [-1, 1]) {
      box(drum, 1.04 * side, 0.211, 0, 0.24, 0.093, 0.162, Y);
      const cable = group(g, cx + side * 1.55, 4.22, 0.21);
      rod(cable, [0, 0, 0], [0, -3.96, 0], 0.029, M);
      cables.push(cable);
    }
    a.bake(drum);
    ticks.push((t, dt, done, observer, progress) => {
      const doneNow = done.includes(id);
      const u = doneNow
        ? 1
        : progress?.[id === "winch" ? "drain" : "haul"] || 0;
      const travel = T.MathUtils.smootherstep(u, 0.09, 1);
      const h = 2.48 * travel + 0.022 * Math.sin(u * 48) * Math.sin(u * pi);
      gate.position.y = h;
      drum.rotation.x = h * 4.2;
      for (const rope of cables) rope.scale.y = 1 - h / 3.96;
    });
    box(g, cx, 3.982, -0.689, 4.477, 0.302, 1.939, S);
    hazard(g, cx, 3.981, 0.302, 4.167, 0.195);
    sign(
      g,
      cx,
      3.217,
      0.152,
      2.364,
      0.392,
      id === "recorder" ? "ГРУЗОВАЯ  КЛЕТЬ" : "ПОДЪЁМНИК",
    );
    if (id === "recorder") {
      a.table(r, 0, 0.34, 1.896, 0.619, 0.875, S);
      box(g, 0, 0.953, 0.306, 1.19, 0.156, 0.605, H);
      const lid = group(g, 0, 1.036, 0.011);
      box(lid, 0, 0.13, 0.299, 1.19, 0.26, 0.602, 0xf35915);
      for (let j = -2; j <= 2; j++)
        box(g, 0.17 * j, 1.065, 0.36, 0.065, 0.037, 0.365, ice);
      a.bake(lid);
      ticks.push((t, dt, done) => {
        lid.rotation.x +=
          (-1.78 * Number(done.includes(id)) - lid.rotation.x) *
          (1 - Math.exp(-dt * 6));
      });
      box(lid, 0, 0.138, 0.617, 0.799, 0.214, 0.038, O);
      sign(lid, 0, 0.138, 0.641, 0.756, 0.182, "ПОДАЧА", "#161923", "#ffb35e");
      box(lid, 0, 0.296, 0.269, 0.51, 0.074, 0.122, H);
      box(g, 0, 1.008, 0.627, 0.181, 0.044, 0.034, red);
      a.bake(lid);
      const lit = flare(g, 0, 1.01, 0.683, 0.677, 0xff6422);
      ticks.push((t, dt, done) =>
        lit.material.color.setHex(done.includes(id) ? 0x34ffbd : 0xff6422),
      );
    } else {
      a.console(r, 0, 0.566);
      for (let s of [-1, 1]) {
        const x = s * 3.99;
        block(x, 0.197, 2.283, 2.491);
        box(g, x, 0.261, 0.197, 2.283, 0.518, 2.491, S);
        rod(g, [x - 0.907, 1.271, 0.167], [x + 0.907, 1.271, 0.167], 0.802, H);
        for (let j = -7; j <= 7; j++)
          rod(
            g,
            [x + j * 0.116, 1.271, 0.167],
            [x + j * 0.116 + 0.099, 1.271, 0.167],
            0.87,
            M,
          );
        for (let j of [-1, 1])
          rod(
            g,
            [x + j * 0.898, 1.271, 0.167],
            [x + j * 1.057, 1.271, 0.167],
            1.125,
            Y,
            1.125,
            24,
          );
        rod(g, [x, 1.244, -0.71], [x, 6.026, -0.71], 0.071, M);
        sign(
          g,
          x,
          0.261,
          1.454,
          1.961,
          0.281,
          "ЛЕБЁДКА  /  " + (s > 0 ? "02" : "01"),
        );
      }
    }
  }
}
