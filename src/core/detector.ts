import { RULES } from "./rules";

export function findOverviews(root: ParentNode): Element[] {
  const results: Element[] = [];
  for (const rule of RULES) {
    for (const element of root.querySelectorAll(rule.container)) {
      if (!element.closest('#search, main, [role="main"]')) continue;
      if (
        element.closest('nav, [role="navigation"]') ||
        element.querySelector('nav, [role="navigation"]')
      )
        continue;
      const headings = element.querySelectorAll('h1,h2,h3,[role="heading"]');
      if (
        Array.from(headings).some(
          (heading) => heading.textContent?.trim() === rule.heading,
        )
      ) {
        results.push(element);
      }
    }
  }
  return results;
}
