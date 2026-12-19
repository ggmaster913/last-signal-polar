import * as T from "three";
import {
  V,
  node,
  pi,
  tau,
  sin,
  cos,
  mix,
  smooth,
  abs,
} from "../signal/actorForm.js";
import { portrait } from "./alicePortrait.js";
import { torso, pants, sleeve, supplies, lantern } from "./aliceCoat.js";

const { clamp, damp } = T.MathUtils;
const axes = new T.Matrix4(),
  axis = V(),
  bend = V(),
  joint = V(),
  right = V(),
  up = V(),
  front = V();

// Two-bone chain, with a pole for each knee and elbow. Clothing overlaps
// the joints, so that even a crouch doesn't uncover the ends of a segment.
function chain(parts, a, b, pole, length, distal) {
  axis.subVectors(b, a);
  const d = axis.length();
  axis.normalize();
  const reach = clamp(
    d,
    abs(length - distal) + 0.001,
    length + distal - 0.0001,
  );
  const along =
    (reach * reach + length * length - distal * distal) / (2 * reach);
  bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize();
  joint
    .copy(a)
    .addScaledVector(axis, along)
    .addScaledVector(
      bend,
      Math.sqrt(Math.max(0, length * length - along * along)),
    );
  right.crossVectors(bend, axis).normalize();
  if (right.x < 0) right.negate();
  function link(mesh, from, to) {
    up.subVectors(from, to).normalize();
    front.crossVectors(right, up).normalize();
    mesh.position.copy(from);
    mesh.quaternion.setFromRotationMatrix(axes.makeBasis(right, up, front));
  }
  link(parts.upper, a, joint);
  link(parts.lower, joint, b);
  parts.end.position.copy(b);
}
function chainNodes(root) {
  return { upper: node(root), lower: node(root), end: node(root) };
}
function shadow(root, width, depth, opacity) {
  const g = new T.PlaneGeometry(width, depth, 12, 12);
  const pos = g.attributes.position,
    c = [];
  for (let i = 0; i < pos.count; i++) {
    const falloff = Math.max(
      0,
      1 - ((2 * pos.getX(i)) / width) ** 2 - ((2 * pos.getY(i)) / depth) ** 2,
    );
    c.push(0.008, 0.013, 0.024, falloff * falloff);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 4));
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  m.rotation.x = -pi / 2;
  m.raycast = () => {};
  root.add(m);
  return m;
}
function beam(p) {
  const lens = new T.Mesh(
    new T.CircleGeometry(0.035, 20),
    new T.MeshBasicMaterial({ color: 0xe3fcff }),
  );
  lens.position.z = 0.11;
  p.add(lens);
  const g = new T.CylinderGeometry(0.21, 0.029, 1.16, 18, 3, true);
  const pos = g.attributes.position,
    c = [];
  for (let i = 0; i < pos.count; i++) {
    c.push(0.53, 0.89, 1, 0.36 * (0.5 - pos.getY(i) / 1.16) ** 3);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 4));
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      vertexColors: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  m.rotation.x = pi / 2;
  m.position.z = 0.691;
  m.raycast = () => {};
  p.add(m);
}

