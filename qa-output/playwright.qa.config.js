const path = require("path");
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: path.resolve(__dirname, "../tests"),
  testMatch: [
    "cinema.blackbox.spec.js",
    "cinema.whitebox.spec.js",
    "shipping.blackbox.spec.js",
    "shipping.whitebox.spec.js",
  ],
  outputDir: path.resolve(__dirname, "test-results"),
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: path.resolve(__dirname, "playwright-report"),
        open: "never",
      },
    ],
    [
      "json",
      {
        outputFile: path.resolve(__dirname, "raw/playwright-results.json"),
      },
    ],
  ],
  use: {
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
