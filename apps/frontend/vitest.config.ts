import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  root: "apps/frontend",
  cacheDir: "../../node_modules/.vite/apps/frontend-test",
  plugins: [react()],
  resolve: {
    alias: {
      "@lmsr-market/api-client": resolve(__dirname, "../../packages/api-client/src/index.ts")
    }
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test-setup.ts"]
  }
});
