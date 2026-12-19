import * as T from "three";
import concrete from "./surfaces/concrete.webp?url";
import diamond from "./surfaces/diamond.webp?url";
import snow from "./surfaces/snow.webp?url";

// Neutral albedo modulation. No extra shader pass or computed normal maps.
export function surface(url, w, d, scale, r, g, b) {
  const map = new T.TextureLoader().load(url);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(w / scale, d / scale);
  map.anisotropy = 4;
  const mat = new T.MeshPhongMaterial({
    map,
    shininess: 14,
    specular: 0x15191b,
  });
  mat.color.setRGB(r, g, b);
  return mat;
}
export function archiveFloor(a, tram) {
  for (const [z, d] of [
    [-7.8, 18.35],
    [-22, 10.05],
    [-35, 6],
    [-43, 10],
  ]) {
    a.tile(
      a.root,
      0,
      -0.009,
      z,
      29.8,
      d,
      surface(concrete, 29.8, d, 4.6, 0.24, 0.31, 0.39),
    );
  }
  a.tile(
    tram,
    0,
    0.022,
    0,
    2.25,
    4.99,
    surface(diamond, 2.25, 4.99, 1.8, 0.66, 0.89, 1.48),
  );
}
export function snowCover(a) {
  a.tile(
    a.root,
    0,
    -0.011,
    0,
    160,
    160,
    surface(snow, 160, 160, 6.6, 0.57, 0.71, 0.86),
  );
}
