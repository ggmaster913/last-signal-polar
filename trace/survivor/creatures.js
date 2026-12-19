import * as T from "three";
import {
  node,
  V,
  sin,
  cos,
  pi,
  tau,
  abs,
  mix,
  smooth,
} from "../signal/actorForm.js";
import { trunk, limb, hideMap, finish } from "./creatureSkin.js";

const clamp = T.MathUtils.clamp,
  cache = new WeakMap();
const sparse = new WeakMap();
const tint = [0xff8737, 0x9bf5e0, 0xff6b38, 0xc3ee54];
const refs = (k) => (k === 0 ? 6 : 4);
function shadow() {
  const g = new T.PlaneGeometry(1.62, 1.97, 10, 10),
    p = g.attributes.position,
    c = [];
  for (let i = 0; i < p.count; i++) {
    const d = Math.max(
      0,
      1 - (p.getX(i) / 0.81) ** 2 - (p.getY(i) / 0.98) ** 2,
    );
    c.push(0.002, 0.004, 0.008, 0.93 * d * d);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 4));
  const o = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    }),
  );
  o.rotation.x = -pi / 2;
  o.position.y = 0.023;
  o.name = "umbra";
  return o;
}
// The blind and spitter share a hand mesh. Store the open fingers once;
// each instance drives its own blend without touching shared vertices.
function openFingers(hand, side) {
  const { geometry } = hand;
  const base = geometry.attributes.position;
  const open = base.clone();
  for (let i = 0; i < base.count; i++) {
    const tip = smooth(-base.getY(i), 0.145, 0.46);
    const spread = base.getX(i) + side * 0.045;
    open.setXYZ(
      i,
      base.getX(i) + tip * (spread * 0.56 + side * 0.072),
      base.getY(i) - tip * 0.037,
      base.getZ(i) - tip * 0.155,
    );
  }
  geometry.morphAttributes.position = [open];
  hand.updateMorphTargets();
}

// One template per floor and morph. Instances share all immutable buffers,
// but not joint transforms or the state of the ember.
function template(scene, kind) {
  if (!cache.has(scene)) cache.set(scene, { mat: hideMap(), forms: [] });
  const { mat, forms } = cache.get(scene);
  if (forms[kind]) return forms[kind];
  const root = new T.Group();
  const part = (parent, name) => {
    const g = node(parent);
    g.name = name;
    return g;
  };
  const chest = part(root, "trunk"),
    head = part(chest, "mask");
  trunk(kind, chest, head);
  for (let i = 0; i < refs(kind); i++) {
    const s = i % 2 ? 1 : -1;
    limb(
      kind,
      part(root, "a" + i),
      part(root, "b" + i),
      part(root, "f" + i),
      s,
      i >> 1,
    );
  }
  if (kind === 1) {
    openFingers(root.getObjectByName("f2").children[0], -1);
    openFingers(root.getObjectByName("f3").children[0], 1);
  }
  const material = new T.MeshBasicMaterial({
    color: tint[kind],
    side: T.DoubleSide,
    vertexColors: true,
  });
  root.traverse((m) => {
    if (!m.isMesh) return;
    if (m.parent.name === "ember") m.material = material;
    else finish(m, mat);
  });
  root.add(shadow());
  forms[kind] = root;
  return root;
}

const Y = V(),
  X = V(),
  Z = V(),
  basis = new T.Matrix4(),
  axis = V(),
  pole = V(),
  bend = V(),
  mid = V(),
  a = V(),
  b = V();
