import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MARKER } from "../src/core/hider";
import type { ExtensionApi } from "../src/platform/api";

function makeApi() {
  let enabled = true;
  const clicked: Array<(tab: { id?: number; url?: string }) => void> = [];
  const changed: Array<
    (changes: Record<string, { newValue?: unknown }>, area: string) => void
  > = [];
  const api = {
    storage: {
      local: {
        get: vi.fn(async () => ({ enabled })),
        set: vi.fn(async (value: { enabled: boolean }) => {
          enabled = value.enabled;
        }),
      },
      onChanged: {
        addListener: (fn: (typeof changed)[number]) => changed.push(fn),
      },
    },
    action: {
      onClicked: {
        addListener: (fn: (typeof clicked)[number]) => clicked.push(fn),
      },
      setIcon: vi.fn(async () => {}),
      setBadgeText: vi.fn(async () => {}),
      setTitle: vi.fn(async () => {}),
    },
    runtime: {
      onInstalled: { addListener: vi.fn() },
      onStartup: { addListener: vi.fn() },
    },
    tabs: { reload: vi.fn(async () => {}) },
  };
  return { api, clicked, changed };
}

beforeEach(() => {
  vi.resetModules();
  history.replaceState(null, "", "/search?q=plants");
  document.body.innerHTML =
    '<main id="search"><section data-dvz-sf="aio"><h2>AI Overview</h2></section></main>';
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("background lifecycle", () => {
  it("reports local-setting failures without logging search data", async () => {
    const { api } = makeApi();
    api.storage.local.get = vi.fn(async () => {
      throw new Error("storage unavailable");
    });
    const report = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("browser", api as unknown as ExtensionApi);
    await import("../src/background/index");
    await vi.waitFor(() =>
      expect(report).toHaveBeenCalledWith(
        "Search AI Suggestion Off: toolbar state restore failed.",
      ),
    );
    expect(JSON.stringify(report.mock.calls)).not.toContain("plants");
  });

  it("restores the toolbar and serializes toggles without reloading AI Mode", async () => {
    const { api, clicked } = makeApi();
    vi.stubGlobal("browser", api as unknown as ExtensionApi);
    await import("../src/background/index");
    await vi.waitFor(() =>
      expect(api.action.setBadgeText).toHaveBeenCalledWith({ text: "" }),
    );
    clicked[0]?.({ id: 1, url: "https://www.google.com/search?q=plants" });
    await vi.waitFor(() => expect(api.tabs.reload).toHaveBeenCalledWith(1));
    expect(api.action.setBadgeText).toHaveBeenCalledWith({ text: "OFF" });
    clicked[0]?.({
      id: 2,
      url: "https://www.google.com/search?q=plants&udm=50",
    });
    await vi.waitFor(() =>
      expect(api.storage.local.set).toHaveBeenLastCalledWith({ enabled: true }),
    );
    expect(api.tabs.reload).toHaveBeenCalledTimes(1);
  });
});

describe("content lifecycle", () => {
  it("leaves results visible and reports setting failures without search data", async () => {
    const { api } = makeApi();
    api.storage.local.get = vi.fn(async () => {
      throw new Error("storage unavailable");
    });
    const report = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("browser", api);
    await import("../src/content/index");
    await vi.waitFor(() =>
      expect(report).toHaveBeenCalledWith(
        "Search AI Suggestion Off: could not read the local setting; leaving results visible.",
      ),
    );
    expect(document.querySelector(`[${MARKER}]`)).toBeNull();
    expect(JSON.stringify(report.mock.calls)).not.toContain("plants");
  });

  it("applies and reverses hiding when storage changes", async () => {
    const { api, changed } = makeApi();
    vi.stubGlobal("browser", api);
    await import("../src/content/index");
    await vi.waitFor(() =>
      expect(document.querySelector(`[${MARKER}]`)).not.toBeNull(),
    );
    changed[0]?.({ enabled: { newValue: false } }, "local");
    expect(document.querySelector(`[${MARKER}]`)).toBeNull();
    changed[0]?.({ enabled: { newValue: true } }, "local");
    await vi.waitFor(() =>
      expect(document.querySelector(`[${MARKER}]`)).not.toBeNull(),
    );
  });
  it("leaves AI Mode content and settings unchanged", async () => {
    history.replaceState(null, "", "/search?q=plants&udm=50");
    const { api, changed } = makeApi();
    vi.stubGlobal("browser", api);
    await import("../src/content/index");
    expect(api.storage.local.get).not.toHaveBeenCalled();
    expect(changed).toHaveLength(0);
    expect(document.querySelector(`[${MARKER}]`)).toBeNull();
  });
});
