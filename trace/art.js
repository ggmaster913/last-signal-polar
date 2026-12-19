import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function studio(scene) {
  let seed = 407;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const walls = [],
    targets = [],
    ticks = [];
  function group(p, x = 0, y = 0, z = 0, a = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = a;
    p.add(g);
    return g;
  }
  const root = group(scene),
    cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(1, 14, 10),
    plane = new T.PlaneGeometry();
  const basic = (color, params = {}) =>
    new T.MeshBasicMaterial({ color, ...params });
  const paint = (w, h, fn, lit = false) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    fn(canvas.getContext("2d"), w, h);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return lit
      ? basic(0xffffff, { map })
      : new T.MeshPhongMaterial({ map, specular: 0x151515 });
  };
  const matte = new T.MeshPhongMaterial({
    vertexColors: true,
    specular: 0x11151c,
    shininess: 20,
  });
  const cache = new Map();
  function mesh(p, geo, x, y, z, c, w = 1, h = 1, d = 1) {
    if (!c?.isMaterial && !cache.has(c))
      cache.set(c, new T.MeshPhongMaterial({ color: c, specular: 0x141418 }));
    const m = new T.Mesh(geo, c?.isMaterial ? c : cache.get(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    p.add(m);
    return m;
  }
  function box(p, x, y, z, w, h, d, c, r = 0) {
    if (r) return mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), x, y, z, c);
    return mesh(p, cube, x, y, z, c, w, h, d);
  }
  function orb(p, x, y, z, w, h, d, c) {
    return mesh(p, ball, x, y, z, c, w, h, d);
  }
  function cyl(p, x, y, z, r, h, c, top = r, n = 20) {
    return mesh(p, new T.CylinderGeometry(top, r, h, n), x, y, z, c);
  }
  function rod(p, a, b, r, c, top = r, n = 10) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b),
      v = to.sub(from),
      q = from.addScaledVector(v, 0.5);
    let m = cyl(p, q.x, q.y, q.z, r, v.length(), c, top, n);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    return m;
  }
  function quad(p, x, y, z, w, h, c, angle = 0, tilt = 0) {
    const m = mesh(p, plane, x, y, z, c, w, h, 1);
    m.rotation.set(tilt, angle, 0, "YXZ");
    return m;
  }
  function tile(p, x, y, z, w, d, c, rot = 0) {
    return quad(p, x, y, z, w, d, c, rot, -Math.PI / 2);
  }
  function glow(color, alpha = 1, add = true) {
    const m = paint(
      128,
      128,
      (g) => {
        const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (let i = 0; i <= 10; i++)
          gr.addColorStop(
            i / 10,
            "rgba(255,255,255," + (1 - i / 10) ** 2 + ")",
          );
        g.fillStyle = gr;
        g.fillRect(0, 0, 128, 128);
      },
      true,
    );
    m.transparent = true;
    m.depthWrite = false;
    m.color.set(color);
    m.opacity = alpha;
    if (add) m.blending = T.AdditiveBlending;
    return m;
  }
  const shade = glow(0x030711, 0.94, false);
  function shadow(p, x, z, w, d, y = 0.012) {
    return tile(p, x, y, z, w * 1.65, d * 1.65, shade);
  }
  function light(x, y, z, color, intensity, distance) {
    const l = new T.PointLight(color, intensity, distance, 1.7);
    scene.add(l);
    l.position.set(x, y, z);
    return l;
  }
  function bake(p) {
    p.updateWorldMatrix(true, true);
    const inv = p.matrixWorld.clone().invert(),
      bins = new Map(),
      old = [];
    p.traverse((o) => {
      if (!o.isMesh || o.userData.baked) return;
      const c = o.material,
        mat =
          cache.has(c.color.getHex()) && cache.get(c.color.getHex()) === c
            ? matte
            : c;
      const geo = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      if (mat === matte) {
        const data = new Float32Array(geo.attributes.position.count * 3);
        for (let i = 0; i < data.length; i += 3) c.color.toArray(data, i);
        geo.setAttribute("color", new T.BufferAttribute(data, 3));
      }
      if (!bins.has(mat)) bins.set(mat, []);
      bins.get(mat).push(geo);
      old.push(o);
    });
    for (const o of old) o.removeFromParent();
    for (const [mat, geos] of bins) {
      const geometry = mergeGeometries(geos);
      geometry.computeBoundingBox();
      const m = new T.Mesh(geometry, mat);
      m.userData.baked = true;
      p.add(m);
    }
    return p;
  }
  function wall(x, z, w, d) {
    walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  }
  function target(id, x, y, z, r, mesh) {
    targets.push({ id, x, y, z, r, mesh });
  }
  return {
    root,
    rand,
    group,
    mesh,
    basic,
    paint,
    box,
    orb,
    cyl,
    rod,
    quad,
    tile,
    shadow,
    glow,
    light,
    bake,
    wall,
    target,
    walls,
    targets,
    ticks,
  };
}

