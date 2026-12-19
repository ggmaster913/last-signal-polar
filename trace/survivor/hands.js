import * as T from "three";
import { studio } from "../art.js";
const ease = T.MathUtils.smootherstep;
// The same reversible effort drives the camera, load and both wrists.
export function beamLift(u) {
  return (
    0.19 * ease(u, 0.24, 0.41) -
    0.046 * ease(u, 0.41, 0.485) +
    0.626 * ease(u, 0.47, 0.718) +
    0.23 * ease(u, 0.72, 0.865)
  );
}
export function manualActions(layer, pivot, scene) {
  const a = studio(layer),
    beam = a.group(layer),
    cloth = a.group(layer),
    gauze = 0xd4cbb0;
  a.box(beam, 0, 0, 0, 1.3, 0.089, 0.033, 0x8e3724);
  for (const side of [-1, 1])
    a.box(beam, 0, side * 0.046, 0, 1.31, 0.016, 0.076, 0x40525e);
  for (let i = -5; i <= 5; i++)
    a.orb(beam, i * 0.082, 0.011, 0.016, 0.006, 0.006, 0.005, 0x423e38);
  for (let i = 0; i < 42; i++) {
    const x = Math.sin(6.91 * i) * 0.355;
    a.box(
      beam,
      x,
      0.035 * Math.cos(i * 13.8),
      0.0166,
      0.008 + 0.021 * (i % 3),
      0.0014,
      0.001,
      i % 3 ? 0x5d2f25 : 0x9f7161,
    ).rotation.z = 0.39 * Math.sin(i);
  }
  a.bake(beam);
  const rings = [];
  for (let i = 0; i < 5; i++) {
    const band = a.cyl(
      cloth,
      0,
      0.142 + i * 0.011,
      0,
      0.059 + i * 0.0006,
      0.024,
      i === 2 ? 0xbab59e : gauze,
    );
    band.rotation.z = (i % 2 ? 1 : -1) * 0.071;
    rings.push(band);
  }
  const roll = a.group(layer);
  a.cyl(roll, 0, 0, 0, 0.032, 0.057, gauze);
  a.cyl(roll, 0, 0.029, 0, 0.016, 0.003, 0x514b3c);
  const gun = scene.getObjectByName("Gun"),
    magazines = ["MagOld", "MagNew"].map((x) => scene.getObjectByName(x));
  const hands = ["L", "R"].map((side) => ({
    root: scene.getObjectByName("Arm" + side),
    joint: scene.getObjectByName("hand_" + side),
    elbow: scene.getObjectByName("forearm_" + side),
  }));
  hands[1].elbow.add(cloth);
  const q = pivot.quaternion.clone(),
    inv = q.clone().invert();
  const pos = new T.Vector3(),
    wrist = new T.Vector3(),
    rot = new T.Quaternion(),
    euler = new T.Euler();
  function put(i, x, y, z, rx, ry, rz) {
    const { root, elbow, joint } = hands[i];
    rot.setFromEuler(euler.set(rx, ry, rz, "YXZ"));
    root.quaternion.copy(inv).multiply(rot).multiply(q);
    wrist
      .copy(joint.position)
      .multiply(elbow.scale)
      .applyQuaternion(elbow.quaternion)
      .add(elbow.position);
    pos.set(x, y, z).sub(pivot.position).applyQuaternion(inv);
    root.position.copy(pos).sub(wrist.applyQuaternion(root.quaternion));
  }
  const boneQ = new T.Quaternion(),
    wristQ = new T.Quaternion();
  const joints = hands.map(({ joint }, index) => {
    const suffix = index ? "_R" : "_L";
    const fingers = ["index", "middle", "ring", "pinky", "thumb"].flatMap(
      (name, i) =>
        [0, 1, 2].map((j) => {
          const bone = scene.getObjectByName(
            name + "_" + (i === 4 ? j : j + 1) + suffix,
          );
          return { bone, i, j, base: bone.quaternion.clone() };
        }),
    );
    return { fingers, base: joint.quaternion.clone() };
  });
  let gripping = false;
  function brace(index, reach, tilt) {
    const { root, elbow, joint } = hands[index],
      { fingers, base } = joints[index];
    base.copy(joint.quaternion);
    boneQ.copy(q).multiply(root.quaternion).multiply(elbow.quaternion).invert();
    wristQ.setFromEuler(euler.set(-Math.PI / 2, 0, Math.PI + tilt, "ZXY"));
    joint.quaternion.copy(boneQ).multiply(wristQ);
    for (const { bone, i, j, base } of fingers) {
      base.copy(bone.quaternion);
      if (i < 4)
        bone.rotation.set(
          -[0.12, 0.84, 0.9][j] * reach,
          0,
          j ? 0 : (i - 1.5) * 0.045 * (index ? 1 : -1),
        );
      else
        bone.rotation.set(
          -[1.13, 0.37, 0.31][j],
          0,
          (index ? 1 : -1) * [0.73, -0.12, -0.49][j],
        );
    }
    gripping = true;
  }
  function update(g, holder, flash) {
    const healing = g.heal > 0,
      lifting = g.s.phase === "rescue" && !g.alternate && g.hold > 0.001;
    const u = healing ? 1 - g.heal / 2.1 : lifting ? g.hold : 0;
    const end = ease(u, 0.82, 1);
    const free = u > 0.097 && u < 0.96;
    beam.visible = free && lifting;
    cloth.visible = roll.visible = free && healing;
    gun.visible = !free;
    for (const mag of magazines) mag.visible = !free;
    if (!free) {
      for (const { root } of hands) {
        root.position.setScalar(0);
        root.quaternion.identity();
      }
      holder.position.y -= 0.34 * (ease(u, 0, 0.097) - ease(u, 0.96, 1));
      return;
    }
    holder.position.setScalar(0);
    holder.quaternion.identity();
    flash.material.opacity = 0;
    if (lifting) {
      const lift = beamLift(u),
        toss = ease(u, 0.759, 0.95);
      const strain = 0.0027 * Math.sin(u * 66) * Math.sin(lift * Math.PI);
      const reach = ease(u, 0.098, 0.247),
        release = ease(u, 0.825, 0.96);
      const y =
        -0.064 - 0.142 * (1 - reach) + 0.124 * lift + 0.217 * toss + strain;
      const tilt = 0.015 + 0.095 * lift + 0.31 * toss + strain;
      const x = 0.11 * toss,
        z = -0.556 + 0.04 * lift - 0.063 * toss;
      beam.position.set(x, y, z);
      beam.rotation.z = tilt;
      for (const side of [-1, 1]) {
        const index = side > 0 ? 1 : 0;
        const reachSide = ease(u, index ? 0.114 : 0.098, index ? 0.25 : 0.221);
        const gripX = side * (0.127 + 0.037 * (1 - reachSide));
        const gripY = -0.067;
        put(
          index,
          x + gripX * Math.cos(tilt) - gripY * Math.sin(tilt),
          y +
            gripX * Math.sin(tilt) +
            gripY * Math.cos(tilt) -
            0.093 * (1 - reachSide) -
            0.52 * release,
          z + 0.084 + 0.062 * (1 - reachSide) + 0.06 * release,
          -0.11 + 0.31 * lift,
          0.12 * side,
          tilt - 0.16 * side,
        );
        brace(index, reachSide * (1 - release), tilt);
      }
    } else {
      const work = ease(u, 0.27, 0.78),
        a = work * Math.PI * 4,
        drop = 0.26 * (1 - ease(u, 0.097, 0.28) + ease(u, 0.81, 0.96));
      const y = -0.07 - drop + 0.004 * Math.sin(a);
      put(1, -0.052, y, -0.55, 0.016, 0.71, 0.24);
      put(
        0,
        -0.065 + 0.031 * Math.sin(a),
        y - 0.015 + 0.045 * Math.cos(a) - 0.11 * end,
        -0.436 + 0.048 * Math.sin(a),
        0.02,
        -0.63,
        -0.28,
      );
      roll.position.set(
        0.058 + 0.031 * Math.sin(a),
        y + 0.009 + 0.048 * Math.cos(a),
        -0.454 + 0.042 * Math.sin(a),
      );
      roll.rotation.set(1.05, a, 0.46);
      rings.forEach((b, i) => (b.visible = i <= work * 5));
    }
  }
  update.restore = () => {
    if (!gripping) return;
    joints.forEach(({ base, fingers }, i) => {
      hands[i].joint.quaternion.copy(base);
      for (const { bone, base } of fingers) bone.quaternion.copy(base);
    });
    gripping = false;
  };
  return update;
}
