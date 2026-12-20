import { isAllResults } from "../core/mode";
import { readState, writeState } from "../core/state";
import { extensionApi, type TabInfo } from "../platform/api";
import { NAME } from "../shared/constants";

const api = extensionApi();

function reportFailure(operation: string): void {
  console.error(`Search AI Suggestion Off: ${operation} failed.`);
}

async function showState(enabled: boolean): Promise<void> {
  const path = Object.fromEntries(
    [16, 32, 48, 128].map((size) => [
      String(size),
      `icons/${enabled ? "on" : "off"}-${size}.png`,
    ]),
  );
  await Promise.all([
    api.action.setIcon({ path }),
    api.action.setBadgeText({ text: enabled ? "" : "OFF" }),
    api.action.setTitle({
      title: `${NAME}: ${enabled ? "ON, click to turn off" : "OFF, click to turn on"}`,
    }),
  ]);
}

async function restore(): Promise<void> {
  await showState(await readState(api));
}

async function toggle(tab: TabInfo): Promise<void> {
  const enabled = !(await readState(api));
  await writeState(api, enabled);
  await showState(enabled);
  if (tab.id !== undefined && tab.url && isAllResults(tab.url))
    await api.tabs.reload(tab.id);
}

// Serialize clicks so rapid presses do not read the same previous value.
let pending: Promise<void> = Promise.resolve();
api.action.onClicked.addListener((tab) => {
  pending = pending
    .then(() => toggle(tab))
    .catch(() => {
      reportFailure("toolbar toggle");
    });
});
api.runtime.onInstalled.addListener(() => {
  void restore().catch(() => reportFailure("toolbar state restore"));
});
api.runtime.onStartup.addListener(() => {
  void restore().catch(() => reportFailure("toolbar state restore"));
});
api.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && "enabled" in changes)
    void restore().catch(() => reportFailure("toolbar state restore"));
});
void restore().catch(() => reportFailure("toolbar state restore"));
