import { durability } from "./combat.js";
import { scanner } from "./variants.js";
import { initial } from "./story.js";
import { sample } from "./score.js";
const scenes = [
  ["Снег", 1, "wake", 0, 44],
  ["Радиорубка", 1, "radio", 7, -5, -1.57],
  ["−1 · Энергоблок", -1, "store", 0, 0],
  ["−4 · Галерея", -4, "barricade", 0, -5.42],
  ["Шкаф", -4, "barricade", 0, -13.83],
  ["Платформа", -4, "bridge", 0, -23.7],
  ["Под балкой", -4, "bleed", 0, -35.3],
  ["−3 · Колония", -3, "core", -4.7, -5.5, 1.25],
  ["−2 · Силуэт", -2, "lab", 0, -1.9],
  ["Спасти Алису", -2, "rescue", -3.82, -20.5, 1.57],
  ["+2 · Горячий кофе", 2, "ward", 0, -6.4, 0.65, true],
  ["Лифт вниз", -1, "mine", 0, 0],
  ["Лифт с Алисой", -2, "leave", 0, 0, 0, true],
  ["Ящики и предметы", -1, "store", -0.88, -2.83, 1.57],
  ["Прилипала", -1, "store", 0, 0],
  ["Слепой", -1, "store", 0, 0],
  ["Сросшийся", -1, "store", 0, 0],
  ["Стелс", -1, "store", 0, -3, 1.25],
  ["Напарница", 2, "ward", 0, 0, 0, true],
  ["Площадка", 1, "pad", 3, 14, 0, true],
  ["Развязка", 1, "choose", 4.27, 12, -1.57, true],
  ["I · Курс на город", 1, "board", 4, 11, 0, true],
  ["II · Чистое небо", 1, "board", 4, 11, 0, true],
  ["III · Один на борту", 1, "board", 4, 11],
  ["Пистолет в шлюзе", 1, "wake", 0.1, -0.62, -0.11],
  ["Смола и Алиса", -2, "escape", 2.4, -20.5, Math.PI / 2, true],
  ["Рывок к борту", 1, "sprint", 3.46, 8.48, -0.41, true],
  ["Плевун", -1, "store", 0, 0, 0],
  ["Магазин · 7 патронов", 1, "radio", 0, -1.2, 0],
  ["Переход и лестница", 1, "down", 0.38, -5.7, 0],
  ["Лебёдка", -3, "drain", 0, 0],
  ["Нарост", -3, "core", 0, 0],
  ["Проба · Сканер", -2, "leave", 0, -15, Math.PI, true],
  ["Алиса-босс · У вертолёта", 1, "boss", 3.9, 14.4, 0, true],
  ["Подача хладагента", -3, "haul", 0, 0],
  ["Без патронов", -1, "store", 0, 0],
  ["Захват · Слепой", -1, "store", 0, 0],
  ["Захват · Плевун", -1, "store", 0, 0],
  ["Автоперезарядка · 7 в запасе", -1, "store", 0, 0],
  ["Аптечка · Q", 1, "radio", 0, -1.2],
  ["Погоня после отказа", -2, "escape", -3.82, -20.5, 1.57],
  ["Алиса-босс · Из шлюза", 1, "boss", 3.9, 13.3, 0.32],
  ["Буровая", -3, "drill", 10.48, -5.5, -1.57],
  ["Фасад и карантин", 1, "wake", 0, 5, 0.73],
  ["Макс · Толпа", -1, "store", 0, -6, 0],
  ["Вентиляторы", -1, "pipes", -9.5, -20.5, Math.PI / 2],
  ["Алиса · Остановить выстрелом", -2, "escape", 0, -6, 0],
  ["Гибель Макса", -1, "store", 0, -6],
];
export function review(g, api) {
  const dlg = document.createElement("dialog");
  dlg.id = "review";
  dlg.innerHTML =
    '<small>Полюс　 /　 F8</small><button class="exit">Закрыть　×</button><h2>Проверка сцен</h2><p>Переходы не меняют сохранение основной игры.</p><fieldset><span id="testMode"></span><label><input type="checkbox" id="god"> Бессмертие</label><label><input type="checkbox" id="metrics"> Статистика</label></fieldset><section></section><section id="quick"></section>';
  document.body.append(dlg);
  const stats = document.createElement("aside");
  stats.id = "metricsBox";
  stats.hidden = true;
  document.body.append(stats);
  const close = () => dlg.close();
  dlg.querySelector(".exit").onclick = close;
  dlg.querySelector("#god").onchange = (e) => {
    if (g.testing) g.god = e.target.checked;
  };
  function show() {
    if (dlg.open) return close();
    api.menu();
    dlg.querySelector("#testMode").textContent =
      document.querySelector("#difficulty").selectedOptions[0].textContent +
      "   /   E × " +
      g.mode.escape;
    dlg.showModal();
  }
  document.querySelector("#tester").onclick = show;
  addEventListener(
    "keydown",
    (e) => {
      if (e.code === "F8" && !e.repeat) {
        e.preventDefault();
        show();
      }
    },
    true,
  );
  function button(label, fn, section = "section") {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => {
      close();
      fn();
    };
    dlg.querySelector(section).append(b);
  }
  function crowdPreview(n) {
    api.silence();
    g.world.pool.reset();
    g.mobs = [];
    g.preview = true;
    g.crowd = null;
    for (const key of g.seen) if (key.startsWith("crowd.")) g.seen.delete(key);
    Object.assign(g.p, { x: 0, z: -6, yaw: 0, pitch: -0.08 });
    g.s.ammo = n === 4 ? 2 : 18;
    g.s.mag = Math.min(g.s.ammo, 7);
    for (let i = 0; i < 3; i++) {
      const z =
        n === 3 && i === 1 ? -2 : n === 1 ? -14 - i * 0.4 : -9.14 - 0.73 * i;
      const q = { x: (i - 1) * 1.13, z };
      const m = g.world.pool.spawn(i === 1 ? 1 : 0, q, 0);
      Object.assign(m, { awake: true, home: q, yaw: z > -6 ? Math.PI : 0 });
      g.mobs.push(m);
    }
    if (n === 5) {
      g.crowd = { pack: g.mobs, inspect: 0, next: 0 };
      for (const m of g.mobs) m.hp = 0;
    }
    g.note("1–5   Группа · Рывок · Окружение · Патроны · Отбой", 14);
  }
  let last = 3;
  function run(i) {
    last = i;
    const [, floor, phase, x, z, yaw = 0, friend = false] = scenes[i];
    const s = {
      ...initial(),
      phase,
      floor,
      friend,
      abandoned: i === 40 || i === 41 || i === 46,
      pursuit: 0,
      ammo: 18,
      kits: 1,
      power: floor === 2 || floor === -2 || (i >= 19 && i <= 23),
      slid: i === 5 || i === 6,
      raised: i === 6,
      lamps: i >= 19 && i <= 23 ? 2 : 0,
    };
    api.test(
      s,
      {
        x,
        z,
        yaw,
        pitch: i === 13 ? -0.37 : i === 9 ? -0.4 : i === 10 ? -0.19 : -0.07,
      },
      dlg.querySelector("#god").checked,
    );
    if (i === 43) g.age = 5;
    if (i === 39) {
      g.s.hp = 41;
      g.note("Q  ·  Перевязать руку", 4);
    }
    if (i === 40) {
      g.seen.add("figure");
      g.say("alice", "rage");
    }
    if (i === 41) {
      g.left = 5.2;
      g.s.power = true;
      g.s.lamps = 2;
      g.s.ammo = 7;
      g.say("alice", "found");
    }
    if (i === 44) crowdPreview(1);
    if (i === 45) {
      g.seen.add("blind");
      g.p.pitch = 0.096;
      g.note("Вентиляция   /   Подойди к лопастям", 3);
    }
    if (i === 46) {
      g.seen.add("figure");
      g.seen.add("still");
      g.s.pursuit = 5.16;
      g.p.pitch = -0.055;
      Object.assign(g.ally, {
        x: 0,
        z: -15.25,
        yaw: 0,
        thrown: true,
        stun: 0.65,
      });
    }
    if (i === 47) {
      // The one-shot cue belongs to the live preview, never its checkpoint.
      g.testFatalAt = g.t + 2.5;
      g.note("Через 2,5 с — удар справа. Затем возврат к точке.", 2.35);
    }
    if ([5, 40, 42, 45, 46, 47].includes(i)) {
      g.world.pool.reset();
      g.mobs = [];
    }
    if (i === 5) Object.assign(g.p, { x: 1.14, z: -24.32, yaw: 0.13 });
    if ([4, 5, 6].includes(i)) g.seen.add("tow");
    if (i === 11 || i === 12)
      g.travel(i === 11 ? -4 : 2, i === 11 ? "barricade" : "ward");
    if (i === 9 || i === 10 || i === 13 || i === 18 || i === 20) {
      g.world.pool.reset();
      g.mobs = [];
    }
    if (i === 27 || (i >= 14 && i <= 17)) {
      g.world.pool.reset();
      const m = g.world.pool.spawn(
        i === 27 ? 3 : i === 17 ? 1 : i - 14,
        i === 17 ? { x: -6, z: -5.5 } : { x: 0, z: -4.1 },
        0,
      );
      m.awake = false;
      m.yaw = i === 17 ? 1.57 : 0;
      m.home = { x: m.x, z: m.z };
      if (i !== 17) {
        g.preview = true;
        g.p.pitch = m.kind ? -0.09 : -0.23;
      }
      g.mobs = [m];
      g.note(
        i === 17
          ? "C + WASD · Иди тихо"
          : "1  Атака     2  Падение     3  Оживить     4  Погоня",
        20,
      );
    }
    if (i === 18) {
      g.ally.x = 0;
      g.ally.z = -2;
      g.ally.yaw = 0;
      g.s.ammo = 18;
      g.s.mag = 7;
      g.note("1–3   Помощь     4–9   Новые реакции Алисы", 16);
    }
    if (i === 20) {
      g.ally.x = 5.97;
      g.ally.z = 12;
      g.ally.yaw = -1.57;
    }
    if (i === 32) {
      g.world.pool.reset();
      g.mobs = [];
      g.seen.add("figure");
      g.seen.add("still");
      Object.assign(g.ally, { x: 0.44, z: -17.8, yaw: 0 });
      scanner(g);
      g.note("Иди вперёд через рамку", 3);
    }
    if (i === 33) {
      g.s.lamps = 2;
      g.s.power = true;
      g.s.ammo = 21;
      g.left = 0;
      Object.assign(g.ally, { x: 3.9, z: 7.1, yaw: 0 });
      const m = g.mobs.at(-1);
      m.x = 3.9;
      m.z = 7.1;
    }
    if (i === 36 || i === 37) {
      g.world.pool.reset();
      const m = g.world.pool.spawn(i === 36 ? 1 : 3, { x: 0, z: -2.75 }, 0);
      Object.assign(m, {
        awake: true,
        home: { x: 0, z: -2.75 },
        nextSpit: g.t + 4,
      });
      g.mobs = [m];
      g.note("Дай подойти · Быстро нажимай E при захвате", 3);
    }
    if (i === 35 || i === 38) {
      g.s.ammo = i === 38 ? 7 : 0;
      g.s.mag = 0;
      g.world.pool.reset();
      const m = g.world.pool.spawn(0, { x: 0, z: -4.8 }, 0);
      m.home = { x: 0, z: -4.8 };
      m.awake = true;
      g.mobs = [m];
      g.note(
        i === 38
          ? "Пустой магазин · Автоперезарядка"
          : "ЛКМ или V   Удар рукоятью   ·   Дистанция до двух метров",
        5,
      );
    }
    if (i === 28) {
      g.s.ammo = 14;
      g.s.mag = 7;
      g.note("R  Перезарядить    V  Удар рукоятью", 8);
    }
    if (i === 30 || i === 31 || i === 34) {
      const q =
        g.world.targets[i === 30 ? "winch" : i === 31 ? "cavern" : "recorder"];
      g.world.pool.reset();
      g.mobs = [];
      const pt = g.world.nav.point({ x: q.x - Math.sign(q.x) * 1.5, z: q.z });
      Object.assign(g.p, pt, { yaw: Math.atan2(pt.x - q.x, pt.z - q.z) });
      if (i === 31)
        Object.assign(g.p, {
          x: -8.5,
          z: -5.5,
          pitch: 0.145,
          yaw: Math.PI / 2,
        });
    }
    if (i === 26) {
      g.world.pool.reset();
      g.mobs = [];
      g.s.lamps = 2;
      g.s.power = true;
      g.left = 0;
      Object.assign(g.ally, { x: 1.75, z: 9.96, yaw: 1.27 });
    }
    if (i === 24) {
      g.p.pitch = -0.72;
      g.age = 4;
      g.seen.add("wake");
      g.seen.add("base");
      g.s.ammo = 0;
      g.s.mag = 0;
    }
    if (i === 25) {
      g.world.pool.reset();
      g.mobs = [];
      Object.assign(g.ally, { x: -1.3, z: -20.5, yaw: Math.PI / 2 });
      g.seen.delete("still");
      g.seen.add("figure");
    }
    if (i >= 21 && i <= 23) g.end(["city", "saved", "alone"][i - 21]);
    else api.save();
  }
  scenes.forEach(([label], i) => button(label, () => run(i)));
  button("Повтор сцены", () => run(last), "#quick");
  button(
    "Припасы",
    () => {
      if (!g.testing) return run(13);
      g.s.ammo = 24;
      g.s.mag = 7;
      g.s.kits = 2;
      api.resume();
    },
    "#quick",
  );
  button("Вернуться к игре", api.back, "#quick");
  addEventListener("keydown", (e) => {
    if (!g.testing || dlg.open || e.repeat || !e.code.startsWith("Digit"))
      return;
    const n = Number(e.code.at(-1));
    if (last === 44) {
      if (n >= 1 && n <= 5) crowdPreview(n);
      return;
    }
    if (last === 18 && n >= 1 && n <= 9) {
      api.silence();
      g.world.pool.reset();
      g.mobs = [];
      g.aimAt = g.shoveAt = -Infinity;
      g.reload = 0;
      Object.assign(g.ally, { x: 0, z: -2 });
      for (const blob of g.world.globs || []) blob.visible = false;
      const b = g.s.brain;
      b.offer = 0;
      b.listen = 0;
      b.flash = 0;
      b.nextGift = 0;
      g.s.hp = n === 1 ? 21 : 100;
      g.s.ammo = n === 2 ? 1 : 18;
      g.s.mag = Math.min(g.s.ammo, 7);
      if (n >= 4 && n <= 9) {
        b.hush = 0;
        b["gap" + (n - 4)] = 0;
        b.flash = 6;
        Object.assign(g.ally, { x: 0, z: n === 8 ? -7 : -2 });
        if (n <= 6) {
          const m = g.world.pool.spawn(3, { x: 0, z: -5.5 }, 0);
          Object.assign(m, {
            awake: true,
            home: { x: 0, z: -5.5 },
            wind: n === 4 ? 0.8 : 0,
            nextSpit: g.t + 4,
          });
          if (n === 4) m.spit = { x: g.p.x, y: 1.2, z: g.p.z };
          if (n === 5) g.s.mag = g.s.ammo = 0;
          if (n === 6) {
            g.s.mag = 0;
            g.reload = 1.44;
          }
          g.mobs.push(m);
        }
        if (n === 7) g.shoveAt = g.t;
        if (n === 9) g.aimAt = g.t;
      }
      if (n === 3) {
        const m = g.world.pool.spawn(0, { x: 0, z: -4 }, 0);
        m.awake = true;
        g.mobs.push(m);
      }
    } else if (g.preview) {
      const m = g.mobs[0];
      if (!m) return;
      if (n === 1) {
        m.wind = m.tell;
        g.fx("snarl", m);
      }
      if (n === 2) {
        m.hp = 0;
        m.dead = 0;
      }
      if (n === 3) {
        m.hp = durability[m.kind];
        m.dead = m.wind = m.strike = 0;
      }
      if (n === 4) {
        m.awake = true;
        g.preview = false;
      }
    }
  });
  let start = 0,
    count = 0;
  return (now, renderer) => {
    stats.hidden = !dlg.querySelector("#metrics").checked;
    if (stats.hidden) return;
    count++;
    if (now - start > 500) {
      stats.textContent =
        Math.round((count * 1000) / (now - start)) +
        " FPS · " +
        Math.round(renderer.info.render.triangles / 1000) +
        "k треугольников · " +
        (g.dramatic?.style || "—");
      count = 0;
      start = now;
    }
  };
}
