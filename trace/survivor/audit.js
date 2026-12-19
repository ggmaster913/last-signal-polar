import * as T from "three";
import { build, sidearm } from "./stage.js";
import { initial } from "./story.js";
import { asset } from "./library.js";
export async function inspect(floor) {
  const s = { ...initial(), floor, phase: "store", slid: true, raised: true };
  const w = build(s),
    g = {
      s,
      world: w,
      p: { x: 0, z: 0 },
      t: 4,
      age: 2,
      seen: new Set(["tow", "figure"]),
      hold: 0,
      mobs: [],
      once() {},
    };
  await Promise.all(
    Object.keys(import.meta.glob("./models/*.glb"))
      .filter(
        (x) =>
          !x.includes("arms") &&
          !x.includes("polar-view") &&
          !x.includes("q-guns"),
      )
      .map((x) => asset(x.split("/").pop().slice(0, -4))),
  );
  const scene = w.scene,
    cam = new T.PerspectiveCamera(72, 1.66, 0.04, 100);
  w.tick(g, 0.016);
  scene.updateMatrixWorld(true);
  const meshes = [];
  scene.traverseVisible((o) => {
    if (o.isMesh && (!o.material.transparent || o.material.opacity > 0.6))
      meshes.push(o);
  });
  const V = T.Vector3;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d"),
    scale = 30,
    z0 = floor === 1 ? -11 : floor === -4 ? -49 : -29;
  canvas.width = 1100;
  canvas.height = scale * ((floor === 1 ? 49 : 3) - z0) + 112;
  ctx.fillStyle = "#101b25";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(550, 85 - z0 * scale);
  ctx.scale(scale, scale);
  for (let i = -16; i <= 16; i++)
    for (let j = z0; j < 49; j++) {
      ctx.fillStyle = "#456074";
      ctx.fillRect(i, j, 0.035, 0.035);
    }
  for (const [x, z, u, v] of w.walls) {
    ctx.fillStyle = "#2e4657";
    ctx.fillRect(x, z, u - x, v - z);
  }
  const pts = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  for (const o of meshes) {
    const geom = o.geometry,
      pos = geom.attributes.position,
      idx = geom.index;
    ctx.beginPath();
    for (let i = 0; i < (idx?.count ?? pos.count); i += 3) {
      for (let j = 0; j < 3; j++)
        pts[j]
          .fromBufferAttribute(pos, idx ? idx.getX(i + j) : i + j)
          .applyMatrix4(o.matrixWorld);
      const [a, b, c] = pts;
      if (
        a.y < 0.06 ||
        a.y > 2.32 ||
        Math.abs(a.x) > 18 ||
        Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)) > 75
      )
        continue;
      ctx.moveTo(a.x, a.z);
      ctx.lineTo(b.x, b.z);
      ctx.lineTo(c.x, c.z);
      ctx.closePath();
    }
    ctx.fillStyle = "#8da4b585";
    ctx.fill();
  }
  const ray = new T.Raycaster(),
    report = [];
  const external = meshes.filter((o) => {
    for (let obj = o; obj; obj = obj.parent)
      if (obj.name === "storage") return false;
    return true;
  });
  const reach = w.nav.field({ x: 0, z: 0 });
  for (const c of w.cases) {
    const sx = Math.sin(c.yaw),
      sz = Math.cos(c.yaw),
      candidates = [];
    for (const h of [1.623, 0.983])
      for (const dist of [1.37, 1.16])
        for (const side of [0]) {
          const eye = new T.Vector3(
            c.x + sx * dist + sz * side,
            h,
            c.z + sz * dist - sx * side,
          );
          if (
            w.nav.steps(reach, eye) < 0 ||
            !w.free(eye.x, eye.z) ||
            !w.nav.clear(eye, { x: c.x + 0.45 * sx, z: c.z + 0.45 * sz })
          )
            continue;
          candidates.push(eye);
        }
    function see(eye, open) {
      const aim = new T.Vector3(
        c.x + sx * (open ? 0.56 : 0.37),
        c.y + (open ? -0.108 : 0.04),
        c.z + sz * (open ? 0.56 : 0.37),
      );
      cam.position.copy(eye);
      cam.lookAt(aim);
      cam.updateMatrixWorld(true);
      if (w.lookInDrawer(cam, eye) !== c) return false;
      ray.setFromCamera({ x: 0, y: 0 }, cam);
      ray.far = eye.distanceTo(aim) + 0.32;
      for (const h of ray.intersectObjects(meshes, false)) {
        if (!h.object.visible) continue;
        if (h.object.userData.drawer === c) return true;
        if (h.distance < eye.distanceTo(aim) - 0.025) return false;
      }
      return false;
    }
    let blocked = 0;
    for (const x of [-0.31, -0.15, 0, 0.15, 0.31])
      for (const y of [-0.082, 0.04, 0.088]) {
        const face = new V(
          c.x + sz * x + sx * 0.301,
          c.y + y,
          c.z - sx * x + sz * 0.301,
        );
        // Cast outwards so the near side of a tank is hit even if the eye is inside it.
        ray.set(face, new V(sx, 0, sz));
        ray.far = 1.27;
        if (ray.intersectObjects(external, false).length) blocked++;
      }
    const valid = candidates.filter((eye) => see(eye, false));
    s.opened = [c.id];
    w.tick(g, 1);
    scene.updateMatrixWorld(true);
    const open = valid.filter((eye) => see(eye, true));
    s.opened = [];
    w.tick(g, 1);
    scene.updateMatrixWorld(true);
    report.push({
      id: c.id,
      x: +c.x.toFixed(2),
      z: +c.z.toFixed(2),
      blocked,
      closed: valid.length,
      open: open.length,
      eye: open[0]?.toArray(),
    });
  }
  ctx.font = "bold .4px Menlo";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const [i, c] of w.cases.entries()) {
    if (i % 2) continue;
    let both = report.slice(i, i + 2),
      colour = both.every((o) => o.open && !o.blocked) ? "#63e1c4" : "#ff7041";
    const approach = both[0].eye;
    const front = approach
      ? Math.hypot(approach[0] - c.x, approach[2] - c.z)
      : 1.37;
    ctx.save();
    ctx.translate(c.x, c.z);
    ctx.rotate(-c.yaw);
    ctx.fillStyle = colour;
    ctx.fillRect(-0.51, -0.29, 1.02, 0.58);
    ctx.fillRect(-0.042, 0, 0.084, front);
    ctx.beginPath();
    ctx.arc(0, front, 0.11, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#101b25";
    ctx.fillText(String(i / 2 + 1), c.x, c.z);
  }
  if (floor === 1) {
    ctx.fillStyle = "#ffbf70";
    ctx.beginPath();
    ctx.arc(sidearm.x, sidearm.z, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "bold .49px system-ui";
    ctx.fillText("Пистолет", sidearm.x, sidearm.z + 0.62);
  }
  ctx.resetTransform();
  ctx.fillStyle = "#101b25";
  ctx.fillRect(0, 0, 1100, 84);
  ctx.fillStyle = "#e1edf6";
  ctx.font = "bold 25px system-ui";
  ctx.textAlign = "left";
  ctx.fillText(
    "ПОЛЮС    /    " +
      {
        1: "01   Шлюз и площадка",
        2: "02   Жилой модуль",
        "-1": "−1   Энергоблок",
        "-2": "−2   Лаборатории",
        "-3": "−3   Ледяная шахта",
        "-4": "−4   Мастерские",
      }[floor],
    36,
    39,
  );
  ctx.font = "16px system-ui";
  ctx.fillText(
    "Вид сверху  ·  Сетка 1 м  ·  Номера тумб и направление открывания  ·  Оранжевый — помеха",
    36,
    69,
  );
  w.dispose();
  return { image: canvas.toDataURL(), report };
}
