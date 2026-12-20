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
    const overview = page.locator("#overview-content");
    const overviewHeader = page.locator('[data-hveid="overview-header"]');
    await expect(overview).toBeHidden();
    await expect(overviewHeader).toBeHidden();
    await expect(page.getByRole("link", { name: "AI Mode" })).toBeVisible();
    const nestedOverview = page.locator("#nested-overview-card");
    await page.evaluate(() => {
      const card = document.createElement("article");
      card.id = "nested-overview-card";
      card.className = "MjjYud";
      card.style.minHeight = "480px";
      card.innerHTML =
        '<section data-dvz-sf="aio"><h2>AI Overview</h2><p>Nested overview</p></section>';
      document.querySelector("#main")?.append(card);
    });
    await expect(nestedOverview).toBeHidden();
    await expect(page.locator("#web-results")).toBeVisible();
    const overviewShell = page.locator("#overview-shell");
    await page.evaluate(() => {
      const shell = document.createElement("div");
      shell.id = "overview-shell";
      shell.style.minHeight = "480px";
      shell.innerHTML =
        '<article class="MjjYud"><section data-dvz-sf="aio"><h2>AI Overview</h2><p>Overview text</p></section></article><button>Show more</button>';
      document.querySelector("#main")?.append(shell);
    });
    await expect(overviewShell).toBeHidden();
    const askShell = page.locator("#ask-shell");
    await page.evaluate(() => {
      const shell = document.createElement("div");
      shell.id = "ask-shell";
      shell.style.minHeight = "200px";
      shell.innerHTML =
        "<article class='MjjYud'><form><textarea></textarea></form></article>";
      document.querySelector("#main")?.append(shell);
    });
    await expect(askShell).toBeVisible();
    await page.locator("#ask-shell textarea").evaluate(
      (element) =>
        new Promise<void>((resolve) => {
          setTimeout(() => {
            element.setAttribute("aria-label", "Ask anything");
            resolve();
          }, 100);
        }),
    );
    await expect(askShell).toBeHidden();
    await worker.evaluate(() =>
      (globalThis as unknown as ChromeWorker).chrome.storage.local.set({
        enabled: false,
      }),
    );
    await expect(askShell).toBeVisible();
    await expect(overviewShell).toBeVisible();
    await worker.evaluate(() =>
      (globalThis as unknown as ChromeWorker).chrome.storage.local.set({
        enabled: true,
      }),
    );
    await expect(askShell).toBeHidden();
    await expect(overviewShell).toBeHidden();
    await page.evaluate(() =>
      history.pushState(null, "", "/search?q=plants&udm=50"),
    );
    await expect(askShell).toBeVisible();
    await page.evaluate(() => history.pushState(null, "", "/search?q=plants"));
    await expect(askShell).toBeHidden();
    await expect(page.getByRole("link", { name: "AI Mode" })).toBeVisible();
    await expect(page.locator("#web-results")).toBeVisible();
    // Google can replace the entire results wrapper during navigation.
    await page.evaluate(() => {
      const wrapper = document.querySelector("#results-wrapper");
      if (!wrapper) throw new Error("Missing results wrapper");
      const replacement = wrapper.cloneNode(true) as Element;
      replacement
        .querySelectorAll("[data-overview-off-hidden]")
        .forEach((element) => {
          element.removeAttribute("data-overview-off-hidden");
        });
      wrapper.replaceWith(replacement);
    });
    await expect(overview).toHaveAttribute("data-overview-off-hidden", "");
    await expect(overviewHeader).toHaveAttribute(
      "data-overview-off-hidden",
      "",
    );
    await expect(overview).toBeHidden();
    await expect(overviewHeader).toBeHidden();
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
    await expect(overviewHeader).toBeVisible();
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
    // A Google tab can change modes without loading a new document.
    await page.evaluate(() => {
      history.pushState(null, "", "/search?q=plants");
      document.body.append(document.createElement("div"));
    });
    await expect(overview).toBeHidden();
    await page.evaluate(() => {
      history.pushState(null, "", "/search?q=plants&udm=50");
      document.body.append(document.createElement("div"));
    });
    await expect(overview).toBeVisible();
    await page.evaluate(() => {
      history.pushState(null, "", "/search?q=plants");
      document.body.append(document.createElement("div"));
    });
    await expect(overview).toBeHidden();
    // An overview can arrive after its container is rendered.
    await page.evaluate(() => {
      const section = document.createElement("section");
      section.innerHTML = "<h2>AI Overview</h2>";
      document.querySelector("#main")?.append(section);
      section.setAttribute("data-dvz-sf", "aio");
    });
    await expect(page.locator("[data-dvz-sf='aio']").last()).toBeHidden();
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
    await expect(reopened.locator("#overview-content")).toBeVisible();
    await expect(
      reopened.locator('[data-hveid="overview-header"]'),
    ).toBeVisible();
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
});
