import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("documentation pages meet automated accessibility checks", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const path of [
      "",
      "guide/",
      "faq/",
      "privacy/",
      "terms/",
      "credits/",
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        results.violations,
        `${path || "home"} in ${colorScheme} theme`,
      ).toEqual([]);
    }
  }
});
