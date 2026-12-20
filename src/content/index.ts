import { findOverviews } from "../core/detector";
import { ensureStyle, hide, MARKER, unhide } from "../core/hider";
import { isAllResults, isGoogleSearch } from "../core/mode";
import { decodeState, readState } from "../core/state";
import { extensionApi } from "../platform/api";
import { STATE_KEY } from "../shared/constants";

const RESULTS_AREA = '#main, #search, main, [role="main"], [data-dvz-sf="aio"]';

function reportFailure(message: string): void {
  console.error(`Search AI Suggestion Off: ${message}`);
}

function affectsResults(change: MutationRecord): boolean {
  const target =
    change.target.nodeType === Node.ELEMENT_NODE
      ? (change.target as Element)
      : change.target.parentElement;
  if (target?.closest(RESULTS_AREA)) return true;
  if (change.type !== "childList") return false;
  return Array.from(change.addedNodes).some((node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const element = node as Element;
    return !!(
      element.matches(RESULTS_AREA) || element.querySelector(RESULTS_AREA)
    );
  });
}

// Navigation events also cover same-document URL changes without DOM updates.
const navigation = (window as Window & { navigation?: EventTarget }).navigation;

function start(): void {
  if (!isAllResults(location.href)) return;
  const api = extensionApi();
  let enabled = false;
  let frame: number | undefined;
  let revision = 0;
  let lastUrl = location.href;
  const observer = new MutationObserver((changes) => {
    const changed = lastUrl !== location.href;
    lastUrl = location.href;
    if (changed || changes.some(affectsResults)) schedule();
  });

  function scan(): void {
    frame = undefined;
    try {
      if (!enabled) {
        unhide(document);
        return;
      }
      if (!isAllResults(location.href)) {
        unhide(document);
        return;
      }
      ensureStyle(document);
      const matches = findOverviews(document);
      for (const marked of document.querySelectorAll(`[${MARKER}]`)) {
        if (!matches.includes(marked)) marked.removeAttribute(MARKER);
      }
      hide(matches);
    } catch {
      reportFailure("result scan failed; leaving the page unchanged.");
      unhide(document);
    }
  }

  function schedule(): void {
    if (frame === undefined) frame = requestAnimationFrame(scan);
  }

  function apply(value: boolean): void {
    enabled = value;
    if (enabled) {
      // Google can render results and headings in different, persistent wrappers.
      observer.observe(document, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          "data-dvz-sf",
          "role",
          "id",
          "aria-label",
          "placeholder",
          "aria-placeholder",
          "data-placeholder",
          "title",
          "contenteditable",
        ],
        subtree: true,
      });
      schedule();
    } else {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      unhide(document);
    }
  }

  api.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && STATE_KEY in changes) {
      revision++;
      apply(decodeState(changes[STATE_KEY]?.newValue));
    }
  });
  const onNavigation = () => {
    if (enabled) schedule();
  };
  addEventListener("popstate", onNavigation);
  addEventListener("pageshow", onNavigation);
  navigation?.addEventListener("currententrychange", onNavigation);
  const initialRevision = revision;
  void readState(api)
    .then((value) => {
      if (revision === initialRevision) apply(value);
    })
    .catch(() => {
      reportFailure(
        "could not read the local setting; leaving results visible.",
      );
      apply(false);
    });
}

function startWhenAllResults(): void {
  if (!isGoogleSearch(location.href)) return;
  if (isAllResults(location.href)) {
    start();
    return;
  }
  // Google can switch tabs in the same document. Wait without changing the page.
  let lastUrl = location.href;
  const waiting = new MutationObserver(() => {
    if (lastUrl === location.href) return;
    lastUrl = location.href;
    check();
  });
  function check(): void {
    lastUrl = location.href;
    if (!isAllResults(location.href)) return;
    waiting.disconnect();
    removeEventListener("popstate", check);
    navigation?.removeEventListener("currententrychange", check);
    start();
  }
  waiting.observe(document, { childList: true, subtree: true });
  addEventListener("popstate", check);
  navigation?.addEventListener("currententrychange", check);
}

try {
  startWhenAllResults();
} catch {
  console.error(
    "Search AI Suggestion Off: initialization failed; leaving the page unchanged.",
  );
}
