import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve, join, relative, sep } from "node:path";
import { readdir } from "node:fs/promises";
import {
  render,
  brand,
  pages,
  pagePaths,
  questions,
  repository,
  siteUrl,
} from "../.ssr/entry-server.js";

const output = resolve("website/dist");
const docs = resolve("docs");
const template = await readFile(join(output, "index.html"), "utf8");
const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const urlFor = (path) => new URL(path.slice(1), siteUrl).href;
const structured = (path) => ({
  "@context": "https://schema.org",
  "@type":
    path === "/faq/"
      ? "FAQPage"
      : path === "/"
        ? "SoftwareApplication"
        : "WebPage",
  name: path === "/" ? brand : pages[path].title,
  description: pages[path].description,
  url: urlFor(path),
  ...(path === "/"
    ? {
        applicationCategory: "BrowserApplication",
        operatingSystem: ["Chrome", "Chromium", "Firefox desktop"],
        license: "https://opensource.org/license/mit/",
        author: { "@type": "Person", name: "Biraj Sarkar" },
        sameAs: repository,
        downloadUrl: `${repository}/releases`,
        softwareRequirements:
          "Chrome or a Chromium-compatible desktop browser, or Firefox desktop. Google Search on google.com or google.co.in.",
        featureList: [
          "Hide matching AI Overviews on supported Google Search All results",
          "Hide the labelled Ask anything follow-up prompt on All results",
          "Keep AI Mode and other search tabs available",
          "Toggle hiding on or off from the browser toolbar",
          "Store only the ON/OFF preference locally",
        ],
      }
    : {}),
  ...(path === "/faq/"
    ? {
        mainEntity: questions.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }
    : {}),
});

if (
  !template.includes("<!-- app-html -->") ||
  !template.includes("<!-- page-meta -->")
) {
  throw new Error("Missing page markers in the built HTML");
}
for (const path of pagePaths) {
  const page = pages[path];
  const meta = `<title>${escape(page.title)}</title>
    <meta name="description" content="${escape(page.description)}" />
    <link rel="canonical" href="${urlFor(path)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escape(brand)}" />
    <meta property="og:title" content="${escape(page.title)}" />
    <meta property="og:description" content="${escape(page.description)}" />
    <meta property="og:url" content="${urlFor(path)}" />
    <meta property="og:image" content="${new URL("social.png", siteUrl).href}" />
    <meta property="og:image:alt" content="Search AI Suggestion Off browser extension" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(page.title)}" />
    <meta name="twitter:description" content="${escape(page.description)}" />
    <meta name="twitter:image" content="${new URL("social.png", siteUrl).href}" />
    <script type="application/ld+json">${JSON.stringify(structured(path)).replaceAll("<", "\\u003c")}</script>`;
  const html = template
    .replace(/<title>[^<]*<\/title>/, "")
    .replace("<!-- page-meta -->", meta)
    .replace("<!-- app-html -->", render(path))
    .replace(/[ \t]+(?=\r?\n)/g, "");
  const dir = join(output, path.slice(1));
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), html);
}
await writeFile(
  join(output, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pagePaths.map((path) => `<url><loc>${urlFor(path)}</loc></url>`).join("")}</urlset>\n`,
);
await writeFile(
  join(output, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", siteUrl).href}\n`,
);
await writeFile(
  join(output, "llms.txt"),
  `# ${brand}

> ${brand} is an open-source browser extension that hides matching AI Overviews and their labelled Ask anything follow-up prompts on Google Search's All results tab. The AI Mode tab and other search tabs remain available.

## Quick facts

- **What it does:** Hides matching AI Overview cards and their labelled Ask anything follow-up prompts on supported Google Search All results pages. It does not remove ordinary results.
- **Toggle:** The extension starts enabled. Use its toolbar button to turn hiding off or on.
- **Supported domains:** google.com and google.co.in. Other domains and languages have not been verified.
- **Browsers:** Chrome and Chromium-compatible desktop browsers, plus Firefox desktop. Separate packages are provided for Chromium and Firefox.
- **Privacy:** Search URL and page structure are checked locally. The extension stores only the ON/OFF setting, collects no telemetry or analytics, and makes no network requests. Matching elements are hidden, not deleted.
- **Limitations:** Google can change its page layouts. Unrecognized layouts are left visible.
- **License:** MIT.

## Official links

- [Homepage](${urlFor("/")})
- [Installation and usage](${urlFor("/guide/")})
- [Frequently asked questions](${urlFor("/faq/")})
- [Privacy](${urlFor("/privacy/")})
- [Terms of use](${urlFor("/terms/")})
- [Credits and license](${urlFor("/credits/")})
- [Source code](${repository})
- [Browser package releases](${repository}/releases)
`,
);
await writeFile(join(output, ".nojekyll"), "");

// Only replace files previously generated by this build.
const manifest = join(docs, ".site-files.json");
let previous = [];
try {
  previous = JSON.parse(await readFile(manifest, "utf8"));
} catch {
  /* First build */
}
for (const file of previous) {
  const target = resolve(docs, file);
  if (!target.startsWith(docs + sep)) throw new Error("Invalid generated path");
  await rm(target, { force: true });
}
async function list(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await list(path)));
    else files.push(relative(output, path).split(sep).join("/"));
  }
  return files;
}
const files = (await list(output)).sort();
for (const file of files) {
  const destination = join(docs, file);
  await mkdir(resolve(destination, ".."), { recursive: true });
  await cp(join(output, file), destination);
}
await writeFile(manifest, JSON.stringify(files, null, 2) + "\n");
