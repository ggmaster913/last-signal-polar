import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { lines } from "../trace/survivor/lines.js";

const clips = new URL("../trace/survivor/tapes/", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("../tools/trace/voices-19.json", import.meta.url)));
const captions = Object.entries(lines).flatMap(([role, script]) =>
  Object.entries(script).map(([id, caption]) => [role + "-" + id + ".mp3", caption]));
assert.equal(captions.length, 91);
assert.deepEqual(Object.keys(manifest).sort(), captions.map(([file]) => file).sort());
assert.deepEqual(readdirSync(clips).filter(n => n.endsWith(".mp3")).sort(), Object.keys(manifest).sort());
const hashes = new Set();
const browser = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }),
  headless: true, args: ["--mute-audio"],
});
try {
  const page = await browser.newPage();
  let total = 0;
  for (const [file, text] of captions) {
    const data = readFileSync(new URL(file, clips));
    const hash = createHash("sha256").update(data).digest("hex");
    assert.equal(hash, manifest[file].sha256, "Изменена запись " + file);
    assert(!hashes.has(hash), "Повтор записи " + file);
    hashes.add(hash);
    assert.equal(text, manifest[file].caption, "Изменена реплика " + file);
    const {seconds, peak, channels} = await page.evaluate(async s => {
      const buf = Uint8Array.from(atob(s), c => c.charCodeAt(0));
      const ctx = new OfflineAudioContext(1, 1, 24000);
      const decoded = await ctx.decodeAudioData(buf.buffer);
      let peak = 0;
      for (const sample of decoded.getChannelData(0)) peak = Math.max(peak, Math.abs(sample));
      return {seconds: decoded.duration, peak, channels: decoded.numberOfChannels};
    }, data.toString("base64"));
    assert(seconds > .2 && seconds < 20 && peak > .025 && peak < 1.01 && channels === 1,
      JSON.stringify({file, seconds, peak, channels}));
    total += seconds;
  }
  console.log("Проверены текст, состав, уникальность и декодирование всех записей:", hashes.size, "·", total.toFixed(2), "с");
} finally {
  await browser.close();
}
