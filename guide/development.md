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

The [release workflow](../.github/workflows/release.yml) runs on pushes to `master` that change extension source (excluding the website server entry), manifest files, toolbar logo files, package/build scripts, package configuration or the release workflow. It does not trigger for tests, website-only changes or documentation-only changes. A push containing both documentation and a qualifying extension change does trigger it.

The workflow validates the extension, increments the patch version, creates the version tag and publishes both ZIPs with a release summary. Its job has the required `contents: write` permission. The [Actions page](https://github.com/Biraj2004/google-search-without-ai/actions/workflows/release.yml) shows release runs separately from Pages deployments.

The v1.0.4 tag push initially failed with HTTP 403 because the workflow did not have write permission. That was fixed before v1.0.5. The [v1.0.6 release](https://github.com/Biraj2004/google-search-without-ai/releases/tag/v1.0.6) was published automatically with Chromium and Firefox packages; its [release workflow run](https://github.com/Biraj2004/google-search-without-ai/actions/runs/50658709427) succeeded.

The version change is committed on the release tag. The default branch keeps its base version. The next release uses the highest version tag or the package version, whichever is newer. For a major or minor change, update the base version in `package.json` and `package-lock.json` before pushing. The next release increments that base patch.

Each qualifying push is intended to produce one release, including pushes containing multiple commits. The workflow queues overlapping runs and reuses the version tag when retrying a run after the tag was created. A GitHub release must be published successfully for the ZIPs to appear on the releases page.

## Safari

A future Safari version would need a Safari Web Extension project, a compatible manifest and testing in Safari. No Safari package is produced today.
