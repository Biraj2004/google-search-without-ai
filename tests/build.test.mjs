import { describe, expect, it } from "vitest";
import {
  generateManifest,
  englishMessages,
} from "../scripts/generate-manifest.mjs";
import { renderIcon } from "../scripts/icons.mjs";
import { zip } from "../scripts/package.mjs";
import { inflateRawSync } from "node:zlib";

describe("build outputs", () => {
  it("generates browser specific backgrounds and search matches", async () => {
    const chromium = await generateManifest("chromium");
    const firefox = await generateManifest("firefox");
    expect(chromium.background).toEqual({ service_worker: "background.js" });
    expect(firefox.background).toEqual({ scripts: ["background.js"] });
    expect(
      firefox.browser_specific_settings.gecko.data_collection_permissions
        .required,
    ).toEqual(["none"]);
    expect(chromium.content_scripts[0].matches).toContain(
      "https://www.google.co.in/search*",
    );
    expect((await englishMessages()).name.message).toBeTruthy();
    await expect(generateManifest("unknown")).rejects.toThrow();
  });
  it("renders PNG icons at the requested dimensions", () => {
    const png = renderIcon(32, true);
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(32);
    expect(renderIcon(32, false).equals(png)).toBe(false);
  });
  it("creates deterministic archives with readable entries", () => {
    const entries = [{ name: "manifest.json", data: Buffer.from("{}") }];
    const archive = zip(entries);
    expect(zip(entries).equals(archive)).toBe(true);
    const length = archive.readUInt32LE(18);
    const start = 30 + archive.readUInt16LE(26);
    expect(
      inflateRawSync(archive.subarray(start, start + length)).toString(),
    ).toBe("{}");
    expect(archive.readUInt32LE(archive.length - 22)).toBe(0x06054b50);
  });
});
