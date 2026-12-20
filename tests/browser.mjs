import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 0, strictPort: false, open: false },
});
const url = server.resolvedUrls.local[0];
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.CHROME
      ? { executablePath: process.env.CHROME }
      : { channel: "chrome" }),
    headless: true,
    args: ["--mute-audio", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])],
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  const failures = [];
  page.on("pageerror", (err) => failures.push(err.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(url))
      failures.push(r.url());
  });
  await page.goto(url + "alice.html");
  const presets = page.locator("nav button");
  await presets.first().waitFor();
  assert.equal(await presets.count(), 12);
  for (let i = 0; i < 12; i++) {
    await presets.nth(i).click();
    const [id, choice, action, phrase] = await page.evaluate(() =>
      ["id", "decision", "act", "line"].map(
        (id) => document.getElementById(id).textContent,
      ),
    );
    console.log(id, choice, action, phrase);
    assert.equal(+id, i + 1);
    if (i > 0)
      assert(!phrase.includes("молчит") && !phrase.includes("undefined"));
  }
  await presets.nth(6).click();
  await page.click("#repeat");
  assert.match(await page.innerText("#line"), /молчит/);
  await page.click("#reset");
  assert.match(await page.innerText("#line"), /Берегись/);
  await page.check("#wall");
  assert.equal(await page.innerText("#id"), "01");
  await presets.nth(3).click();
  await page.check("#busy");
  assert.match(await page.innerText("#act"), /2,3/);
  assert.match(await page.innerText("#line"), /молчит/);
  await page.setViewportSize({ width: 380, height: 780 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const [prefix, target] of [
    ["site", url],
    ["file", pathToFileURL(resolve("../Последний сигнал.html")).href],
  ]) {
    const snap = async (label) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: resolve(process.env.SHOTS, prefix + "-" + label + ".jpg"),
          quality: 90,
        });
    };
    const tryLegacyControls = async () => {
      for (const key of ["F8", "Digit1", "Digit2", "Digit9", "F8"])
        await page.keyboard.press(key);
      assert.equal(await page.locator("#tester,#immortal,#metricsBox,#review").count(), 0);
      assert.equal(await page.evaluate(() => "survivor" in window), false);
    };
    await page.goto(target + "?scene=10&debug=true&menu=radio#review");
    await page.waitForSelector("#menu[data-style=snow]");
    await tryLegacyControls();
    assert.deepEqual(await page.locator("#items button:visible").allTextContents(), ["Начать", "Настройки"]);
    await snap("menu");
    await page.click("#opts");
    await page.selectOption("#difficulty", "story");
    await page.selectOption("#theme", "radio");
    assert.equal(await page.getAttribute("#menu", "data-style"), "radio");
    await page.selectOption("#theme", "snow");
    await page.click("#back");
    await page.click("#play");
    await page.waitForSelector("#hud");
    await tryLegacyControls();
    await page.waitForTimeout(3800);
    assert.match(await page.innerText("#task"), /Войди на станцию/);
    await snap("game");
    await page.keyboard.press("Escape");
    await page.waitForSelector("#menu.paused");
    await snap("pause");
    await page.click("#play");
    await page.waitForSelector("#hud");
    await page.keyboard.down("Shift");
    await page.keyboard.down("KeyW");
    await page.waitForFunction(() => document.getElementById("action").textContent.includes("пистолет"));
    await page.keyboard.up("KeyW");
    await page.keyboard.up("Shift");
    await page.keyboard.down("KeyE");
    await page.waitForFunction(() => document.getElementById("task").textContent.includes("рацию"));
    await page.keyboard.up("KeyE");
    await page.mouse.click(640, 360);
    await page.waitForFunction(() => document.querySelector("#cells b").textContent === "06");
    await snap("station");
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#play").textContent === "Продолжить");
    assert.equal(await page.inputValue("#difficulty"), "story");
    await page.click("#play");
    await page.waitForFunction(() => document.getElementById("task").textContent.includes("рацию"));
    await snap("continue");
    console.log(prefix, "Проверены меню, настройки, пауза, старт, оружие и продолжение из сохранения.");
  }
  assert.deepEqual(failures, []);
} finally {
  await browser?.close();
  await server.close();
}
