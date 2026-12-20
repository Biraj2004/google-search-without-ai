import type { ExtensionApi } from "../platform/api";
import { STATE_KEY } from "../shared/constants";

export function decodeState(value: unknown): boolean {
  return typeof value === "boolean" ? value : true;
}

export async function readState(api: ExtensionApi): Promise<boolean> {
  return decodeState((await api.storage.local.get(STATE_KEY))[STATE_KEY]);
}

export async function writeState(
  api: ExtensionApi,
  enabled: boolean,
): Promise<void> {
  await api.storage.local.set({ [STATE_KEY]: enabled });
}
