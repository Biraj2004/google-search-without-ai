import { isAllResults } from "../core/mode";
import { readState, writeState } from "../core/state";
import { extensionApi, type TabInfo } from "../platform/api";
import { NAME } from "../shared/constants";

const api = extensionApi();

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
  pending = pending.then(() => toggle(tab)).catch(() => undefined);
});
api.runtime.onInstalled.addListener(() => {
  void restore().catch(() => undefined);
});
api.runtime.onStartup.addListener(() => {
  void restore().catch(() => undefined);
});
api.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && "enabled" in changes)
    void restore().catch(() => undefined);
});
void restore().catch(() => undefined);
