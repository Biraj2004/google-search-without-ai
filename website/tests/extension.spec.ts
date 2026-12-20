import {
  chromium,
  expect,
  test,
  type BrowserContext,
  type Worker,
} from "@playwright/test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

type ChromeWorker = {
  chrome: {
    storage: { local: { set: (value: { enabled: boolean }) => Promise<void> } };
    action: { getBadgeText: (details: object) => Promise<string> };
  };
};

async function workerFor(context: BrowserContext): Promise<Worker> {
  return (
    context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"))
  );
}

test("built Chromium extension hides only All and remembers its state", async () => {
  const profile = await mkdtemp(join(tmpdir(), "overview-browser-test-"));
  if (!profile.startsWith(resolve(tmpdir()) + sep + "overview-browser-test-"))
    throw new Error("Unexpected temporary path");
  const extension = resolve("dist/chromium");
  const fixture = await readFile("tests/fixtures/overview.html", "utf8");
  let context: BrowserContext | undefined;
  const launch = () =>
    chromium.launchPersistentContext(profile, {
      channel: "chromium",
      headless: true,
      args: [
        `--disable-extensions-except=${extension}`,
        `--load-extension=${extension}`,
      ],
    });
  try {
    context = await launch();
    await context.route("https://www.google.com/search?**", (route) =>
      route.fulfill({ contentType: "text/html", body: fixture }),
    );
    const worker = await workerFor(context);
    const page = await context.newPage();
    await page.goto("https://www.google.com/search?q=plants");
    const overview = page.locator('[data-dvz-sf="aio"]');
    await expect(overview).toBeHidden();
    await expect(page.getByRole("link", { name: "AI Mode" })).toBeVisible();
    await expect
      .poll(() =>
        worker.evaluate(() =>
          (globalThis as unknown as ChromeWorker).chrome.action.getBadgeText(
            {},
          ),
        ),
      )
      .toBe("");
    await worker.evaluate(() =>
      (globalThis as unknown as ChromeWorker).chrome.storage.local.set({
        enabled: false,
      }),
    );
    await expect(overview).toBeVisible();
    await expect
      .poll(() =>
        worker.evaluate(() =>
          (globalThis as unknown as ChromeWorker).chrome.action.getBadgeText(
            {},
          ),
        ),
      )
      .toBe("OFF");
    await worker.evaluate(() =>
      (globalThis as unknown as ChromeWorker).chrome.storage.local.set({
        enabled: true,
      }),
    );
    for (const mode of ["udm=50", "udm=2", "tbm=nws", "udm=vids"]) {
      await page.goto(`https://www.google.com/search?q=plants&${mode}`);
      await expect(overview).toBeVisible();
    }
    await worker.evaluate(() =>
      (globalThis as unknown as ChromeWorker).chrome.storage.local.set({
        enabled: false,
      }),
    );
    await context.close();
    context = await launch();
    await context.route("https://www.google.com/search?**", (route) =>
      route.fulfill({ contentType: "text/html", body: fixture }),
    );
    const reopened = await context.newPage();
    await reopened.goto("https://www.google.com/search?q=plants");
    await expect(reopened.locator('[data-dvz-sf="aio"]')).toBeVisible();
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
});
