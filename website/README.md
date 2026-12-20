# Documentation website

The site uses React, Motion, Lucide and Vite. Pages are rendered to static HTML for GitHub Pages. Navigation and FAQ disclosures work without JavaScript. The interactive example uses a small React enhancement.

## Develop

```sh
npm ci
npm run site:dev
```

## Build and verify

```sh
npm run site:typecheck
npx playwright install chromium
npm run site:test
```

`site:test` builds the extension and site, then runs Chromium tests against the production preview. It checks the extension with a controlled Google results fixture and covers the site at mobile, tablet and desktop sizes in both themes.

```sh
npm run site:build
npm run site:preview
```

The build copies generated files into `docs/` for GitHub Pages. Commit the generated files with changes to the site. The build only replaces files listed in `docs/.site-files.json`.

Configure GitHub Pages to use **GitHub Actions** as its source. The Pages workflow deploys the committed `docs/` output from the default branch. The project base path and canonical URL are configured for `Biraj2004/google-search-without-ai`. Update `website/vite.config.ts` and `website/src/site-data.ts` if the repository moves.

The repository uses three workflows: continuous integration validates the extension and website, the release workflow builds and publishes browser packages, and the Pages workflow deploys the committed website. Pages deployment is a single job, so it appears as one check. Markdown-only changes do not run extension releases.

## Content and artwork

Edit page content in `src/App.tsx`, metadata and FAQ answers in `src/site-data.ts`, and styles in `src/styles.css`. The build generates canonical links, structured data, a sitemap, robots.txt, llms.txt and license notices for bundled packages. Keep FAQ structured data and the AI-readable `llms.txt` aligned with the visible product behavior and privacy documentation.

Original artwork lives in `assets/`. Run `npm run assets:generate` from the repository root to regenerate the PNG icons and Chrome promotional artwork.
