// Real media clocks in a headless browser. No game code or assets are patched
// on disk. Optional stress mode stretches selected takes in this test tab.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

async function run() {
  const { createServer } = await import("vite");
  const cacheDir = mkdtempSync(join(tmpdir(), "polar-speech-"));
  const server = await createServer({
    cacheDir,
    server: { host: "127.0.0.1", port: 0, open: false, hmr: false },
  });
  let browser;
  try {
    await server.listen();
    process.env.GAME_URL = server.resolvedUrls.local[0];
    browser = await chromium.launch({
      headless: true,
      ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }),
      args: ["--mute-audio", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])],
    });
    const page = await browser.newPage({ viewport: { width: 900, height: 550 } });
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(stress => {
      // Only the voice player feeds the analyser. Effects are separate.
      const source = AudioContext.prototype.createMediaElementSource;
      AudioContext.prototype.createMediaElementSource = function (element) {
        const name = () => element.src.split("/").pop().split(".mp3")[0];
        const stamp = () => Math.round(performance.now()) / 1000;
        element.addEventListener("loadedmetadata", () => {
          if (!element.src.includes("/tapes/")) return;
          window.sound = element;
          if (stress && ["max-stop", "alice-pleading", "pilot-ride", "pilot-clear",
            "alice-city", "max-saved", "pilot-copy", "pilot-incoming", "alice-trapped"].includes(name())) {
            element.playbackRate = Math.min(1, Math.max(0.25, element.duration / 5.8));
          } else element.playbackRate = 1;
        });
        element.addEventListener("playing", () => {
          if (!element.src.includes("/tapes/")) return;
          const previous = takes.at(-1);
          if (previous?.id === name() && !previous.end) return; // resume
          takes.push({ id: name(), start: stamp(), duration: element.duration });
        });
        element.addEventListener("ended", () => {
          if (!element.src.includes("/tapes/")) return;
          const take = takes.at(-1);
          if (take && take.id === name()) {
            take.end = stamp();
            take.pos = element.currentTime;
          }
        });
        return source.call(this, element);
      };
      window.takes = [];
    }, process.argv.includes("--stress"));
    await require("./simulation.cjs")(page);
    const check = async (label, expected) => {
      const takes = await page.evaluate(() => window.takes.splice(0));
      console.log(label, takes.map(x => [x.id, (x.end - x.start).toFixed(2)]));
      assert.deepEqual(takes.map(x => x.id), expected.split(" "));
      takes.forEach((take, i) => {
        assert.ok(take.end && Math.abs(take.pos - take.duration) < 0.12, JSON.stringify(take));
        if (i) assert.ok(takes[i - 1].end < take.start, "overlap");
      });
      assert.deepEqual(errors, []);
    };
    await page.click("#play");
    await page.evaluate(async () => {
      const { g } = survivor;
      g.s.phase = "call";
      const { interact } = await import("/survivor/story.js");
      interact(g, { next: "lamp1" });
    });
    await page.waitForFunction(() => window.sound?.currentTime > 0.24);
    await page.keyboard.press("Escape");
    await page.waitForSelector("#menu.paused");
    const pausedAt = await page.evaluate(() => sound.currentTime);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => sound.currentTime), pausedAt);
    await page.click("#play");
    assert.equal(await page.evaluate(() => survivor.g.remark("dodge")), false);
    await page.waitForFunction(() => takes.length >= 3 && !survivor.g.speaker);
    await check("Radio, pause, busy", "max-help pilot-incoming max-lamps");
    await page.evaluate(async () => {
      const { g } = survivor;
      const { interact, story } = await import("/survivor/story.js");
      // Use the real interaction code, without having to travel between floors.
      const local = {
        ...g, s: { ...g.s, phase: "rescue" }, p: { x: -6.2, z: -20.5 },
        ally: {}, advance(next) { this.s.phase = next; },
      };
      story(local, 0.02);
      interact(local, { next: "arm" });
      interact(local, { next: "escape" });
    });
    await page.waitForFunction(() => takes.length >= 4 && !survivor.g.speaker);
    await check("Beam", "alice-trapped alice-foot max-lift alice-follow");
    const accepted = await page.evaluate(() => {
      const { g } = survivor;
      const go = [g.remark("dodge"), g.remark("breathe")];
      g.say("pilot", "drop");
      return go;
    });
    assert.deepEqual(accepted, [true, false]);
    await page.waitForFunction(() => takes.length >= 2 && !survivor.g.speaker);
    await check("Combat", "alice-dodge pilot-drop");
    for (const kind of ["city", "saved", "alone"]) {
      await page.evaluate(kind => {
        const { g } = survivor;
        if (kind === "city") {
          g.say("max", "stop");
          g.say("alice", "pleading");
        } else g.say("max", "final");
        g.end(kind);
      }, kind);
      await page.waitForSelector("#menu", { timeout: 95000 });
      assert.equal(await page.innerText("#caption"), "");
      await check(kind, {
        city: "max-stop alice-pleading pilot-ride alice-air pilot-where alice-city",
        saved: "max-final pilot-clear max-no max-saved",
        alone: "max-final pilot-single max-seal pilot-copy",
      }[kind]);
      if (kind !== "alone") await page.click("#new");
    }
  } finally {
    await browser?.close();
    await server.close();
    rmSync(cacheDir, { recursive: true, force: true });
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
