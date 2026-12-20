import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { findOverviews } from "../src/core/detector";
import { ensureStyle, hide, MARKER, unhide } from "../src/core/hider";
import { isAllResults, isGoogleSearch } from "../src/core/mode";
import { RULES } from "../src/core/rules";
import { decodeState, readState, writeState } from "../src/core/state";
import { extensionApi, type ExtensionApi } from "../src/platform/api";
import { GOOGLE_DOMAINS, NAME, STATE_KEY } from "../src/shared/constants";

function fixture(name: string): void {
  document.body.innerHTML = readFileSync(
    resolve("tests", "fixtures", `${name}.html`),
    "utf8",
  );
}

describe("result modes", () => {
  it.each(GOOGLE_DOMAINS)("recognizes All on %s", (domain) => {
    expect(isAllResults(`https://www.${domain}/search?q=plants`)).toBe(true);
    expect(isGoogleSearch(`https://${domain}/search?q=plants`)).toBe(true);
  });
  it.each([
    "udm=50",
    "udm=2",
    "udm=14",
    "udm=vids",
    "tbm=nws",
    "tbm=isch",
    "udm=short_vids",
  ])("leaves other modes alone: %s", (query) => {
    expect(
      isAllResults(`https://www.google.com/search?q=plants&${query}`),
    ).toBe(false);
  });
  it.each([
    "not a URL",
    "https://google.com.evil.test/search",
    "https://www.google.com/",
    "http://www.google.com/search",
  ])("rejects unrelated URL %s", (url) =>
    expect(isGoogleSearch(url)).toBe(false),
  );
});