function link(mesh, from, to) {
  Y.subVectors(from, to);
  const length = Y.length();
  Y.normalize();
  Z.crossVectors(X, Y).normalize();
  mesh.position.copy(from);
  mesh.quaternion.setFromRotationMatrix(basis.makeBasis(X, Y, Z));
  mesh.scale.y = length;
}
function chain(rig, start, end, hint, length, flex = 0.5) {
  axis.subVectors(end, start);
  const d = Math.max(0.00001, axis.length());
  axis.normalize();
  bend.copy(hint).addScaledVector(axis, -axis.dot(hint));
  if (bend.lengthSq() < 0.00001) bend.crossVectors(axis, V(1, 0.1, 0));
  bend.normalize();
  const h = Math.sqrt(Math.max(0.0004, length ** 2 - 0.25 * d * d));
  mid.copy(start).lerp(end, flex).addScaledVector(bend, h);
  X.crossVectors(bend, axis).normalize();
  if (rig.reverse) X.negate();
  link(rig.a, start, mid);
  link(rig.b, mid, end);
  rig.f.position.copy(end);
}
function stride(p) {
  const time = p - Math.floor(p),
    s = smooth(time, 0.49, 1);
  return { z: 0.5 - Math.min(time * 2, 1) + s, rise: sin(pi * s) };
}
function scuttle(r, k) {
  const { body, walk, motion, t, wind, strike, dead, fall, hit } = k,
    { s, j } = r;
  const phase = walk / tau + 0.5 * (s > 0) + j * 0.288;
  const step = stride(phase);
  const front = j === 0,
    large = s === -1 && front;
  const raise = front ? wind * 0.492 + strike * 0.195 + hit * 0.09 : 0;
  const tuck = smooth(dead, 0.23 + j * 0.065, 0.947);
  const reach = front ? (large ? 0.722 : 0.54) : j === 1 ? 0.078 : -0.509;
  a.set(s * 0.214, -0.124, 0.231 - j * 0.249)
    .applyQuaternion(body.quaternion)
    .add(body.position);
  b.set(
    s *
      ((large ? 0.58 : 0.441) +
        0.162 * sin((j * pi) / 2) +
        0.042 * sin(t * 3 + j + s) * (1 - motion) +
        0.215 * wind),
    0.08 + 0.254 * motion * step.rise + raise,
    reach +
      step.z * 0.651 * motion +
      (front ? 0.654 * strike - 0.342 * wind : 0),
  );
  b.lerp(
    pole.set(s * (0.33 + 0.072 * j), 0.081, 0.44 - j * 0.401 + 0.092 * s),
    tuck,
  );
  pole.set(s * (0.41 + tuck * 1.38), 1 - 0.76 * tuck, (j - 1) * 0.179);
  const length = mix(large ? 0.667 : front ? 0.541 : 0.478, 0.35, tuck);
  chain(r, a, b, pole, length);
  r.f.rotation.set(
    -0.14 * motion * step.rise + fall * 0.06 + wind * (front ? 0.186 : 0),
    s * (0.52 + j * 0.69 + 0.32 * tuck),
    0,
  );
}

