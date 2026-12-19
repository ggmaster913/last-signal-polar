import * as T from "three";
import "./style.css";
import { impacts } from "./impacts.js";
import { beamLift } from "./hands.js";
import { settings, save } from "../../src/settings.js";
import { initSound, hush, volume } from "../../src/sound.js";
import { startAtmosphere, mix, effect } from "../signal/audio.js";
import {
  prepare,
  speak,
  voiceState,
  stopVoice,
  pauseVoice,
  resumeVoice,
} from "./voice.js";
import { lines } from "./lines.js";
import { start, fx, walk, sample, shotPicker, jumpSound } from "./score.js";
import { coreHit, supplies, dressing, beginDressing } from "./survival.js";
import { spatial } from "./score.js";
import { build, captive } from "./stage.js";
import { crowd } from "./crowd.js";
import { chasing, stopPursuer, pursuit } from "./pursuit.js";
import { partner, record } from "./partner.js";
import { review } from "./review.js";
import { searchDrawer } from "./storage.js";
import { noise, cue, populate, snapshot, wake, direct } from "./ecology.js";
import { view } from "./events.js";
import { cabin } from "./depot.js";
import { initial, mission, story, interact } from "./story.js";
import { move, loadFloor, obstacle } from "../signal/explore.js";
import { shove, flight } from "./combat.js";
import { modes, struggle, resist } from "./struggle.js";
import { hunt } from "./beasts.js";
import { dist } from "./nav.js";
import { film, optics, discharge } from "./lens.js";
const $ = (q) => document.querySelector("#" + q),
  css = (id, v) => ($(id).style.opacity = String(Math.max(0, Math.min(1, v))));
const canvas = $("scene"),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const camera = new T.PerspectiveCamera(72, 1, 0.041, 310);
const { sin, cos, min, max, atan2 } = Math;
const riseSeconds = 3.1;
const deathSeconds = 2.24;
const snowStart = { x: 0, z: 44 };
const directions = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
let quality = 1,
  avg = 16,
  rate = 0;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(
      1.45,
      window.devicePixelRatio,
      Math.sqrt(1910000 / (innerWidth * innerHeight)),
    ) * quality,
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
window.addEventListener("resize", resize);
shotPicker();
const drawHands = optics(),
  keys = new Set(),
  queue = [],
  scope = new T.Vector3(),
  project = new T.Vector3();
const slot = "last.signal.survivor.6";
let checkpoint,
  mouse = false,
  right = false,
  drag = false,
  paused = true,
  prev = 0,
  down = false,
  secondary = false,
  tap = 0,
  answer = "",
  timeTalk = 0,
  returnAt = 0;
try {
  checkpoint = JSON.parse(localStorage.getItem(slot));
} catch {}
const pose = (v = {}) => ({
  x: 0,
  z: 0,
  y: 0,
  vy: 0,
  yaw: 0,
  pitch: -0.06,
  jump: false,
  duck: 0,
  step: 0,
  ...v,
});
const g = {
  camera,
  t: 0,
  s: initial(),
  title: true,
  p: pose({ z: 42 }),
  mobs: [],
  age: 0,
  left: 0,
  hold: 0,
  shake: 0,
  zoom: 0,
  kick: 0,
  flash: true,
  seen: new Set(),
  speaker: "",
  throb: 0,
  cold: 0,
  say(id, line) {
    queue.push([id, line]);
  },
  remark(line, id = "alice") {
    if (queue.length || g.speaker || g.death || g.film) return false;
    g.say(id, line);
    return true;
  },
  once(key, id, line) {
    if (!g.seen.has(key)) {
      g.seen.add(key);
      g.say(id, line);
    }
  },
  note(text, seconds = 3.2) {
    $("note").textContent = text;
    g.noteEnd = g.t + seconds;
  },
  fx(id, m) {
    const dx = m ? m.x - g.p.x : 0,
      dz = m ? m.z - g.p.z : 0;
    fx(id, (dx * cos(g.p.yaw) - dz * sin(g.p.yaw)) / (Math.hypot(dx, dz) || 1));
    if (id === "light") {
      g.bright = 0.42;
      g.world.spark.position.set(m.x, 1.48, m.z);
    }
  },
  cancelHands() {
    clearKeys();
    g.heal = 0;
    resetAction();
    g.fire = g.reloadKey = g.strikeKey = g.p.jump = false;
    g.swing = g.reload = g.aimTime = g.zoom = 0;
  },
  hurt(m) {
    if (g.grab && !m.crush) return;
    const damage = Math.round(m.damage * g.mode.damage);
    if (g.god || g.death || g.shield > 0) return;
    const s = g.s,
      b = s.brain;
    s.hp = Math.max(0, s.hp - damage);
    b.stress = min(1, b.stress + damage / 37);
    b.injury += damage;
    g.throb = 1;
    const bearing = Math.atan2(m.x - g.p.x, g.p.z - m.z) + g.p.yaw;
    $("blood").style.setProperty("--hit-x", 50 + 50 * sin(bearing) + "%");
    $("blood").style.setProperty("--hit-y", 50 - 50 * cos(bearing) + "%");
    g.hitTime = g.t;
    g.shake = 0.52;
    g.shield = 0.51;
    g.fx("hurt", m);
    g.fx("heart");
    if (!s.hp) {
      fallFromHit(m);
    } else if (!g.speaker && !queue.length && g.t > returnAt) {
      g.say("max", "hurt");
      returnAt = g.t + 8;
    }
  },
  advance,
  travel,
  end,
};
// The wake objective continues inside the station. Only its opening shot
// starts on the ground, including when reloading that exact checkpoint.
function rising() {
  return g.snowIntro && g.s.phase === "wake" && g.age < riseSeconds;
}

function fallFromHit(source) {
  const { p, world, grab } = g;
  const yaw = camera.rotation.y;
  const dx = (source.x ?? p.x) - p.x;
  const dz = (source.z ?? p.z) - p.z;
  const distance = Math.hypot(dx, dz) || 1;
  const side = (dx * cos(yaw) - dz * sin(yaw)) / distance;
  const front = -(dx * sin(yaw) + dz * cos(yaw)) / distance;
  const floor = (world.y?.(p.z) || 0) + (obstacle(world, p.x, p.z)?.top || 0);
  g.death = deathSeconds;
  g.collapse = {
    origin: camera.position.clone(),
    angles: camera.rotation.clone(),
    fov: camera.fov,
    lamp: world.spot.intensity,
    zoom: g.zoom,
    kick: g.kick,
    lower: grab ? min(1, grab.age * 6) : 0,
    floor,
    side,
    front,
    roll: (side < 0 ? -1 : 1) * (0.28 + 0.19 * Math.abs(side)),
  };
  g.grab = null;
  g.walkSpeed = 0;
  $("hud").hidden = $("struggle").hidden = true;
  clearKeys();
  silence();
  world.spark.intensity = 0;
  css("blood", 0.93);
}