// The ankle's pitch is around the heel at touch-down and the toe at push-off.
function sole(angle) {
  return Math.max(
    0.1 * cos(angle) + (angle > 0 ? 0.175 : -0.087) * sin(angle),
    0.091 * cos(angle) + (angle > 0 ? 0.187 : -0.097) * sin(angle),
  );
}
function stride(phase, run, s) {
  const contact = mix(s > 0 ? 0.505 : 0.651, 0.355, run);
  const span = mix(1.345, 2.32, run);
  const travel = span * contact;
  const swing = clamp((phase - contact) / (1 - contact), 0, 1);
  const front = travel * mix(s > 0 ? 0.54 : 0.485, 0.482, run);
  const z =
    front - span * Math.min(phase, contact) + travel * smooth(swing, 0, 1);
  const toe =
    mix(0.415, 0.87, run) *
    smooth(phase, contact * 0.68, contact + 0.073) *
    (1 - smooth(swing, 0.24, 0.79));
  const heel =
    mix(0.184, 0.154, run) *
    (1 - smooth(phase, 0, 0.118) + smooth(swing, 0.713, 0.946));
  return {
    z,
    pitch: toe - heel,
    lift:
      mix(s > 0 ? 0.071 : 0.116, 0.257, run) *
      sin(pi * swing) ** 1.42 *
      (1.14 + 0.33 * cos(pi * swing)),
  };
}
function makeLeg(root, s) {
  const rig = chainNodes(root);
  pants(rig.upper, rig.lower, rig.end, s);
  const floor = shadow(root, 0.35, 0.53, 0.71);
  const lock = V(),
    current = V();
  let planted = false;
  const hip = V(),
    ankle = V(),
    pole = V();
  return {
    pose(data) {
      const { height, shift, sit, rise, walk, run, cycle, pelvisZ } = data;
      const phase = cycle / tau + (s > 0 ? 0 : mix(0.451, 0.5, run));
      const gait = stride(phase - Math.floor(phase), run, s);
      const plant =
        s > 0 ? smooth(rise, 0.247, 0.678) : smooth(rise, 0.052, 0.537);
      const foot = mix(s > 0 ? 0.804 : 0.784, s > 0 ? 0.088 : -0.058, plant);
      const z = mix(foot, gait.z, walk);
      const pitch = mix(
        (-1.242 + 0.049 * s) * (1 - smooth(plant, 0.018, 0.54)),
        gait.pitch,
        walk,
      );
      const ankleY =
        sole(pitch) +
        walk * gait.lift +
        (s > 0 ? 0.013 : 0.019) * sin(pi * plant);
      ankle.set(s * mix(0.151, mix(0.118, 0.083, walk), plant), ankleY, z);
      hip.set(shift + 0.095 * s, height, pelvisZ);
      pole.set(s * (0.084 + 0.091 * sit), 0.93 * sit, 1);
      // Hold the supporting boot in station coordinates. Break contact on
      // takeoff, turns beyond a single step and discontinuous scene changes.
      const support = walk > 0.27 && gait.lift < 0.008 && rise > 0.98;
      if (support) {
        current.copy(ankle).applyMatrix4(root.matrixWorld);
        if (!planted || data.instant || current.distanceToSquared(lock) > 0.036)
          lock.copy(current);
        current.copy(lock);
        root.worldToLocal(current);
        ankle.x = mix(ankle.x, current.x, 0.92);
        ankle.z = mix(ankle.z, current.z, 0.92);
      }
      planted = support;
      if (data.seat) {
        ankle.z = mix(ankle.z, 0.39, data.seat);
        ankle.y = mix(ankle.y, 0.11, data.seat);
      }
      if (data.pivot) {
        ankle.y +=
          Math.max(0, sin(data.t * 11 + s * pi * 0.5)) * 0.051 * data.pivot;
      }
      hip.x += 0.028 * s * sin(cycle) * walk;
      hip.z += 0.046 * s * cos(cycle) * walk;
      chain(rig, hip, ankle, pole, 0.419, 0.414);
      rig.end.rotation.set(pitch, s * (0.078 + 0.116 * sit), 0, "YXZ");
      floor.position.set(ankle.x, 0.009, ankle.z + 0.04 * cos(pitch));
      floor.material.opacity = 0.67 * (1 - smooth(ankleY, 0.122, 0.392));
    },
  };
}
function makeArm(root, s) {
  const rig = chainNodes(root);
  sleeve(rig.upper, rig.lower, rig.end, s);
  const prop = node(root);
  prop.name = s < 0 ? "alice.lamp" : "alice.medkit";
  if (s < 0) {
    lantern(prop);
    beam(prop);
  } else supplies(prop);
  const shoulder = V(),
    wrist = V(),
    pole = V(),
    goal = V(),
    delta = V();
  const palm = new T.Quaternion(),
    rest = new T.Quaternion(),
    angle = new T.Euler();
  return {
    end: rig.end,
    pose(data, chest) {
      const {
        t,
        walk,
        run,
        cycle,
        sit,
        rise,
        offer,
        help,
        breath,
        limp,
        turned,
      } = data;
      shoulder
        .set(s * 0.194, 0.454, 0)
        .applyQuaternion(chest.quaternion)
        .add(chest.position);
      const swing = -s * cos(cycle + 0.22) * walk;
      const support =
        s < 0 ? limp * (0.86 - 0.26 * walk + 0.095 * sin(t * 2)) : 0;
      const carry = s > 0 ? offer : help;
      const forward = mix(0.246, 0.285, run) * swing;
      wrist.set(
        s * (0.267 + 0.032 * abs(swing) + 0.026 * turned),
        shoulder.y -
          0.515 +
          0.038 * walk +
          walk * run * (0.165 + 0.108 * swing) +
          0.061 * abs(swing),
        0.063 + walk * run * 0.134 + forward + 0.019 * breath,
      );
      goal.set(-0.326, shoulder.y - 0.224, 0.282 + 0.045 * breath);
      wrist.lerp(goal, support * 0.84);
      goal.set(
        s * (s > 0 ? 0.144 : 0.252),
        shoulder.y + (s > 0 ? -0.115 : 0.067 + 0.018 * breath),
        shoulder.z + (s > 0 ? 0.498 : 0.407),
      );
      wrist.lerp(goal, carry);
      const brace =
        s > 0 ? 1 - smooth(rise, 0.037, 0.491) : 1 - smooth(rise, 0.213, 0.61);
      // The right palm braces against the floor as she draws her good foot in.
      const load = smooth(rise, 0.01, 0.44);
      goal.set(
        s * (0.301 + 0.055 * load),
        0.066 + 0.036 * load,
        -0.107 + 0.43 * load + 0.01 * breath,
      );
      wrist.lerp(goal, brace);
      if (rise > 0 && rise < 1) {
        const reach = sin(pi * rise) ** 3;
        goal.set(0.291 * s, 0.563 + rise * 0.33, 0.334);
        wrist.lerp(goal, reach * (s > 0 ? 0.95 : 0.74));
      }
      const { aim, recoil, braceWall, collapse, seat, flinch, unease, pivot } =
        data;
      wrist.x += s * 0.033 * pivot;
      wrist.z +=
        0.024 * sin(t * 1.73 + s) * rise * (1 - walk) + 0.061 * data.twist * s;
      if (s < 0) {
        if (data.rail) {
          root.worldToLocal(goal.copy(data.rail));
          wrist.lerp(goal, braceWall);
        }
        goal.set(-0.1, 0.98, 0.17);
        wrist.lerp(goal, unease);
      }
      if (seat) wrist.lerp(goal.set(0.21 * s, 1.03, 0.44), seat);
      if (aim) {
        goal.set(
          s > 0 ? 0.14 : -0.27,
          shoulder.y + (s > 0 ? 0.067 + recoil * 0.112 : -0.34),
          shoulder.z + (s > 0 ? 0.535 - 0.15 * recoil : 0.19),
        );
        wrist.lerp(goal, aim);
      }
      if (data.infected) {
        wrist.x += s * 0.046 * walk;
        wrist.y += 0.096 * walk + 0.04 * swing;
        wrist.z += 0.063 * swing;
        wrist.lerp(
          goal.set(
            s * (0.19 + 0.03 * sin(t * 19)),
            1.54 + 0.048 * sin(t * 13 + s),
            0.68,
          ),
          data.lunge,
        );
      }
      wrist.lerp(goal.set(0.27 * s, 1.29 + 0.08 * s, 0.34), flinch);
      wrist.lerp(goal.set(0.32 * s, shoulder.y - 0.42, 0.08), collapse);
      delta.subVectors(wrist, shoulder).clampLength(0.129, 0.544);
      wrist.copy(shoulder).add(delta);
      pole.set(s * (0.154 + 0.087 * sit), -delta.z, delta.y);
      chain(rig, shoulder, wrist, pole, 0.292, 0.257);
      rest.copy(rig.lower.quaternion);
      rest.slerp(
        palm.setFromEuler(
          angle.set(
            -0.12 -
              0.46 * walk -
              0.33 * swing -
              0.46 * carry -
              0.78 * support -
              0.4 * walk * run,
            -s * 0.079,
            s * 0.053,
          ),
        ),
        0.44,
      );
      palm.setFromEuler(angle.set(-1.57, s * 0.21, s * 1.57, "YZX"));
      rig.end.quaternion.copy(rest).slerp(palm, brace);
      rig.end.quaternion.slerp(
        palm.setFromEuler(angle.set(-1.21, -s * 0.057, s * 0.05)),
        carry,
      );
      if (aim && s > 0)
        rig.end.quaternion.slerp(
          palm.setFromEuler(angle.set(-1.26 - recoil * 0.24, 0, 0.03)),
          aim,
        );
      prop.visible = carry > 0.34;
      if (prop.visible) {
        prop.position.copy(wrist);
        prop.position.x -= s * 0.029;
        prop.position.z += 0.081;
        prop.position.y += s > 0 ? 0.035 : 0.057;
        prop.rotation.set(
          s > 0 ? 0.045 * sin(4 * t) : 0.11 + 0.063 * sin(t * 1.25),
          s > 0 ? 0.143 : 0.113 * sin(0.8 * t),
          s > 0 ? 0.079 * sin(2 * t) : 0,
        );
      }
    },
  };
}

