const path = require("path");
const { test: base, chromium } = require("@playwright/test");

const extensionPath = path.resolve(__dirname, "..");

const test = base.extend({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      headless: process.env.HEADED === "1" ? false : true,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
      ],
    });
    await use(context);
    await context.close();
  },

  extensionId: async ({ context }, use) => {
    let [background] = context.serviceWorkers();
    if (!background) {
      background = await context.waitForEvent("serviceworker");
    }
    const extensionId = background.url().split("/")[2];
    await use(extensionId);
  },

  sidePanelPage: async ({ context, extensionId }, use) => {
    const page = await context.newPage();
    await page.setViewportSize({ width: 420, height: 850 });
    await page.goto(
      `chrome-extension://${extensionId}/sidepanel/sidepanel.html`,
    );
    await page.getByTestId("tool-selector").waitFor({ state: "visible" });
    await use(page);
    await page.close();
  },
});

const expect = base.expect;

module.exports = { test, expect };