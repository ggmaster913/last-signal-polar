import { wave } from "./survival.js";
import { memory } from "./partner.js";
import { captive, sidearm } from "./stage.js";
import { dist } from "./nav.js";
export const initial = () => ({
  floor: 1,
  phase: "wake",
  completed: [],
  taken: [],
  opened: [],
  slid: false,
  raised: false,
  hp: 100,
  ammo: 0,
  kits: 0,
  friend: false,
  power: false,
  lamps: 0,
  brain: memory(),
  kills: 0,
});
// location, instruction, action, seconds, next beat, alternate
const beats = {
  wake: ["sidearm", "Войди на станцию", "Поднять пистолет", 0.55, "radio"],
  radio: ["radio", "Найди рацию в правом крыле", "Вызвать помощь", 1, "down"],
  down: ["stairs", "Спустись в энергоблок", "На уровень −1", 0.34, "store"],
  store: [
    "store",
    "Склад   /   Забери перемычку",
    "Забрать перемычку",
    0.55,
    "pump",
  ],
  pump: ["pump", "Узел 1   /   Насосная", "Поднять давление", 2, "pipes"],
  pipes: [
    "pipes",
    "Узел 2   /   Вентиляция",
    "Открыть клапан",
    1.64,
    "turbine",
  ],
  turbine: [
    "turbine",
    "Узел 3   /   Генераторная",
    "Синхронизировать",
    0,
    "fail",
  ],
  fail: [
    "pump",
    "Сбой   /   Вернись к насосу",
    "Установить перемычку",
    1.9,
    "mine",
  ],
  mine: [
    "lift",
    "Контур замёрз   /   Спустись в шахту",
    "Спуститься на −4",
    0.66,
    "barricade",
  ],
  barricade: [
    "barricade",
    "Галерея   /   Подойди к правому торцу шкафа",
    "Толкать шкаф влево",
    2.1,
    "handle",
  ],
  handle: [
    "handle",
    "Мастерская   /   Сними стопор рельса",
    "Освободить платформу",
    0.92,
    "bridge",
  ],
  bridge: [
    "bridge",
    "Привод справа   /   Подними настил",
    "Поднять платформу",
    2.1,
    "crank",
  ],
  crank: [
    "crank",
    "Инструментальная   /   Найди рукоятку",
    "Снять рукоятку",
    0.67,
    "bleed",
  ],
  bleed: [
    "bleed",
    "Пролезь под балкой   /   Слей воду",
    "Повернуть вентиль",
    1.83,
    "lower",
  ],
  lower: [
    "lift",
    "Резервная линия   /   Доберись до шахты",
    "Сервисный лифт на −3",
    0.68,
    "drill",
  ],
  drill: [
    "drill",
    "Ледяная шахта   /   Пробей лёд в магистрали",
    "Запустить бур",
    1.6,
    "drain",
  ],
  drain: [
    "winch",
    "Подними замёрзший затвор",
    "Запустить лебёдку",
    1.8,
    "core",
  ],
  core: ["cavern", "Грот   /   Стреляй в пульсирующий нарост", null, 0, "haul"],
  haul: [
    "recorder",
    "Отправь хладагент в насосную",
    "Открыть подачу",
    1.7,
    "upMine",
  ],
  upMine: [
    "lift",
    "Вернись к клапану энергоблока",
    "На уровень −1",
    0.5,
    "reset",
  ],
  reset: [
    "pipes",
    "Сброс давления   /   Вентиляция",
    "Зафиксировать клапан",
    1.65,
    "start",
  ],
  start: ["turbine", "Запусти генератор", "Дать питание", 2.3, "cry"],
  cry: ["lift", "Крик внизу   /   Биолаборатория", "Лифт на −2", 0.44, "lab"],
  lab: ["lablog", "Сними блокировку изолятора", "Открыть отсек", 1.1, "rescue"],
  rescue: [
    "beam",
    "В изоляторе кто-то жив",
    "Поднять балку",
    2.54,
    "arm",
    "Оставить её",
  ],
  arm: ["alice", "Помоги Алисе встать", "Подставить плечо", 0.94, "escape"],
  escape: [
    "mirror",
    "Сними карантин   /   Наблюдение",
    "Отключить блокировку",
    1.54,
    "leave",
  ],
  leave: ["lift", "Поднимись к аварийной антенне", "Лифт на +2", 0.48, "ward"],
  ward: [
    "ward",
    "Медблок   /   Найди допуск",
    "Взять пропуск врача",
    0.92,
    "office",
  ],
  office: [
    "office",
    "Кабинет   /   Подключи антенну",
    "Подать сигнал на антенну",
    1.7,
    "return",
  ],
  return: ["lift", "Вернись в радиорубку", "Лифт на +1", 0.44, "call"],
  call: ["radio", "Вызови эвакуацию", "Передать координаты", 2.1, "lamp1"],
  lamp1: [
    "near",
    "Зажги огни площадки   /   1",
    "Включить ближний огонь",
    0.85,
    "lamp2",
  ],
  lamp2: [
    "far",
    "Зажги огни площадки   /   2",
    "Включить дальний огонь",
    0.85,
    "pad",
  ],
  pad: ["h", "Удерживай площадку"],
  reveal: ["h", "Вертолёт на земле", "Подать знак пилоту", 0.55, "sprint"],
  sprint: ["h", "Алиса…"],
  choose: [
    "alice",
    "Реши, кто полетит",
    "Взять Алису",
    0.75,
    "end",
    "Закрыть перед ней дверь",
  ],
  boss: ["h", "Останови тварь"],
  board: ["h", "Улетай", "На борт", 0.55, "end"],
};
export const nextFloor = {
  mine: -4,
  lower: -3,
  upMine: -1,
  down: -1,
  cry: -2,
  leave: 2,
  return: 1,
};
export function mission(g) {
  const { s, world: w, p } = g;
  const [id, text, label, duration, next, alt] = beats[s.phase];
  const positions = {
    sidearm,
    beam: { ...captive, y: 0.73 },
    cavern: { x: -12.25, y: 2.22, z: -5.5 },
    alice: { ...g.ally, y: 1.45 },
    near: { x: 3.64, z: 8.44, y: 1.44 },
    far: { x: 3.64, z: 15.36, y: 1.44 },
    h: { x: 6, z: 12, y: 1.35 },
  };
  const q = positions[id] || w.targets[id];
  return {
    id,
    text:
      id === "sidearm" && p.z < 2
        ? "Шлюз  /  Осмотри пол"
        : id === "cavern"
          ? text + "  " + (s.wounds || 0) + "/5"
          : text,
    label,
    duration,
    next,
    alt,
    q,
    d: dist(p, q),
  };
}
export function interact(g, m, other) {
  const { s, p } = g,
    phase = s.phase;
  s.completed ??= [];
  if (!s.completed.includes(phase)) s.completed.push(phase);
  if (phase === "wake") {
    s.ammo = 14;
    s.mag = 7;
    g.once("drawers", "max", "drawers");
    g.note("ЛКМ  огонь  ·  ПКМ  прицел  ·  R  сменить магазин  ·  E  обыск");
  }
  if (phase === "barricade") {
    s.slid = true;
    g.shake = 0.18;
  }
  if (phase === "bridge") {
    s.raised = true;
    g.shake = 0.28;
    g.say("max", "pull");
  }
  if (phase === "crank") g.say("max", "crawl");
  if (phase === "fail") g.say("max", "mine");
  if (phase === "drill") {
    g.say("max", "noise");
    g.shake = 0.46;
    g.fx("land");
  }
  if (phase === "radio") {
    g.say("max", "radio");
    g.note("Фонарь  F    ·    Целься в голову. Береги патроны.", 4.5);
  }
  if (phase in nextFloor) {
    g.travel(nextFloor[phase], m.next);
    return;
  }
  if (phase === "turbine") {
    g.say("max", "dark");
    g.fx("snarl");
    g.shake = 0.45;
  }
  if (phase === "start") {
    s.power = true;
    g.say("max", "spark");
    g.say("alice", "scream");
  }
  if (phase === "rescue") {
    if (other) {
      s.abandoned = true;
      s.pursuit = 0;
      g.lifting = 0;
      g.say("max", "alone");
      g.say("alice", "leave");
      g.say("alice", "rage");
      g.advance("escape");
      return;
    }
    g.say("alice", "foot");
  }
  if (phase === "arm") {
    s.friend = true;
    g.ally.rise = 0;
    g.say("max", "lift");
    g.say("alice", "follow");
  }
  if (phase === "escape") g.say("alarm", "gate");
  if (phase === "ward") {
    g.note(
      s.friend
        ? "Сканер   /   Два силуэта. Один пульс."
        : "Сканер   /   Один пульс.",
    );
    if (s.friend) g.say("alice", "relay");
  }
  if (phase === "call") {
    g.say("max", "help");
    g.say("pilot", "incoming");
    g.say("max", "lamps");
  }
  if (phase === "lamp1") {
    s.lamps = 1;
    g.note("Обыщи шкафы по краям площадки перед посадкой.", 4);
  }
  if (phase === "lamp2") {
    s.lamps = 2;
    g.say("pilot", "hold");
  }
  if (phase === "choose") {
    if (!other) {
      g.end("city");
      return;
    }
    g.say("alice", "turned");
    g.advance("boss");
    return;
  }
  if (phase === "board") {
    g.end(s.friend ? "saved" : "alone");
    return;
  }
  g.advance(m.next);
  if (phase === "wake") g.draw = 1;
}
export function story(g, dt) {
  const { s, p } = g,
    f = s.phase;
  if (f === "wake" && g.age > 1.4) g.once("wake", "max", "wake");
  if (f === "wake" && p.z < 28) g.once("base", "max", "base");
  if (f === "radio" && p.z < 4) g.once("alarm", "alarm", "alert");
  if (f === "lab" && p.z < -3) g.once("warn", "max", "warning");
  if (f === "rescue" && dist(p, captive) < 8)
    g.once("trapped", "alice", "trapped");
  if (f === "escape" && s.friend && p.x > 1) g.once("glass", "alice", "lab");
  if (f === "office" && s.friend && p.x > 0) g.once("hurry", "alice", "hurry");
  if (f === "pad") {
    g.left = Math.max(0, g.left - dt);
    if (!s.friend && g.left <= 5.2) {
      // Break out of the airlock while the helicopter is still hovering.
      g.say("max", "back");
      g.say("alice", "found");
      g.advance("boss");
      return;
    }
    if (g.left > 7 && !g.mobs.some((m) => !m.repelled && m.hp > 0 && m.z > 0))
      g.left = 7;
    if (
      !g.left &&
      !g.mobs.some((m) => m.hp > 0 && dist(m, { x: 6, z: 12 }) < 6.2)
    ) {
      // The rotor wash keeps distant creatures outside the boarding zone.
      for (const m of g.mobs) {
        m.awake = false;
        m.callAt = 0;
        m.wind = 0;
        m.spit = null;
        m.repelled = true;
      }
      for (const o of g.world.globs || []) o.visible = false;
      g.say("pilot", "run");
      g.advance("reveal");
    }
  }
  if (
    f === "sprint" &&
    g.age > 1.6 &&
    (dist(g.ally, { x: 5.97, z: 11.84 }) < 0.24 || g.age > 4)
  ) {
    g.say("max", "stop");
    g.say("alice", "pleading");
    g.advance("choose");
  }
  if (f === "boss") {
    const queen = g.mobs.find((m) => m.elite);
    if (queen && queen.hp <= 12 && !s.wave1) {
      s.wave1 = true;
      wave(g, 1);
    }
    if (queen && queen.hp <= 6 && !s.wave2) {
      s.wave2 = true;
      wave(g, 2);
    }
    if (!s.friend && g.left > 0) {
      const alive = g.mobs.some((m) => !m.repelled && m.hp > 0);
      g.left = Math.max(alive ? 2.45 : 0, g.left - dt);
    }
  }
  if (
    f === "boss" &&
    g.left <= 0 &&
    !g.mobs.some((m) => !m.repelled && (m.hp > 0 || m.dead < 1))
  ) {
    g.say("max", "final");
    g.advance("board");
  }
}
