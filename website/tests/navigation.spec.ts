import { chromium, expect, test } from "@playwright/test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

for (const scenario of ["search bar", "reload"] as const) {
  test(`hides the overview after ${scenario} navigation`, async () => {
    const profile = await mkdtemp(join(tmpdir(), "overview-navigation-"));
    if (!profile.startsWith(resolve(tmpdir()) + sep + "overview-navigation-"))
      throw new Error("Unexpected temporary path");
    const extension = resolve("dist/chromium");
    const fixture = await readFile("tests/fixtures/navigation.html", "utf8");
    const context = await chromium.launchPersistentContext(profile, {
      channel: "chromium",
      headless: true,
      args: [
        `--disable-extensions-except=${extension}`,
        `--load-extension=${extension}`,
      ],
    });
    try {
      await context.route("https://www.google.com/search?**", (route) =>
        route.fulfill({ contentType: "text/html", body: fixture }),
      );
      const page = await context.newPage();
      await page.goto("https://www.google.com/search?q=first");
      await expect(page.locator("#initial-overview")).toHaveAttribute(
        "data-overview-off-hidden",
        "",
      );
      if (scenario === "search bar") {
        await page.getByRole("textbox", { name: "Search" }).fill("second");
        await page.getByRole("textbox", { name: "Search" }).press("Enter");
        await expect(page).toHaveURL(/q=second/);
        await expect(page.locator("#next-overview")).toHaveAttribute(
          "data-overview-off-hidden",
          "",
          { timeout: 3000 },
        );
      } else {
        await page.goto("https://www.google.com/search?q=second");
        await page.reload();
        await expect(page.locator("#heading-slot h2")).toBeAttached();
        await expect(page.locator("#initial-overview")).toHaveAttribute(
          "data-overview-off-hidden",
          "",
          { timeout: 3000 },
        );
        await expect(page.locator("#heading-slot h2")).toBeHidden();
      }
    } finally {
      await context.close();
      await rm(profile, { recursive: true, force: true });
    }
  });
}
