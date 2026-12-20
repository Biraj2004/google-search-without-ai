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
  { width: 561, height: 820 },
  { width: 700, height: 900 },
  { width: 701, height: 900 },
  { width: 768, height: 1024 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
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

test("touch navigation and controls meet 44px targets on phones and tablets", async ({
  browser,
}) => {
  for (const width of [390, 768]) {
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/google-search-without-ai/");

    const header = page.getByRole("navigation", { name: "Main navigation" });
    if (width === 390) {
      const menu = page.locator(".mobile-navigation summary");
      const menuBox = await menu.boundingBox();
      expect(menuBox?.width).toBeGreaterThanOrEqual(44);
      expect(menuBox?.height).toBeGreaterThanOrEqual(44);
      await menu.tap();
    }

    for (const link of await header.getByRole("link").all()) {
      const box = await link.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    const toggle = page.getByRole("switch", { name: "Extension enabled" });
    const toggleBox = await toggle.boundingBox();
    expect(toggleBox?.width).toBeGreaterThanOrEqual(44);
    expect(toggleBox?.height).toBeGreaterThanOrEqual(44);
    await toggle.tap();
    await expect(toggle).not.toBeChecked();

    if (width === 390) await page.locator(".mobile-navigation summary").tap();
    await header.getByRole("link", { name: "Guide" }).tap();
    for (const link of await page.locator(".document-nav a").all()) {
      const box = await link.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }

    await context.close();
  }
});

test("mobile navigation, keyboard dismissal and history work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const details = page.locator(".mobile-navigation");
  const menu = details.locator("summary");
  await menu.click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(details).toHaveJSProperty("open", false);
  await expect(menu).toBeFocused();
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

test("sticky header clears anchors and footer links work at mobile and desktop sizes", async ({
  page,
}) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 740 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    await page.getByRole("link", { name: "How it works" }).click();
    const header = await page.locator(".site-header").boundingBox();
    const section = await page.locator("#how-it-works").boundingBox();
    expect(header?.y).toBe(0);
    expect(section?.y).toBeGreaterThan(header!.height);
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    if (width === 390 || width === 1440) {
      await footer.screenshot({
        path: `website/test-results/footer-${width}.png`,
      });
    }
    expect((await page.locator(".site-header").boundingBox())?.y).toBe(0);
    await expect(
      footer.getByRole("link", { name: "Terms of use" }),
    ).toBeVisible();
    await expect(
      footer.getByRole("link", { name: "Installation and usage" }),
    ).toHaveAttribute("href", /guide\/$/);
    await footer.getByRole("link", { name: "Terms of use" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Terms of use",
    );
  }
});

test("mobile navigation works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/google-search-without-ai/");
  await page.locator(".mobile-navigation summary").click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "FAQ" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Frequently asked questions",
  );
  await context.close();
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
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\/biraj2004\.github\.io\//,
    );
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .evaluate((element) => JSON.parse(element.textContent ?? "{}"));
    expect(schema.url).toBe(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
    );
    expect(schema.name).toBeTruthy();
    const external = page.locator('a[href^="https://"]');
    for (const link of await external.all())
      await expect(link).toHaveAttribute("target", "_blank");
  }
  await context.close();
});

test("homepage and FAQ expose accurate product and answer structured data", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page).toHaveTitle(
    "Hide Google AI Overviews | Search AI Suggestion Off",
  );
  const product = await page
    .locator('script[type="application/ld+json"]')
    .evaluate((element) => JSON.parse(element.textContent ?? "{}"));
  expect(product["@type"]).toBe("SoftwareApplication");
  expect(product.name).toBe("Search AI Suggestion Off");
  expect(product.downloadUrl).toBe(
    "https://github.com/Biraj2004/google-search-without-ai/releases",
  );
  expect(product.featureList).toContain(
    "Keep AI Mode and other search tabs available",
  );

  await page.goto("faq/");
  const faq = await page
    .locator('script[type="application/ld+json"]')
    .evaluate((element) => JSON.parse(element.textContent ?? "{}"));
  expect(faq["@type"]).toBe("FAQPage");
  const visibleQuestions = await page
    .locator(".questions summary")
    .allTextContents();
  expect(faq.mainEntity.map(({ name }: { name: string }) => name)).toEqual(
    visibleQuestions.map((question) => question.trim()),
  );
});

test("crawl and AI discovery files point to the canonical site", async ({
  request,
}) => {
  const robots = await request.get("robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain(
    "Sitemap: https://biraj2004.github.io/google-search-without-ai/sitemap.xml",
  );

  const sitemap = await request.get("sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain(
    "https://biraj2004.github.io/google-search-without-ai/faq/",
  );

  const llms = await request.get("llms.txt");
  expect(llms.ok()).toBeTruthy();
  const summary = await llms.text();
  expect(summary).toContain("google.com and google.co.in");
  expect(summary).toContain("makes no network requests");
  expect(summary).toContain("collects no telemetry or analytics");
  expect(summary).toContain(
    "https://github.com/Biraj2004/google-search-without-ai/releases",
  );
});

test("privacy page distinguishes extension data from website hosting", async ({
  page,
}) => {
  await page.goto("privacy/");
  await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
  await expect(page.getByText(/collects no extension telemetry/)).toBeVisible();
  await expect(page.getByText(/makes no network requests/)).toBeVisible();
  await expect(
    page.getByText(/hosting provider may process technical information/),
  ).toBeVisible();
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
