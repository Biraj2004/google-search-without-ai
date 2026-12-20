import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import { renderIcon } from "./icons.mjs";

const config = JSON.parse(await readFile("project.config.json", "utf8"));
const logo = await readFile("assets/logo.svg", "utf8");
const escapeXml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const name = escapeXml(config.shortName);
const fullName = escapeXml(config.name);
const mark = (x, y, size) =>
  logo.replace(
    "<svg ",
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" `,
  );

function promo(width, height, large) {
  const content = large
    ? `${mark(78, 158, 190)}
      <text x="300" y="240" font-size="64" font-weight="700">${name}</text>
      <text x="302" y="293" font-size="28" fill="#bbd9c8">Hide AI Overviews on All results</text>
      <g transform="translate(885 96)">
        <rect width="430" height="368" rx="20" fill="#f4f5e9"/>
        <path d="M0 52 H430" stroke="#c5d1c5"/>
        <circle cx="25" cy="26" r="5" fill="#709888"/>
        <circle cx="43" cy="26" r="5" fill="#709888"/>
        <rect x="30" y="86" width="310" height="18" rx="9" fill="#d5dfd4"/>
        <rect x="30" y="133" width="180" height="12" rx="6" fill="#39775e"/>
        <path d="M30 173 H396 M30 260 H396" stroke="#c5d1c5"/>
        <rect x="30" y="192" width="245" height="12" rx="6" fill="#39775e"/>
        <rect x="30" y="219" width="350" height="8" rx="4" fill="#9aafa1"/>
        <rect x="30" y="280" width="210" height="12" rx="6" fill="#39775e"/>
        <rect x="30" y="308" width="320" height="8" rx="4" fill="#9aafa1"/>
      </g>`
    : `${mark(27, 76, 112)}
      <text x="151" y="130" font-size="31" font-weight="700">${name}</text>
      <text x="152" y="158" font-size="16" fill="#bbd9c8">Hide AI Overviews</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#103c32"/>
  <path d="M0 ${height - 12} H${width}" stroke="#93e2b6" stroke-width="4"/>
  <g font-family="Arial, sans-serif" fill="#f4f5e9">${content}</g>
</svg>\n`;
}

await mkdir("assets/icons", { recursive: true });
await mkdir("store/chrome", { recursive: true });
for (const state of ["on", "off"]) {
  for (const size of [16, 32, 48, 128]) {
    await writeFile(
      `assets/icons/${state}-${size}.png`,
      renderIcon(size, state === "on"),
    );
  }
}
for (const [name, width, height, large] of [
  ["promo-small", 440, 280, false],
  ["marquee", 1400, 560, true],
]) {
  const svg = promo(width, height, large);
  await writeFile(`store/chrome/${name}.svg`, svg);
  await writeFile(`store/chrome/${name}.png`, new Resvg(svg).render().asPng());
}
const social = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#103c32"/>
  ${mark(72, 70, 118)}
  <g fill="#f4f5e9" font-family="Arial, sans-serif">
    <text x="72" y="310" font-size="58" font-weight="700">${fullName}</text>
    <text x="76" y="384" font-size="32" fill="#bbd9c8">Hide AI Overviews on Google Search</text>
  </g>
  <path d="M72 540 H1128" stroke="#93e2b6" stroke-width="4"/>
</svg>\n`;
await writeFile("assets/social.svg", social);
await writeFile("assets/social.png", new Resvg(social).render().asPng());
