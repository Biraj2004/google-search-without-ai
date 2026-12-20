import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results/playwright",
  timeout: 30000,
  fullyParallel: true,
  workers: 2,
  use: {
    ...devices["Desktop Chrome"],
    channel: "chromium",
    baseURL: "http://127.0.0.1:4173/google-search-without-ai/",
  },
  webServer: {
    command:
      "npm run site:preview -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173/google-search-without-ai/",
    reuseExistingServer: false,
    timeout: 30000,
  },
});
