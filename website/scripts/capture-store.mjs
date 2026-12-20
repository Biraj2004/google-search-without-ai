import { chromium } from "@playwright/test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

// Capture the built extension on a clearly labeled, controlled sample page.
const profile = await mkdtemp(join(tmpdir(), "overview-store-"));
if (!profile.startsWith(resolve(tmpdir()) + sep + "overview-store-")) {
  throw new Error("Unexpected temporary profile path");
}
const extension = resolve("dist/chromium");
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: "chromium",
    headless: true,
    viewport: { width: 1280, height: 800 },
    args: [
      `--disable-extensions-except=${extension}`,
      `--load-extension=${extension}`,
    ],
  });
  const fixture = (
    await readFile("website/fixtures/store-demo.html", "utf8")
  ).replace("<!-- brand-mark -->", await readFile("assets/logo.svg", "utf8"));
  await context.route("https://www.google.com/search?**", (route) =>
    route.fulfill({ contentType: "text/html", body: fixture }),
  );
  const worker =
    context.serviceWorkers()[0] ??
    (await context.waitForEvent("serviceworker"));
  const page = await context.newPage();
  await page.goto("https://www.google.com/search?q=why+do+leaves+change+color");
  const overview = page.locator('[data-dvz-sf="aio"]');
  await page
    .locator("[data-overview-off-hidden]")
    .waitFor({ state: "attached" });
  await overview.waitFor({ state: "hidden" });
  await page.locator(".label").evaluate((element) => {
    element.textContent = "Sample results · Extension ON";
  });
  const on = await page.screenshot();
  await worker.evaluate(() =>
    globalThis.chrome.storage.local.set({ enabled: false }),
  );
  await overview.waitFor({ state: "visible" });
  await page.locator(".label").evaluate((element) => {
    element.textContent = "Sample results · Extension OFF";
  });
  const off = await page.screenshot();
  await writeFile("store/chrome/demo-on.png", on);
  await writeFile("store/chrome/demo-off.png", off);
  console.log("Captured the installed extension on the labeled sample page.");
} finally {
  await context?.close();
  await rm(profile, { recursive: true, force: true });
}
