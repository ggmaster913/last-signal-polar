import * as T from "three";

// A panoramic sky painted once. The ribbon gives each curtain a soft vertical trail.
function firmament(scene, a) {
  const { rand, paint } = a;
  const sky = paint(
    4096,
    1024,
    (c, w, h) => {
      let g = c.createLinearGradient(0, 0, 0, h * 0.56);
      for (const [p, col] of [
        [0, "#02091e"],
        [0.51, "#03132e"],
        [0.74, "#0d2a4c"],
        [0.9, "#386092"],
        [1, "#91b8c7"],
      ])
        g.addColorStop(p, col);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5100; i++) {
        const x = rand() * w,
          y = rand() * h * 0.49,
          r = 0.22 + Math.pow(rand(), 6) * 1.45;
        c.fillStyle = "rgba(180,224,255," + (0.15 + rand() * 0.63) + ")";
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      for (let j = 0; j < 3; j++) {
        for (let i = -10; i < w + 10; i++) {
          const a = (i / w) * Math.PI * 2 + j * 2.14;
          const y =
            326 +
            j * 26 +
            55 * Math.cos(a * 4) +
            28 * Math.sin(8 * a + 2) +
            12 * Math.sin(16 * a) +
            7 * Math.sin(a * 22) +
            4 * Math.cos(32 * a);
          const s =
            (0.55 + 0.35 * Math.sin(a * 6) + 0.1 * Math.cos(a * 24)) *
            (1 - j * 0.23);
          let top = y - 154 - 54 * Math.sin(a * 4) - 18 * rand();
          const color = c.createLinearGradient(i, top, i, y + 37);
          color.addColorStop(0, "rgba(56,45,172,0)");
          color.addColorStop(0.37, "rgba(56,45,164,.16)");
          color.addColorStop(0.72, "rgba(0,190,174,.33)");
          color.addColorStop(0.81, "rgba(32,255,175,.48)");
          color.addColorStop(0.89, "rgba(18,181,155,.15)");
          color.addColorStop(1, "rgba(0,110,174,0)");
          c.fillStyle = color;
          c.globalAlpha = s * (0.16 + 0.1 * rand() + 0.04 * Math.sin(a * 126));
          c.beginPath();
          c.moveTo(i, y + 37);
          c.lineTo(i + 6, y + 37);
          c.lineTo(i + 42, top);
          c.lineTo(i + 36, top);
          c.fill();
        }
      }
    },
    true,
  );
  sky.side = T.BackSide;
  sky.fog = false;
  sky.depthWrite = false;
  const sphere = new T.Mesh(new T.SphereGeometry(220, 72, 42), sky);
  sphere.rotation.y = 1.8;
  sphere.renderOrder = -50;
  scene.add(sphere);
  const moon = new T.Mesh(
    new T.SphereGeometry(3.8, 36, 32),
    new T.MeshBasicMaterial({ color: 0xffffef, fog: false }),
  );
  moon.position.set(44, 31, -99);
  scene.add(moon);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: a.glow(0xffffff).map,
      color: 0xc9eaff,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      fog: false,
      opacity: 0.5,
    }),
  );
  halo.position.copy(moon.position);
  halo.scale.setScalar(36);
  scene.add(halo);
}

function peaks(scene, a) {
  const { rand } = a;
  for (let l = 0; l < 3; l++) {
    const count = 152,
      high = [],
      ring = [],
      verts = [];
    for (let j = 0; j < count; j++)
      high.push(
        (0.54 + rand() * 0.5) *
          (1 +
            0.4 * Math.sin(j * 0.39 + 2 * l) +
            0.34 * Math.sin(j * 0.73 - l)),
      );
    for (let i = 0; i < 6; i++) {
      const row = [];
      for (let j = 0; j < count; j++) {
        const angle = (j / count) * 2 * Math.PI + i * 0.005 + rand() * 0.03;
        const r =
          86 -
          l * 22 -
          3.5 * i +
          rand() * 5 +
          38 * Math.max(0, Math.sin(angle)) ** 4;
        const h =
          (high[j] + high[(j + 1) % count] + high[(j + count - 1) % count]) *
          (4.5 - l * 1.6) *
          (1 - i / 5);
        row.push([
          r * Math.cos(angle),
          h - 1.9 + rand() * 1.7,
          r * Math.sin(angle),
        ]);
      }
      ring.push(row);
    }
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < count; j++) {
        let k = (j + 1) % count;
        verts.push(
          ...ring[i][j],
          ...ring[i + 1][j],
          ...ring[i][k],
          ...ring[i][k],
          ...ring[i + 1][j],
          ...ring[i + 1][k],
        );
      }
    let bg = new T.BufferGeometry();
    bg.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    bg.computeVertexNormals();
    scene.add(
      new T.Mesh(
        bg,
        new T.MeshLambertMaterial({
          color: [0x99b5e1, 0x8aaaae, 0xc3dfee][l],
          side: T.DoubleSide,
        }),
      ),
    );
  }
}