// Evaluate the fall from the original view, never from the previous frame.
// The lateral excursion stays within the player's collision radius.
function fallView(dt) {
  const f = g.collapse;
  const before = deathSeconds - g.death;
  g.death = max(0, g.death - dt);
  const time = deathSeconds - g.death;
  const ease = (start, end) => T.MathUtils.smootherstep(time, start, end);
  const hit = ease(0, 0.115) * (1 - ease(0.115, 0.46));
  const knees = ease(0.1, 0.74);
  const tip = ease(0.68, 1.33);
  const settle = ease(1.25, 1.7);
  const kneeShock = ease(0.59, 0.74) * (1 - ease(0.74, 0.91));
  const contact = ease(1.19, 1.33) * (1 - ease(1.33, 1.51));
  const { lerp, clamp } = T.MathUtils;
  const h = f.origin.y - f.floor;
  const kneeling = min(0.935, h - 0.125);
  const height =
    lerp(lerp(h, kneeling, knees), 0.215, tip) -
    0.053 * kneeShock -
    0.045 * contact;
  const forward = 0.093 * tip - 0.044 * f.front * hit;
  const lateral = -0.052 * f.side * hit - 0.067 * f.roll * tip;
  const yaw = f.angles.y;
  camera.position.set(
    f.origin.x - sin(yaw) * forward + cos(yaw) * lateral,
    f.floor + max(0.16, height),
    f.origin.z - cos(yaw) * forward - sin(yaw) * lateral,
  );
  const pitch =
    lerp(f.angles.x, -0.34, knees) +
    0.17 * f.front * hit -
    0.083 * kneeShock -
    0.46 * ease(0.71, 1.17) +
    0.65 * settle +
    0.048 * contact;
  camera.rotation.set(
    clamp(pitch, -1.5, 1.5),
    yaw + f.side * (0.17 * hit + 0.13 * knees) + f.roll * 0.23 * tip,
    f.angles.z * (1 - knees) +
      0.115 * f.side * hit +
      f.roll * (0.21 * knees + 0.79 * tip + 0.13 * contact),
    "YXZ",
  );
  const release = ease(0.01, 0.29);
  g.zoom = f.zoom * (1 - release);
  g.kick = f.kick * (1 - release);
  f.lower = max(f.lower, ease(0.035, 0.55));
  camera.fov = lerp(f.fov, 72, release);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  g.world.arc.tick(dt);
  g.world.lights(camera, g.t, g, null);
  g.world.spot.intensity = f.lamp * (1 - 0.965 * ease(0.55, 1.28));
  if (before < 0.74 && time >= 0.74) sample("impact.2", 0.085, 0.72);
  if (before < 1.33 && time >= 1.33)
    sample("impact.3", 0.19, 0.63, -0.3 * f.side);
  css("blood", 0.93 - 0.7 * ease(0.12, 1.08));
  css("black", ease(1.31, 2.07));
  if (!g.death) {
    restore(false, true);
    eye(0);
    $("hud").hidden = false;
    css("black", 1);
  }
}
function silence() {
  stopVoice();
  g.speaker = "";
  queue.length = 0;
  $("caption").textContent = "";
}
function dialogue(dt) {
  timeTalk += dt;
  const stat = voiceState();
  if (
    g.speaker &&
    timeTalk > (stat.duration ? 1.28 : 1.78) &&
    (settings.muted ||
      stat.ended ||
      timeTalk > Math.max(3.6, stat.duration + 0.27))
  ) {
    g.speaker = "";
    $("caption").textContent = "";
  }
  if (!g.speaker && queue.length) {
    const [id, line] = queue.shift();
    g.speaker = id;
    timeTalk = 0;
    $("caption").innerHTML =
      "<small>" +
      { alice: "Алиса", pilot: "Борт 07", alarm: "Станция", max: "Макс" }[id] +
      "</small>" +
      lines[id][line];
    speak(id, line, () => {});
  }
}
function saveGame(initialPreview = false) {
  if (
    g.world.travel ||
    g.death ||
    g.film ||
    g.grab ||
    g.heal ||
    (!initialPreview && g.s.abandoned && g.s.floor === -2 && g.s.pursuit > 4)
  )
    return;
  const { x, z, yaw, pitch } = g.p;
  const point = structuredClone({
    s: g.s,
    p: { x, z, yaw, pitch },
    ally: g.ally,
    left: g.left,
    residents: snapshot(g),
    seen: [...g.seen],
  });
  if (g.testing) {
    g.testSave = point;
    return;
  }
  checkpoint = point;
  try {
    localStorage.setItem(slot, JSON.stringify(checkpoint));
  } catch {}
  $("save").textContent = "◇  Сохранено";
  g.saved = g.t + 1.7;
}
function place(s, p, a) {
  if (
    !g.world ||
    g.world.travel ||
    g.world.floor !== s.floor ||
    (s.friend && !g.world.actor)
  ) {
    g.world?.dispose();
    g.world = build(s);
    g.world.arc = discharge(g.world.scene);
    g.world.mark = impacts(g.world.scene);
  }
  g.swing = g.rest = g.killed = 0;
  g.aimTime = g.zoom = 0;
  g.firedAt = -10;
  g.strikeKey = false;
  g.heal = g.lifting = g.bracing = g.alternate = 0;
  g.world.nextSupply = g.world.supplyAt = 0;
  g.grab = null;
  g.grace = 0;
  $("struggle").hidden = true;
  g.aimAt = g.shoveAt = -Infinity;
  for (const o of g.world.globs || []) o.visible = false;
  g.preview = false;
  g.crowd = null;
  g.focus = null;
  g.walkSpeed = 0;
  g.footstep = null;
  g.gait = g.bob = 0;
  g.hitTime = -1;
  g.crew = false;
  g.needRelease = false;
  g.s = s;
  g.snowIntro =
    s.floor === 1 &&
    s.phase === "wake" &&
    p.x === snowStart.x &&
    p.z === snowStart.z;
  g.collapse = null;
  g.testFatalAt = 0;
  s.mag = min(s.ammo, s.mag ?? 7, 7);
  g.reload = 0;
  g.blockGun = 0;
  g.reloadKey = false;
  g.fire = false;
  g.p = pose(p);
  if (g.world.actor) g.world.actor.root.visible = false;
  g.ally =
    a ||
    (s.friend
      ? {
          ...g.world.nav.point({ x: p.x + 0.9, z: p.z + 0.38 }),
          rise: 1,
          yaw: Math.PI,
          help: 0,
        }
      : s.floor === -2
        ? { ...captive, rise: 0, yaw: Math.PI / 2, help: 0 }
        : null);
  g.flow = null;
  g.navAt = 0;
  g.world.pool.reset();
  g.mobs = [];
}
function resetAction() {
  Object.assign(g, {
    draw: 0,
    sway: 0,
    climb: 0,
    cone: 0.037,
    sweep: 0,
    lastLook: 0,
  });
  g.opening = null;
  g.search = 0;
  g.pressure = 0;
  g.hold = 0;
  g.alternate = false;
  answer = "";
  down = secondary = false;
  tap = 0;
  g.aiming = false;
  $("action").textContent = "";
  $("dial").hidden = true;
}
function advance(phase) {
  g.s.phase = phase;
  g.age = 0;
  g.tries = 0;
  g.s.brain.rescues = 0;
  g.route = null;
  resetAction();
  if (phase === "pad") g.left = 14;
  if (g.s.floor === -4) g.world.tick(g, 0);
  cue(g, phase);
  saveGame();
}
function restore(fresh = false, defeated = false) {
  const tries = defeated ? g.tries + 1 : 0;
  const heard = defeated ? g.seen : null;
  const lastCalls = defeated ? g.s.brain.spoken : null;
  g.tries = tries;
  silence();
  clearKeys();
  const data =
    !fresh && (g.testing ? g.testSave : checkpoint)
      ? structuredClone(g.testing ? g.testSave : checkpoint)
      : { s: initial(), p: snowStart, seen: [], left: 0 };
  g.seen = new Set(data.seen);
  if (heard) {
    for (const key of heard)
      if (key === "coffee" || key === "wrap" || key.startsWith("crowd."))
        g.seen.add(key);
    // Keep radio silence for repeated warnings, but never block a supply offer.
    const spoken = (data.s.brain.spoken ??= {});
    for (const key in lastCalls)
      if (key !== "med" && key !== "loot") spoken[key] = lastCalls[key];
  }
  $("lastChance").replaceChildren();
  g.film = null;
  Object.assign(g, {
    death: 0,
    shield: 2.24,
    age: 0,
    shake: 0,
    throb: 0,
    kick: 0,
    hits: 0,
    cd: 0,
    bright: 0,
    fade: 1,
    zoom: 0,
    route: null,
    left: data.left,
    reload: 0,
    flash: true,
  });
  place(data.s, data.p, data.ally);
  if (defeated) {
    g.s.hp = max(62, g.s.hp);
    g.s.ammo = max(g.s.ammo, g.s.phase === "pad" ? 12 : 5);
  }
  populate(g, data.residents);
  if (
    tries &&
    g.s.friend &&
    g.mobs.length &&
    !["boss", "board"].includes(g.s.phase)
  ) {
    const b = g.s.brain;
    b.rescues = tries;
    b.flash = 0;
    if (tries <= 2) g.say("alice", tries === 1 ? "cover" : "focus");
  }
  if (tries >= 2) {
    g.s.hp = max(83, g.s.hp);
    const landing = ["lamp1", "lamp2", "pad"].includes(g.s.phase);
    g.s.ammo = max(landing ? 16 : 9, g.s.ammo);
    if (landing) g.s.mag = 7;
  }
  resetAction();
  g.note("");
  if (!fresh) g.note("Возвращение к контрольной точке", 2);
  else saveGame();
}
function travel(to, next) {
  const from = g.s.floor;
  g.world.dispose();
  const stair = from === 1 && to === -1;
  g.world = loadFloor(
    to,
    from,
    stair,
    stair ? null : (scene) => cabin(scene, from, to, g.s.friend),
  );
  $("hud").className = stair ? "" : "ride";
  g.to = to;
  g.next = next;
  g.age = 0;
  g.fade = 1;
  g.p = pose(g.world.spawn);
  g.ally = null;
  g.mobs = [];
  g.flow = null;
  resetAction();
  sample("metal_footstep.1", 0.38, 0.58);
}
function transit(dt) {
  const w = g.world;
  w.update(g.t, dt, { ride: g.age });
  if (w.stair)
    move(
      w,
      g.p,
      keys,
      dt,
      (id) => jumpSound(g, id),
      (info, delta) => walk(g, info, delta),
    );
  if (!w.stair) {
    const r = g.age;
    g.p.yaw =
      -0.24 +
      0.27 * T.MathUtils.smootherstep(r, 0.68, 2.05) +
      (g.s.friend ? 0.49 : 0) *
        (T.MathUtils.smootherstep(r, 1.58, 2.31) -
          T.MathUtils.smootherstep(r, 3.63, 4.56));
    g.p.pitch =
      0.071 - 0.133 * T.MathUtils.smootherstep(r, 1, 2.3) + 0.008 * sin(r * 14);
    g.p.y = 0.032 * sin(r * 4) * sin(r * 0.52);
    if ((r >= 0.85 && r - dt < 0.85) || (r >= 5.09 && r - dt < 5.09)) {
      g.shake = 0.34;
      sample("metal_footstep.2", 0.34, 0.54);
    }
    if (r > 5.77) g.fade = min(1, (r - 5.77) * 2.43);
  }
  if (w.stair ? g.p.z <= -w.length + 0.41 : g.age > 6.24) {
    g.s.floor = g.to;
    g.s.phase = g.next;
    const p =
      g.to === 1 ? { x: -1.74, z: -7.73, yaw: Math.PI } : { x: 0, z: 0 };
    $("hud").className = "";
    place(g.s, p);
    g.fade = 1;
    advance(g.next);
    return;
  }
  $("task").textContent = w.stair
    ? "Спускайся по лестнице"
    : "Лифт   /   Уровень " + g.to;
  $("zone").textContent = "Переход";
  $("marker").hidden = true;
}
const projectedHead = new T.Vector3(),
  allyRay = new T.Raycaster(),
  targetRay = new T.Ray();
