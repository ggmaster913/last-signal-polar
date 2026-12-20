// Dev server. Exercise the opening via the real controls and check revival poses via simulation.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
(async () => {
  const b = await chromium.launch({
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
    const p = await b.newPage({ viewport: { width: 1180, height: 700 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const pic = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({
          path: path.resolve(process.env.SHOTS, name + ".jpg"),
          quality: 90,
        });
    };
    await require("./simulation.cjs")(p);
    const enterStation = () => p.evaluate(()=>{
      const {g,place,advance,step}=survivor;
      place({...g.s,floor:1,phase:"radio",hp:100,ammo:14,mag:7},{x:0,z:-1.2,yaw:0});
      g.shield=0;
      advance("radio");
      step(.02);
    });
    await p.click("#play");
    const get = () =>
      p.evaluate(() => {
        const { p, age, camera } = survivor.g;
        return [
          p.x,
          p.z,
          p.y,
          p.duck,
          p.step,
          age,
          camera.rotation.z,
          camera.position.y,
        ];
      });
    const start = await get();
    await p.keyboard.down("KeyW");
    await p.keyboard.down("Shift");
    await p.keyboard.press("Space");
    await p.keyboard.press("KeyC");
    // Sample on browser frames, independently of screenshot encoding and IPC latency.
    const opening = p.evaluate(async () => {
      const readAt = async (age) => {
        while (survivor.g.age < age) await new Promise(requestAnimationFrame);
        const { p, age: time } = survivor.g;
        return [p.x, p.z, p.y, p.duck, p.step, time];
      };
      return [await readAt(1.3), await readAt(3.0)];
    });
    await p.waitForFunction(() => survivor.g.age > 1.3);
    await pic("rise15");
    const [mid, late] = await opening;
    assert.ok(late[5] < 3.1);
    await p.waitForFunction(() => survivor.g.age > 3.75);
    const after = await get();
    await p.keyboard.up("KeyW");
    await p.keyboard.up("Shift");
    console.log("Rise", start, mid, late, after);
    for (const check of [mid, late])
      assert.deepEqual(check.slice(0, 5), start.slice(0, 5));
    assert.ok(
      after[1] < start[1] - 1 && after[2] === 0 && Math.abs(after[6]) < 0.025,
    );
    await p.evaluate(()=>survivor.restore(true));
    const restart = await p.evaluate(() => {
      const { g, step } = survivor;
      const before = g.p.z;
      for (const code of ["KeyW", "Space", "KeyD", "KeyC"])
        dispatchEvent(new KeyboardEvent("keydown", { code }));
      for (let i = 0; i < 80; i++) step(0.02);
      for (const code of ["KeyW", "Space", "KeyD", "KeyC"])
        dispatchEvent(new KeyboardEvent("keyup", { code }));
      for (let i = 0; i < 100; i++) step(0.02);
      return [g.p.x, g.p.y, g.p.z - before, g.p.duck, g.p.step];
    });
    assert.deepEqual(restart, [0, 0, 0, 0, 0]);
    await p.evaluate(()=>Object.assign(survivor.g.p,{x:.1,z:-.62,yaw:-.11}));
    await p.keyboard.down("KeyW");
    await p.waitForTimeout(330);
    await p.keyboard.up("KeyW");
    assert.ok((await get())[1] < -0.74);
    await enterStation();
    for (const pose of ["jump", "crouch", "aim"]) {
      const log = await p.evaluate((pose) => {
        const { g, step, keys } = survivor;
        if (pose === "jump") {
          g.p.jump = true;
          for (let i = 0; i < 10; i++) step(0.02);
        }
        if (pose === "crouch") {
          keys.add("KeyC");
          for (let i = 0; i < 14; i++) step(0.02);
          keys.clear();
        }
        if (pose === "aim") {
          g.zoom = 1;
          g.camera.fov = 50;
        }
        const camera = g.camera,
          frames = [];
        const hurtAt = camera.position.y;
        g.hurt({ damage: 550, x: g.p.x + 2, z: g.p.z - 0.6 });
        const duration = g.death;
        for (let i = 0; i < 200 && g.death; i++) {
          step(0.02);
          if (g.death) frames.push([camera.position.y, camera.rotation.z]);
        }
        for (let i = 0; i < 17; i++) step(0.02);
        const old = g.p.z;
        keys.add("KeyW");
        for (let i = 0; i < 12; i++) step(0.02);
        keys.clear();
        return {
          pose,
          hurtAt,
          duration,
          first: frames[0]?.[0],
          lowest: Math.min(...frames.map((a) => a[0])),
          roll: Math.max(...frames.map((a) => Math.abs(a[1]))),
          hp: g.s.hp,
          moved: g.p.z < old - 0.1,
          reset: g.death <= 0,
        };
      }, pose);
      console.log("Collapse", log);
      assert.ok(
        log.first &&
          Math.abs(log.first - log.hurtAt) < 0.18 &&
          log.lowest > 0.04 &&
          log.lowest < 0.82 &&
          log.roll < 1 &&
          log.hp > 0 &&
          log.moved &&
          log.reset,
      );
      await enterStation();
    }
    await p.evaluate(()=>survivor.g.hurt({damage:550,x:2,z:-1.8}));
    await p.waitForFunction(() => survivor.g.death > 0, null, {
      timeout: 6500,
    });
    await p.waitForTimeout(680);
    await pic("collapse15");
    await p.waitForFunction(
      () => !survivor.g.death && survivor.g.s.hp > 0,
      null,
      { timeout: 5000 },
    );
    await p.waitForTimeout(2350);
    await pic("recovered15");
    assert.ok(await p.evaluate(() => survivor.g.s.hp > 0 && !survivor.g.death));
    assert.deepEqual(errors, []);
    console.log("Opening, release, jump, crouch, aim, recovery OK");
  } finally {
    await b.close();
  }
})();
