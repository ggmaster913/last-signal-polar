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
    // Fast-forwarding hundreds of simulated seconds within one page task
    // cannot advance the browser's real MP3 clock. Use subtitle timing here.
    // tests/speech.cjs exercises the audio path at browser speed.
    await p.addInitScript(() => localStorage.setItem("polar.preferences.v1",
      JSON.stringify({ muted: true, volume: 0 })));
    await require("./simulation.cjs")(p);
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
          for (let i = 0; i < 1500 && survivor.g.film; i++) survivor.step(0.02);
        });
        await p.waitForSelector("#menu", { timeout: 3500 });
        await p.click("#new");
      }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