function tower(a, p, x, z, h, dish) {
  const { box, group, rod, basic, cyl } = a;
  const g = group(p, x, 0, z),
    steel = 0x304756,
    red = 0xb63816;
  for (let j = 0; j < h; j++) {
    const w = 0.95 * (1 - j / h) + 0.28,
      q = w - 0.95 / h,
      c = j % 4 < 2 ? steel : red;
    for (let i = 0; i < 4; i++) {
      const f = group(g, 0, 0, 0, (i * Math.PI) / 2);
      rod(f, [w, j, w], [q, j + 1, q], 0.055, c);
      rod(f, [w, j, w], [-w, j, w], 0.04, c);
      rod(f, [w, j, w], [-q, j + 1, q], 0.03, c);
    }
  }
  cyl(g, 0, h + 0.48, 0, 0.045, 1, steel);
  cyl(g, 0, h + 1, 0, 0.103, 0.34, basic(0xff4014));
  const mat = a.glow(0xff2107, 0.85);
  const beacon = new T.Sprite(
    new T.SpriteMaterial({
      map: mat.map,
      color: 0xff2107,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  beacon.position.y = h + 1;
  beacon.scale.setScalar(4);
  g.add(beacon);
  a.ticks.push(
    (t) =>
      (beacon.material.opacity = 0.38 + 0.6 * Math.pow(Math.cos(2.9 * t), 12)),
  );
  if (dish) {
    const dish = group(g, 0, h * 0.56, 0.4, -0.59);
    dish.rotation.x = -0.71;
    const face = new T.Mesh(
      new T.LatheGeometry(
        Array.from(
          { length: 15 },
          (_, i) => new T.Vector2(i * 0.19, i * i * 0.004),
        ),
        48,
      ),
      new T.MeshPhongMaterial({ side: T.DoubleSide, color: 0xacccd5 }),
    );
    face.rotation.x = Math.PI / 2;
    dish.add(face);
    for (let j = 0; j < 16; j++) {
      const angle = (j * Math.PI) / 8,
        f = group(dish);
      f.rotation.z = angle;
      rod(f, [0, 0, -0.06], [0, 1.33, 0.12], 0.046, steel);
      rod(f, [0, 1.33, 0.12], [0, 2.66, 0.76], 0.046, steel);
      if (j % 4 === 0) rod(f, [0, 2.64, 0.78], [0, 0, 2.6], 0.036, steel);
    }
    box(dish, 0, 0, 2.6, 0.35, 0.32, 0.7, red);
  }
  a.wall(x, z, 2.45, 2.45);
}

export function polar(scene, a) {
  const { root, box, rod, group, rand, tile, paint, basic, light, glow } = a;
  scene.fog = new T.FogExp2(0x416889, 0.018);
  scene.add(new T.HemisphereLight(0x9ccfff, 0x73829d, 1.16));
  const sun = new T.DirectionalLight(0xabcfff, 1.45);
  sun.position.set(20, 22, -28);
  scene.add(sun);
  firmament(scene, a);
  peaks(scene, a);
  let snow = paint(1024, 1024, (c, w, h) => {
    c.fillStyle = "#adc9e2";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 21000; i++) {
      c.fillStyle = rand() > 0.52 ? "#26446d16" : "#ffffff20";
      c.beginPath();
      c.ellipse(
        rand() * w,
        rand() * h,
        rand() ** 7 * 65 + 1,
        rand() * 1.8,
        -0.17,
        0,
        7,
      );
      c.fill();
    }
  });
  snow.map.wrapS = snow.map.wrapT = T.RepeatWrapping;
  snow.map.repeat.set(14, 14);
  tile(root, 0, -0.035, 0, 160, 160, snow);
  for (let i = 0; i < 240; i++) {
    const x = rand() * 54 - 27,
      z = rand() * 62 - 32;
    if ((Math.abs(x) < 15 && z < 22 && z > -11) || Math.abs(x) < 4.6) continue;
    a.orb(
      root,
      x,
      -0.08,
      z,
      0.54 + rand() * 3,
      0.12 + 0.59 * rand(),
      0.56 + rand() * 1.46,
      0xbdd5e7,
    );
  }
  tower(a, root, 10, -14, 13, true);
  tower(a, root, 0, -24, 10, false);
  tower(a, root, -13, -16, 8, false);
  for (let j = 0; j < 2; j++) {
    const dir = j ? 1 : -1;
    for (const side of [-1, 1]) {
      let prev;
      for (let i = 0; i < 7; i++) {
        const z = j ? 1.1 + i * 2.85 : -11 - i * 1.86,
          x = side * 2.67;
        if (j && side < 0 && i === 0) continue;
        box(root, x, 0.53, z, 0.095, 1.11, 0.095, 0xcb4b17);
        box(root, x, 0.99, z, 0.112, 0.14, 0.11, basic(0xffb856));
        if (i % 2 === 0)
          tile(root, x, 0.004, z, 3.8, 3.8, glow(0xf89644, 0.41));
        if (prev)
          for (let k = 0; k < 6; k++) {
            let at = (m) => [
              x,
              0.89 - 0.24 * Math.sin((m / 6) * Math.PI),
              prev + ((z - prev) * m) / 6,
            ];
            rod(root, at(k), at(k + 1), 0.019, 0x223047);
          }
        prev = z;
      }
    }
  }
  for (let i = 0; i < 55; i++) {
    const z = 18 - i * 0.32;
    for (let x of [-1.4, 1.4])
      box(root, x, 0.002, z, 0.35, 0.008, 0.13, 0x899ffa - 0x242d29);
  }
  for (let i = 0; i < 90; i++) {
    let z = 18 - i * 0.404;
    if (z < 0.1 && z > -10.1) continue;
    a.tile(
      root,
      0.2 * Math.sin(z * 0.6) + (i % 2 ? -0.12 : 0.12),
      0.008,
      z,
      0.16,
      0.31,
      glow(0x26405c, 0.66, false),
      i % 2 ? 0.19 : -0.19,
    );
  }
  light(0, 3.1, 1.25, 0xff782a, 15, 7);
  const buf = new T.BufferGeometry(),
    data = new Float32Array(2900 * 3);
  for (let i = 0; i < data.length; i += 3) {
    data[i] = rand() * 40 - 20;
    data[i + 1] = rand() * 14;
    data[i + 2] = rand() * 52 - 29;
  }
  const position = new T.BufferAttribute(data, 3);
  buf.setAttribute("position", position);
  const points = new T.Points(
    buf,
    new T.PointsMaterial({
      size: 0.051,
      map: glow(0xffffff).map,
      color: 0xe9ffff,
      opacity: 0.92,
      transparent: true,
      depthWrite: false,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  a.ticks.push((t, dt) => {
    for (let i = 0; i < data.length; i += 3) {
      data[i] += dt * (1.45 + Math.sin(t * 0.8) + (i % 5) * 0.36);
      if (data[i] > 20) data[i] -= 40;
      data[i + 1] -= dt * (0.78 + (i % 7) * 0.14);
      if (data[i + 1] < 0) data[i + 1] += 14;
      if (
        data[i + 2] < 0.12 &&
        data[i + 2] > -10.12 &&
        Math.abs(data[i]) < 14.1 &&
        data[i + 1] < 4.1
      )
        data[i + 1] += 10;
    }
    position.needsUpdate = true;
  });
}
