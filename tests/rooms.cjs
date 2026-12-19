// Dev server only. Run after npm run dev.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core");
const fs = require("node:fs");
const path = require("node:path");
const folder = path.resolve("tests/output/maps");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: process.platform === "darwin" ? ["--use-angle=metal"] : [],
  });
  try {
    const page = await browser.newPage();
    await page.goto("http://127.0.0.1:4408/");
    await page.waitForSelector("#play");
    fs.mkdirSync(folder, { recursive: true });
    let all = [];
    for (const floor of [1, -1, -2, -3, -4, 2]) {
      const { image, report } = await page.evaluate(
        async (floor) => (await import("/survivor/audit.js")).inspect(floor),
        floor,
      );
      fs.writeFileSync(
        path.join(folder, "map" + floor + ".png"),
        Buffer.from(image.split(",")[1], "base64"),
      );
      const issues = report.filter((o) => !o.open || o.blocked);
      if (!report.length || issues.length) process.exitCode = 1;
      console.log(
        floor,
        report.length,
        issues.map((o) => o.id),
      );
      all.push(...report);
    }
    fs.writeFileSync(
      path.join(folder, "drawers.json"),
      JSON.stringify(all, null, 2),
    );
  } finally {
    await browser.close();
  }
})();
