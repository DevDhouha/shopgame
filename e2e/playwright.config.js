// @ts-check
const { defineConfig, devices } = require("@playwright/test");
const { loadEnv } = require("./helpers/env");

loadEnv();

module.exports = defineConfig({
  testDir: "./tests",
  globalSetup: require.resolve("./global-setup"),

  // One worker: tests share one real database, so they run one after another
  workers: 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 7_000 },

  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3001",
    // Evidence for debugging: kept only when a test fails
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
