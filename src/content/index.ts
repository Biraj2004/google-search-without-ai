import { findOverviews } from "../core/detector";
import { ensureStyle, hide, MARKER, unhide } from "../core/hider";
import { isAllResults } from "../core/mode";
import { decodeState, readState } from "../core/state";
import { extensionApi } from "../platform/api";
import { STATE_KEY } from "../shared/constants";

function start(): void {
  if (!isAllResults(location.href)) return;
  const api = extensionApi();
  let enabled = false;
  let frame: number | undefined;
  let revision = 0;
  const observer = new MutationObserver(schedule);

  function scan(): void {
    frame = undefined;
    try {
      if (!enabled || !isAllResults(location.href)) {
        observer.disconnect();
        unhide(document);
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
      observer.disconnect();
      observer.observe(results?.parentElement ?? document, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    } catch {
      observer.disconnect();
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

// An AI Mode document exits before registering listeners or changing the DOM.
try {
  start();
} catch {
  /* Leave the page unchanged if initialization fails. */
}
