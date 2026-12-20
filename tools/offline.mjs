import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const read = (path) => readFileSync(path, "utf8");
import {build} from "vite";
const dist = "dist/portable";
await build({
  configFile:false,root:"trace",base:"./",publicDir:false,
  build:{outDir:"../"+dist,emptyOutDir:true,assetsInlineLimit:()=>true,chunkSizeWarningLimit:12000}
});
const license = ["licenses/Three.txt", "licenses/meshoptimizer.txt", "licenses/LiminalProps.txt", "CREDITS.md"].map(read).join("\n\n").replaceAll("-->", "—>");
const html = read(join(dist, "index.html"));

const script = html.match(
  /<script type="module" crossorigin src="([^"]+)"><\/script>/,
);
const styles = html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);
assert(script && styles, "Не найдены скрипт и стили Vite");
const js = read(join(dist, script[1]));
const css = read(join(dist, styles[1]));
assert(
  !/<\/script/i.test(js) && !/<\/style/i.test(css) && !license.includes("-->"),
);

// Use callbacks so dollar sequences in minified shaders remain literal.
const portable = html
  .replace(
    script[0],
    () =>
      "<!-- Three.js\n" +
      license +
      '\n-->\n    <script type="module">\n' +
      js +
      "\n</script>",
  )
  .replace(styles[0], () => "<style>\n" + css + "\n</style>");
assert(portable.includes(js) && portable.includes(css));
const target = join("..", "Последний сигнал.html");
assert(!/id="(?:tester|review|immortal)"|Проверка сцен|window\.survivor|testFatalAt|metricsBox/.test(portable), "В сборке есть инструменты проверки");
writeFileSync(target, portable);
console.log(
  target,
  script[1],
  styles[1],
  Buffer.byteLength(portable),
  createHash("sha256").update(portable).digest("hex"),
);
