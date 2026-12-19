import { manualActions } from "./hands.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import url from "./models/polar-view.glb?url";

// LiminalProps TT-33, modified for this game. See licenses/LiminalProps.txt.
const load = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
const prop = load.then(({ scene }) => {
  const model = scene.getObjectByName("Gun").clone();
  model.position.setScalar(0);
  model.quaternion.identity();
  model.rotation.y = Math.PI;
  model.traverse((o) => {
    if (o.isMesh) {
      o.material = o.material.clone();
      o.material.metalness *= 0.48;
      o.userData.sharedProp = true;
    }
  });
  return model;
});
export async function sidearmModel() {
  const group = new T.Group();
  group.add((await prop).clone());
  return group;
}

const { smoothstep } = T.MathUtils;
// Retarget each palm in gun-local space and solve back from the wrist to
// the elbow. This rig has independent arm roots and no upper arm bones.
function armPose(scene, side, cameraToRig) {
  const arm = scene.getObjectByName("forearm_" + side);
  const hand = scene.getObjectByName("hand_" + side);
  const gun = scene.getObjectByName("Gun");
  const isRight = side === "R";
  const pos = new T.Vector3(),
    rotation = new T.Quaternion(),
    wrist = new T.Quaternion();
  const pivot = new T.Vector3(),
    reach = new T.Vector3(),
    goal = new T.Vector3(),
    adjust = new T.Quaternion();
  const handRot = new T.Quaternion(),
    invGun = new T.Quaternion(),
    tilt = new T.Quaternion();
  const gripTilt = new T.Quaternion().setFromEuler(
    isRight ? new T.Euler(0, 0.28, -0.39, "ZYX") : new T.Euler(0, 0, -0.15),
  );
  const contact = isRight
    ? new T.Vector3(0.057, -0.03, -0.033)
    : new T.Vector3(0.016, -0.037, 0.041);
  const lift = isRight
    ? new T.Vector3(-0.003, 0.022, 0)
    : new T.Vector3(0.01, 0.012, -0.005);
  const saved = [];
  function bone(name, x, y, z) {
    const joint = scene.getObjectByName(name + "_" + side);
    const dir = new T.Vector3(x, y, z).normalize();
    const q = joint.quaternion.clone();
    saved.push({ joint, q });
    return function curl(weight) {
      q.copy(joint.quaternion);
      goal
        .copy(dir)
        .applyQuaternion(gun.quaternion)
        .applyQuaternion(adjust.copy(handRot).invert());
      reach.set(0, 1, 0).applyQuaternion(q);
      adjust.setFromUnitVectors(reach, goal).slerp(identity, 1 - weight);
      joint.quaternion.premultiply(adjust);
      handRot.multiply(joint.quaternion);
    };
  }
  const thumb = isRight
    ? [
        bone("thumb_0", -33, 21, 20),
        bone("thumb_1", -30, 4, 3),
        bone("thumb_2", -21, -2, -4),
      ]
    : [];
  const index = isRight
    ? [
        bone("index_1", -35, 4, 14),
        bone("index_2", -6, 0, 23),
        bone("index_3", 14, 0, 6),
      ]
    : [];
  const palm = new T.Quaternion();
  const chains = [thumb, index];
  let corrected = false;
  return {
    restore() {
      if (!corrected) return;
      arm.position.copy(pos);
      arm.quaternion.copy(rotation);
      hand.quaternion.copy(wrist);
      for (const { joint, q } of saved) joint.quaternion.copy(q);
      corrected = false;
    },
    set(weight, ads) {
      if (!weight) return;
      pos.copy(arm.position);
      rotation.copy(arm.quaternion);
      wrist.copy(hand.quaternion);
      reach.copy(hand.position).multiply(arm.scale).applyQuaternion(rotation);
      pivot.copy(pos).add(reach);
      // The gun and both arm roots share the model's coordinate space.
      // Move the wrist around the palm contact, not around the elbow.
      invGun.copy(gun.quaternion).invert();
      tilt.copy(identity).slerp(gripTilt, weight);
      pivot
        .sub(gun.position)
        .applyQuaternion(invGun)
        .sub(contact)
        .applyQuaternion(tilt)
        .add(contact)
        .addScaledVector(lift, weight)
        .applyQuaternion(gun.quaternion)
        .add(gun.position);
      palm
        .copy(gun.quaternion)
        .multiply(tilt)
        .multiply(invGun)
        .multiply(rotation)
        .multiply(wrist);
      if (isRight) goal.set(-0.49 - 0.06 * ads, 0.55, -0.75);
      else goal.set(0.61, 0.57, -0.64);
      goal.normalize().applyQuaternion(cameraToRig);
      adjust.setFromUnitVectors(reach.normalize(), goal);
      adjust.slerp(identity, 1 - weight);
      arm.quaternion.premultiply(adjust);
      arm.position
        .copy(pivot)
        .sub(
          reach
            .copy(hand.position)
            .multiply(arm.scale)
            .applyQuaternion(arm.quaternion),
        );
      hand.quaternion.copy(arm.quaternion).invert().multiply(palm);
      for (const chain of chains) {
        handRot.copy(palm);
        for (const curl of chain) curl(weight);
      }
      corrected = true;
    },
  };
}
const identity = new T.Quaternion();

