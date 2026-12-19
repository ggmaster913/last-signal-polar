import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const pi = Math.PI,
  tau = pi * 2,
  { sin, cos, abs, exp, pow } = Math;
export const smooth = (n, a, b) => T.MathUtils.smoothstep(n, a, b);
export const mix = T.MathUtils.lerp;
export function node(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
// Geometry is collected per rigid bone. All colours, cavity shading and
// accents live in the same vertex buffer, including the hair and skin.
const fabric = new T.MeshPhongMaterial({
  vertexColors: true,
  shininess: 19,
  specular: 0x121014,
  side: T.DoubleSide,
});
const pending = new WeakMap();
const tint = (c, f = 1) => new T.Color(c).multiplyScalar(f);
export function seal(p) {
  const geos = pending.get(p);
  if (!geos) return;
  const combined = mergeGeometries(geos);
  combined.computeBoundingBox();
  const m = new T.Mesh(combined, fabric);
  p.add(m);
  pending.delete(p);
}
function put(p, g, c) {
  const n = g.attributes.position.count;
  if (!g.attributes.color) {
    const colors = new Float32Array(3 * n),
      C = tint(c);
    for (let i = 0; i < n; i++) C.toArray(colors, i * 3);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
  }
  g.deleteAttribute("uv");
  if (!pending.has(p)) pending.set(p, []);
  pending.get(p).push(g);
}
export function orb(p, c, x, y, z, w, h, d, angle = 0, n = 12) {
  const g = new T.SphereGeometry(1, n, Math.max(5, Math.floor(n * 0.69)));
  g.scale(w, h, d).rotateZ(angle).translate(x, y, z);
  put(p, g, c);
}
export function grid(p, c, cols, rows, fn, wrap = false) {
  const verts = [],
    indices = [],
    colors = [];
  const count = cols + (wrap ? 0 : 1);
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < count; i++) {
      const [x, y, z, shade = 1, colour = c] = fn(i / cols, j / rows, j, i);
      verts.push(x, y, z);
      colors.push(...tint(colour, shade).toArray());
      if (j > 0 && i < cols) {
        const a = j * count + i,
          b = j * count + ((i + 1) % count);
        indices.push(a - count, b - count, a, a, b - count, b);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  put(p, g, c);
}
// Profile rows from bottom to top: y, width, depth, z, shade, x
export function form(p, c, rows, n = 20, sculpt) {
  grid(
    p,
    c,
    n,
    rows.length - 1,
    (u, v, j) => {
      const [y, w, h, z = 0, lit = 1, x = 0] = rows[j],
        a = tau * u;
      const q = [x + w * sin(a), y, z + h * cos(a), lit];
      return sculpt ? sculpt(q, a, v, j) || q : q;
    },
    true,
  );
}
// Tapered curved strips with elliptical cross sections.
export function strand(
  p,
  c,
  points,
  width,
  thick = 1,
  normal = [0, 0, 1],
  n = 10,
  sides = 7,
) {
  const path = new T.CatmullRomCurve3(points.map((q) => V(...q)));
  const N = V(...normal);
  let center, axis, rise, w;
  grid(
    p,
    c,
    sides,
    n,
    (u, v, j, i) => {
      if (i === 0) {
        center = path.getPoint(v);
        const dir = path.getTangent(v);
        axis = V().crossVectors(N, dir);
        if (axis.lengthSq() < 0.0001) axis.crossVectors(V(0, 1, 0), dir);
        axis.normalize();
        rise = V().crossVectors(dir, axis);
        w = typeof width === "number" ? width : width(v);
      }
      const a = u * tau;
      return [
        ...center
          .clone()
          .addScaledVector(axis, w * cos(a))
          .addScaledVector(rise, w * thick * sin(a))
          .toArray(),
        0.86 + 0.14 * sin(a),
      ];
    },
    true,
  );
}
export function seam(p, c, points, w = 0.002) {
  strand(p, c, points, w, 1, [0, 0, 1], Math.max(3, points.length * 2), 5);
}
export function panel(p, c, pts) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts.flat(), 3));
  const idx = [];
  for (let i = 2; i < pts.length; i++) idx.push(0, i - 1, i);
  g.setIndex(idx);
  g.computeVertexNormals();
  put(p, g, c);
}
