import { grip } from "./grip.js";
import * as T from "three";
import { studio } from "../art.js";
export { film } from "./ending.js";

export function optics() {
  const scene = new T.Scene(),
    a = studio(scene);
  const cam = new T.PerspectiveCamera(36, 1, 0.009, 4);
  scene.add(new T.HemisphereLight(0xcce7ff, 0xd4a08c, 1.32));
  const key = new T.DirectionalLight(0xfff0da, 2.1);
  key.position.set(-2, 3, 2);
  scene.add(key);
  const rim = new T.DirectionalLight(0xa6d7ff, 2.35);
  rim.position.set(1, 2, -3);
  scene.add(rim);
  let pose;
  grip(scene).then((fn) => (pose = fn));
  const spark = new T.Sprite(
    new T.SpriteMaterial({
      map: a.glow(0xffffff).map,
      transparent: true,
      depthWrite: false,
      color: 0xffc58a,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(spark);
  return (renderer, game) => {
    const { s } = game;
    const drop = game.collapse?.lower ?? 0;
    if (
      s.phase === "wake" ||
      drop >= 1 ||
      (game.film && !game.film.draw) ||
      game.title ||
      game.world.travel
    )
      return;
    // Drop the complete first-person layer together, including any item
    // being held. A broken grip must not bring the pistol back up.
    cam.position.y = 0.26 * drop;
    cam.rotation.set(0.19 * drop, 0, (game.collapse?.roll ?? 0) * drop);
    cam.aspect = game.camera.aspect;
    cam.updateProjectionMatrix();
    if (!pose) return;
    pose(game, spark);
    key.intensity = 1.86 + game.kick * 3.4;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, cam);
    renderer.autoClear = true;
  };
}
// A short-lived arc and a pooled burst of embers. All positions are in world space.
export function discharge(scene) {
  const token = new T.Mesh(
    new T.CylinderGeometry(0.011, 0.007, 1, 5),
    new T.MeshBasicMaterial({
      color: 0xffd8ab,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const up = new T.Vector3(0, 1, 0),
    from = new T.Vector3(),
    to = new T.Vector3(),
    dir = new T.Vector3();
  const points = new T.BufferGeometry(),
    positions = new Float32Array(3 * 17),
    velocity = new Float32Array(positions.length);
  const field = new T.BufferAttribute(positions, 3);
  points.setAttribute("position", field);
  const sparks = new T.Points(
    points,
    new T.PointsMaterial({
      size: 0.056,
      color: 0xffb169,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(token, sparks);
  token.visible = sparks.visible = false;
  sparks.frustumCulled = false;
  let clock = 0;
  function fire(cam, zoom, distance, ray) {
    from.set(0.153 - 0.078 * zoom, -0.192, -0.52).applyMatrix4(cam.matrixWorld);
    dir.copy(ray);
    to.copy(cam.position).addScaledVector(
      dir,
      Math.max(0.15, distance - 0.038),
    );
    token.position.lerpVectors(from, to, 0.5);
    dir.subVectors(to, from);
    token.scale.y = dir.length();
    token.quaternion.setFromUnitVectors(up, dir.normalize());
    for (let i = 0; i < positions.length; i++) {
      velocity[i] = (Math.random() - 0.5) * 3 + (i % 3 === 1 ? 1.11 : 0);
      positions[i] = to.getComponent(i % 3);
    }
    clock = 0.226;
    token.visible = false;
    sparks.visible = distance < 30;
  }
  function tick(dt) {
    if (clock <= 0) return;
    clock -= dt;
    if (clock < 0.17) token.visible = false;
    token.material.opacity = Math.max(0, (clock - 0.17) * 14);
    sparks.material.opacity = Math.max(0, clock * 4);
    if (clock <= 0) sparks.visible = false;
    for (let i = 0; i < positions.length; i++) {
      if (i % 3 === 1) velocity[i] -= dt * 6;
      positions[i] += velocity[i] * dt;
    }
    field.needsUpdate = true;
  }
  return { fire, tick };
}