function biped(r, k) {
  const { body, walk, motion, t, wind, strike, dead, fall, hit, kind } = k;
  const heavy = kind === 2,
    { s, j } = r;
  const phase = walk / tau + (s > 0 ? 0.5 : 0),
    step = stride(phase);
  const leg = j === 0;
  if (leg) {
    const fold = smooth(dead, 0.012, 0.615),
      rest = smooth(dead, 0.58, 0.98);
    a.set(s * (heavy ? 0.151 : 0.12), -0.318, -0.044)
      .applyQuaternion(body.quaternion)
      .add(body.position);
    b.set(
      s * (heavy ? 0.192 : 0.158) + 0.039 * sin(phase * tau) * motion,
      heavy ? 0.104 : 0.071,
      step.z * (heavy ? 0.78 : 0.89) * motion + 0.101 * s,
    );
    b.y +=
      0.218 * step.rise * motion +
      (heavy ? 0.054 : 0.01) * rest +
      (heavy ? 0.032 : 0) * sin(pi * fall);
    b.z += fold * (0.629 + 0.113 * s) + 0.194 * rest;
    b.x += s * fold * 0.118;
    const hint = fold * (1.02 - 0.814 * rest);
    pole.set(s * (0.183 + 0.577 * fold), hint, 1 - 0.721 * rest);
    const length = mix(heavy ? 0.424 : 0.454, 0.26, rest);
    chain(r, a, b, pole, length, 0.512);
    r.f.rotation.set(
      -0.25 * step.rise * motion - rest * 0.524,
      s * (0.148 + rest * 0.87),
      -s * 0.067 * rest,
      "YXZ",
    );
  } else {
    const side = s > 0 ? 1 : 0.72,
      drift = sin(t * 2.1 + s * 1.734);
    const surge = wind * (s < 0 ? 0.738 : 1);
    const drop = smooth(dead, 0.224 + 0.101 * s, 0.821 + 0.067 * s);
    const spread = sin(fall * pi);
    const swing = cos(phase * tau - 0.68) * motion;
    a.set(s * (heavy ? 0.299 : 0.282), 0.281 + s * 0.029, -0.033)
      .applyQuaternion(body.quaternion)
      .add(body.position);
    const height = heavy ? (s > 0 ? 0.627 : 0.773) : 0.59;
    b.set(
      s *
        (0.402 + 0.098 * side + 0.043 * drift + 0.335 * surge - 0.18 * strike),
      height +
        0.069 * drift +
        0.116 * abs(swing) +
        surge * 0.987 +
        strike * 0.602 +
        hit * 0.258,
      0.157 -
        0.332 * swing +
        0.137 * cos(t * 1.97 + s) +
        0.221 * surge +
        0.88 * strike,
    );
    // Stagger the reach: one hand hooks the shoulder before the second closes.
    const wrap = k.grip * smooth(k.grip, s > 0 ? 0.08 : 0, s > 0 ? 0.85 : 0.57);
    const shove = s < 0 ? k.leftPush : k.rightPush;
    const loosen = k.retreat * 0.52 + shove * (1 - 0.52 * k.retreat);
    // Keep the palms outside the centre prompt and in front of the near
    // plane. The hooked fingers face down beside the player's shoulders.
    b.lerp(
      pole.set(
        s * (0.25 + 0.18 * (1 - wrap) + 0.29 * loosen),
        (kind === 3 ? 1.57 : 1.51) +
          0.045 * s +
          0.024 * sin(t * 13 + s) +
          0.25 * shove -
          0.12 * k.retreat,
        (kind === 3 ? 0.84 : 0.754) + 0.017 * cos(t * 9) - 0.408 * loosen,
      ),
      wrap,
    );
    if (heavy) b.z += 0.22 * strike * (s === k.side ? 1 : -1);
    if (kind === 3) b.y += 0.12 * k.spitting * wind;
    b.lerp(
      pole.set(
        s * (0.575 + 0.081 * s + 0.217 * spread),
        0.142 + 0.332 * spread + (heavy ? 0.054 : 0),
        -0.198 + 0.224 * s,
      ),
      drop,
    );
    pole.set(
      s * (0.68 + 0.653 * drop),
      -0.159 - 0.66 * surge + 0.44 * drop,
      -0.76 + 0.435 * drop,
    );
    chain(r, a, b, pole, mix(heavy ? 0.509 : 0.548, 0.303, drop), 0.502);
    r.f.rotation.set(
      mix(-0.11 - 0.153 * drift - 0.836 * surge - 1.3 * strike, -1.118, drop),
      s * (0.053 + 0.274 * wind + 0.6 * drop),
      s * (0.092 + 0.144 * hit + 0.41 * drop),
      "YXZ",
    );
    if (kind === 1 || kind === 3) {
      r.f.rotation.x = mix(r.f.rotation.x, 0.44 + 0.51 * loosen, wrap);
      r.f.rotation.y = mix(r.f.rotation.y, s * (0.17 - 0.63 * loosen), wrap);
      r.f.rotation.z = mix(r.f.rotation.z, s * (0.28 + 0.68 * shove), wrap);
      r.f.children[0].morphTargetInfluences[0] = wrap * loosen;
    }
  }
}

