import { expect, test } from "@playwright/test";

test("home example changes state without shifting its frame", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hide AI Overviews on Google Search.",
  );
  await page.screenshot({ path: "website/test-results/home-desktop.png" });
  const toggle = page.getByRole("switch", { name: "Extension enabled" });
  const frame = page.locator(".browser-demo");
  await expect(toggle).toBeChecked();
  const before = await frame.boundingBox();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(page.locator(".demo-overview strong")).toHaveText("AI Overview");
  expect(await frame.boundingBox()).toEqual(before);
  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await expect(page.locator(".demo-overview")).toHaveText("AI Overview hidden");
  expect(errors).toEqual([]);
});

for (const size of [
  { width: 320, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
]) {
  test(`fits ${size.width} by ${size.height} in both themes`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto("./");
      const dimensions = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }));
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (size.width === 390 && colorScheme === "light")
        await page.screenshot({
          path: "website/test-results/home-mobile.png",
          fullPage: true,
        });
      await page.getByRole("switch", { name: "Extension enabled" }).click();
      await expect(
        page.getByRole("switch", { name: "Extension enabled" }),
      ).not.toBeChecked();
    }
  });
}

test("mobile navigation, keyboard dismissal and history work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "FAQ" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Frequently asked questions",
  );
  await page.getByText("Can I still use AI Mode?").click();
  await expect(
    page.getByText(/Yes. The extension skips AI Mode/),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hide AI Overviews on Google Search.",
  );
});

test("documentation is available without JavaScript and has page metadata", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of [
    "./",
    "guide/",
    "faq/",
    "privacy/",
    "terms/",
    "credits/",
  ]) {
    await page.goto(
      `http://127.0.0.1:4173/google-search-without-ai/${path === "./" ? "" : path}`,
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\/biraj2004\.github\.io\//,
    );
    const external = page.locator('a[href^="https://"]');
    for (const link of await external.all())
      await expect(link).toHaveAttribute("target", "_blank");
  }
  await context.close();
});

test("site requests only its own files", async ({ page }) => {
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).origin));
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect([...origins]).toEqual(["http://127.0.0.1:4173"]);
});

test("credits link to the bundled license notices", async ({
  page,
  request,
}) => {
  await page.goto("credits/");
  const link = page.getByRole("link", { name: "bundled license notices" });
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();
  const response = await request.get(href!);
  expect(response.ok()).toBeTruthy();
  const notices = await response.text();
  expect(notices).toContain("react-dom ");
  expect(notices).toContain("lucide-react ");
  expect(notices).toContain("Permission is hereby granted");
});
