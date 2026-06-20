import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  },
  test: {
    css: false,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"]
  }
});
