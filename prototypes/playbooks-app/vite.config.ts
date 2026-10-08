import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const designSystemRoot = path.resolve(here, "../..");

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@design-system": path.resolve(designSystemRoot, "src"),
    },
  },
  server: {
    fs: {
      allow: [here, designSystemRoot],
    },
  },
});
