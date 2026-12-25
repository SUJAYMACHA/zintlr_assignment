import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Same "@/..." shortcut that tsconfig.json gives the app.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