function fight(dt) {
  const { world: w, p, s } = g;
  if (g.t >= g.navAt) {
    if (g.mobs.length || g.ally) g.flow = w.nav.field(p, g.flow);
    g.navAt = g.t + 0.19;
  }
  g.cd -= dt;
  g.kick = max(0, g.kick - dt * 6.8);
  g.bright = max(0, g.bright - dt);
  g.hits = max(0, g.hits - dt);
  g.shield -= dt;
  const motion = Math.min(1, g.walkSpeed / 3.3);
  g.sweep = (g.sweep || 0) * Math.exp(-dt * 10);
  g.sway = (g.sway || 0) * Math.exp(-dt * 12);
  g.climb = (g.climb || 0) * Math.exp(-dt * (p.duck ? 6.6 : 4.7));
  const desired =
    (0.037 - 0.034 * g.zoom) * (1 - 0.24 * p.duck) +
    0.021 * motion +
    0.018 * g.sweep +
    0.016 * Math.min(1, p.y * 4);
  g.cone = T.MathUtils.damp(
    g.cone ?? desired,
    desired,
    desired > g.cone ? 19 : 10 + 3 * p.duck,
    dt,
  );
  const radius = g.cone + g.climb;
  const px = (radius * innerHeight) / 2;
  $("aim").style.setProperty("--radius", Math.max(2, px).toFixed(1) + "px");
  $("aim").style.setProperty(
    "--ring",
    min(1, max(0, (px - 1.6) / 3.2)).toFixed(2),
  );
  if (!s.mag && s.phase !== "wake") {
    if (g.fire && !s.ammo) g.strikeKey = true;
    g.fire = false;
    if (
      s.ammo &&
      !g.reload &&
      g.cd <= 0.13 &&
      !g.heal &&
      !g.grab &&
      !g.draw &&
      !g.swing &&
      !g.hold &&
      !g.focus
    )
      g.reloadKey = true;
  }
  shove(g, dt);
  flight(g, dt);
  g.blockGun = max(0, (g.blockGun || 0) - dt);
  if (g.reloadKey) {
    g.reloadKey = false;
    if (
      !g.reload &&
      !g.grab &&
      !g.heal &&
      !g.swing &&
      s.phase !== "wake" &&
      s.mag < 7 &&
      s.ammo > s.mag &&
      !g.focus &&
      !g.hold
    ) {
      g.reload = 1.44;
      g.fire = false;
      sample("reload", 0.52);
    }
  }
  if (g.reload) {
    const from = g.reload;
    g.reload = max(0, g.reload - dt);
    if (from > 0.36 && g.reload <= 0.36) sample("rack", 0.31, 1.3);
    if (!g.reload) s.mag = min(s.ammo, 7);
    g.fire = false;
  }
  if (g.hold || g.focus || ["wake", "sprint", "choose"].includes(s.phase))
    g.fire = false;

  const canFire =
    !g.grab &&
    !g.focus &&
    !g.reload &&
    !g.swing &&
    !g.hold &&
    !g.heal &&
    (mouse || g.fire) &&
    g.cd <= 0 &&
    !g.draw &&
    !["wake", "sprint", "choose"].includes(s.phase) &&
    s.mag > 0;
  if (canFire && !chasing(g)) {
    // Screen-space safety catches the companion's visible mesh before spending a round.
    const actor = w.actor?.root;
    if (
      actor?.visible &&
      g.ally &&
      dist(p, g.ally) < 19 &&
      w.nav.clear(p, g.ally)
    ) {
      actor.updateWorldMatrix(true, true);
      allyRay.setFromCamera({ x: 0, y: 0 }, camera);
      const ally = allyRay
        .intersectObject(actor, true)
        .find(
          (h) =>
            h.object.visible &&
            h.object.isMesh &&
            !h.object.material.transparent,
        );
      if (
        ally &&
        !g.mobs.some(
          (m) =>
            m.hp > 0 &&
            !m.repelled &&
            dist(m, p) < ally.distance &&
            allyRay.ray.distanceSqToPoint(project.set(m.x, m.center, m.z)) <
              0.32,
        )
      ) {
        g.fire = false;
        g.blockGun = 0.24;
        g.aimAt = g.t;
        g.cd = 0.12;
      }
    }
  }
  if (canFire && !g.blockGun) {
    g.fire = false;
    g.cd = 0.315;
    g.kick = 1;
    g.firedAt = g.t;
    g.lateral = Math.random() * 1.7 - 0.85;
    g.climb = min(0.048, g.climb + 0.023 - 0.009 * g.zoom);
    g.fx("pulse");
    s.mag--;
    s.ammo--;
    const theta = Math.random() * Math.PI * 2,
      radiusHit =
        radius *
        Math.sqrt(Math.random()) *
        Math.tan((camera.fov * Math.PI) / 360);
    scope
      .set(cos(theta) * radiusHit, sin(theta) * radiusHit, -1)
      .normalize()
      .applyQuaternion(camera.quaternion);
    targetRay.set(camera.position, scope);
    const eye = camera.position;
    w.spark.position.copy(eye).addScaledVector(scope, 0.82);
    let hit,
      critical = false,
      nearest = 33;
    for (const m of g.mobs) {
      if (m.repelled || m.hp <= 0 || m.drop > 1.77 || m.wait > 0.49) continue;
      const dx = m.x - eye.x,
        dz = m.z - eye.z,
        d = (dx * scope.x + dz * scope.z) / (scope.x ** 2 + scope.z ** 2);
      if (d < -0.23 || d >= nearest) continue;
      const head = m.art.head;
      head.updateWorldMatrix(true, false);
      projectedHead
        .set(0, m.kind === 1 ? 0.06 : 0, m.kind === 0 ? 0.1 : 0.04)
        .applyMatrix4(head.matrixWorld);
      const crown =
        targetRay.distanceSqToPoint(projectedHead) <
        ([0.235, 0.225, 0.265, 0.212][m.kind] * m.scale) ** 2;
      const dy = eye.y + scope.y * d - m.center - m.drop;
      const r = m.kind ? 0.365 : 0.465;
      const vertical = Math.max(
        0,
        Math.abs(dy) - (m.kind ? 0.61 : 0.26) * m.scale,
      );
      if (
        !crown &&
        Math.hypot(dx - scope.x * d, dz - scope.z * d, vertical) > r * m.scale
      )
        continue;
      if (!w.nav.clear(p, m)) continue;
      nearest = d;
      critical = crown;
      hit = m;
    }
    const tissue =
      coreHit(g, targetRay, nearest) || stopPursuer(g, targetRay, nearest);
    if (tissue) {
      nearest = tissue;
      hit = null;
    } else if (!hit) nearest = w.mark(eye, scope);
    w.arc.fire(camera, g.zoom, nearest, scope);
    noise(g, 15);
    if (hit) wake(hit);
    record(s.brain, !!hit || !!tissue);
    if (hit) {
      hit.hp -= critical ? 2 : 1;
      if (critical) hit.crown = 0.34;
      hit.reel = critical ? 0.32 : 0.22;
      hit.flinch = (hit.flinch || -1) * -1;
      hit.dx = scope.x;
      hit.dz = scope.z;
      hit.push = (hit.kind === 2 ? 0.84 : 2.6) * (critical ? 1.55 : 1);
      if (critical && hit.wind > 0 && hit.kind !== 2) {
        hit.wind = 0;
        hit.cool = 0.39;
      }
      g.precise = critical;
      g.hits = critical ? 0.26 : 0.145;
      if (hit.hp <= 0) {
        g.killed = 0.32;
        s.kills++;

        g.fx("die", hit);
      } else g.fx("hit", hit);
    }
  }
  w.arc.tick(dt);
  w.spot.angle = 0.5;
  w.spark.intensity = 4 * g.kick + g.bright * 53;
  g.killed = max(0, (g.killed || 0) - dt);
  $("aim").className = g.blockGun
    ? "blocked"
    : g.killed
      ? "hit killed"
      : g.hits > 0
        ? g.precise
          ? "hit core"
          : "hit"
        : "";
  direct(g, dt);
  for (let m of g.mobs) hunt(m, g, dt, g);
  const fighting = g.mobs.some((m) => m.awake && m.hp > 0);
  if (!g.fighting && fighting) {
    s.brain.shots = [];
    s.brain.hits = s.brain.chain = s.brain.won = s.brain.injury = 0;
  }
  if (g.fighting && !fighting && !g.death) {
    s.brain.won = 6;
    if (!["boss", "pad", "sprint", "core"].includes(s.phase)) saveGame();
  }
  g.fighting = fighting;
}
function pin(q, d) {
  const el = $("marker"),
    p = g.p,
    vec = project.set(q.x, q.y || 1.26, q.z).project(camera);
  const angle = atan2(q.x - p.x, p.z - q.z) + p.yaw;
  const outside = vec.z > 1 || Math.abs(vec.x) > 0.85 || Math.abs(vec.y) > 0.73;
  let x = vec.x,
    y = vec.y;
  if (outside) {
    x = 0.84 * Math.sign(sin(angle) || 1);
    y = 0;
  }
  el.style.left = 50 + x * 50 + "%";
  el.style.top = 50 - y * 50 + "%";
  el.className = outside ? "edge" : "";
  $("marker i").style.transform =
    "rotate(" + (outside ? (x < 0 ? 180 : 0) : 45) + "deg)";
  $("marker span").textContent = Math.ceil(d) + " м";
}
function objective(dt) {
  const { world: w, p, s } = g,
    m = mission(g),
    b = s.brain,
    f = s.phase;
  const enemy = g.mobs
    .filter(
      (m) =>
        m.hp > 0 &&
        !m.repelled &&
        (f === "pad" && g.left <= 0 ? dist(m, { x: 6, z: 12 }) < 6.2 : m.awake),
    )
    .sort((a, b) => dist(p, a) - dist(p, b))[0];
  const direction = $("bearing");
  direction.hidden = true;
  if (enemy && enemy.wait <= 0 && dist(p, enemy) < 6 && w.nav.clear(p, enemy)) {
    const bearing = atan2(enemy.x - p.x, p.z - enemy.z) + p.yaw;
    if (cos(bearing) < 0.66) {
      direction.hidden = false;
      direction.style.transform =
        "translate(-50%,-50%) rotate(" + bearing + "rad)";
    }
  }
  let close = m.d < (m.id === "beam" ? 2.67 : 2.19);
  if (f === "wake") {
    const aim = new T.Vector3(m.q.x, m.q.y, m.q.z)
      .sub(camera.position)
      .normalize();
    close =
      w.sidearmReady &&
      m.d < 2.1 &&
      w.nav.clear(p, m.q) &&
      aim.dot(camera.getWorldDirection(new T.Vector3())) > 0.947;
  }
  if (f === "barricade") {
    close = p.x > 1.39 && Math.abs(p.z + 16.42) < 0.67 && sin(p.yaw) > 0.63;
    if (!close && p.x > 1.38 && Math.abs(p.z + 16.42) < 0.67)
      m.text = "Повернись влево к жёлтой скобе";
  }
  const supply = supplies(g, tap > 0 && !g.heal);
  const danger = !supply && enemy && (f === "boss" || f === "pad");
  const enemyFar = !!danger && (dist(enemy, p) > 6 || !w.nav.clear(p, enemy));
  const target = supply || (enemyFar ? enemy : m.q);
  const d = dist(p, target);
  const room = w.room(p.x, p.z);
  $("zone").textContent =
    (s.floor > 0 ? "+" + s.floor : s.floor) + "   /   " + room;
  $("task").textContent =
    f === "pad"
      ? g.left > 0
        ? m.text + "   " + Math.ceil(g.left) + " с"
        : "Зачисти зону посадки   /   Осталось " +
          g.mobs.filter((m) => m.hp > 0 && dist(m, { x: 6, z: 12 }) < 6.2)
            .length
      : danger && close && f === "boss"
        ? "Зачисти сектор   /   " +
          g.mobs.filter((x) => x.hp > 0 && !x.repelled).length
        : m.text;
  $("marker").hidden = danger
    ? !enemyFar
    : close || f === "sprint" || f === "pad";
  if (supply) {
    $("marker").hidden = supply.close;
    $("task").textContent = "Боезапас   /   Оранжевый ящик";
  } else if (f === "core") {
    // Keep the organism unobscured once it is in the sights.
    const aim = project.set(m.q.x, m.q.y, m.q.z).project(camera);
    $("marker").hidden =
      p.x < -4 && aim.z < 1 && Math.abs(aim.x) < 0.46 && Math.abs(aim.y) < 0.58;
  }
  if (!$("marker").hidden) {
    let q = target;
    if (!w.nav.clear(p, target, 0.18)) {
      if (
        g.route?.id !== m.id ||
        g.route.supply !== !!supply ||
        g.t > g.route.at ||
        g.route.enemy !== enemyFar
      ) {
        const tree = w.nav.field(target, g.route?.tree);
        g.route = {
          id: m.id,
          supply: !!supply,
          enemy: enemyFar,
          tree,
          at: g.t + 0.22,
          way: w.nav.path(p, target, tree),
        };
      }
      if (dist(g.route.way, p) > 0.42) q = g.route.way;
    }
    if (f === "barricade" && p.x > 1.39 && m.d < 0.7)
      q = { x: 1.16, y: 1.34, z: -16.42 };
    pin(q, d);
    if (danger)
      $("marker span").textContent = "Угроза · " + Math.ceil(d) + " м";
  }
  w.lights(camera, g.t, g, !danger && m.label && d < 6 && !close ? m.q : null);
  // Pointing at a drawer should not modulate the beam. Compensate only for
  // a companion actually filling the centre of the view.
  if (!chasing(g) && g.ally && dist(g.ally, p) < 2.6 && w.actor?.root.visible) {
    const toward =
      Math.cos(p.pitch) *
      Math.cos(p.yaw - Math.atan2(p.x - g.ally.x, p.z - g.ally.z));
    w.spot.intensity *= 1 - 0.44 * T.MathUtils.smoothstep(toward, 0.87, 1);
  }
  if (g.flash) {
    if (f === "core" && p.x < -4) w.spot.intensity *= 0.4;
    w.spot.position.x += 0.085 * cos(p.yaw);
    w.spot.position.z -= 0.085 * sin(p.yaw);
    w.spot.intensity *= (enemy ? 0.73 : 0.88) + 0.016 * cos(g.t * 8);
    w.spot.target.position.x += 0.085 * cos(p.yaw);
    w.spot.target.position.z -= 0.085 * sin(p.yaw);
  }
  const nearby =
    f !== "wake" && !g.focus && !g.reload ? w.lookInDrawer(camera, p) : null;
  let task = close && m.label && !nearby && !g.focus && !g.reload;
  if (g.heal) {
    task = false;
  }
  if (f === "core") task = false;
  const gift =
    s.friend &&
    b.offer &&
    (b.offer === 1 ? s.kits < 2 : s.ammo < 24) &&
    dist(p, g.ally) < 2.76 &&
    !["sprint", "choose", "boss", "board"].includes(f);

  const action = $("action"),
    dial = $("dial");
  let code = "",
    id = "";
  dial.hidden = true;
  if (g.heal) {
    code =
      'Перевязка<div class="bar"><i style="width:' +
      Math.floor(100 * (1 - g.heal / 2.1)) +
      '%"></i></div>';
  } else if (supply?.close) {
    code = "<kbd>E</kbd> Взять боезапас";
    tap = 0;
  } else if (task) {
    id = f;
    const sync = f === "turbine";
    if (f === "reset") {
      dial.hidden = false;
      g.pressure = min(1, max(0, g.pressure + dt * (down ? 0.43 : -0.32)));
      $("dial i").style.marginLeft = g.pressure * 100 + "%";
      if (g.pressure >= 0.38 && g.pressure <= 0.62) g.hold += dt * 0.74;
      else g.hold = max(0, g.hold - dt * 0.13);
      if (g.hold >= 1) {
        g.fx("fix");
        interact(g, m);
        return;
      }
      code =
        '<kbd>E</kbd> Нажимай и отпускай · Держи давление в зоне<div class="bar"><i style="width:' +
        Math.floor(g.hold * 100) +
        '%"></i></div>';
    } else {
      if (sync) {
        dial.hidden = false;
        g.align = 0.5 + 0.49 * sin(g.age * 2.42);
        $("dial i").style.marginLeft = g.align * 100 + "%";
      }
      code =
        "<kbd>E</kbd>" +
        (sync ? "Нажми в оранжевой зоне" : "Удерживай · " + m.label) +
        (m.alt ? "　<kbd>X</kbd>" + m.alt : "");
      const alt = m.alt && secondary;
      g.alternate = !!alt;
      if (sync) {
        if (tap > 0) {
          tap = 0;
          if (Math.abs(g.align - 0.5) <= 0.127) {
            g.fx("fix");
            interact(g, m);
            return;
          }
          g.fx("miss");
          g.note("Не совпало. Ещё раз.", 1.2);
        }
      } else {
        const key = alt ? "x" : "e";
        if (answer && key !== answer) g.hold = 0;
        answer = key;
        g.hold =
          down || alt
            ? min(1, g.hold + dt / (alt ? 1.5 : m.duration))
            : max(0, g.hold - dt * 2.6);
        if (g.hold >= 1) {
          g.fx("fix");
          interact(g, m, alt);
          return;
        }
        code +=
          '<div class="bar"><i style="width:' +
          Math.floor(g.hold * 100) +
          '%"></i></div>';
      }
    }
  } else if (nearby && f !== "sprint") {
    code = searchDrawer(g, nearby, tap > 0, down, saveGame, noise);
    tap = 0;
  } else if (gift && !g.focus) {
    const med = b.offer === 1;
    code = "<kbd>E</kbd> Алиса · " + (med ? "Аптечка" : "Магазин");
    if (tap > 0) {
      b[med ? "med" : "cells"]--;
      b.offers--;
      b.nextGift = 28;
      b.offer = 0;
      if (med) s.kits++;
      else {
        s.ammo = min(24, s.ammo + 5);
      }
      g.fx("fold");
      tap = 0;
    }
  }
  if (!down || !nearby || nearby !== g.opening) {
    g.opening = null;
    g.search = 0;
  }
  if (!id) {
    g.alternate = false;
    g.hold = 0;
    g.pressure = 0;
  }
  if (
    !code &&
    b.offer &&
    s.friend &&
    dist(g.ally, p) > 2.76 &&
    !danger &&
    f !== "sprint"
  )
    code = "У Алисы есть " + (b.offer === 1 ? "аптечка" : "магазин");
  if (g.action !== code || (!action.textContent && code)) {
    action.innerHTML = code;
    g.action = code;
  }
  tap = max(0, tap - dt);
}
function eye(dt) {
  const { p, s, world: w, t } = g;
  const wake = rising() ? 1 - g.age / riseSeconds : 0;
  g.draw = Math.max(0, (g.draw || 0) - dt * 2.35);
  const aiming =
    right &&
    !g.heal &&
    !g.hold &&
    !g.swing &&
    !g.reload &&
    !g.grab &&
    !g.blockGun &&
    s.phase !== "wake" &&
    !g.draw;
  // Match the camera and wrists even on a quick direction reversal.
  g.aimTime = T.MathUtils.clamp(
    (g.aimTime || 0) + dt * (aiming ? 4.65 : -5.8),
    0,
    1,
  );
  g.zoom = T.MathUtils.smoothstep(g.aimTime, 0, 1);
  if (
    s.phase === "wake" &&
    !g.seen.has("lookedDown") &&
    p.z < 0.74 &&
    p.z > -1.9 &&
    Math.abs(p.x) < 0.94 &&
    Math.cos(p.yaw) > 0.87 &&
    g.t - (g.lastLook || 0) > 0.55
  ) {
    const pos = mission(g).q;
    p.pitch = T.MathUtils.damp(
      p.pitch,
      Math.atan2(pos.y - 1.6 + p.duck * 0.64, dist(p, pos)),
      10,
      dt,
    );
    p.yaw = T.MathUtils.damp(
      p.yaw,
      p.yaw + Math.asin(Math.sin(Math.atan2(p.x - pos.x, p.z - pos.z) - p.yaw)),
      8,
      dt,
    );
  }
  g.shake = max(0, g.shake - dt);
  g.throb = max(0, g.throb - dt * 1.29);
  const shake = 0.023 * g.shake;
  const bob = (g.bob || 0) * (1 - 0.8 * g.zoom);
  const h =
    1.623 +
    p.y -
    0.64 * p.duck -
    (g.bracing || 0) * (0.44 - 0.29 * g.lifting) +
    0.012 * bob * sin(g.gait * 2) +
    0.006 * sin(t * 2) -
    wake * 1.24 +
    (w.y ? w.y(p.z) : 0);
  camera.position.set(p.x, h, p.z);
  camera.rotation.set(
    p.pitch +
      0.012 * g.kick -
      (g.heal ? 0.12 * sin((Math.PI * g.heal) / 2.1) : 0) +
      (g.climb || 0) * 0.47 +
      shake * sin(t * 49) +
      0.11 * wake,
    p.yaw + (g.lateral || 0) * g.kick * 0.007,
    0.003 * bob * sin(g.gait) +
      shake * cos(31 * t) -
      wake * 0.61 +
      (g.grab ? 0.031 * g.grab.kick * (g.grab.taps % 2 ? 1 : -1) : 0),
    "YXZ",
  );
  if (s.phase === "rescue" && !g.alternate && g.hold > 0.005) {
    const yaw = Math.atan2(p.x - captive.x, p.z - captive.z) - p.yaw;
    p.yaw += Math.atan2(sin(yaw), cos(yaw)) * (1 - Math.exp(-dt * 12));
    p.pitch = T.MathUtils.damp(p.pitch, -0.46 + 0.32 * g.lifting, 10, dt);
  }
  if (s.phase === "sprint" || (s.phase === "choose" && g.age < 1.15)) {
    const yaw = Math.atan2(p.x - g.ally.x, p.z - g.ally.z) - p.yaw;
    p.yaw += Math.atan2(sin(yaw), cos(yaw)) * (1 - Math.exp(-dt * 9));
    p.pitch = T.MathUtils.damp(
      p.pitch,
      Math.atan2(1.17 - h, dist(p, g.ally)),
      8,
      dt,
    );
    camera.rotation.set(p.pitch, p.yaw, 0, "YXZ");
  }
  camera.fov = 72 - g.zoom * 22 - (g.grab ? Math.min(7, g.grab.age * 21) : 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
function hud() {
  const { s, t, p, world: w } = g;
  $("struggle").hidden = !g.grab;
  $("hud").classList.toggle("held", !!g.grab);
  $("hud").classList.toggle("treating", !!g.heal || !!g.lifting);
  if (g.grab) {
    const { needed, taps, progress, kick } = g.grab;
    const bar = $("struggle");
    bar.style.setProperty("--segment", 100 / needed + "%");
    bar.style.setProperty("--punch", kick.toFixed(2));
    $("struggle i").style.transform = "scaleX(" + progress + ")";
    const label = taps + " / " + needed;
    if ($("struggle b").textContent !== label)
      $("struggle b").textContent = label;
  }
  $("immortal").hidden = !(g.testing && g.god);
  $("hp").textContent = s.hp;
  $("med").textContent = "Q  + " + s.kits;
  $("meter i").style.width = s.hp + "%";
  $("meter i").style.background = s.hp < 40 ? "#ec7652" : "#d8eee9";
  $("cells").hidden = s.phase === "wake";
  $("cells b").textContent = String(s.mag ?? 0).padStart(2, "0");
  $("reserve").textContent =
    "/ " + String(s.ammo - (s.mag || 0)).padStart(2, "0");
  $("rounds").style.setProperty(
    "--fill",
    100 * (g.reload ? 1 - g.reload / 1.44 : (s.mag || 0) / 7) + "%",
  );
  $("cells small").textContent = g.reload
    ? "Смена магазина"
    : s.mag
      ? s.mag < 3 && s.ammo > s.mag
        ? "R   Перезарядить"
        : ""
      : s.ammo
        ? "Смена магазина"
        : "ЛКМ   Удар рукоятью";
  if (t > g.noteEnd) $("note").textContent = "";
  if (t > g.saved) $("save").textContent = "";
  const cold = !w.travel && s.floor === 1 && p.z > 0;
  css("ice", cold ? 0.38 + 0.24 * sin(t * 1.9) : 0);
  const steam = (t % 2.58) / 2.58;
  css("breath", cold ? 0.55 * sin(steam * Math.PI) ** 3 : 0);
  $("breath").style.transform =
    "translateY(" + -steam * 61 + "%) scale(" + (steam + 1) + ")";
  const hit = 1 - T.MathUtils.smoothstep(t - g.hitTime, 0.055, 0.41);
  if (hit > 0 || t - g.hitTime < 0.5)
    $("blood").style.setProperty("--hit", hit.toFixed(3));
  css(
    "blood",
    max(hit * 0.92, g.throb * 0.44 + (s.hp < 35 ? 0.31 + 0.1 * sin(t * 5) : 0)),
  );
  mix(t, cold, false, 0, true);
  const beat = (interval) =>
    Math.floor(t / interval) !== Math.floor((t - g.delta) / interval);
  if (cold && beat(4.6)) fx("breath");
  if (s.hp < 42 && beat(0.9)) fx("heart");
  if (s.floor === 1 && p.z < 3 && !s.power && !w.travel && beat(2.35))
    fx("sir");
}
function end(kind) {
  silence();
  clearKeys();
  $("blood").style.setProperty("--hit", "0");
  g.film = film(g, kind);
  g.age = 0;
  $("hud").className = "movie";
  css("blood", 0);
  css("ice", 0);
  css("breath", 0);
}
function finish() {
  css("blood", 0);
  camera.fov = 72;
  camera.updateProjectionMatrix();
  const { kind, scene } = g.film;
  if (g.world.actor) g.world.actor.root.visible = false;
  g.s.lamps = 0;
  g.left = 100;
  $("eyebrow").textContent = "Последний сигнал   /   Финал";
  $("panel h1").innerHTML = {
    saved: "Чистое<br>небо",
    alone: "Один<br>на борту",
    city: "Курс на<br>город",
  }[kind];
  $("panel h2").textContent = "Уничтожено смол   /   " + g.s.kills;
  $("play").textContent = "С последней точки";
  g.title = true;
  $("lastChance").replaceChildren();
  g.film = null;
  scene.visible = false;
  g.world.scene.add(scene);
  menu();
}
function simulation(dt) {
  const gettingUp = rising();
  g.delta = dt;
  g.t += dt;
  g.age += dt;
  if (g.film) {
    dialogue(dt);
    css("black", g.film.tick(g.age, dt));
    if (g.age >= g.film.runtime) finish();
    return;
  }
  if (g.death) {
    fallView(dt);
    return;
  }
  g.fade = max(0, g.fade - dt * 1.83);
  css(
    "black",
    Math.max(
      g.fade,
      g.blink > g.t ? 1 : 0,
      g.s.phase === "fail" ? Math.max(0, 0.92 - g.age * 1.33) : 0,
    ),
  );
  if (g.world.travel) {
    transit(dt);
    eye(dt);
    g.world.lights(camera, g.t, g.world.stair ? g : { flash: false }, null);
  } else {
    const before = g.p.step;
    const effort =
      g.s.phase === "rescue" && !g.alternate && !secondary ? g.hold : 0;
    g.lifting = beamLift(effort);
    g.bracing = T.MathUtils.damp(
      g.bracing || 0,
      T.MathUtils.smoothstep(effort, 0, 0.18) *
        (1 - T.MathUtils.smoothstep(effort, 0.81, 0.97)),
      18,
      dt,
    );
    dressing(g, dt);
    if (g.grab) struggle(g, dt);
    else view(g);
    if (g.death) return;
    if (
      !gettingUp &&
      !g.grab &&
      !g.heal &&
      !g.focus &&
      g.s.phase !== "sprint" &&
      (g.hold < 0.05 || g.s.phase === "reset")
    )
      move(
        g.world,
        g.p,
        keys,
        dt,
        (id) => jumpSound(g, id),
        (info, delta) => walk(g, info, delta),
      );
    g.walkSpeed = (g.p.step - before) / 6.4 / dt;
    const ground = g.p.y <= (obstacle(g.world, g.p.x, g.p.z)?.top || 0) + 0.01;
    g.bob = T.MathUtils.damp(
      g.bob,
      ground ? min(1, g.walkSpeed / 3.5) : 0,
      10,
      dt,
    );
    g.gait += dt * min(9.4, g.walkSpeed * 2.52);
    eye(dt);
    g.world.tick(g, dt);
    if (g.testing && g.testFatalAt && g.t >= g.testFatalAt) {
      g.testFatalAt = 0;
      const god = g.god;
      g.god = false;
      try {
        g.hurt({ x: g.p.x + 1.5, z: g.p.z - 1, damage: 160 });
      } finally {
        g.god = god;
      }
      if (g.death) return;
    }
    fight(dt);
    if (g.death) return;
    if (!g.grab) {
      partner(g, dt);
      if (g.death) return;
      if (!g.grab) {
        story(g, dt);
        objective(dt);
      }
    } else {
      if (g.grab.alice) pursuit(g, dt);
      g.world.lights(camera, g.t, g, null);
      g.world.spot.intensity *= 0.145;
    }
  }
  if (!g.world.travel) crowd(g);
  hud();
  dialogue(dt);
}
let startTime = 0;
function frame(now) {
  const elapsed = Math.max(1, now - prev);
  prev = now;
  spatial(g, paused || g.title || g.world.travel || g.death);
  if (paused && !g.title) {
    requestAnimationFrame(frame);
    return;
  }
  if (g.title) {
    if (now - startTime < 40) {
      requestAnimationFrame(frame);
      return;
    }
    startTime = now;
    g.world.tick(g, 0.04);
    g.t += 0.04;
    camera.position.set(5.7 + sin(g.t * 0.15) * 1.45, 1.65, 24.1);
    camera.lookAt(-5.6, 3.34, -1);
    camera.fov = 53;
    camera.updateProjectionMatrix();
    g.world.lights(camera, g.t, { flash: false }, null);
  } else {
    let remaining = Math.min(0.11, elapsed * 0.001);
    while (remaining > 0.00001 && !paused) {
      const dt = min(0.02, remaining);
      simulation(dt);
      remaining -= dt;
    }
    if (!g.film && elapsed < 135) {
      avg += 0.043 * (elapsed - avg);
      if (++rate > 160) {
        let next = quality;
        if (avg > 26) next = max(0.63, quality - 0.14);
        if (avg < 18) next = min(1, quality + 0.065);
        if (next !== quality) {
          quality = next;
          resize();
        }
        rate = 0;
      }
    }
  }
  if (!g.film) g.world.shadowFrame?.(camera, g.t, !g.title && g.flash);
  renderer.render(g.film?.scene || g.world.scene, camera);
  stats(now, renderer);
  if (!paused) drawHands(renderer, g);
  requestAnimationFrame(frame);
}
function clearKeys() {
  if (g.film) g.film.reaching = false;
  keys.clear();
  g.p.jump = false;
  if (g.grab) g.grab.pressed = false;
  mouse = false;
  drag = false;
  right = false;
  g.fire = false;
  down = secondary = false;
  tap = 0;
}
const mode = $("difficulty");
let choice = "tense";
try {
  const v = localStorage.getItem("polar.difficulty");
  if (Object.hasOwn(modes, v)) choice = v;
} catch {}
mode.value = choice;
function applyDifficulty() {
  g.mode = modes[mode.value];
  $("difficultyHint").textContent =
    "Урон " +
    Math.round(g.mode.damage * 100) +
    "%  ·  Для побега " +
    g.mode.escape +
    " " +
    (g.mode.escape === 4 ? "нажатия" : "нажатий") +
    " E";
}
applyDifficulty();
mode.onchange = () => {
  applyDifficulty();
  try {
    localStorage.setItem("polar.difficulty", mode.value);
  } catch {}
};
const theme = $("theme");
const requested = new URLSearchParams(location.search).get("menu");
let pref;
try {
  pref = localStorage.getItem("polar.menu.11");
} catch {}
theme.value = [requested, pref, "snow"].find((t) =>
  ["radio", "snow", "cctv"].includes(t),
);
$("menu").dataset.style = theme.value;
theme.onchange = () => {
  $("menu").dataset.style = theme.value;
  try {
    localStorage.setItem("polar.menu.11", theme.value);
  } catch {}
};
function menu() {
  $("menu").classList.toggle("paused", !g.title);

  paused = true;
  clearKeys();
  pauseVoice();
  hush();
  mix(0, false, false, 0, false);
  document.exitPointerLock?.();
  $("menu").hidden = false;
  $("hud").hidden = true;
  css("black", 0);
  $("new").hidden = !checkpoint;
  $("settings").hidden = true;
  $("items").hidden = false;
  if (!g.title) {
    $("play").textContent = "Продолжить";
    $("eyebrow").textContent = "Пауза   /   Последний сигнал";
  }
}
function lock() {
  try {
    canvas.requestPointerLock?.()?.catch(() => {});
  } catch {}
}
function play(fresh) {
  lock();
  initSound();
  startAtmosphere();
  prepare();
  start();
  // Soundscape is mixed by the station audio bus.
  volume();
  if (g.title || fresh) {
    g.god = g.testing = false;
    if (g.title && $("eyebrow").textContent.includes("Финал")) {
      g.world.dispose();
      g.world = null;
    }
    restore(fresh || !checkpoint);
    $("hud").className = "";
    $("panel h1").innerHTML = "Последний <br>сигнал";
    $("panel h2").textContent = "Последняя выжившая";
  } else if (g.speaker) resumeVoice();
  $("menu").hidden = true;
  $("hud").hidden = !!g.death;
  g.title = paused = false;
  prev = performance.now();
}
$("play").onclick = () => play(false);
$("new").onclick = () => play(true);
$("opts").onclick = () => {
  $("settings").hidden = false;
  $("items").hidden = true;
};
$("back").onclick = () => {
  $("settings").hidden = true;
  $("items").hidden = false;
};
for (const key of ["volume", "sensitivity"]) {
  const input = $(key);
  input.value = key === "volume" && settings.muted ? 0 : settings[key];
  input.previousElementSibling.value = input.value + "%";
  input.oninput = () => {
    settings[key] = Number(input.value);
    if (key === "volume") settings.muted = !settings.volume;
    input.previousElementSibling.value = input.value + "%";
    save();
    volume();
  };
}
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && !paused) menu();
});
window.addEventListener("blur", () => {
  if (!paused) menu();
});
window.addEventListener("keydown", (e) => {
  if (e.code === "Escape" && !e.repeat && !paused) {
    menu();
    return;
  }
  if (g.film && !paused && e.code === "KeyE") {
    g.film.reaching = true;
    return;
  }
  if (paused || g.death || g.film) return;
  if (e.code === "Tab" || e.code === "Space") e.preventDefault();
  if (e.repeat) return;
  if (rising()) {
    if (directions.has(e.code)) keys.add(e.code);
    return;
  }
  if (g.grab) {
    if (e.code === "KeyE" && !g.grab.pressed) {
      g.grab.pressed = true;
      resist(g);
    }
    return;
  }
  if (g.heal) return;
  keys.add(e.code);
  if (e.code === "KeyV") g.strikeKey = true;
  if (e.code === "KeyR") g.reloadKey = true;
  if (e.code === "Space") g.p.jump = true;
  if (e.code === "KeyE") {
    tap = 0.17;
    down = true;
  }
  if (e.code === "KeyX") secondary = true;
  if (e.code === "KeyF") {
    g.flash = !g.flash;
    fx(g.flash ? "switchOn" : "switchOff");
  }
  if (e.code === "KeyQ" && !e.repeat) beginDressing(g);
});
window.addEventListener("keyup", (e) => {
  if (g.film && e.code === "KeyE") g.film.reaching = false;
  keys.delete(e.code);
  if (e.code === "KeyE") {
    down = false;
    if (g.grab) g.grab.pressed = false;
    g.needRelease = false;
  }
  if (e.code === "KeyX") secondary = false;
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("mousedown", (e) => {
  if (paused || g.death || g.film || g.grab || g.heal) return;
  if (!document.pointerLockElement) {
    lock();
    drag = true;
  }
  if (rising()) return;
  if (e.button === 0) {
    if (!g.s.mag && g.s.phase !== "wake") {
      if (!g.s.ammo) g.strikeKey = true;
      else if (!g.reload) g.reloadKey = true;
      return;
    }
    mouse = true;
    g.fire = true;
  }
  if (e.button === 2) right = true;
});
window.addEventListener("mouseup", (e) => {
  if (e.button === 0) {
    mouse = false;
    if (!g.s.ammo) g.fire = false;
  }
  if (e.button === 2) right = false;
  drag = false;
});
window.addEventListener("mousemove", (e) => {
  if (
    paused ||
    g.death ||
    g.film ||
    g.focus ||
    g.grab ||
    (!document.pointerLockElement && !drag)
  )
    return;
  const k = ((0.00246 * settings.sensitivity) / 100) * (1 - 0.22 * g.zoom);
  if (rising()) {
    const lifted = T.MathUtils.smoothstep(g.age, 0, riseSeconds);
    const sensitivity = k * (0.24 + 0.76 * lifted);
    g.p.yaw -= e.movementX * sensitivity;
    g.p.pitch = T.MathUtils.clamp(
      g.p.pitch - e.movementY * sensitivity,
      -0.39 - lifted,
      0.42 + lifted,
    );
    return;
  }
  if (
    g.s.phase === "wake" &&
    g.p.z < 0.74 &&
    Math.hypot(e.movementX, e.movementY) > 2
  )
    g.seen.add("lookedDown");
  g.lastLook = g.t;
  g.sweep = min(
    1,
    (g.sweep || 0) + Math.hypot(e.movementX, e.movementY) * k * 0.96,
  );
  g.sway = max(-1, min(1, (g.sway || 0) + e.movementX * k * 2.1));
  g.p.yaw -= e.movementX * k;
  g.p.pitch = max(-1.39, min(1.42, g.p.pitch - e.movementY * k));
});
const stats = review(g, {
  silence,
  menu,
  resume: () => play(false),
  save: () => saveGame(true),
  back() {
    g.testing = false;
    g.god = false;
    g.title = false;
    $("lastChance").replaceChildren();
    g.film = null;
    $("hud").className = "";
    restore(!checkpoint);
    play(false);
  },
  test(s, p, god) {
    silence();
    clearKeys();
    $("lastChance").replaceChildren();
    g.film = null;
    g.title = false;
    g.testing = true;
    g.god = god;
    g.seen = new Set();
    $("hud").className = "";
    g.world.dispose();
    g.world = null;
    Object.assign(g, {
      death: 0,
      age: 0,
      flash: true,
      fade: 0.25,
      shake: 0,
      throb: 0,
      shield: 0,
      cd: 0,
      bright: 0,
      zoom: 0,
      left: 0,
      blink: 0,
      kick: 0,
      reload: 0,
    });
    place(s, p);
    g.note("");
    advance(s.phase);
    play(false);
  },
});
place(g.s, g.p);
if (checkpoint) $("play").textContent = "Продолжить";
menu();
if (import.meta.env.DEV)
  window.survivor = {
    g,
    mission,
    step: simulation,
    place,
    restore,
    get save() {
      return checkpoint;
    },
    advance,
    keys,
    play,
    interact,
  };
requestAnimationFrame(frame);
// Tile a single monochrome noise texture. No audio and no per-frame canvas readback.
{
  const noise = document.createElement("canvas");
  noise.width = noise.height = 144;
  const ctx = noise.getContext("2d"),
    pixels = ctx.createImageData(144, 144);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const v = Math.random() * 200;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const grain = document.createElement("div");
  grain.id = "grain";
  grain.style.backgroundImage = "url(" + noise.toDataURL() + ")";
  canvas.after(grain);
}
