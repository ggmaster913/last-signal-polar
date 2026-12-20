import * as T from "three";
import { studio } from "../art.js";
import { createAlice } from "./alice.js";
import { amplitude } from "./voice.js";
import { sidearmModel } from "./grip.js";

const { sin, cos, PI } = Math;
const scenes = {
  city: [
    13.72,
    [
      [-0.38, "pilot", "ride"],
      [1.61, "fx", "pulse"],
      [1.74, "fx", "hurt"],
      [2.02, "fx", "land"],
      [2.87, "fx", "pulse"],
      [3.49, "fx", "land"],
      [4.94, "fx", "pulse"],
      [5.08, "fx", "hurt"],
      [6.28, "alice", "air"],
      [8.38, "pilot", "where"],
      [10.02, "alice", "city"],
    ],
  ],
  saved: [
    11.9,
    [
      [0.4, "pilot", "clear"],
      [4.63, "max", "no"],
      [8.1, "max", "saved"],
    ],
  ],
  alone: [
    10.8,
    [
      [0.38, "pilot", "single"],
      [3.74, "max", "seal"],
      [8.1, "pilot", "copy"],
    ],
  ],
};
function cabin(a) {
  const { root, box, rod, orb, basic } = a;
  const graphite = 0x17222b,
    trim = 0x415566,
    pad = 0x191c21,
    ice = basic(0x9addff),
    amber = basic(0xff9f41);
  box(root, 0, -0.05, 0, 2.96, 0.1, 6.7, graphite);
  box(root, 0, 2.19, 0, 2.96, 0.13, 6.7, graphite);
  box(root, 0, 0.49, -3, 3, 1, 0.21, trim);
  box(root, 0, 1.56, -3, 0.072, 1.18, 0.1, graphite);
  for (let s of [-1, 1]) {
    const x = s * 1.41;
    for (const [y, h] of [
      [0.42, 0.84],
      [1.975, 0.31],
    ])
      box(root, x, y, 0, 0.11, h, 6.7, trim);
    for (let i = 0; i < 6; i++) {
      const z = -3 + i * 1.16;
      box(root, x, 1.3, z, 0.14, 1.08, 0.12, graphite, 0.034);
      rod(root, [s * 1.31, 0.08, z], [s * 1.31, 1.79, z], 0.044, graphite);
      rod(root, [s * 1.31, 1.79, z], [s * 0.89, 2.1, z], 0.055, trim);
      box(root, s * 1.29, 0.87, z + 0.57, 0.16, 0.069, 1.14, graphite, 0.019);
      box(
        root,
        s * 0.77,
        2.08,
        z + 0.55,
        0.084,
        0.02,
        0.84,
        i % 2 ? ice : amber,
      );
      for (let j = 0; j < 4; j++)
        orb(root, s * 1.26, 0.19 + j * 0.165, z, 0.019, 0.019, 0.019, 0x829497);
    }
    for (const y of [0.09, 0.33, 0.79])
      rod(root, [s * 1.32, y, -2.8], [s * 1.32, y, 2.8], 0.026, 0x869098);
    for (let i = 0; i < 3; i++) {
      let z = 0.74 + i * 0.65;
      box(root, s * 1.23, 0.86, z, 0.16, 0.82, 0.59, pad, 0.06);
      box(root, s * 1.05, 0.447, z, 0.57, 0.126, 0.59, pad, 0.054);
      box(root, s * 1.14, 0.9, z, 0.027, 0.69, 0.061, 0x865031);
    }
    for (let j = 0; j < 23; j++)
      box(root, s * 0.69, 0.006, -2.3 + j * 0.21, 1.31, 0.008, 0.015, 0x364350);
  }
  box(root, 0.36, 0.78, -1.6, 0.59, 0.79, 0.19, pad, 0.076);
  box(root, 0.36, 1.13, -1.6, 0.346, 0.23, 0.19, graphite, 0.051);
  box(root, 0.36, 0.435, -1.88, 0.59, 0.146, 0.59, pad, 0.054);
  box(root, 0, 0.795, -2.75, 2.59, 0.48, 0.56, graphite, 0.056);
  for (let i = 0; i < 5; i++) {
    const x = -1.01 + 0.5 * i;
    box(root, x, 0.864, -2.46, 0.414, 0.28, 0.05, 0x03090f, 0.027);
    for (let j = 0; j < 7; j++) {
      box(
        root,
        x - 0.14 + 0.046 * j,
        0.79 + 0.023 * (j % 3),
        -2.426,
        0.032,
        0.069 + 0.038 * sin(i + j),
        0.01,
        i % 2 ? ice : amber,
      );
      box(
        root,
        x - 0.14 + 0.046 * j,
        0.653,
        -2.44,
        0.023,
        0.025,
        0.02,
        j % 3 ? trim : amber,
      );
    }
  }
  a.bake(root);
}
function crew(a, parent) {
  const r = createAlice(parent),
    { box, orb, rod, basic } = a;
  // Reuse the skeleton but give the crew a different uniform.
  const uniform = new Map();
  r.root.traverse((o) => {
    if (!o.isMesh || !o.material.vertexColors) return;
    if (!uniform.has(o.material)) {
      const m = o.material.clone();
      m.color.setHex(0x7794ad);
      uniform.set(o.material, m);
    }
    o.material = uniform.get(o.material);
  });
  for (const o of r.head.children) o.visible = false;
  const mask = 0x16222c;
  orb(r.head, 0, 0.022, 0, 0.167, 0.186, 0.166, 0x334651);
  orb(r.head, 0, 0.023, 0.087, 0.164, 0.102, 0.127, 0x050e18);
  box(r.head, 0, -0.064, 0.143, 0.17, 0.114, 0.081, mask, 0.04);
  for (let s of [-1, 1]) {
    orb(r.head, 0.154 * s, -0.013, 0, 0.041, 0.087, 0.071, mask);
    rod(
      r.chest,
      [s * 0.105, 0.51, 0.107],
      [s * 0.127, 0.08, 0.157],
      0.048,
      mask,
    );
    box(r.chest, s * 0.122, 0.37, 0.163, 0.078, 0.042, 0.024, basic(0xffb662));
  }
  box(r.chest, 0, 0.237, 0.148, 0.312, 0.164, 0.082, 0x303f46, 0.037);
  box(r.head, 0, 0.143, 0.111, 0.21, 0.03, 0.017, basic(0xf4ac54));
  rod(r.head, [0.176, -0.04, 0.04], [0.081, -0.079, 0.208], 0.012, mask);
  return r;
}
function landscape(a, scene) {
  const { group, box, orb, basic } = a;
  const outside = group(scene);
  for (let i = 0; i < 36; i++) {
    const x = sin(i * 2.35),
      z = cos(i * 2.35);
    orb(
      outside,
      x * 36,
      -11 + sin(i * 4) * 3,
      z * 36,
      9,
      10,
      9,
      i % 2 ? 0x6982a3 : 0x546780,
    );
  }
  box(outside, 0, -4, 0, 100, 0.1, 100, 0x879dbc);
  const site = group(outside, -10, -3.9, -1);
  for (let i = 0; i < 4; i++) {
    box(site, (i % 2) * 4, 1, -i * 3, 3.8, 2, 4, 0x3c5066);
    box(site, (i % 2) * 4, 2, -i * 3, 4, 0.14, 4.2, 0xaabbd0);
    for (let j = 0; j < 5; j++)
      box(
        site,
        (i % 2) * 4 + 1.93,
        1.3,
        -i * 3 - 1 + j * 0.53,
        0.04,
        0.32,
        0.38,
        basic(0xff5d32),
      );
  }
  const steel = 0x304352,
    snow = 0x94aabd,
    rust = 0xa63826;
  for (let j = 0; j < 4; j++) {
    const x = (j % 2) * 4,
      z = -j * 3;
    box(site, x + 1.93, 1.805, z, 0.12, 0.19, 4, rust);
    for (let i = 0; i < 3; i++) {
      box(site, x - 1.42 + i * 1.04, 2.23, z - 0.54, 0.86, 0.37, 1.24, steel);
      box(site, x - 1.42 + i * 1.04, 2.44, z - 0.54, 0.93, 0.079, 1.32, snow);
    }
    for (const s of [-1, 1])
      box(site, x + 1.95, 1, z + s * 1.76, 0.17, 2, 0.14, steel);
  }
  const { rod, cyl } = a;
  for (let j = 0; j < 3; j++) {
    const leg = (k, h) => [
      -1 + Math.cos(k * 2.094) * (0.7 - 0.08 * h),
      2 + h,
      -1 + Math.sin(k * 2.094) * (0.7 - 0.08 * h),
    ];
    rod(site, leg(j, 0), leg(j, 6), 0.065, steel);
    for (let k = 0; k < 6; k++)
      rod(site, leg(j, k), leg(j + 1, k + 1), 0.044, k % 2 ? rust : snow);
  }
  rod(site, [-1, 8, -1], [-1, 9.05, -1], 0.052, rust);
  orb(site, -1, 9.1, -1, 0.12, 0.12, 0.12, basic(0xff3d1c));
  for (let j = 0; j < 18; j++) {
    const z = j * 1.07 - 12;
    rod(site, [6.7, 0, z], [6.7, 0.45, z], 0.05, steel);
    orb(site, 6.7, 0.45, z, 0.092, 0.084, 0.092, basic(0xffbf55));
  }
  cyl(site, 8, 0.03, -5, 2.85, 0.06, 0x405166);
  for (const x of [7.4, 8.6]) box(site, x, 0.078, -5, 0.24, 0.02, 2.1, snow);
  box(site, 8, 0.079, -5, 1.3, 0.02, 0.22, snow);
  for (let j = 0; j < 25; j++)
    orb(
      outside,
      Math.sin(j * 3.47) * 29,
      -7 + 3 * sin(j),
      Math.cos(j * 3.47) * 29,
      4.2,
      6,
      5,
      snow,
    );
  a.bake(outside);
  return outside;
}
export function film(g, kind) {
  const scene = new T.Scene(),
    a = studio(scene),
    { group } = a;
  const [runtime, cues] = scenes[kind],
    city = kind === "city",
    alone = kind === "alone";
  scene.background = new T.Color(kind === "saved" ? 0xdfad89 : 0x536e91);
  scene.fog = new T.FogExp2(0x7890b4, 0.037);
  scene.add(new T.HemisphereLight(0xb9dbff, 0x826055, 1.21));
  const red = a.light(-1.06, 1.94, 0.39, 0xff5529, 2, 4);
  a.light(0.68, 1.93, 0.89, 0xffddbe, 2.39, 4);
  a.light(-0.47, 1.8, -2.63, 0x74c9ff, 3.41, 4);
  cabin(a);
  const outside = landscape(a, scene);
  const pilot = crew(a, scene),
    guard = crew(a, scene),
    alice = createAlice(scene);
  alice.root.visible = city;
  guard.root.visible = city;
  const gun = group(alice.root);
  gun.visible = city;
  sidearmModel().then((model) => {
    const o = model.clone();
    o.rotation.y = -PI / 2;
    o.scale.setScalar(1.26);
    o.position.set(0, 0, 0.061);
    gun.add(o);
  });
  const flash = new T.Sprite(
    new T.SpriteMaterial({
      map: a.glow(0xffffff).map,
      depthWrite: false,
      color: 0xffe3ab,
      blending: T.AdditiveBlending,
    }),
  );
  flash.position.set(0, 0.072, 0.237);
  gun.add(flash);
  const fire = new T.PointLight(0xffb369, 0, 3);
  gun.add(fire);
  fire.position.copy(flash.position);
  const cam = g.camera,
    look = new T.Vector3(),
    blood = document.querySelector("#blood");
  const departure = city && g.world.depart ? 4.8 : 0;
  // Keep the gunshots and input window on their own continuous timeline.
  // Only stretch the quiet shots when the current take needs more room.
  const cuts = cues
    .filter(([when, id]) => id !== "fx" && (when > 1 || (city && departure)))
    .map(([when]) => when);
  if (city) cuts.push(1.49);
  cuts.push(runtime - 1.1);
  cuts.sort((a, b) => a - b);
  let extra = 0;
  let last = -departure - 0.01;
  return {
    scene,
    kind,
    runtime: runtime + departure,
    tick(elapsed, dt, remaining = 0) {
      if (remaining > 0) {
        const cut = cuts.find((at) => at > last);
        if (cut !== undefined && remaining > cut - last) {
          const advance = Math.min(dt, (cut - last) * dt / (remaining + dt));
          extra += dt - advance;
          this.runtime = runtime + departure + extra;
        }
      }
      const seconds = elapsed - extra - departure;
      for (const [when, id, line] of cues)
        if (
          last < Math.max(-departure, when) &&
          Math.max(-departure, when) <= seconds
        )
          id === "fx" ? g.fx(line) : g.say(id, line);
      last = seconds;
      if (seconds < 0) {
        this.scene = g.world.scene;
        g.world.depart(g, elapsed - extra, dt);
        return Math.max(0, 1 - elapsed / 0.34, 1 + seconds / 0.18);
      }
      this.scene = scene;
      const t = city
        ? seconds < 3.41
          ? seconds * 2.0559
          : seconds < 5.35
            ? 7.011 + (seconds - 3.41) * 0.036
            : 7.081 + (seconds - 5.35) * 1.291
        : seconds;
      const beat = (a, b) => T.MathUtils.smootherstep(seconds, a, b);
      const reach = city ? beat(3.35, 4.25) - beat(5.2, 5.92) : 0;
      const finalShot = city ? beat(4.93, 5.01) - beat(5.15, 5.6) : 0;
      if (city) {
        const prompt = document.querySelector("#lastChance");
        if (seconds > 2.05 && seconds < 4.94) {
          if (!prompt.firstChild)
            prompt.innerHTML =
              "<kbd>E</kbd> Удерживай · Достать пистолет<i></i>";
          this.progress = Math.min(
            1,
            Math.max(
              0,
              (this.progress || 0) + dt * (this.reaching ? 0.63 : -0.25),
            ),
          );
          prompt.lastChild.style.width = this.progress * 100 + "%";
        } else if (prompt.firstChild) prompt.replaceChildren();
        this.draw = (this.progress || 0) * (1 - beat(4.94, 5.29));
      }

      const ease = (start, end) => T.MathUtils.smootherstep(t, start, end);
      const lift = beat(0.45, runtime);
      outside.position.set(-lift * 8, -lift * 4, lift * 10);
      red.intensity = 1.38 + 0.66 * sin(t * 4.8);
      const frame = (x, y, z, tx, ty, tz, fov, roll = 0) => {
        cam.position.set(x + 0.003 * sin(33 * t), y + 0.004 * cos(31 * t), z);
        cam.lookAt(tx, ty, tz);
        cam.rotateZ(roll + 0.006 * sin(2 * t));
        cam.fov = fov;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
      };
      const face = city ? ease(2.05, 3) : ease(8.68, 10.96);
      const guardTurn = ease(4.09, 5.23),
        cross = ease(6.78, 9.43),
        fall = ease(3.35, 4.34),
        drop = ease(5.96, 6.93);
      const answer = city
        ? ease(6, 7.52) - 0.72 * ease(13, 15)
        : ease(0.43, 1.85) - ease(4.7, 7);
      const recoilAt = (s) => (t < s ? 0 : Math.exp(-(t - s) * 10));
      const bang = city
        ? recoilAt(3.31) +
          recoilAt(5.9) +
          (seconds >= 4.94 ? Math.exp(-(seconds - 4.94) * 10) : 0)
        : 0;
      pilot.root.position.set(0.36, 0, -1.92);
      pilot.root.rotation.y = PI + 0.93 * answer;
      pilot.update({
        t,
        dt,
        rise: 1,
        seat: 1,
        look: look.set(-1.4 * answer, 1.36, -4 + 4.14 * answer),
        flinch: 0.72 * bang,
      });
      if (city) {
        guard.root.position.set(
          0.846 + 0.15 * drop,
          -0.28 * drop,
          -0.14 - 0.21 * drop,
        );
        guard.root.rotation.set(0, -1.39 - 0.35 * drop, -0.75 * drop, "ZXY");
        guard.update({
          t,
          dt,
          rise: 1,
          look: look.set(-0.6, 1.44, 0.14),
          seat: 1 - drop,
          collapse: drop,
          flinch: ease(3.43, 4.58) * (1 - drop),
        });
        const liftGun = ease(2.38, 3.21);
        alice.root.position.set(
          -0.677 + 0.153 * cross,
          0,
          -0.11 - 1.42 * cross,
        );
        alice.root.rotation.y =
          0.35 +
          1.165 * guardTurn -
          0.99 * reach +
          1.43 * beat(5.18, 5.85) -
          1.14 * ease(8.52, 9.51);
        alice.update({
          t,
          dt,
          rise: 1,
          look: look.set(
            0.11 + 0.71 * guardTurn - 0.46 * cross - 0.51 * reach,
            1.46 - 0.18 * cross - 0.72 * reach,
            1.64 - 1.76 * guardTurn - 1.81 * cross + 1.73 * reach,
          ),
          mouth: g.speaker === "alice" ? amplitude() : 0,
          aim: liftGun - 0.37 * sin(PI * cross),
          recoil: bang,
          mode: face > 0.56 ? "turned" : "idle",
          distance: cross * 1.43 + 0.23 * guardTurn,
          speed: 1.04 * sin(PI * cross) + 0.31 * sin(PI * guardTurn),
          pivot:
            sin(PI * guardTurn) +
            0.55 * sin(PI * ease(6.53, 7.53)) +
            0.55 * sin(PI * ease(8.57, 9.55)),
        });
        gun.position.copy(alice.hand.position);
        gun.rotation.x =
          1.12 * (1 - liftGun) -
          0.29 * bang +
          0.35 * cross +
          0.51 * reach +
          0.19 * (guardTurn - cross) * (1 - reach) +
          0.36 * sin(PI * cross);
        gun.rotation.y = -0.08 * reach;
        flash.scale.setScalar(0.83 * bang);
        fire.intensity = bang * 6;
        blood.style.opacity = Math.min(
          1,
          1.1 * ease(3.32, 3.44) -
            0.73 * ease(3.57, 5.3) -
            0.37 * beat(5.01, 5.52) +
            finalShot,
        ).toFixed(3);
        // Max's line of sight survives both shots. Cut across the aisle only after the guard falls.
        if (seconds < 5.35) {
          let focus = ease(0.36, 2.62),
            pan = ease(3.39, 5.14);
          frame(
            0.12 + 0.25 * fall,
            1.51 - 0.97 * fall + 0.07 * bang,
            1.72 - 0.11 * focus,
            -0.056 - 0.42 * focus + 0.74 * pan - 0.75 * reach,
            1.32 +
              0.165 * focus -
              0.14 * pan -
              0.6 * drop +
              0.62 * reach -
              0.17 * guardTurn,
            0,
            60 - 21 * focus + 24 * pan,
            -0.22 * fall,
          );
        } else if (t < 11.7) {
          frame(
            1.11,
            1.49,
            0.62 - 0.97 * cross,
            -0.22 + 0.24 * cross,
            1.16 + 0.2 * cross,
            -1.45,
            62 - 10 * cross,
          );
        } else {
          frame(
            -0.19,
            1.385,
            -2.84,
            -0.09,
            1.41,
            -1.53,
            54 - 6 * ease(11.7, 15),
          );
        }
      } else if (alone) {
        const pan = ease(1.6, 5.75);
        frame(
          0.24 - 0.89 * pan,
          1.42 - 0.1 * pan,
          0.71,
          0.35 - 5.73 * pan,
          1.37 - 1.6 * pan,
          -2.1 + 1.79 * pan,
          55 - 6 * pan,
        );
      } else {
        const pan = ease(2.76, 6.46);
        if (t < 7.51)
          frame(
            0.14,
            1.45,
            0.64,
            0.27 - 3.5 * pan,
            1.19 - 0.79 * pan,
            -1.96 + 2.14 * pan,
            55,
          );
        else
          frame(
            -1.24,
            1.27,
            -0.32,
            -10 - 8 * lift,
            -2.67 - 3.6 * lift,
            -3 + 10 * lift,
            48 + 13 * ease(7.5, 11.9),
          );
      }
      return Math.max(
        0,
        1 - seconds * 2,
        (seconds - runtime + 1.02) / 1.02,
        city ? beat(5, 5.29) - beat(5.38, 5.74) : 0,
      );
    },
  };
}
