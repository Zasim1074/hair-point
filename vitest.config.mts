import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname.replaceAll("%20", " ") } },
  test: { include: ["tests/unit/**/*.test.ts"] },
});
