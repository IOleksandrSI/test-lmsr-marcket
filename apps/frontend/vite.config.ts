import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  root: "apps/frontend",
  cacheDir: "../../node_modules/.vite/apps/frontend",
  plugins: [react()],
  resolve: {
    alias: {
      "@lmsr-market/api-client": resolve(__dirname, "../../packages/api-client/src/index.ts")
    }
  },
  build: {
    outDir: "../../dist/apps/frontend",
    emptyOutDir: true
  }
});