export async function grip(layer) {
  const { scene, animations } = await load;
  const view = scene.getObjectByName("GameCam");
  view.updateMatrixWorld(true);
  const holder = new T.Group(),
    pivot = new T.Group();
  layer.add(holder);
  holder.add(pivot);
  pivot.add(scene);
  // Keep the artist's framing in a dedicated view layer independent of world FOV.
  view.matrixWorld
    .clone()
    .invert()
    .decompose(pivot.position, pivot.quaternion, pivot.scale);
  const cameraToRig = pivot.quaternion.clone().invert();
  const arms = ["L", "R"].map((side) => armPose(scene, side, cameraToRig));
  const muzzle = new T.Object3D();
  muzzle.position.set(-0.106, 0.054, 0);
  scene.getObjectByName("Gun").add(muzzle);
  const mixer = new T.AnimationMixer(scene);
  const clips = {};
  for (const clip of animations) {
    const action = mixer.clipAction(clip);
    action.play();
    action.paused = true;
    action.weight = 0;
    clips[clip.name] = action;
  }
  const actions = Object.values(clips);
  const sample = (name, phase, w) => {
    const a = clips[name];
    a.weight = w;
    a.time = Math.min(0.999999, Math.max(0, phase)) * a.getClip().duration;
  };
  scene.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    if (o.material.map) o.material.map.anisotropy = 4;
    if (o.name.startsWith("TT33")) o.material.metalness *= 0.58;
  });
  const actionsByHand = manualActions(layer, pivot, scene);
  const slide = scene.getObjectByName("Slide");
  const baseSlide = slide.position.x;
  let slideOffset = 0,
    lastReload = 0;
  let previousState;
  const v = new T.Vector3(),
    center = new T.Vector3(0, 0, -0.45);
  return (g, flash) => {
    const { t, zoom, kick: k } = g;
    for (const a of actions) a.weight = 0;
    const shot = Math.max(0, (t - (g.firedAt ?? -10)) / 0.305);
    const reload = !!g.reload,
      draw = !!g.draw;
    const ads = g.film || draw ? 0 : zoom;
    // Use one blend parameter in both directions. No change of take when
    // the player releases RMB half way through an aim or a recoil.
    // If an empty-magazine strike interrupts a reload, blend out from
    // the last rendered keyframe instead of teleporting the support hand.
    if (previousState !== g.s || !g.swing) lastReload = 0;
    previousState = g.s;
    if (reload) lastReload = 1 - g.reload / 1.44;
    const r = lastReload;
    const exit = g.swing ? smoothstep(g.swing, 0.5, 0.62) : 1;
    const loading =
      smoothstep(r, 0, 0.095) * (1 - smoothstep(r, 0.917, 1)) * exit;
    const lifting = draw ? smoothstep(g.draw, 0, 0.13) : 0;
    const ready = (1 - loading) * (1 - lifting);
    if (loading) sample("Reload_Full", r, loading);
    if (lifting) sample("Equip", 1 - g.draw, lifting * (1 - loading));
    const firing =
      shot < 1 && !g.swing && !g.film ? 1 - smoothstep(shot, 0.65, 1) : 0;
    if (firing) {
      sample("Fire", shot, ready * firing * (1 - ads));
      sample("Aim_Fire", shot, ready * firing * ads);
    }
    const idle = ready * (1 - firing);
    sample("Idle", (t / 2.042) % 1, idle * (1 - ads));
    sample("Aim_Idle", (t / 2.042) % 1, idle * ads);
    // The animation mixer caches unchanged channels. Remove procedural
    // offsets before sampling so a held pose cannot accumulate rotations.
    actionsByHand.restore();
    for (const arm of arms) arm.restore();
    slide.position.x -= slideOffset;
    mixer.update(0);
    const freeHand =
      smoothstep(r, 0.085, 0.15) * (1 - smoothstep(r, 0.78, 0.86));
    const support = (1 - freeHand * exit) * (1 - lifting);
    arms[0].set(support, ads);
    arms[1].set(1, ads);
    // Keep the slide open after the last shot, until the reload's rack.
    const locked =
      !g.s.mag && !g.film && !draw
        ? smoothstep(shot, 0.03, 0.13) * (1 - smoothstep(r, 0.61, 0.69) * exit)
        : 0;
    slideOffset = Math.max(0, baseSlide + 0.023 - slide.position.x) * locked;
    slide.position.x += slideOffset;
    const off = 1 - ads,
      sway = (g.sway || 0) * off,
      side = k * (g.lateral || 0);
    const hip = off * ready;
    const phase = 1 - (g.swing || 0) / 0.62;
    const wind = smoothstep(phase, 0, 0.32) - smoothstep(phase, 0.32, 0.52);
    const hit = smoothstep(phase, 0.3, 0.52) - smoothstep(phase, 0.56, 1);
    const lower =
      Math.min(1, (g.blockGun || 0) * 6) +
      (g.grab ? Math.min(1, g.grab.age * 6) : 0);
    const bob = (g.bob || 0) * off;
    const gait = g.gait || 0;
    holder.rotation.set(
      0.46 * wind - 0.32 * hit - 0.45 * lower + 0.017 * k + 0.042 * hip,
      0.23 * wind + 0.32 * hit + 0.038 * sway + 0.131 * hip,
      0.38 * wind +
        0.56 * hit -
        0.032 * side -
        0.045 * hip * ads -
        0.009 * bob * Math.cos(gait),
      "YXZ",
    );
    holder.position
      .copy(center)
      .sub(v.copy(center).applyQuaternion(holder.quaternion));
    holder.position.x +=
      0.028 * wind - 0.152 * hit - 0.013 * sway + 0.004 * bob * Math.sin(gait);
    holder.position.y +=
      0.128 * wind -
      0.016 * hip -
      0.002 * ads * ready +
      0.036 * hit -
      0.1 * g.hold -
      0.19 * lower +
      0.0025 * bob * Math.sin(gait * 2);
    holder.position.z += 0.02 * wind - 0.12 * hit - 0.022 * hip;
    if (g.film) holder.position.y -= 0.26 * (1 - g.film.draw);
    muzzle.getWorldPosition(flash.position);
    flash.scale.setScalar(0.23 * k);
    flash.material.opacity = Math.max(0, (k - 0.48) * 1.92);
    actionsByHand(g, holder, flash);
  };
}
