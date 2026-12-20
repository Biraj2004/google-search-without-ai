export interface EventPort<T extends (...args: never[]) => void> {
  addListener(listener: T): void;
}

export interface TabInfo {
  id?: number;
  url?: string;
}
export interface StorageChange {
  oldValue?: unknown;
  newValue?: unknown;
}
export interface ExtensionApi {
  storage: {
    local: {
      get(key: string): Promise<Record<string, unknown>>;
      set(value: Record<string, unknown>): Promise<void>;
    };
    onChanged: EventPort<
      (changes: Record<string, StorageChange>, area: string) => void
    >;
  };
  action: {
    onClicked: EventPort<(tab: TabInfo) => void>;
    setIcon(details: { path: Record<string, string> }): Promise<void>;
    setBadgeText(details: { text: string }): Promise<void>;
    setTitle(details: { title: string }): Promise<void>;
  };
  runtime: {
    onInstalled: EventPort<() => void>;
    onStartup: EventPort<() => void>;
  };
  tabs: { reload(id: number): Promise<void> };
}

// Modern Chromium and Firefox expose promises for these MV3 calls.
export function extensionApi(): ExtensionApi {
  const globals = globalThis as unknown as {
    browser?: ExtensionApi;
    chrome?: ExtensionApi;
  };
  const api = globals.browser ?? globals.chrome;
  if (!api) throw new Error("Extension API unavailable");
  return api;
}
