import { deflateSync } from "node:zlib";

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const label = Buffer.from(type);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([label, data])));
  return Buffer.concat([size, label, data, checksum]);
}

// Render the original eye symbol directly so builds need no image tooling.
export function renderIcon(size, enabled) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  const foreground = enabled ? [13, 148, 136] : [100, 116, 139];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let coverage = 0;
      for (let sy = 0; sy < 4; sy++)
        for (let sx = 0; sx < 4; sx++) {
          const px = (x + (sx + 0.5) / 4) / size;
          const py = (y + (sy + 0.5) / 4) / size;
          const dx = Math.abs(px - 0.5);
          const dy = Math.abs(py - 0.5);
          const eye = dx < 0.4 && dy < 0.23 * (1 - (dx / 0.4) ** 1.6);
          const inner = dx < 0.32 && dy < 0.16 * (1 - (dx / 0.32) ** 1.6);
          const pupil = Math.hypot(dx, dy) < 0.095;
          const slash = Math.abs(py - px) < 0.044 && px > 0.19 && px < 0.81;
          if ((eye && !inner) || pupil || slash) coverage++;
        }
      const index = y * (size * 4 + 1) + 1 + x * 4;
      rows.set([...foreground, Math.round((coverage * 255) / 16)], index);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
