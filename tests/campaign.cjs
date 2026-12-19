const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME
      ? { executablePath: process.env.CHROME }
      : { channel: "chrome" }),
    args: [
      "--mute-audio",
      ...(process.platform === "darwin" ? ["--use-angle=metal"] : []),
    ],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1200, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 120));
    });
    const shot = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({
          path: resolve(process.env.SHOTS, name + ".jpg"),
          quality: 90,
        });
    };
    if (process.env.PORTABLE) {
      for (const url of [process.env.PREVIEW_URL || "http://127.0.0.1:4407/"]) {
        await p.goto(url);
        await p.waitForTimeout(860);
        await shot("title");
        await p.click("#play");
        await p.waitForTimeout(3200);
        await shot("snow");
        await p.keyboard.down("Shift");
        await p.keyboard.down("KeyW");
        await p.waitForFunction(
          () =>
            document.getElementById("action").textContent.includes("пистолет"),
          null,
          { timeout: 24000 },
        );
        await p.keyboard.up("KeyW");
        await p.keyboard.up("Shift");
        await p.keyboard.down("KeyE");
        await p.waitForFunction(() =>
          document.getElementById("task").textContent.includes("рацию"),
        );
        await p.keyboard.up("KeyE");
        await p.mouse.click(610, 360);
        await p.waitForFunction(
          () => document.querySelector("#cells b").textContent === "06",
        );
        await p.reload();

        assert.equal(await p.locator("#play").textContent(), "Продолжить");
        await p.click("#play");
        await p.waitForFunction(() =>
          document.getElementById("task").textContent.includes("рацию"),
        );
        const saved = await p.evaluate(() =>
          localStorage.getItem("last.signal.survivor.6"),
        );
        await p.keyboard.press("F8");
        await p.getByRole("button", { name: "Ящики и предметы" }).click();
        const see = async (word) =>
          p.waitForFunction(
            (text) =>
              document.getElementById("action").textContent.includes(text),
            word,
            { timeout: 9000 },
          );
        await see("Выдвинуть");
        await p.keyboard.down("KeyE");
        await see("Взять магазин");
        await p.waitForTimeout(980);
        assert.equal(await p.locator("#reserve").textContent(), "/ 11");
        await p.keyboard.up("KeyE");
        await shot("drawer");
        await p.keyboard.down("KeyE");
        await see("Пусто");
        await p.keyboard.up("KeyE");
        assert.equal(await p.locator("#reserve").textContent(), "/ 15");
        assert.ok(saved);
        assert.equal(
          await p.evaluate(() =>
            localStorage.getItem("last.signal.survivor.6"),
          ),
          saved,
        );
        console.log(
          "Start / controls / save and reload / isolated F8 / two-stage drawer OK",
          url,
        );
      }
    } else {
      await p.goto(process.env.GAME_URL || "http://127.0.0.1:4408/");
      await p.click("#play");
      const answers = await p.evaluate(async () => {
        const { think, record, memory } = await import("/survivor/partner.js");
        const all = {};
        for (let key of [
          "idle",
          "near",
          "gift",
          "ammo",
          "miss",
          "clean",
          "hurt",
          "scared",
          "mid",
          "poor",
          "far",
        ]) {
          const b = memory(),
            lines = [],
            flashes = [],
            foes = key === "near" ? [{ x: 0, z: -2, wait: 0, hp: 1 }] : [],
            a = { x: 1.5, z: 0 };
          const s = {
            brain: b,
            hp: key === "gift" ? 32 : 100,
            ammo: key === "ammo" ? 2 : 24,
          };
          if (["miss", "clean", "mid", "poor"].includes(key)) {
            for (let j = 0; j < 6; j++)
              record(
                b,
                key === "clean" ||
                  (key === "mid" && j !== 0) ||
                  (key === "poor" && j % 2 === 0),
              );
            b.won = 5;
          }
          if (key === "hurt" || key === "scared") {
            b.injury = key === "hurt" ? 30 : 43;
            b.won = 5;
            b.stress = b.injury / 37;
            s.hp = 100 - b.injury;
          }
          const g = {
            s,
            world: { nav: { clear: () => true } },
            p: { x: 0, z: 0 },
            mobs: foes,
            remark: (x) => {
              lines.push(x);
              return true;
            },
            fx: (k) => flashes.push(k),
          };
          think(g, a);
          all[key] = [g.intent, lines, b.offer, flashes, foes[0]?.stun];
        }
        return all;
      });

      assert.deepEqual(
        ["idle", "gift", "ammo", "near", "clean", "hurt"].map(
          (k) => answers[k][0],
        ),
        [0, 1, 2, 3, 4, 5],
      );
      assert.equal(answers.miss[1].length + answers.poor[1].length, 0);
      assert.equal(answers.near[4], 2.3);
      console.log("Alice", answers);
      const death = await p.evaluate(() => {
        const { g, place, advance, step } = survivor;
        place(
          {
            ...g.s,
            floor: -2,
            phase: "leave",
            friend: true,
            ammo: 23,
            hp: 100,
            taken: ["-2_0"],
            power: true,
          },
          { x: 1, z: -15 },
        );
        advance("leave");
        let died = false;
        for (let i = 0; i < 3000; i++) {
          step(0.02);
          if (g.death > 0) died = true;
          if (died && !g.death) break;
        }
        return [
          died,
          g.s.phase,
          g.s.hp,
          g.s.ammo,
          g.s.friend,
          g.s.power,
          g.s.taken,
          g.s.brain.rescues,
          g.p.x,
          g.p.z,
          document.pointerLockElement?.id,
        ];
      });
      assert.deepEqual(death, [
        true,
        "leave",
        100,
        23,
        true,
        true,
        ["-2_0"],
        1,
        1,
        -15,
        "scene",
      ]);
      console.log("Auto respawn OK", death);
      for (const branch of ["city", "saved", "alone"]) {
        let result = await p.evaluate(async (branch) => {
          const { g, step, keys, mission, restore } = survivor;
          restore(true);
          await g.world.sidearmLoading;
          const log = [],
            talk = [],
            started = g.t;
          const say = g.say;
          g.say = (...a) => {
            talk.push(a.join(":"));
            say(...a);
          };
          const press = (key, down) =>
            window.dispatchEvent(
              new KeyboardEvent(down ? "keydown" : "keyup", { code: key }),
            );
          const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
          let last,
            at = g.t,
            goal,
            tree,
            dead = 0,
            wait = false,
            r = 0;
          for (let i = 0; i < 42000; i++) {
            const { world: w, p, s } = g;
            if (g.film) break;
            if (g.death) {
              if (!wait) {
                dead++;
                wait = true;
              }
              step(0.02);
              continue;
            }
            wait = false;
            const f = w.travel ? "travel" : s.phase;
            if (last !== f) {
              last = f;
              at = g.t;
              log.push([f, Math.round(at - started), s.hp, s.ammo]);
              goal = null;
              tree = null;
            }
            if (g.t - at > (f === "pad" ? 110 : 80) || dead >= 12) {
              return {
                stuck: f,
                log,
                talk,
                p,
                mobs: g.mobs.map(({ x, z, hp, wait, stuck }) => ({
                  x,
                  z,
                  hp,
                  wait,
                  stuck,
                })),
                walls: w.walls.filter(
                  ([a, b, c, d]) =>
                    p.x >= a - 0.5 &&
                    p.x <= c + 0.5 &&
                    p.z >= b - 0.5 &&
                    p.z <= d + 0.5,
                ),
                goal,
                way: [g.route?.way?.x, g.route?.way?.z],
              };
            }
            keys.clear();
            if (g.grab) {
              if (i % 8 === 0) {
                press("KeyE", false);
                press("KeyE", true);
                press("KeyE", false);
              }
              step(0.02);
              continue;
            }
            if (w.travel) {
              keys.add("KeyW");
              step(0.02);
              continue;
            }
            const prompt = document.getElementById("action").textContent;
            if (prompt.includes("Алиса ·")) {
              press("KeyE", true);
              press("KeyE", false);
            }
            if (s.hp < 53 && s.kits) press("KeyQ", true);
            if (s.abandoned && s.floor === -2) keys.add("ShiftLeft");
            if (f === "bleed" && p.z > -39 && p.z < -36.4) keys.add("KeyC");
            if (g.focus || f === "sprint") {
              step(0.02);
              continue;
            }
            const enemy = g.mobs
              .filter(
                (m) => m.hp > 0 && m.awake && m.wait <= 0 && w.nav.clear(p, m),
              )
              .sort((a, b) => dist(p, a) - dist(p, b))[0];
            const m = mission(g);
            if (g.heal) {
              step(0.02);
              continue;
            }
            if (
              ((f === "core" && s.ammo < 5 - (s.wounds || 0)) ||
                (f === "boss" && s.ammo < 3)) &&
              w.supply.root.visible
            ) {
              const q = w.supply;
              if (dist(p, q) < 1.72 && w.nav.clear(p, q)) {
                press("KeyE", true);
                press("KeyE", false);
              } else {
                const v = w.nav.path(p, q, w.nav.field(q));
                p.yaw = Math.atan2(p.x - v.x, p.z - v.z);
                keys.add("KeyW");
              }
            } else if (enemy) {
              const head = enemy.art.head;
              const target = head.localToWorld(
                head.position
                  .clone()
                  .set(
                    0,
                    enemy.kind === 1 ? 0.06 : 0,
                    enemy.kind === 0 ? 0.1 : 0.04,
                  ),
              );
              p.yaw = -Math.atan2(target.x - p.x, p.z - target.z);
              p.pitch = Math.atan2(
                target.y - g.camera.position.y,
                dist(p, target),
              );
              if (!s.mag && s.ammo && !g.reload) press("KeyR", true);
              if (!s.ammo || dist(p, enemy) < 1.02) {
                if (dist(p, enemy) > 1.86) keys.add("KeyW");
                else press("KeyV", true);
              } else if (enemy.drop <= 0.2 && g.cd <= 0 && s.mag && !g.reload)
                g.fire = true;
            } else if (f === "core") {
              if (p.x < -5 && Math.abs(p.z + 5.5) < 2) {
                p.yaw = Math.atan2(p.x + 12.55, p.z + 5.5);
                p.pitch = Math.atan2(
                  2.22 - g.camera.position.y,
                  dist(p, { x: -12.55, z: -5.5 }),
                );
                if (s.mag && g.cd <= 0 && !g.reload) g.fire = true;
              } else {
                const q = { x: -8, z: -5.5 };
                const v = w.nav.path(p, q, w.nav.field(q));
                p.yaw = Math.atan2(p.x - v.x, p.z - v.z);
                keys.add("KeyW");
              }
            } else if (m.d < (f === "barricade" ? 0.24 : 1.76) && m.label) {
              p.yaw = -Math.atan2(m.q.x - p.x, p.z - m.q.z);
              if (f === "barricade") p.yaw = Math.PI / 2;
              p.pitch = f === "wake" ? Math.atan2(m.q.y - 1.62, m.d) : -0.06;
              const key =
                (branch === "alone" && f === "rescue") ||
                (branch === "saved" && f === "choose")
                  ? "KeyX"
                  : "KeyE";
              if (f === "reset") press(key, g.pressure < 0.51);
              else if (f !== "turbine" || Math.abs(g.align - 0.5) < 0.1)
                press(key, true);
            } else if ((m.d > 1.71 || f === "barricade") && m.label) {
              const box =
                s.ammo < 13 &&
                f !== "wake" &&
                !["choose", "arm", "reveal", "board"].includes(f)
                  ? w.cases.find(
                      (c) =>
                        !c.skip &&
                        !c.taken &&
                        c.type === "cell" &&
                        dist(p, c) < 1.73 &&
                        (p.x - c.x) * Math.sin(c.yaw) +
                          (p.z - c.z) * Math.cos(c.yaw) >
                          0.97,
                    )
                  : null;
              if (box && m.d > 2.5) {
                const opened = s.opened.includes(box.id);
                const k = opened ? 0.59 : 0.32,
                  x = box.x + k * Math.sin(box.yaw),
                  z = box.z + k * Math.cos(box.yaw);
                p.yaw = -Math.atan2(x - p.x, p.z - z);
                p.pitch = Math.atan2(
                  box.y - (opened ? 0.113 : 0) - 1.625,
                  Math.hypot(x - p.x, p.z - z),
                );
                if (w.lookInDrawer(g.camera, p) === box) {
                  if (!opened) {
                    press("KeyE", true);
                    press("KeyE", false);
                  } else if (box.open > 0.96) press("KeyE", true);
                  box.test = (box.test || 0) + 1;
                  if (box.test > 82) box.skip = true;
                } else {
                  box.n = (box.n || 0) + 1;
                  if (box.n > 8) box.skip = true;
                }
                step(0.02);
                continue;
              }
              if (!goal) {
                goal = { x: m.q.x, z: m.q.z };
                tree = w.nav.field(goal);
              }
              const q = w.nav.clear(p, goal, 0.26)
                ? goal
                : w.nav.path(p, goal, tree);
              p.yaw = -Math.atan2(q.x - p.x, p.z - q.z);
              keys.add("KeyW");
              if (f === "choose" || f === "arm") {
                goal = { x: m.q.x, z: m.q.z };
                tree = w.nav.field(goal);
              }
            }
            step(0.02);
          }
          g.say = say;
          return { result: g.film?.kind, dead, log, talk };
        }, branch);

        console.log(
          branch,
          result.result,
          result.dead,
          result.log.at(-1),
          result.log.map((a) => a[3]),
          result.talk.filter((x) => x.startsWith("alice:")),
        );
        assert.equal(result.result, branch, JSON.stringify(result));
        await p.evaluate(() => {
          for (let i = 0; i < 180 && survivor.g.film; i++) survivor.step(0.02);
        });
        await shot("ending-" + branch);
        await p.evaluate(() => {
          for (let i = 0; i < 825 && survivor.g.film; i++) survivor.step(0.02);
        });
        await p.waitForSelector("#menu", { timeout: 3500 });
        await p.click("#new");
      }
    }
    if (!process.env.PORTABLE) {
      const sel = async (i) => {
        await p.keyboard.press("F8");
        await p
          .locator("#review section")
          .first()
          .locator("button")
          .nth(i)
          .click();
      };
      await sel(28);
      assert.deepEqual(
        await p.evaluate(() => {
          let { g, step } = survivor,
            pass = (n) => {
              for (let j = 0; j < n; j++) step(0.02);
            },
            ammo = () => [g.s.mag, g.s.ammo - g.s.mag],
            result = [ammo()];
          pass(50);
          for (let i = 0; i < 7; i++) {
            g.fire = true;
            pass(20);
          }
          result.push(ammo());
          pass(230);
          result.push(ammo());
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyR" }));
          pass(38);
          result.push([g.reload > 0, ...ammo()]);
          pass(42);
          result.push(ammo());
          for (let i = 0; i < 7; i++) {
            g.fire = true;
            pass(20);
          }
          pass(300);
          g.fire = true;
          pass(10);
          result.push(ammo());
          return result;
        }),
        [
          [7, 7],
          [0, 7],
          [7, 0],
          [false, 7, 0],
          [7, 0],
          [0, 0],
        ],
      );
      for (let n of [14, 15, 16, 27]) {
        await sel(n);
        await p.mouse.down({ button: "right" });
        const sequence = await p.evaluate(() => {
          const { g, step } = survivor,
            m = g.mobs[0],
            pass = (n) => {
              for (let j = 0; j < n; j++) step(0.02);
            };
          pass(55);
          let result = [m.hp];
          for (let j = 0; j < 4 && m.hp > 0; j++) {
            const h = m.art.head,
              pt = h.localToWorld(
                h.position
                  .clone()
                  .set(0, m.kind === 1 ? 0.06 : 0, m.kind === 0 ? 0.1 : 0.04),
              );
            g.p.pitch = Math.atan2(
              pt.y - 1.6,
              Math.hypot(pt.x - g.p.x, pt.z - g.p.z),
            );
            g.p.yaw = Math.atan2(g.p.x - pt.x, g.p.z - pt.z);
            g.fire = true;
            pass(1);
            result.push([m.hp, g.precise]);
            pass(22);
          }
          return result;
        });
        const hp = { 14: 2, 15: 4, 16: 6, 27: 4 }[n];
        assert.deepEqual(sequence, [
          hp,
          ...Array.from({ length: hp / 2 }, (_, i) => [hp - 2 * (i + 1), true]),
        ]);
        await p.mouse.up({ button: "right" });
      }
      for (const n of [16, 27]) {
        await sel(n);
        await p.keyboard.press("Digit4");
        const hp = await p.evaluate(() => {
          const { g, step } = survivor;
          g.god = false;
          g.shield = 0;
          for (let j = 0; j < 125; j++) {
            step(0.02);
            if (g.s.hp < 100) break;
          }
          return g.s.hp;
        });
        assert.equal(hp, n === 16 ? 76 : 84);
      }
      console.log(
        "7 + 7, R, automatic reload from reserve only, 4 headshot cases and 2 projectiles OK",
      );
    }
    if (!process.env.PORTABLE) {
      const jumpTo = async (i) => {
        await p.keyboard.press("F8");
        await p
          .locator("#review section")
          .first()
          .locator("button")
          .nth(i)
          .click();
      };
      await jumpTo(13);
      const full = await p.evaluate(() => survivor.g.world.spot.intensity);
      await p.keyboard.press("KeyE");
      await p.waitForFunction(() =>
        document.querySelector("#action").textContent.includes("Взять магазин"),
      );
      assert.ok(
        await p.evaluate(
          (v) => survivor.g.world.spot.intensity > v * 0.85,
          full,
        ),
      );
      await jumpTo(39);
      await p.keyboard.press("KeyQ");
      assert.deepEqual(
        await p.evaluate(() => {
          const { step, g } = survivor;
          for (let i = 0; i < 32; i++) step(0.02);
          const first = [g.p.duck > 0.9, g.s.hp, g.s.kits];
          for (let i = 0; i < 84; i++) step(0.02);
          return [...first, g.s.hp, g.s.kits];
        }),
        [true, 41, 1, 83, 0],
      );
      await jumpTo(31);
      assert.deepEqual(
        await p.evaluate(() => {
          const { step, g } = survivor,
            states = [];
          for (let j = 0; j < 5; j++) {
            g.fire = true;
            for (let i = 0; i < 22; i++) step(0.02);
            states.push([g.s.wounds, g.s.phase]);
          }
          return states;
        }),
        [
          [1, "core"],
          [2, "core"],
          [3, "core"],
          [4, "core"],
          [5, "haul"],
        ],
      );
      await jumpTo(9);
      await p.keyboard.down("KeyX");
      assert.deepEqual(
        await p.evaluate(() => {
          const { step, g } = survivor;
          g.god = false;
          for (let i = 0; i < 30; i++) step(0.02);
          const moving = g.lifting;
          for (let i = 0; i < 500 && !g.death && !g.grab; i++) step(0.02);
          return [
            moving,
            g.s.abandoned,
            !!g.grab?.alice,
            g.s.hp > 0 && g.s.hp < 100,
          ];
        }),
        [0, true, true, true],
      );
      await p.keyboard.up("KeyX");
      await jumpTo(41);
      assert.deepEqual(
        await p.evaluate(() => {
          const { step, g } = survivor;
          const q = g.mobs.find((x) => x.elite),
            start = q.hp;
          for (let i = 0; i < 44; i++) step(0.02);
          q.hp = 12;
          step(0.02);
          const midway = g.mobs.length;
          q.hp = 6;
          step(0.02);
          step(0.02);
          return [
            start,
            midway,
            g.mobs.length,
            g.left > 0,
            g.world.supply.root.visible,
          ];
        }),
        [18, 3, 5, true, true],
      );
      console.log(
        "Flashlight, dressing, five core hits, pursuit, two summons and supply OK",
      );
      await jumpTo(18);
      for (let n = 4; n <= 9; n++) {
        await p.keyboard.press("Digit" + n);
        await p.waitForFunction(
          (k) =>
            survivor.g.intent === k &&
            survivor.g.speaker === "alice" &&
            document.querySelector("#caption").textContent.length > 6,
          n + 2,
          { timeout: 3500 },
        );
      }
      await jumpTo(29);
      assert.equal(
        await p.evaluate(() => {
          const { g, step } = survivor;
          g.p.z = -6.93;
          g.p.pitch = 0.021;
          for (let i = 0; i < 80; i++) {
            if (i % 26 === 0) g.fire = true;
            step(0.02);
          }
          let count = 0;
          g.world.scene.traverseVisible((o) => {
            if (o.name === "impact") count++;
          });
          return count;
        }),
        4,
      );
      await jumpTo(33);
      assert.ok(
        await p.evaluate(() => {
          const { g, step, keys } = survivor;
          Object.assign(g.p, { x: 5, z: 12, yaw: -Math.PI / 2 });
          keys.add("KeyW");
          for (let i = 0; i < 70; i++) step(0.02);
          keys.clear();
          return (
            g.p.x > 6 &&
            g.p.x < 6.68 &&
            !g.world.free(8, 12) &&
            !g.world.nav.clear({ x: 4, z: 12 }, { x: 11, z: 12 })
          );
        }),
      );
      for (const i of [36, 37]) {
        await jumpTo(i);
        await p.evaluate(() => {
          survivor.g.god = false;
        });
        await p.waitForFunction(() => !!survivor.g.grab, null, {
          timeout: 5500,
        });
        const prev = await p.evaluate(() => survivor.g.s.hp);
        assert.ok(prev < 100);
        await p.keyboard.down("KeyE");
        for (let tick = 0; tick < 6; tick++) {
          await p.keyboard.down("KeyE");
          await p.waitForTimeout(70);
        }
        assert.ok(await p.evaluate(() => survivor.g.grab?.taps === 1));
        await shot("tap-" + i);
        await p.keyboard.up("KeyE");
        for (let tap = 1; tap < 6; tap++) {
          await p.keyboard.press("KeyE");
          await p.waitForTimeout(85);
        }
        await p.waitForFunction(() => !survivor.g.grab, null, {
          timeout: 1400,
        });
        assert.ok(
          await p.evaluate(
            () => survivor.g.mobs[0].stun > 0 && !survivor.g.death,
          ),
        );
      }
      console.log(
        "Both grabs, damage, held E rejection and repeated presses OK",
      );
      await jumpTo(38);
      await p.mouse.click(600, 360);
      await p.waitForFunction(() => survivor.g.s.mag === 7, null, {
        timeout: 4900,
      });
      assert.ok(
        await p.evaluate(
          () =>
            survivor.g.mobs[0].hp === 2 &&
            !survivor.g.swing &&
            survivor.g.s.ammo === 7,
        ),
      );
      console.log("Auto reload without striking OK");
      await jumpTo(35);
      await p.waitForFunction(() => survivor.g.mobs[0].z > -1.9, null, {
        timeout: 5000,
      });
      await p.mouse.click(600, 360);
      await p.waitForFunction(
        () => survivor.g.mobs[0].hp === 1 && survivor.g.s.mag === 0,
        null,
        { timeout: 3000 },
      );
      console.log(
        "Alice reactions 4–9 / 4 impacts / landing collision / empty LMB OK",
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