export function createAlice(scene) {
  const root = node(scene);
  root.name = "alice";
  const chest = node(root);
  const { head, express, stain } = portrait(chest);
  torso(chest);
  const legs = [makeLeg(root, -1), makeLeg(root, 1)];
  const arms = [makeArm(root, -1), makeArm(root, 1)];
  const contact = shadow(root, 1.05, 1.29, 0.47);
  const seat = shadow(root, 0.84, 0.75, 0.77);
  const data = {},
    eye = V(),
    target = V();
  let run = 0,
    previousDistance = 0,
    cycles = 0;
  let previous = -1,
    voice = 0,
    yaw = 0,
    pitch = 0,
    emotion = 0,
    walk = 0,
    offer = 0,
    help = 0,
    limp = 0,
    turned = 0;
  function update({
    t = 0,
    dt = 1 / 60,
    distance = 0,
    speed = 0,
    look = null,
    mouth = 0,
    twist = 0,
    aim = 0,
    recoil = 0,
    seat: seated = 0,
    rail = null,
    braceWall = 0,
    collapse = 0,
    flinch = 0,
    unease = 0,
    lunge = 0,
    infected = 0,
    pivot = 0,
    fold = 0,
    mode = "idle",
    rise = 0,
  } = {}) {
    const instant = previous < 0 || t < previous || t - previous > 0.32;
    const ease = (v, end, rate = 10) =>
      instant ? end : damp(v, end, rate, clamp(dt, 0, 0.11));
    previous = t;
    root.updateWorldMatrix(true, false);
    // Advance phase by metres, retaining the supporting foot through gait changes.
    run = ease(run, mode === "run" ? 1 : smooth(speed, 1.45, 3.76) * 0.81, 7);
    const span = mix(1.345, 2.32, run);
    const travelled = distance - previousDistance;
    cycles =
      instant || travelled < 0 ? distance / span : cycles + travelled / span;
    previousDistance = distance;
    const cycle = tau * cycles;
    const load = Math.max(0, cos(cycle - 0.46)) ** 2;
    const soreness = limp * walk * load * (1 - run);
    const listen = sin(t * 1.12 + 0.55 * sin(0.68 * t));
    const turnBody =
      twist * 0.5 + listen * 0.054 * (1 - walk) * (1 - aim) + 0.16 * braceWall;
    const up = mode === "trapped" ? 0 : mode === "rise" ? clamp(rise, 0, 1) : 1;
    const sitting = 1 - smooth(up, 0.11, 0.98);
    const moving =
      mode === "run" ||
      mode === "limp" ||
      mode === "offer" ||
      mode === "help" ||
      mode === "idle" ||
      mode === "turned";
    walk = ease(walk, moving ? smooth(speed, 0, 0.82) : 0, 9);
    offer = ease(offer, Number(mode === "offer"));
    help = ease(help, Number(mode === "help"));
    limp = ease(limp, Number(mode === "limp"));
    turned = ease(turned, Number(mode === "turned"), 4.2);
    voice = ease(voice, clamp(mouth, 0, 1), 43);
    emotion = ease(
      emotion,
      turned > 0.5
        ? -0.72
        : sitting * 0.84 - 0.32 * limp + 0.24 * offer - 0.14 * walk,
      8,
    );
    const breath =
      sin(2.65 * t + 1.3 * run * sin(t) + 0.148 * sin(1.74 * t)) *
      (1 - 0.89 * turned);
    const push = sin(pi * up) ** 2;
    const climb = smooth(up, 0.271, 0.982);
    const lean =
      fold +
      0.18 * soreness +
      0.092 * lunge +
      0.055 * infected +
      0.24 * unease +
      0.09 * braceWall -
      0.12 * aim -
      0.17 * recoil -
      0.21 * flinch +
      collapse * 0.65 +
      -0.231 * sitting +
      0.667 * push +
      0.11 * limp +
      walk * mix(0.065, 0.242, run) +
      0.013 * breath;
    const shift =
      -0.036 * soreness -
      0.052 * braceWall +
      0.021 * aim +
      0.035 * unease +
      -0.059 * push +
      0.021 * sin(t * 1.43) * (1 - walk) * up +
      walk * (0.034 * sin(cycle - 0.4) - 0.019 * limp) -
      0.016 * limp;
    const pelvisZ =
      -0.139 * push * smooth(up, 0.23, 0.435) + 0.009 * breath * sitting;
    const height =
      -0.354 * seated -
      0.072 * soreness -
      0.033 * unease -
      0.45 * collapse -
      0.029 * flinch -
      0.025 * limp +
      0.124 +
      0.769 * climb +
      0.026 * push +
      walk *
        (mix(-0.069, -0.089, run) +
          mix(-0.029, -0.043, run) * cos(cycle * 2 - 1.794) -
          0.009 * limp * sin(cycle + 0.061));
    chest.position.set(shift, height + 0.0045 * breath, pelvisZ);
    chest.rotation.set(
      lean,
      turnBody +
        0.16 * aim -
        0.24 * unease -
        0.24 * collapse -
        0.21 * cos(cycle + 0.26) * walk +
        0.019 * sin(1.58 * t) * (1 - turned),
      0.1 * soreness +
        0.16 * braceWall -
        0.145 * unease +
        0.39 * collapse +
        0.078 * limp +
        0.042 * sin(cycle) * walk +
        0.012 * breath -
        0.067 * push,
      "YXZ",
    );
    eye
      .copy(head.position)
      .applyQuaternion(chest.quaternion)
      .add(chest.position);
    root.userData.eyeHeight = eye.y;
    let y = 0,
      x = 0.094 * limp - 0.21 * sitting + 0.286 * push;
    if (look) {
      root.worldToLocal(target.copy(look));
      target.sub(eye);
      y = Math.atan2(target.x, target.z);
      x = Math.atan2(-target.y, Math.hypot(target.x, target.z));
    }
    if (Math.abs(y) > 2.57) y = yaw;
    yaw = ease(yaw, clamp(y, -0.97, 0.97), 7.6);
    pitch = ease(pitch, clamp(x, -0.719, 0.631), 9);
    head.rotation.set(
      pitch -
        lean * 0.88 +
        0.015 * breath -
        0.045 * voice * sin(5 * t) +
        0.084 * turned +
        0.092 * lunge +
        0.055 * infected +
        0.24 * unease +
        0.13 * flinch +
        0.44 * collapse,
      yaw + twist * 0.75 - chest.rotation.y * 0.65 + 0.021 * breath,
      -0.64 * chest.rotation.z + 0.189 * turned + 0.021 * sin(t * 1.4),
      "YXZ",
    );
    const phase = (t + 0.125 * sin(t * 1.43) + 0.393) % 3.637;
    const blink = (start) =>
      smooth(phase, start, start + 0.063) *
      (1 - smooth(phase, start + 0.077, start + 0.178));
    express(
      t,
      voice,
      (1 - turned) *
        Math.max(blink(0.83), blink(1.197) * smooth(sin(0.63 * t), 0.21, 0.88)),
      emotion,
    );
    stain(Math.max(turned, unease, infected));
    Object.assign(data, {
      lunge,
      infected,
      instant,
      aim,
      recoil,
      rail,
      braceWall,
      collapse,
      seat: seated,
      flinch,
      unease,
      pivot,
      twist,
      t,
      cycle,
      walk,
      run,
      sit: sitting,
      rise: up,
      shift,
      height,
      pelvisZ,
      breath,
      offer,
      help,
      limp,
      turned,
    });
    for (const leg of legs) leg.pose(data);
    for (const arm of arms) arm.pose(data, chest);
    contact.position.set(shift, 0.007, sitting * 0.135);
    seat.position.set(shift, 0.006, pelvisZ - 0.037);
    seat.visible = up < 0.57;
    seat.material.opacity = 0.93 * (1 - smooth(up, 0.21, 0.57));
    contact.material.opacity = 0.42 + 0.35 * sitting;
  }
  // A valid bind pose even if the first render precedes the game tick.
  update();
  previous = -1;
  return { root, update, chest, head, hand: arms[1].end };
}
