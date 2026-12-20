import { readFile } from "node:fs/promises";

const json = async (path) =>
  JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

export async function generateManifest(browser) {
  if (!["chromium", "firefox"].includes(browser))
    throw new Error("Unknown browser");
  const [base, override, domains, config, pkg] = await Promise.all([
    json("../manifest/base.json"),
    json(`../manifest/${browser}.json`),
    json("../src/shared/google-domains.json"),
    json("../project.config.json"),
    json("../package.json"),
  ]);
  const manifest = {
    ...base,
    ...override,
    version: pkg.version,
    content_scripts: [
      {
        matches: domains.flatMap((domain) => [
          `https://${domain}/search*`,
          `https://www.${domain}/search*`,
        ]),
        js: ["content.js"],
        run_at: "document_start",
        all_frames: false,
      },
    ],
  };
  if (browser === "firefox")
    manifest.browser_specific_settings.gecko.id = config.firefoxId;
  return manifest;
}

export async function englishMessages() {
  const config = await json("../project.config.json");
  return {
    name: { message: config.name },
    shortName: { message: config.shortName },
    description: { message: config.description },
    actionTitle: { message: `${config.name}: ON, click to turn off` },
  };
}