export function makeCreature(w, kind) {
  const root = template(w.scene, kind === 3 ? 1 : kind).clone();
  w.scene.add(root);
  root.name = ["Прилипала", "Слепой", "Сросшийся", "Плевун"][kind];
  const part = (n) => root.getObjectByName(n);
  const body = part("trunk"),
    head = part("mask"),
    fine = part("husk"),
    heart = part("ember"),
    shade = part("umbra");
  const sacs = [];
  if (kind === 3) {
    // A narrow mantle of inflated sacs around the collar.
    const skin = new T.MeshStandardMaterial({
      color: 0x708849,
      roughness: 0.36,
      emissive: 0x304110,
    });
    const shell = new T.IcosahedronGeometry(1, 1);
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const sac = new T.Mesh(shell, skin);
        sac.position.set(
          side * (0.21 + 0.047 * i),
          0.57 - 0.066 * i,
          -0.11 + 0.045 * i,
        );
        body.add(sac);
        sacs.push(sac);
      }
  }
  const accents = [];
  head.traverse((o) => {
    if (o.isMesh && o.material.emissive) {
      o.material = o.material.clone();
      accents.push(o.material);
    }
  });
  const core = heart.children[0];
  core.material = core.material.clone();
  shade.raycast = () => {};
  const limbs = Array.from({ length: refs(kind) }, (_, i) => ({
    a: part("a" + i),
    b: part("b" + i),
    f: part("f" + i),
    s: i % 2 ? 1 : -1,
    j: i >> 1,
    reverse: kind !== 0 && i >= 2,
  }));
  const low = kind === 0,
    heavy = kind === 2;
  // The first loft contains the entire bone; drop its threadwork and spurs
  // in the far view. The two index buffers share all of their vertex data.
  const lod = [];
  for (const r of limbs)
    for (const bone of [r.a, r.b]) {
      const mesh = bone.children[0],
        near = mesh.geometry;
      if (!sparse.has(near)) {
        const far = new T.BufferGeometry();
        for (const [name, attr] of Object.entries(near.attributes))
          far.setAttribute(name, attr);
        far.setIndex(
          new T.BufferAttribute(near.index.array.slice(0, 11 * 8 * 6), 1),
        );
        near.addEventListener("dispose", () => far.dispose());
        sparse.set(near, far);
      }
      lod.push({ mesh, near, far: sparse.get(near) });
    }
  const state = { body, kind, leftPush: 0, rightPush: 0 };
  let prevStride = 0,
    prevTime = -1,
    moving = 0,
    lastGrip = 0;
  function animate(m, t) {
    const { x = 0, z = 0, yaw = 0, scale = 1, drop = 0, stride = 0 } = m;
    const dead = clamp(m.dead || 0, 0, 1),
      fall = smooth(dead, 0.092, 0.873),
      rest = smooth(dead, 0.738, 1);
    const live = 1 - smooth(dead, 0, 0.465);
    const dt = t - prevTime;
    if (prevTime < 0 || dt <= 0 || dt > 0.36 || stride < prevStride) moving = 0;
    else
      moving = T.MathUtils.damp(
        moving,
        smooth((stride - prevStride) / dt, 0.09, 1.31),
        17,
        dt,
      );
    prevTime = t;
    prevStride = stride;
    const motion = moving * live,
      walk = (stride * tau) / (low ? 1.32 : heavy ? 1.59 : 1.77);
    // Keep the raised limb for the first instant of release, then follow
    // through into the lunge rather than popping directly between poses.
    const impulse = clamp((m.strike || 0) / 0.49, 0, 1);
    const release = smooth(impulse, 0.661, 1);
    const wind =
      live *
      (m.wind > 0
        ? clamp(1 - m.wind / (m.windLength || m.tell || 1), 0, 1)
        : release);
    for (const [i, sac] of sacs.entries()) {
      const amp =
        (0.112 - 0.008 * (i % 4)) *
        (1 + 0.78 * wind + 0.047 * sin(t + i)) *
        live;
      sac.scale.set(amp, amp * 1.52, amp);
      sac.material.emissiveIntensity = 0.41 + wind * 3;
    }
    const strike = live * smooth(impulse, 0, 0.7) * (1 - release);
    const impact = live * clamp((m.reel || 0) * 4.19, 0, 1),
      flinch = Math.sign(m.flinch || 1);
    const stunned = m.stun > 0 ? live : 0;
    const u = t + 0.07 * stride + (m.seed || 0);
    const breath =
      (sin(u * (low ? 6.12 : heavy ? 2.86 : 3.23)) + 0.21 * sin(11 * u)) * live;
    const stagger = sin(dead * pi) * sin(3 * dead * pi);
    const bounce = sin(rest * pi) * 0.046;
    const center = m.center / scale || (low ? 0.71 : 1.14);
    root.position.set(x, drop, z);
    root.rotation.set(0, yaw, 0);
    root.scale.setScalar(scale);
    root.visible = true;
    const clutch = (m.clutch || 0) * live,
      coil = m.spit ? wind : 0;
    const grappler = kind === 1 || kind === 3;
    // On the winning tap the game clears clutch immediately and applies
    // its normal stagger. Let the wrists peel away while the body recoils.
    const breaking =
      grappler && !clutch && stunned && impact && dt >= 0 && dt < 0.25;
    const wrap = breaking ? Math.max(0, lastGrip - dt * 5.6) : clutch;
    const hit = breaking ? impact * (1 - smooth(wrap, 0.59, 1)) : impact;
    lastGrip = wrap;
    // Let each wrist follow its own impulse. A second tap can land before
    // the opposite hand has reclosed. Never retain motion on a pooled rig.
    const force = grappler ? clutch * clamp(m.escapePulse || 0, 0, 1) : 0;
    const follow = wrap && dt > 0 && dt < 0.25 ? 1 - Math.exp(-26 * dt) : 1;
    state.leftPush = mix(state.leftPush, m.escapeSide < 0 ? force : 0, follow);
    state.rightPush = mix(
      state.rightPush,
      m.escapeSide < 0 ? 0 : force,
      follow,
    );
    const recoil = state.leftPush + state.rightPush;
    const retreat = grappler
      ? wrap * (breaking ? 1 : smooth(m.escapeProgress || 0, 0.22, 0.93))
      : 0;
    const twist = state.rightPush - state.leftPush;
    const turn = (m.swingSide || 1) * (wind - strike);
    const tilt =
      hit * 0.374 * flinch +
      0.054 * motion * sin(walk) +
      0.032 * breath +
      0.076 * stunned * cos(t * 29);
    const pitch = low
      ? -0.17 * wind + 0.28 * strike - 0.314 * hit
      : 0.108 - 0.413 * wind + 0.597 * strike - 0.524 * hit;
    const offset = low ? 0.425 : heavy ? 0.232 : 0.171;
    const sway =
      0.018 * breath +
      0.019 * motion * cos(walk * 2) +
      (low ? 0.029 * wind : 0.005 * wind);
    body.rotation.set(
      mix(pitch, low ? 2.86 : heavy ? -1.646 : -1.687, fall) +
        (low ? 0.056 : 0.15) * stagger -
        0.05 * sin(rest * pi),
      (0.136 * motion * cos(walk) + 0.061 * breath) * live + 0.164 * fall,
      mix(tilt, low ? 0.223 : -0.119, fall) + 0.207 * stagger,
      "YXZ",
    );
    body.position.set(
      0.086 * stagger + 0.04 * hit * flinch,
      mix(
        center + sway + offset * sin(pitch),
        low ? 0.211 : heavy ? 0.304 : 0.262,
        fall,
      ) +
        bounce -
        (low ? 0.018 : 0.124) * sin(pi * fall),
      mix(
        0.245 * strike - 0.102 * wind - 0.119 * hit,
        low ? -0.097 : -0.35,
        fall,
      ),
    );
    body.rotation.y +=
      live *
      ((heavy ? 0.41 : low ? 0.21 : 0.27) * turn +
        0.09 * motion * sin(walk + 0.4)) *
      (1 - wrap);
    body.rotation.x +=
      live * (0.16 * coil - 0.08 * motion * Math.abs(sin(walk))) + 0.15 * wrap;
    body.position.z += 0.086 * wrap + 0.115 * coil;
    body.position.y += low
      ? -0.119 * wind + 0.173 * strike
      : -0.138 * coil - 0.05 * motion * Math.abs(sin(walk));
    body.rotation.z += wrap * 0.08 * sin(9 * t);
    body.rotation.x -= 0.16 * retreat + 0.15 * recoil;
    body.rotation.y += 0.24 * twist;
    body.rotation.z -= 0.105 * twist;
    body.position.z -= 0.116 * retreat + 0.071 * recoil;
    body.position.y -= 0.045 * retreat;
    body.scale.set(
      1 + 0.026 * breath,
      low ? 1 - 0.51 * fall : 1,
      1 + 0.037 * breath,
    );
    for (const mat of accents)
      mat.emissive
        .setRGB(1, 0.187, 0.017)
        .multiplyScalar(Math.min(1, (m.crown || 0) * 7));
    head.position.set(
      heavy ? -0.127 : 0,
      low ? -0.247 : heavy ? 0.433 : 0.592,
      low ? 0.419 : heavy ? 0.119 : 0.156,
    );
    head.rotation.set(
      mix(
        (low ? -0.294 : -0.117) +
          0.081 * breath -
          0.243 * wind +
          0.293 * strike -
          0.27 * hit,
        low ? 0.064 : 0.24,
        fall,
      ),
      0.146 * sin(u * 2.04) * live - 0.574 * rest,
      (heavy ? 0.453 : low ? -0.082 : 0.191) +
        0.111 * breath +
        0.344 * wind +
        0.119 * hit +
        0.156 * stagger,
      "YXZ",
    );
    head.rotation.x -=
      live * 0.38 * sin(Math.PI * Math.min(1, (m.crown || 0) / 0.34));
    head.rotation.y -= live * 0.22 * turn;
    head.rotation.x += wrap * (0.09 + 0.13 * sin(t * 10)) - 0.32 * coil;
    head.rotation.z += live * 0.084 * motion * sin(walk - 0.63);
    head.rotation.x += 0.09 * retreat - 0.18 * recoil;
    head.rotation.y += 0.15 * twist;
    head.rotation.z -= 0.205 * twist;
    heart.visible = dead < 0.23;
    head.scale.y = 1 + 0.028 * breath + 0.073 * wind;
    const pulse = 1 + live * (0.089 * sin(t * 8.43) + 0.156 * wind);
    heart.scale.set(pulse, pulse, 1);
    core.material.color
      .setHex(stunned ? 0xafffff : wind > 0.48 ? 0xff6926 : tint[kind])
      .multiplyScalar((1 - rest) * (0.79 + 0.86 * hit + 0.11 * breath));
    const eye = w.spot?.position || w.camera?.position;
    fine.visible =
      !m.gallery && (!eye || eye.distanceToSquared(root.position) < 100);
    for (const part of lod)
      part.mesh.geometry = fine.visible ? part.near : part.far;
    shade.position.z = -0.165 * fall;
    shade.scale.set(1 + 0.383 * fall, 1 + 0.233 * fall, 1);
    Object.assign(state, {
      grip: wrap,
      retreat,
      side: m.swingSide,
      spitting: +!!m.spit,
      walk,
      motion,
      t: u,
      wind,
      strike,
      dead,
      fall,
      hit,
    });
    for (const r of limbs) (low ? scuttle : biped)(r, state);
  }
  return { root, kind, animate, head };
}
