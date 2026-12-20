import { describe, expect, it } from "vitest";
import {
  generateManifest,
  englishMessages,
} from "../scripts/generate-manifest.mjs";
import { renderIcon } from "../scripts/icons.mjs";
import { zip } from "../scripts/package.mjs";
import { inflateRawSync } from "node:zlib";
import { readFile } from "node:fs/promises";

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
    const messages = await englishMessages();
    expect(chromium.name).toBe("__MSG_name__");
    expect(chromium.short_name).toBe("__MSG_shortName__");
    expect(messages.name.message).toBe("Search AI Suggestion Off");
    expect(messages.shortName.message).toBe("SearchAI Off");
    expect(messages.shortName.message.length).toBeLessThanOrEqual(12);
    await expect(generateManifest("unknown")).rejects.toThrow();
  });
  it("renders PNG icons at the requested dimensions", () => {
    const png = renderIcon(32, true);
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(32);
    expect(renderIcon(32, false).equals(png)).toBe(false);
  });
  it("keeps every toolbar icon in sync with the vector mark", async () => {
    for (const state of ["on", "off"]) {
      for (const size of [16, 32, 48, 128]) {
        const png = await readFile(`assets/icons/${state}-${size}.png`);
        expect(png.readUInt32BE(16)).toBe(size);
        expect(png.readUInt32BE(20)).toBe(size);
        expect(png.equals(renderIcon(size, state === "on"))).toBe(true);
      }
    }
  });
  it("includes the new mark in sharing and promotional artwork", async () => {
    const logo = await readFile("assets/logo.svg", "utf8");
    const monogram = logo.match(/<path fill-rule="evenodd" d="([^"]+)"/)?.[1];
    expect(monogram).toBeTruthy();
    for (const [file, width, height] of [
      ["assets/social", 1200, 630],
      ["store/chrome/promo-small", 440, 280],
      ["store/chrome/marquee", 1400, 560],
    ]) {
      expect(await readFile(`${file}.svg`, "utf8")).toContain(monogram);
      const png = await readFile(`${file}.png`);
      expect(png.readUInt32BE(16)).toBe(width);
      expect(png.readUInt32BE(20)).toBe(height);
    }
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
