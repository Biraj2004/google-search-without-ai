import { build } from "esbuild";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { generateManifest, englishMessages } from "./generate-manifest.mjs";
import { renderIcon } from "./icons.mjs";

for (const browser of ["chromium", "firefox"]) {
  const dir = `dist/${browser}`;
  await rm(dir, { recursive: true, force: true });
  await mkdir(`${dir}/icons`, { recursive: true });
  await mkdir(`${dir}/_locales/en`, { recursive: true });
  await build({
    entryPoints: {
      background: "src/background/index.ts",
      content: "src/content/index.ts",
    },
    outdir: dir,
    bundle: true,
    format: "iife",
    target: browser === "chromium" ? "chrome120" : "firefox142",
    legalComments: "none",
  });
  await writeFile(
    `${dir}/manifest.json`,
    JSON.stringify(await generateManifest(browser), null, 2) + "\n",
  );
  await writeFile(
    `${dir}/_locales/en/messages.json`,
    JSON.stringify(await englishMessages(), null, 2) + "\n",
  );
  for (const state of ["on", "off"])
    for (const size of [16, 32, 48, 128]) {
      await writeFile(
        `${dir}/icons/${state}-${size}.png`,
        renderIcon(size, state === "on"),
      );
    }
}
