import { studio } from "../art.js";
import { kit, architecture } from "./deckKit.js";
import { quarters } from "./deckHome.js";
import { machinery } from "./deckPower.js";
import { research } from "./deckBio.js";
import { deep } from "./deckDeep.js";

// Each room faces into the central spine. Room coordinates are in metres:
// entrance at (0,10), far wall at z=-2.8, cross passage at z=7.3.
const plans = {
  2: [
    "Жилой модуль",
    0xe69045,
    0x314553,
    0x957562,
    quarters,
    [
      ["mess", "Столовая", "Прослушать диктофон", 1.04, 0.4],
      ["bunk", "Каюта Антона", "Осмотреть журавлика и фото", 1.21, 0.2],
      ["office", "Кабинет Марка", "Открыть терминал", 1.39, 0.15],
      ["ward", "Медблок", "Осмотреть чёрный кейс", 1.12, 0.3],
    ],
  ],
  "-1": [
    "Энергоблок",
    0xfd6729,
    0x182736,
    0x44515a,
    machinery,
    [
      ["turbine", "Генераторная", "Пульт генератора", 1.18, 0.5],
      ["store", "Склад", "Проверить радиомаяк", 1.28, 0.34],
      ["pipes", "Вентиляция", "Проверить клапан", 1.35, 0.47],
      ["pump", "Насосная", "Осмотреть слизь", 0.43, 0.45],
    ],
  ],
  "-2": [
    "Биолаборатория",
    0x49dfd1,
    0x1d394f,
    0xa2b9bc,
    research,
    [
      ["lablog", "Лаборатория", "Включить видеодневник", 1.36, 0.17],
      ["cryo", "Криохранилище", "Осмотреть образцы", 1.39, 0.3],
      ["mirror", "Камера наблюдения", "Осмотреть камеру", 1.47, 0.63],
      ["shelter", "Изолятор", "Переговорное устройство", 1.41, 0.33],
    ],
  ],
  "-3": [
    "Ледяная шахта",
    0xf3b74f,
    0x183448,
    0x356377,
    deep,
    [
      ["drill", "Буровая", "Включить рацию", 1.24, 0.61],
      ["cavern", "Ледяная пещера", "Осмотреть организм", 1.33, 0.62],
      ["recorder", "Грузовая клеть", "Включить самописец", 1.12, 0.66],
      ["winch", "Подъёмник", "Пульт подъёмника", 1.24, 1.07],
    ],
  ],
};
export function deck(scene, floor) {
  const [name, stripe, base, panels, decorate, items] = plans[floor];
  const a = studio(scene);
  const targets = {};
  const height = floor === -3 ? 6.8 : floor === -1 ? 5.6 : 4.65;
  Object.assign(a, { scene, floor, name, stripe, base, panels, height });
  kit(a);
  const rooms = items.map(([id, title, label, y, offset], i) => {
    const side =
      (i === 0 || i === 3 ? -1 : 1) * (floor === -1 || floor === -3 ? -1 : 1);
    const z = i < 2 ? -5.5 : -20.5;
    const group = a.group(a.root, 13 * side, 0, z, (-side * Math.PI) / 2);
    targets[id] = { x: (13 - offset) * side, y, z, label };
    const block = (x, v, w, d) => {
      a.wall(side * (13 - v), z + side * x, d, w);
      a.shadow(group, x, v, w * 1.36, d * 1.36);
    };
    return { group, side, z, block, id, title, i };
  });
  targets.lift = { x: -1.75, y: 1.44, z: 1.7, label: "Лифт" };
  targets.stairs = { x: 1.75, y: 1.44, z: 1.7, label: "Лестница" };
  architecture(a, rooms);
  for (const r of rooms) decorate(a, r);
  a.bake(a.root);
  return {
    emitters: a.emitters,
    tables: a.tables,
    walls: a.walls,
    targets,
    spawn: { x: 0, z: 0, yaw: 0 },
    room(x, z) {
      return (
        rooms.find((r) => x * r.side > 3 && Math.abs(z - r.z) <= 7.5)?.title ||
        name
      );
    },
    update(t, dt, s) {
      for (const tick of a.ticks)
        tick(t, dt, s?.done || [], s?.observer, s?.progress);
    },
  };
}
