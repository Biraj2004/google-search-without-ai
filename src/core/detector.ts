import { RULES } from "./rules";

const RESULTS_SCOPE = '#main, main, [role="main"]';
const BODY_CONTAINER = ".MjjYud";
const HEADING_SELECTOR = 'h1,h2,h3,[role="heading"]';

export function findOverviews(root: ParentNode): Element[] {
  const results: Element[] = [];
  for (const rule of RULES) {
    for (const element of root.querySelectorAll(rule.container)) {
      const scope =
        element.closest(RESULTS_SCOPE) ?? element.closest("#search");
      if (!scope) continue;
      if (
        element.closest('nav, [role="navigation"]') ||
        element.querySelector('nav, [role="navigation"]')
      )
        continue;

      const heading = Array.from(scope.querySelectorAll(HEADING_SELECTOR)).find(
        (candidate) =>
          candidate.textContent?.trim() === rule.heading &&
          !candidate.closest('nav, [role="navigation"]'),
      );
      if (!heading) continue;

      const nestedHeading = Array.from(
        element.querySelectorAll(HEADING_SELECTOR),
      ).some((candidate) => candidate.textContent?.trim() === rule.heading);
      const bodyContainer = element.closest(BODY_CONTAINER) ?? element;
      if (nestedHeading) {
        results.push(bodyContainer);
        continue;
      }

      const headingContainer = heading.closest("[data-hveid]") ?? heading;

      results.push(headingContainer, bodyContainer);
    }
  }
  return [...new Set(results)];
}
