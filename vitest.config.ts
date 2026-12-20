import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: { url: "https://www.google.com/search?q=plants" },
    },
    include: ["tests/**/*.test.ts", "tests/**/*.test.mjs"],
  },
});
