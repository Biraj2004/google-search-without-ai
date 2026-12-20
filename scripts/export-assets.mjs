import { mkdir, writeFile } from "node:fs/promises";
import { deflateSync, inflateSync } from "node:zlib";
import { crc32, renderIcon } from "./icons.mjs";

function chunk(type, data) {
  const label = Buffer.from(type);
  const size = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(Buffer.concat([label, data])));
  return Buffer.concat([size, label, data, checksum]);
}

function png(width, height, rows) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// These are layout placeholders; replace them with final store artwork.
function artwork(width, height, screenshot) {
  const rows = Buffer.alloc((width * 4 + 1) * height);
  const size = Math.floor(Math.min(width, height) * 0.62);
  const icon = renderIcon(size, true);
  const pixels = inflateSync(icon.subarray(41, 41 + icon.readUInt32BE(33)));
  const left = Math.floor((width - size) / 2);
  const top = Math.floor((height - size) / 2);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * (width * 4 + 1) + 1 + x * 4;
      const inset =
        screenshot &&
        x > width * 0.08 &&
        x < width * 0.92 &&
        y > height * 0.12 &&
        y < height * 0.88;
      const base = inset ? [226, 232, 240] : [15, 23, 42];
      const ix = x - left;
      const iy = y - top;
      if (ix >= 0 && ix < size && iy >= 0 && iy < size) {
        const p = iy * (size * 4 + 1) + 1 + ix * 4;
        const alpha = (pixels[p + 3] ?? 0) / 255;
        for (let c = 0; c < 3; c++)
          rows[i + c] = Math.round(
            (pixels[p + c] ?? 0) * alpha + base[c] * (1 - alpha),
          );
      } else {
        rows.set(base, i);
      }
      rows[i + 3] = 255;
    }
  }
  return png(width, height, rows);
}

await mkdir("assets/icons", { recursive: true });
await mkdir("store/placeholders", { recursive: true });
for (const state of ["on", "off"]) {
  for (const size of [16, 32, 48, 128]) {
    await writeFile(
      `assets/icons/${state}-${size}.png`,
      renderIcon(size, state === "on"),
    );
  }
}
await writeFile("store/placeholders/promo-small.png", artwork(440, 280, false));
await writeFile("store/placeholders/marquee.png", artwork(1400, 560, false));
await writeFile("store/placeholders/screenshot.png", artwork(1280, 800, true));
