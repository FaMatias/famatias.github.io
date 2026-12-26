import { defineConfig } from "vitest/config";

// Los tests son del motor puro: no necesitan DOM.
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
