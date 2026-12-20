import { findOverviews } from "../core/detector";
import { ensureStyle, hide, MARKER, unhide } from "../core/hider";
import { isAllResults, isGoogleSearch } from "../core/mode";
import { decodeState, readState } from "../core/state";
import { extensionApi } from "../platform/api";
import { STATE_KEY } from "../shared/constants";

function start(): void {
  if (!isAllResults(location.href)) return;
  const api = extensionApi();
  let enabled = false;
  let frame: number | undefined;
  let revision = 0;
  let inAllResults = true;
  let lastUrl = location.href;
  let observedRoot: Node = document;
  const rootObserver = new MutationObserver(() => {
    if (!observedRoot.isConnected || lastUrl !== location.href) {
      lastUrl = location.href;
      schedule();
    }
  });
  const observer = new MutationObserver(() => {
    const changed = lastUrl !== location.href;
    lastUrl = location.href;
    if (inAllResults || (changed && isAllResults(lastUrl))) schedule();
  });

  function watchRoot(root: Node): void {
    rootObserver.disconnect();
    observedRoot = root;
    // Watch direct children of ancestors so replacing the results wrapper is noticed.
    for (let parent = root.parentNode; parent; parent = parent.parentNode) {
      rootObserver.observe(parent, { childList: true });
    }
  }

  function scan(): void {
    frame = undefined;
    try {
      if (!enabled) {
        observer.disconnect();
        rootObserver.disconnect();
        unhide(document);
        return;
      }
      inAllResults = isAllResults(location.href);
      if (!inAllResults) {
        observer.disconnect();
        rootObserver.disconnect();
        unhide(document);
        // Keep watching for a same-document return to All results.
        observer.observe(document, { childList: true, subtree: true });
        return;
      }
      ensureStyle(document);
      const matches = findOverviews(document);
      for (const marked of document.querySelectorAll(`[${MARKER}]`)) {
        if (!matches.includes(marked)) marked.removeAttribute(MARKER);
      }
      hide(matches);
      const results =
        document.querySelector("#search") ??
        document.querySelector('main, [role="main"]');
      const root = results?.parentElement ?? document;
      observer.disconnect();
      observer.observe(root, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["data-dvz-sf", "role", "id"],
        subtree: true,
      });
      watchRoot(root);
    } catch {
      observer.disconnect();
      rootObserver.disconnect();
      unhide(document);
    }
  }

  function schedule(): void {
    if (frame === undefined) frame = requestAnimationFrame(scan);
  }

  function apply(value: boolean): void {
    enabled = value;
    if (enabled) schedule();
    else {
      observer.disconnect();
      rootObserver.disconnect();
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
  addEventListener("popstate", () => {
    if (enabled) schedule();
  });
  const initialRevision = revision;
  void readState(api)
    .then((value) => {
      if (revision === initialRevision) apply(value);
    })
    .catch(() => apply(false));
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
    start();
  }
  waiting.observe(document, { childList: true, subtree: true });
  addEventListener("popstate", check);
}

try {
  startWhenAllResults();
} catch {
  /* Leave the page unchanged if initialization fails. */
}
