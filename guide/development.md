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

Update the version in `package.json` and the changelog, run the checks above, then create the packages. Inspect both builds in their browsers before submitting to a store. Tag releases with `vMAJOR.MINOR.PATCH`.

## Safari

A future Safari version would need a Safari Web Extension project, a compatible manifest and testing in Safari. No Safari package is produced today.
