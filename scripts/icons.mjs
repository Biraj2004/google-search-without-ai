import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Use the same vector artwork for the website, store and toolbar.
export function renderIcon(size, enabled) {
  const path = resolve("assets", `logo${enabled ? "" : "-off"}.svg`);
  let svg = readFileSync(path, "utf8");
  if (size === 128) {
    // The store icon uses a centered mark with transparent padding.
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${svg.replace("<svg ", '<svg x="13" y="13" width="102" height="102" ')}</svg>`;
  }
  return new Resvg(svg, { fitTo: { mode: "width", value: size } })
    .render()
    .asPng();
}
