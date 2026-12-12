import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:3105",
    channel: "chrome",
    headless: true,
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "node scripts/run-e2e-server.mjs",
    url: "http://127.0.0.1:3105/api/health",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
