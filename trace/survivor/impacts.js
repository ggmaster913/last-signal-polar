import * as T from "three";
// Keep marks on the actual triangle's parent so a moving gate carries its scars.
export function impacts(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const c = canvas.getContext("2d");
  const fade = c.createRadialGradient(48, 48, 8, 48, 48, 46);
  fade.addColorStop(0, "#120e0bef");
  fade.addColorStop(0.52, "#20191394");
  fade.addColorStop(1, "#130e0800");
  c.fillStyle = fade;
  c.fillRect(0, 0, 96, 96);
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12 + Math.random() * 0.35;
    c.save();
    c.translate(48, 48);
    c.rotate(a);
    c.strokeStyle = i % 3 ? "#130e10d9" : "#c3cad0ac";
    c.lineWidth = 0.9 + Math.random() * 1.7;
    c.beginPath();
    c.moveTo(9, 0);
    c.lineTo(22, 0);
    c.lineTo(27, 3);
    c.lineTo(33 + Math.random() * 13, 1);
    c.stroke();
    c.restore();
  }
  const rim = c.createLinearGradient(36, 24, 52, 69);
  for (const [p, color] of [
    [0, "#fff0cc"],
    [0.28, "#96846b"],
    [0.58, "#53473b"],
    [1, "#dae3eb"],
  ])
    rim.addColorStop(p, color);
  for (const [r, color] of [
    [23, rim],
    [18, "#39322b"],
    [13, "#070606"],
  ]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16,
        d = r * (0.78 + Math.random() * 0.42);
      c.lineTo(48 + Math.sin(a) * d, 48 + Math.cos(a) * d);
    }
    c.fill();
  }
  for (let i = 0; i < 35; i++) {
    const a = 2 * Math.PI * Math.random(),
      r = 23 + 17 * Math.random();
    c.fillStyle = i % 4 ? "#100c09c0" : "#cfbca798";
    c.fillRect(
      48 + r * Math.cos(a),
      48 + r * Math.sin(a),
      1 + Math.random() * 4,
      2,
    );
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const plane = new T.PlaneGeometry(0.205, 0.205),
    ring = [],
    cast = new T.Raycaster(),
    z = new T.Vector3(0, 0, 1);
  let next = 0;
  const targets = [],
    hits = [];
  return (origin, dir) => {
    targets.length = hits.length = 0;
    scene.traverseVisible((o) => {
      if (
        o.isMesh &&
        o.userData.baked &&
        !o.material.transparent &&
        (!o.material.isMeshBasicMaterial || o.material.map)
      )
        targets.push(o);
    });
    cast.set(origin, dir);
    cast.near = 0.12;
    cast.far = 33;
    const h = cast.intersectObjects(targets, false, hits)[0];
    if (!h?.face) return 33;
    const m = (ring[next] ??= new T.Mesh(plane, mat));
    next = (next + 1) % 36;
    m.name = "impact";
    const normal = h.face.normal;
    m.position
      .copy(h.object.worldToLocal(h.point))
      .addScaledVector(normal, 0.002);
    m.quaternion.setFromUnitVectors(z, normal);
    m.rotateZ(Math.random() * 6.28);
    m.scale.setScalar(0.91 + Math.random() * 0.21);
    h.object.add(m);
    return h.distance;
  };
}
