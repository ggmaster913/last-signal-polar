// One distance map is shared by all pursuers. Rebuild only when the target
// changes cells, at most five times per second during combat.
const N = 128,
  H = 335,
  S = 0.32,
  O = 64,
  Z = 175,
  L = N * H;
const idx = (x, z) => Math.round(x / S) + O + (Math.round(z / S) + Z) * N;
const pos = (i) => ({ x: ((i % N) - O) * S, z: (Math.floor(i / N) - Z) * S });
export const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
export function navigate(w) {
  const map = new Uint8Array(L),
    queue = new Int32Array(L);
  const bounds =
    w.floor === 1
      ? [-13.64, -9.58, 13.64, 47.5]
      : w.floor === -4
        ? [-15, -47.8, 15, 1.34]
        : [-15.35, -27.54, 15.35, 1.54];
  const rect = ([x, z, u, v], value, r = 0.27) => {
    const a = Math.max(1, Math.ceil((x - r) / S) + O),
      b = Math.min(N - 2, Math.floor((u + r) / S) + O);
    for (
      let j = Math.max(1, Math.ceil((z - r) / S) + Z);
      j <= Math.min(H - 2, Math.floor((v + r) / S) + Z);
      j++
    )
      map.fill(value, j * N + a, j * N + b + 1);
  };
  rect(bounds, 1, 0);
  for (const wall of w.walls) rect(wall, 0);
  if (w.floor === 1) rect([-1.4, -10.4, 1.4, -9.94], 0);
  for (const b of (w.special || []).filter((o) => w.floor !== -4 || !o.under))
    rect([b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d], 0);
  function closest(q) {
    const start = idx(q.x, q.z);
    if (map[start]) return start;
    let pick,
      d = Infinity;
    for (let k = 1; k < 16; k++) {
      for (let j = -k; j <= k; j++)
        for (const n of [
          start + j + k * N,
          start + j - k * N,
          start + k + j * N,
          start - k + j * N,
        ]) {
          if (!map[n]) continue;
          const cost = dist(q, pos(n));
          if (cost < d) {
            d = cost;
            pick = n;
          }
        }
      if (pick && k * S > d + 0.23) return pick;
    }
    return pick;
  }
  const dirs = [1, -1, N, -N];
  function field(q, old) {
    const seed = closest(q);
    if (seed == null) return null;
    if (old?.seed === seed) return old;
    const f = (old?.f || new Int16Array(L)).fill(-1);
    let head = 0,
      end = 1;
    queue[0] = seed;
    f[seed] = 0;
    while (head < end) {
      const i = queue[head++];
      for (const k of dirs)
        if (map[i + k] && f[i + k] < 0) {
          f[i + k] = f[i] + 1;
          queue[end++] = i + k;
        }
    }
    return { f, seed };
  }
  const obstacles = [
    ...w.walls,
    ...(w.special || [])
      .filter((o) => w.floor !== -4 || !o.under)
      .map((b) => [b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d]),
  ];
  function clear(p, q, margin = 0) {
    // Slab intersection against the actual rectangular footprint.
    const x = q.x - p.x,
      z = q.z - p.z;
    for (const [a, b, c, d] of margin >= 0.18 ? obstacles : w.walls) {
      const x1 = (a - margin - p.x) / (x || 1e-8),
        x2 = (c + margin - p.x) / (x || 1e-8),
        z1 = (b - margin - p.z) / (z || 1e-8),
        z2 = (d + margin - p.z) / (z || 1e-8);
      if (
        Math.max(0, Math.min(x1, x2), Math.min(z1, z2)) <
        Math.min(1, Math.max(x1, x2), Math.max(z1, z2))
      )
        return false;
    }
    return true;
  }
  function path(p, q, tree) {
    const { f, seed } = tree || {};
    let i = closest(p);
    if (!f || i == null || f[i] < 0) return q;
    const end = pos(seed);
    let next = end;
    for (let j = 0; j < 54 && f[i] > 0; j++) {
      let pick,
        low = Infinity;
      for (const step of dirs)
        if (f[i + step] === f[i] - 1) {
          const cost = dist(pos(i + step), end);
          if (cost < low) {
            low = cost;
            pick = i + step;
          }
        }
      if (!pick) break;
      i = pick;
      const pt = pos(i);
      if (j > 1 && !clear(p, pt, 0.27)) break;
      next = pt;
    }
    return dist(next, q) < 1.32 ? q : next;
  }
  return {
    field,
    path,
    clear,
    point: (q) => {
      const i = closest(q);
      return i == null ? q : pos(i);
    },
    steps: (v, q) => v?.f[closest(q)] ?? -1,
  };
}
