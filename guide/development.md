# Development

Use Node 22 or newer and npm.

The build uses the browser background formats described in [Chrome's background manifest reference](https://developer.chrome.com/docs/extensions/reference/manifest/background) and [Mozilla's background reference](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background). Firefox's [browser-specific settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings) describe the ID, minimum version and data declaration. See also [Microsoft's porting guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/developer-guide/port-chrome-extension).

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run lint:firefox
npm run package
```

Load the output using the [installation guide](installation.md). Packages are written to `artifacts/` with the manifest at the archive root.

## Update detection

Inspect a real result and record the observed heading, container and surrounding navigation. Update `src/core/rules.ts` only when the match is specific to the overview. Add a minimal fixture and tests for All, AI Mode and other tabs. Never infer translations from English.

## Add a domain

Verify the domain serves Google search, add it to `src/shared/google-domains.json`, and update mode tests and this guide. The manifest generator reads the same list.

## Release

The [release workflow](../.github/workflows/release.yml) runs on pushes to `master` that change extension source, manifests, build scripts, tests, project configuration, the extension logo sources or the release workflow itself. Changes limited to Markdown files, documentation folders or the website do not trigger a release. A push containing both documentation and qualifying code changes does trigger it.

The workflow runs the checks, increments the patch version and builds both ZIPs with the commit summaries. The [Actions page](https://github.com/Biraj2004/google-search-without-ai/actions/workflows/release.yml) shows release runs separately from Pages deployments.

The [v1.0.4 workflow run](https://github.com/Biraj2004/google-search-without-ai/actions/runs/50641670392) failed to push its tag with HTTP 403. The [v1.0.4 release](https://github.com/Biraj2004/google-search-without-ai/releases/tag/v1.0.4) was published manually with both packages. Automatic publication has not succeeded in the observed runs.

The version change is committed on the release tag. The default branch keeps its base version. The next release uses the highest version tag or the package version, whichever is newer. For a major or minor change, update the base version in `package.json` and `package-lock.json` before pushing. The next release increments that base patch.

Each qualifying push is intended to produce one release, including pushes containing multiple commits. The workflow queues overlapping runs and reuses the version tag when retrying a run after the tag was created. A GitHub release must be published successfully for the ZIPs to appear on the releases page.

## Safari

A future Safari version would need a Safari Web Extension project, a compatible manifest and testing in Safari. No Safari package is produced today.
