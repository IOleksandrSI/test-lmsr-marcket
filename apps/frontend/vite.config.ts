import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: "apps/frontend",
  cacheDir: "../../node_modules/.vite/apps/frontend",
  plugins: [react()],
  build: {
    outDir: "../../dist/apps/frontend",
    emptyOutDir: true
  }
});
