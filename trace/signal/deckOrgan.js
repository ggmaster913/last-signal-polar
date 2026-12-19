import * as T from "three";
import { pi, half } from "./deckKit.js";
export function vein(a, g, points, r, c, n = 14, closed = false) {
  const path = new T.CatmullRomCurve3(
    points.map((p) => new T.Vector3(...p)),
    closed,
  );
  return a.mesh(g, new T.TubeGeometry(path, n, r, 6, closed), 0, 0, 0, c);
}
export function ink(a) {
  return (a.ink ??= new T.MeshPhongMaterial({
    color: 0x050811,
    specular: a.floor === -2 ? 0x314954 : 0x9fcada,
    shininess: a.floor === -2 ? 76 : 39,
  }));
}
export function spill(a, g, x, z, scale = 1, vertical = 1) {
  const p = a.group(g, x, 0.022, z, a.rand() * 5),
    n = 86;
  p.scale.setScalar(scale);
  const mesh = new T.BufferGeometry(),
    points = [0, 0.035, 0],
    faces = [],
    edge = [];
  const seed = a.rand() * 8;
  for (let j = 0; j < n; j++) {
    const u = (j * Math.PI * 2) / n,
      r =
        1 +
        0.11 * Math.sin(5 * u + seed) +
        0.092 * Math.cos(3 * u) +
        0.047 * Math.cos(14 * u + seed) +
        a.rand() * 0.036;
    edge.push([1.42 * r * Math.cos(u), 0.78 * r * Math.sin(u)]);
  }
  for (let k = 1; k <= 4; k++)
    for (let j = 0; j < n; j++) {
      const r = [0, 0.61, 0.926, 0.981, 1][k],
        b = (k - 1) * n + 1 + j,
        c = (k - 1) * n + 1 + ((j + 1) % n);
      const h = [0, 0.034, 0.027, 0.012, 0][k];
      points.push(edge[j][0] * r, h * vertical + 0.001, edge[j][1] * r);
      if (k === 1) faces.push(0, c, b);
      else faces.push(b - n, c - n, b, c - n, c, b);
    }
  mesh.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  mesh.setAttribute(
    "uv",
    new T.BufferAttribute(new Float32Array((points.length * 2) / 3), 2),
  );
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  const mat = (a.sludge ??= new T.MeshPhongMaterial({
    color: 0x070d14,
    emissive: 0x030407,
    specular: 0x435366,
    shininess: 39,
    side: T.DoubleSide,
  }));
  const sheet = a.mesh(p, mesh, 0, 0, 0, mat);
  for (let i = 0; i < 12; i++) {
    const [u, v] = edge[Math.floor(a.rand() * n)];
    a.orb(
      p,
      u * 1.16,
      0.003,
      v * 1.16,
      0.016 + a.rand() * 0.057,
      0.009,
      0.024 + a.rand() * 0.037,
      mat,
    );
  }
  for (let j = 0; j < 4; j++) {
    const [u, v] = edge[j * 20 + 2];
    vein(
      a,
      p,
      [
        [u * 0.82, 0.022, v * 0.83],
        [u, 0.009, v],
        [u * 1.13, 0.008, v - 0.03],
        [u * 1.24, 0.004, v + 0.03],
      ],
      0.008,
      mat,
      8,
    );
  }
  a.bake(p);
  a.ticks.push(
    (t) => (p.scale.y = scale * (1 + 0.079 * Math.cos(2 * t + seed))),
  );
  return p;
}
export function steam(a, g, x, y, z, color, scale = 1) {
  const { rand, ticks } = a;
  const map = (a.fogPuff ??= a.glow(0xffffff).map);
  const steam = [];
  if (a.floor) {
    const pos = g.localToWorld(new T.Vector3(x, y + 0.48, z));
    (a.emitters ??= []).push({
      kind: "steam",
      x: pos.x,
      y: pos.y,
      z: pos.z,
      range: 5.7,
      gain: 0.34,
      rate: 0.98 / scale ** 0.5,
    });
  }
  for (let j = 0; j < 7; j++) {
    let puff = new T.Sprite(
      new T.SpriteMaterial({
        map,
        transparent: true,
        depthWrite: false,
        color,
        blending: T.AdditiveBlending,
      }),
    );
    puff.raycast = () => {};
    g.add(puff);
    steam.push(puff);
  }
  const seed = rand() * 4;
  ticks.push((t) => {
    steam.forEach((m, i) => {
      let f = (t * 0.305 + seed + i / 7) % 1;
      m.position.set(
        x + scale * f * 0.612 * Math.sin(t * 0.94 + i),
        y + f * 2.36 * scale,
        z + scale * f * 0.515 * Math.cos(t + i),
      );
      m.scale.setScalar((0.63 + 2.05 * f) * scale);
      m.material.opacity = 0.311 * Math.sin(f * pi);
    });
  });
}
