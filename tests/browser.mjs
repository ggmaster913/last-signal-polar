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
    args: ["--mute-audio"],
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
  await page.goto(url);
  await page.click("#play");
  await page.keyboard.down("w");
  await page.waitForTimeout(700);
  await page.keyboard.up("w");
  assert(await page.isVisible("#hud"));
  await page.keyboard.press("F8");
  const scenes = page.locator("#review section").first().locator("button");
  assert.equal(await scenes.count(), 48);
  await scenes.nth(9).click();
  await page.waitForFunction(() =>
    document.querySelector("#action").textContent.includes("балку"),
  );
  await page.keyboard.down("e");
  await page.waitForFunction(() =>
    document.querySelector("#task").textContent.includes("Алисе встать"),
  );
  await page.keyboard.up("e");
  assert.deepEqual(failures, []);
  console.log(
    "Стенд, паузы между предупреждениями, обзор, узкое окно, старт, F8 и спасение Алисы проверены.",
  );
} finally {
  await browser?.close();
  await server.close();
}
