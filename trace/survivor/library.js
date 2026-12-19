import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const urls = import.meta.glob(["./models/*.glb", "!./models/polar-view.glb"], {
  query: "?url",
  import: "default",
  eager: true,
});
const cache = new Map(),
  loader = new GLTFLoader();
export function asset(name) {
  if (!cache.has(name))
    cache.set(
      name,
      loader.loadAsync(urls["./models/" + name + ".glb"]).then((f) => f.scene),
    );
  return cache.get(name);
}
export function furnish(parent, name, x, y, z, width, yaw = 0) {
  const pivot = new T.Group();
  pivot.position.set(x, y, z);
  pivot.rotation.y = yaw;
  parent.add(pivot);
  asset(name).then((source) => {
    const g = source.clone(),
      b = new T.Box3().setFromObject(g),
      s = width / (b.max.x - b.min.x);
    g.position
      .set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2)
      .multiplyScalar(s);
    g.scale.setScalar(s);
    g.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.metalness *= 0.18;
        o.material.roughness = 0.72;
        o.material.color.multiplyScalar(0.67);
        o.receiveShadow = true;
      }
    });
    pivot.add(g);
  });
}
