import { readFileSync, readdirSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { lines } from "../trace/survivor/lines.js";
const path = "trace/survivor/";
const {
  layers: [A, b, C, d],
  validation,
} = JSON.parse(readFileSync(path + "intent.json", "utf8"));
assert(
  A.length === 48 && b.length === 48 && A.every((row) => row.length === 16),
);
assert(
  C.length === 12 && d.length === 12 && C.every((row) => row.length === 48),
);
assert([A, b, C, d].flat(2).every(Number.isFinite));
assert(validation > 0.95 && validation <= 1);
const files = (sub) =>
  readdirSync(path + sub)
    .filter((name) => !name.startsWith("."))
    .sort();
for (const [folder, total, ext] of [
  ["steps", 52, ".mp3"],
  ["surfaces", 3, ".webp"],
  ["models", 14, ".glb"],
]) {
  const list = files(folder);
  assert.equal(list.length, total, folder);
  for (const name of list) {
    assert(
      name.endsWith(ext) && statSync(path + folder + "/" + name).size > 500,
      name,
    );
  }
}
for (const [role, total] of Object.entries({
  max: 40,
  alice: 40,
  pilot: 9,
  alarm: 2,
})) {
  assert.equal(Object.keys(lines[role]).length, total, role);
}
const expected = Object.entries(lines)
  .flatMap(([role, rows]) =>
    Object.keys(rows).map((line) => role + "-" + line + ".mp3"),
  )
  .sort();
assert.equal(expected.length, 91);
const voices = files("tapes");
const missing = expected.filter((name) => !voices.includes(name));
assert.deepEqual(
  voices.filter((n) => !expected.includes(n)),
  [],
  "Неиспользуемые реплики",
);
for (const name of voices)
  assert(statSync(path + "tapes/" + name).size > 1000, name);
console.log(
  "Сеть 16–48–12, 14 моделей, 3 поверхности, 52 эффекта, " +
    voices.length +
    " из 91 реплик.",
);
assert(!missing.length, "Не хватает записей: " + missing.join(", "));