export function finishes(a) {
  const { paint, rand } = a;
  function grain(g, w, h, amount = 10) {
    const image = g.getImageData(0, 0, w, h),
      v = image.data;
    for (let i = 0; i < v.length; i += 4) {
      const n = (rand() - 0.5) * amount;
      v[i] += n;
      v[i + 1] += n;
      v[i + 2] += n;
    }
    g.putImageData(image, 0, 0);
  }
  const wood = paint(1024, 1024, (g, w, h) => {
    g.fillStyle = "#28191b";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++)
      for (let j = -1; j < 5; j++) {
        let x = (i * w) / 24,
          y = j * 256 + (i % 3) * 85;
        g.fillStyle =
          "hsl(" + (18 + rand() * 12) + " 32% " + (29 + rand() * 13) + "%)";
        g.fillRect(x, y, 42, 255);
        for (let k = 0; k < 34; k++) {
          let u = x + rand() * 42;
          g.strokeStyle = rand() < 0.5 ? "#35130822" : "#ffd79718";
          g.beginPath();
          g.moveTo(u, y);
          g.bezierCurveTo(u + 5, y + 82, u - 6, y + 125, u, y + 255);
          g.stroke();
        }
      }
    grain(g, w, h, 13);
  });
  wood.map.wrapS = wood.map.wrapT = T.RepeatWrapping;
  wood.map.repeat.set(4.5, 2.625);
  wood.specular.set(0x534135);
  wood.shininess = 32;
  const marble = paint(512, 512, (g, w, h) => {
    g.fillStyle = "#cbc1ac";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 75; i++) {
      let x = rand() * 900 - 520,
        y = 0;
      g.beginPath();
      g.moveTo(x, y);
      for (; y < 530; y += 4) {
        x += 4 + (rand() - 0.5) * 10;
        g.lineTo(x, y);
      }
      g.strokeStyle = i % 3 ? "#44392f19" : "#ffffff55";
      g.lineWidth = rand() * 3;
      g.stroke();
    }
    grain(g, w, h);
  });
  const rug = paint(1024, 768, (g, w, h) => {
    g.fillStyle = "#993c33";
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 48; k++) {
      let n = k * 1.7;
      g.strokeStyle =
        k === 12 || k === 30 ? "#deab65" : k % 4 ? "#71302c" : "#d78358";
      g.strokeRect(n, n, w - 2 * n, h - 2 * n);
    }
    for (let x = 0; x < w; x += 32)
      for (let y = 0; y < h; y += 32) {
        g.save();
        g.translate(x + 16, y + 16);
        g.rotate(Math.PI / 4);
        g.fillStyle = (x + y) % 64 ? "#df996a62" : "#19253685";
        g.fillRect(-6, -6, 12, 12);
        g.restore();
      }
    g.translate(w / 2, h / 2);
    for (let i = 0; i < 10; i++) {
      g.rotate(Math.PI / 10);
      for (let j = 0; j < 6; j++) {
        g.strokeStyle = [
          "#251c23",
          "#e5ac70",
          "#f0c183",
          "#b15532",
          "#ce7951",
          "#4b2733",
        ][j];
        g.lineWidth = 3;
        g.strokeRect(-155 + j * 4, -155 + j * 4, 310 - j * 8, 310 - j * 8);
      }
    }
    grain(g, w, h, 48);
  });
  const poster = paint(512, 700, (g, w, h) => {
    g.fillStyle = "#dfbb87";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#aa3928";
    g.beginPath();
    g.arc(308, 214, 164, 0, 7);
    g.fill();
    for (let k = 0; k < 6; k++) {
      g.fillStyle = [
        "#bd6134",
        "#923822",
        "#384e52",
        "#23535a",
        "#1a3945",
        "#102431",
      ][k];
      g.beginPath();
      g.moveTo(0, h);
      for (let i = 0; i <= 32; i++)
        g.lineTo(i * 16, 300 + 56 * k + 74 * Math.sin(i / 8 + k) + rand() * 13);
      g.lineTo(w, h);
      g.fill();
    }
    grain(g, w, h, 26);
  });
  return { wood, marble, rug, poster };
}
