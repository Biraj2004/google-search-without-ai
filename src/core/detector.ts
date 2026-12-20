import { RULES } from "./rules";

const RESULTS_SCOPE = '#main, main, [role="main"]';
const BODY_CONTAINER = ".MjjYud";
const HEADING_SELECTOR = 'h1,h2,h3,[role="heading"]';
const ASK_PROMPT_SELECTOR =
  'input,textarea,[role="textbox"],[contenteditable="true"],[data-placeholder],[aria-placeholder]';
const ACTION_SELECTOR = 'a[href],button,[role="button"]';

function isAskAnything(element: Element): boolean {
  const labels = [
    element.getAttribute("aria-label"),
    element.getAttribute("placeholder"),
    element.getAttribute("aria-placeholder"),
    element.getAttribute("data-placeholder"),
    element.getAttribute("title"),
    element.textContent,
  ];
  return labels.some((label) => /^ask anything\b/i.test(label?.trim() ?? ""));
}

function isShowMore(element: Element): boolean {
  const labels = [
    element.getAttribute("aria-label"),
    element.getAttribute("title"),
    element.textContent,
  ];
  return labels.some((label) => /^show more$/i.test(label?.trim() ?? ""));
}

function hasIndependentContent(
  container: Element,
  candidates: readonly Element[],
): boolean {
  const ignored = new Set<Node>(
    candidates.filter((candidate) => container.contains(candidate)),
  );
  for (const action of container.querySelectorAll(ACTION_SELECTOR)) {
    if (isShowMore(action)) ignored.add(action);
  }
  function hasContent(node: Node): boolean {
    if (ignored.has(node)) return false;
    if (node.nodeType === Node.TEXT_NODE) return !!node.textContent?.trim();
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const element = node as Element;
    if (element.localName.includes("-") || element.shadowRoot) return true;
    if (
      element.matches(
        'a[href],button,input,textarea,select,iframe,img,svg,canvas,video,audio,[role="button"],[role="textbox"],[role="img"],[aria-label],[title],[contenteditable="true"]',
      )
    )
      return true;
    return Array.from(element.childNodes).some(hasContent);
  }
  return Array.from(container.childNodes).some(hasContent);
}

function includeEmptyShells(candidates: Set<Element>): Set<Element> {
  const expanded = new Set(candidates);
  for (const candidate of candidates) {
    const scope =
      candidate.closest(RESULTS_SCOPE) ?? candidate.closest("#search");
    let ancestor = candidate.parentElement;
    let outermostEmpty: Element | undefined;
    while (ancestor && ancestor !== scope) {
      if (hasIndependentContent(ancestor, [...candidates])) break;
      outermostEmpty = ancestor;
      ancestor = ancestor.parentElement;
    }
    if (outermostEmpty) expanded.add(outermostEmpty);
  }
  return expanded;
}

export function findOverviews(root: ParentNode): Element[] {
  const candidates = new Set<Element>();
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
        candidates.add(bodyContainer);
        continue;
      }

      const headingContainer = heading.closest("[data-hveid]") ?? heading;

      candidates.add(headingContainer);
      candidates.add(bodyContainer);
    }
  }

  for (const prompt of root.querySelectorAll(ASK_PROMPT_SELECTOR)) {
    if (!isAskAnything(prompt)) continue;
    if (prompt.closest('nav, [role="navigation"]')) continue;
    if (!(prompt.closest(RESULTS_SCOPE) ?? prompt.closest("#search"))) continue;
    candidates.add(
      prompt.closest(BODY_CONTAINER) ?? prompt.closest("form") ?? prompt,
    );
  }

  return [...includeEmptyShells(candidates)];
}
