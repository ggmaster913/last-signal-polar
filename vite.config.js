import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
const local = (file) => fileURLToPath(new URL(file, import.meta.url));
export default defineConfig({
  root: local("trace/"),
  base: "./",
  publicDir: false,
  server: { host: "127.0.0.1", fs: { allow: [local(".")] } },
  preview: { host: "127.0.0.1" },
  build: {
    outDir: local("dist/"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      input: {
        game: local("trace/index.html"),
        alice: local("trace/alice.html"),
      },
    },
  },
});
