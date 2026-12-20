<p align="center"><img src="assets/logo.svg" width="96" height="96" alt="Search AI Suggestion Off logo"></p>
<h1 align="center">Google Search AI Suggestion Off</h1>
<p align="center">Hide AI Overviews on Google All results with one toolbar click.</p>
<p align="center"><a href="https://biraj2004.github.io/google-search-without-ai/">Documentation</a> · <a href="https://github.com/Biraj2004/google-search-without-ai/releases">Releases</a> · <a href="https://github.com/Biraj2004/google-search-without-ai/issues">Support</a> · <a href="LICENSE">MIT License</a></p>

## What it does

Google Search AI Suggestion Off hides matching AI Overview cards and their “Ask anything” follow-up prompt on supported Google All results. The AI Mode tab and other search tabs remain available. The extension starts ON. Click its toolbar icon to switch OFF and click again to switch ON. The grey icon and OFF badge show the disabled state.

The extension keeps matching elements in the page so they can be restored. It leaves unfamiliar layouts visible.

## Install

Download the Chromium or Firefox ZIP from [GitHub releases](https://github.com/Biraj2004/google-search-without-ai/releases). Store listings are not published yet.

For local installation in Chrome, Edge, Brave, Vivaldi, Opera, Arc or Firefox desktop, follow the [installation guide](guide/installation.md). Browser controls vary.

## Usage and support

- [Usage](guide/usage.md) explains the toolbar toggle.
- [How it works](guide/how-it-works.md) describes the supported layout.
- [FAQ](guide/faq.md) and [troubleshooting](guide/troubleshooting.md) cover common questions.
- [Report a problem](https://github.com/Biraj2004/google-search-without-ai/issues) with the browser version, Google domain and language. Remove personal information from screenshots.

![Toolbar and page decisions](assets/decision.svg)

![Extension architecture](assets/architecture.svg)

## Privacy

The extension checks the current Google search URL and page structure locally. It stores only the ON/OFF setting in local extension storage; it does not collect telemetry, analytics, crash reports, or search history, and it makes no network requests. Matching page elements are hidden, not deleted. See [privacy and data protection](guide/privacy.md) and the [store data disclosure](store/data-disclosure.md).

## Browser support

| Browser                                  | Build    | Status                                             |
| ---------------------------------------- | -------- | -------------------------------------------------- |
| Chrome, Edge, Brave, Vivaldi, Opera, Arc | Chromium | Shared package, browser-specific validation needed |
| Firefox desktop                          | Firefox  | Separate Manifest V3 package                       |
| Firefox Android and Safari               | None     | No targeted build                                  |

## Develop

Use Node.js 22 or newer.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run package
```

The documentation site is built from `website/` into `docs/` for GitHub Pages. See the [website development guide](website/README.md) for builds and browser tests. Run `npm run assets:generate` to regenerate the original icon and promotional artwork.

See [CONTRIBUTING.md](CONTRIBUTING.md), the [development guide](guide/development.md), and [store materials](store/assets.md).

## Releases

Extension source, manifest, packaging, version-configuration or toolbar-logo changes pushed to the default branch trigger the release workflow. It validates the extension and prepares version-tagged Chromium and Firefox ZIPs with release notes. Website-, test- and documentation-only changes do not trigger an extension release.

The [latest release](https://github.com/Biraj2004/google-search-without-ai/releases/latest) contains the automated Chromium and Firefox packages. An earlier tag-push permission failure was fixed by granting write access to the release job; see the [release guide](guide/development.md#release).

## License and credits

Search AI Suggestion Off is developed by [Biraj Sarkar](https://github.com/Biraj2004) and distributed under the [MIT License](LICENSE). The crossed AI mark, icons and diagrams are original project artwork. The [credits page](https://biraj2004.github.io/google-search-without-ai/credits/) lists website tools and design references.

Search AI Suggestion Off is independent and is not affiliated with, endorsed by or sponsored by Google. Google and Google Search are trademarks of Google LLC.
