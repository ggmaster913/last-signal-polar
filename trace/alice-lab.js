import { memory, think } from "./survivor/partner.js";
import { lines } from "./survivor/lines.js";

const get = (id) => document.getElementById(id);
const presets = [
  ["Затишье", "Следовать за Максом", {}],
  ["Ранение", "Предложить аптечку", { hp: 32 }],
  ["Мало патронов", "Предложить патроны", { ammo: 2 }],
  ["Нападение", "Оглушить вспышкой", { r: 2 }],
  ["Точная серия", "Отметить меткость", { hits: 8, chain: 8, won: 1 }],
  [
    "Тяжёлый бой",
    "Подбодрить",
    { hp: 64, hits: 3, chain: 1, injury: 36, won: 1 },
  ],
  ["Плевок", "Предупредить о плевке", { r: 6, spit: 1 }],
  ["Пустой магазин", "Предложить отступить", { r: 5, ammo: 0 }],
  ["Перезарядка", "Прикрыть перезарядку", { r: 6, reload: 1 }],
  ["Удар", "Отреагировать на удар", { r: 5, shove: 1 }],
  ["Отстала", "Попросить подождать", { d: 8 }],
  ["На мушке", "Попросить убрать оружие", { aim: 1 }],
];
const params = [
  ["hp", "Здоровье Макса", 100, 100],
  ["ammo", "Всего патронов", 24, 24],
  ["r", "До смолы", 11, 11],
  ["d", "До Алисы", 2, 12],
  ["hits", "Попаданий за 8 выстрелов", 0, 8],
  ["chain", "Попаданий подряд", 0, 8],
  ["injury", "Полученный урон", 0, 50],
  ["won", "Бой только что закончился"],
  ["supplies", "Алиса может делиться запасами", 1],
  ["spit", "Смола готовит плевок"],
  ["reload", "Макс перезаряжается"],
  ["shove", "Макс ударил рукоятью"],
  ["aim", "Макс целится в Алису"],
  ["wall", "Стена скрывает смолу"],
  ["busy", "Голосовой канал занят"],
  ["cool", "Вспышка на перезарядке"],
];
const inputs = {};
for (const [id, title, , limit] of params) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  label.append(title);
  input.id = id;
  inputs[id] = input;
  if (limit) {
    input.type = "range";
    input.min = id === "r" ? 1 : 0;
    input.max = limit;
    const out = document.createElement("output");
    out.htmlFor.add(id);
    out.id = "value-" + id;
    label.append(out);
  } else input.type = "checkbox";
  input.oninput = () => {
    select(-1);
    refresh();
  };
  label.append(input);
  get("inputs").append(label);
}
function select(index) {
  document
    .querySelectorAll("nav button")
    .forEach((el, i) => el.setAttribute("aria-pressed", String(i === index)));
}
let brain;
function refresh(repeat = false) {
  const v = {};
  for (const [id, , , limit] of params) {
    const field = inputs[id];
    if (id === "chain") field.value = Math.min(+field.value, v.hits);
    v[id] = limit ? +field.value : field.checked;
    if (limit)
      get("value-" + id).textContent =
        id === "r" && v.r === 11
          ? "вне зоны"
          : v[id] + (["d", "r"].includes(id) ? " м" : "");
  }
  if (!repeat) {
    brain = memory();
    Object.assign(brain, {
      shots: Array.from({ length: 8 }, (_, i) => +(i < v.hits)),
      chain: v.chain,
      hits: v.hits,
      injury: v.injury,
      stress: Math.min(1, v.injury / 37),
      won: +v.won,
      recent: 7,
      offers: v.supplies ? 4 : 0,
      flash: v.cool ? 9 : 0,
    });
  }
  const foe = {
    x: 0,
    z: -v.r,
    wait: 0,
    hp: 1,
    spit: v.spit,
    wind: v.spit ? 0.6 : 0,
  };
  let line = "",
    light = false;
  const g = {
    t: 2,
    s: { hp: v.hp, ammo: v.ammo, brain },
    p: { x: 0, z: 0, yaw: 0 },
    world: { nav: { clear: () => !v.wall } },
    mobs: v.r === 11 ? [] : [foe],
    reload: +v.reload,
    shoveAt: v.shove ? 2 : undefined,
    aimAt: v.aim ? 2 : undefined,
    remark(key) {
      if (v.busy) return false;
      line = lines.alice[key];
      return true;
    },
    fx(key) {
      if (key === "light") light = true;
    },
  };
  think(g, { x: v.d, z: 0 });
  get("id").textContent = String(g.intent + 1).padStart(2, "0");
  get("decision").textContent = presets[g.intent][1];
  get("act").textContent = light
    ? foe.stun
      ? "Вспышка · оглушение на 2,3 с"
      : "Вспышка вне радиуса оглушения"
    : brain.offer
      ? (brain.offer === 1 ? "Аптечка" : "Патроны") + " · забрать по E"
      : line
        ? "Реплика Алисы"
        : "Идёт рядом";
  get("line").textContent = line ? "«" + line + "»" : "Алиса молчит.";
  const notes = [];
  if (v.wall && v.r !== 11) notes.push("Смола вне видимости.");
  if (v.busy) notes.push("Канал занят. Предупреждение не попадёт в очередь.");
  if (repeat && brain.hush) notes.push("Действует пауза после реплики.");
  if (brain.flash > 0)
    notes.push("До следующей вспышки " + brain.flash + " с.");
  if (brain.offer) notes.push("Припасы остаются у Алисы до передачи.");
  if (!line && !light && !brain.offer && !notes.length)
    notes.push(
      g.intent
        ? "Условия для действия не выполнены."
        : "Нет повода вмешиваться.",
    );
  get("why").textContent = notes.join(" ");
  document
    .querySelectorAll("#list li")
    .forEach((el, i) => el.classList.toggle("on", i === g.intent));
}
presets.forEach(([title, name, values], i) => {
  const li = document.createElement("li");
  li.textContent = i + 1 + " · " + name;
  get("list").append(li);
  const button = document.createElement("button");
  button.textContent = title;
  button.onclick = () => {
    for (const [id, , value = 0, limit] of params)
      inputs[id][limit ? "value" : "checked"] = values[id] ?? value;
    select(i);
    refresh();
  };
  get("choices").append(button);
});
get("repeat").onclick = () => refresh(true);
get("reset").onclick = () => refresh();
get("choices").children[4].click();