describe("overview detection and reversal", () => {
  it("hides only the overview, including its dive button, and restores it", () => {
    fixture("overview");
    const found = findOverviews(document);
    expect(found).toHaveLength(2);
    ensureStyle(document);
    ensureStyle(document);
    hide(found);
    expect(document.querySelectorAll(`[${MARKER}]`)).toHaveLength(2);
    expect(
      document
        .querySelector('[data-hveid="overview-header"]')
        ?.hasAttribute(MARKER),
    ).toBe(true);
    expect(
      document.querySelector("#overview-content")?.hasAttribute(MARKER),
    ).toBe(true);
    expect(
      found.some((element) =>
        element.querySelector("a")?.textContent?.includes("Dive deeper"),
      ),
    ).toBe(true);
    expect(document.querySelector("#web-results")?.hasAttribute(MARKER)).toBe(
      false,
    );
    expect(document.querySelector("nav")?.hasAttribute(MARKER)).toBe(false);
    expect(document.querySelectorAll("#overview-off-style")).toHaveLength(1);
    unhide(document);
    expect(document.querySelectorAll(`[${MARKER}]`)).toHaveLength(0);
  });
  it("supports legacy markup with the heading inside the content marker", () => {
    document.body.innerHTML =
      '<main id="search"><section data-dvz-sf="aio"><h2>AI Overview</h2><p>Overview text</p></section></main>';
    expect(findOverviews(document)).toHaveLength(1);
  });
  it("collapses an empty overview shell and its show-more control", () => {
    document.body.innerHTML = `
      <main id="main">
        <div id="overview-shell" style="min-height: 480px">
          <article class="MjjYud">
            <section data-dvz-sf="aio"><h2>AI Overview</h2><p>Overview</p></section>
          </article>
          <button>Show more</button>
        </div>
        <section id="videos"><h2>Videos</h2><a href="/video">A video</a></section>
      </main>`;
    const found = findOverviews(document);
    expect(found).toContain(document.querySelector("#overview-shell"));
    expect(found).not.toContain(document.querySelector("#videos"));
  });
  it("preserves independent results inside an overview shell", () => {
    document.body.innerHTML = `
      <main id="main">
        <div id="overview-shell">
          <article class="MjjYud">
            <section data-dvz-sf="aio"><h2>AI Overview</h2><p>Overview</p></section>
          </article>
          <button>Show more</button>
          <search-widget id="separate-result"></search-widget>
        </div>
      </main>`;
    const widget = document.querySelector("#separate-result");
    if (widget)
      widget.attachShadow({ mode: "open" }).innerHTML =
        "<a>A separate result</a>";
    expect(findOverviews(document)).not.toContain(
      document.querySelector("#overview-shell"),
    );
  });
  it("hides the Ask anything prompt card but leaves other results and AI Mode", () => {
    document.body.innerHTML = `
      <nav>
        <a href="/search?q=plants&udm=50">AI Mode</a>
        <textarea aria-label="Ask anything"></textarea>
      </nav>
      <main id="main">
        <article id="ask-card" class="MjjYud">
          <form><textarea aria-label="Ask anything"></textarea></form>
        </article>
        <article id="videos" class="MjjYud"><h2>Videos</h2></article>
      </main>`;
    const found = findOverviews(document);
    expect(found).toContain(document.querySelector("#ask-card"));
    expect(found).not.toContain(document.querySelector("#videos"));
    expect(found).not.toContain(document.querySelector("nav"));
    ensureStyle(document);
    hide(found);
    expect(document.querySelector("#ask-card")?.hasAttribute(MARKER)).toBe(
      true,
    );
    unhide(document);
    expect(document.querySelector("#ask-card")?.hasAttribute(MARKER)).toBe(
      false,
    );
  });
  it("fails open without the matching heading", () => {
    fixture("plain");
    expect(findOverviews(document)).toHaveLength(0);
  });
  it("ignores matching markers outside the results column", () => {
    document.body.innerHTML =
      '<nav><section data-dvz-sf="aio"><h2>AI Overview</h2></section></nav>';
    expect(findOverviews(document)).toHaveLength(0);
    expect(RULES.length).toBeGreaterThan(0);
  });
  it("recognizes the live results landmark without a search id", () => {
    document.body.innerHTML =
      '<div role="main"><section data-dvz-sf="aio"><div role="heading">AI Overview</div></section></div>';
    expect(findOverviews(document)).toHaveLength(1);
  });
  it("leaves navigation containers untouched", () => {
    document.body.innerHTML =
      '<main><nav data-dvz-sf="aio"><h2>AI Overview</h2></nav></main>';
    expect(findOverviews(document)).toHaveLength(0);
  });
  it.each(["udm=50", "udm=2", "tbm=nws", "udm=vids"])(
    "does not hide on %s",
    (query) => {
      fixture("other");
      if (isAllResults(`https://www.google.com/search?q=plants&${query}`))
        hide(findOverviews(document));
      expect(document.querySelectorAll(`[${MARKER}]`)).toHaveLength(0);
    },
  );
});

describe("stored state and platform", () => {
  it("defaults to on and preserves explicit off", () => {
    expect(decodeState(undefined)).toBe(true);
    expect(decodeState("false")).toBe(true);
    expect(decodeState(false)).toBe(false);
    expect(NAME).toBeTruthy();
  });
  it("reads and writes the single storage key", async () => {
    const get = vi.fn().mockResolvedValue({ [STATE_KEY]: false });
    const set = vi.fn().mockResolvedValue(undefined);
    const api = { storage: { local: { get, set } } } as unknown as ExtensionApi;
    expect(await readState(api)).toBe(false);
    await writeState(api, true);
    expect(get).toHaveBeenCalledWith(STATE_KEY);
    expect(set).toHaveBeenCalledWith({ [STATE_KEY]: true });
  });
  it("prefers browser and falls back to chrome", () => {
    const globals = globalThis as unknown as {
      browser?: unknown;
      chrome?: unknown;
    };
    const originalBrowser = globals.browser;
    const originalChrome = globals.chrome;
    try {
      globals.browser = { name: "browser" };
      globals.chrome = { name: "chrome" };
      expect(extensionApi()).toEqual(globals.browser);
      delete globals.browser;
      expect(extensionApi()).toEqual(globals.chrome);
      delete globals.chrome;
      expect(() => extensionApi()).toThrow();
    } finally {
      if (originalBrowser === undefined) delete globals.browser;
      else globals.browser = originalBrowser;
      if (originalChrome === undefined) delete globals.chrome;
      else globals.chrome = originalChrome;
    }
  });
});
