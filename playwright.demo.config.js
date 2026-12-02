// @ts-check
const path = require("path");
const { defineConfig } = require("@playwright/test");

/**
 * Cấu hình chạy trình chiếu trực tiếp (Live Demo Config).
 * Mọi kết quả tạm, ảnh chụp và báo cáo HTML khi chạy demo đều ghi riêng vào thư mục ./demo-results/
 * nhằm bảo vệ tuyệt đối các thư mục báo cáo gốc (./playwright-report/, ./qa-output/, ./qa-output-v2/).
 */
module.exports = defineConfig({
  testDir: path.resolve(__dirname, "tests"),
  outputDir: path.resolve(__dirname, "demo-results/test-results"),
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: path.resolve(__dirname, "demo-results/playwright-report"),
        open: "never",
      },
    ],
    [
      "json",
      {
        outputFile: path.resolve(__dirname, "demo-results/playwright-results.json"),
      },
    ],
  ],
  use: {
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
