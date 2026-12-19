// Bundle the same lab entry as the site. No duplicate policy or snapshots of weights.
import { build } from "vite";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const bundle=await build({
  configFile:false,
  publicDir:false,
  logLevel:"warn",
  build:{
    write:false,
    assetsInlineLimit:0,
    rollupOptions:{
      input:resolve("trace/alice-lab.js"),
      treeshake:{moduleSideEffects:false},
      output:{format:"iife",inlineDynamicImports:true}
    }
  }
});
const js=bundle.output.find(item=>item.type==="chunk"&&item.isEntry);
const page=await readFile("trace/alice.html","utf8");
const tag='<script type="module" src="./alice-lab.js"></script>';
if(!js||!page.includes(tag)||js.imports.length) throw Error("Проверьте точку входа стенда");
const html=page.replace(tag,()=>"<script>"+js.code.replaceAll("</script","<\\/script")+"</script>");
await mkdir("dist",{recursive:true});
await writeFile("dist/alice-offline.html",html);
console.log("dist/alice-offline.html",Buffer.byteLength(html),"байт");
