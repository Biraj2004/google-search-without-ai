<p align="center"><img src="assets/logo.svg" width="96" alt="Overview Off logo"></p>
<h1 align="center">Overview Off</h1>
<p align="center">Hide AI Overviews on Google All results with one toolbar click.</p>
<p align="center">
  <img alt="CI: local checks" src="https://img.shields.io/badge/CI-local%20checks-blue">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-blue">
  <img alt="Chrome Web Store: pending" src="https://img.shields.io/badge/Chrome%20Web%20Store-pending-lightgrey">
  <img alt="Firefox Add-ons: pending" src="https://img.shields.io/badge/Firefox%20Add--ons-pending-lightgrey">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen">
</p>

## What it does

Overview Off hides the AI Overview container on supported Google All results. AI Mode and other search tabs remain available. Click the toolbar icon to turn it off or on.

## Why

Some people prefer to start with the regular search results and choose when to open AI Mode.

## Features

- One click, no popup or settings page.
- The browser remembers the setting. The grey icon and OFF badge indicate the disabled state.
- Reversible hiding; matching nodes are kept in the page.
- Local rules and no extension network requests.

## Screenshots

TODO: Add a 1280 × 800 screenshot of All results and one showing the OFF badge. Store image specifications are in [store/assets.md](store/assets.md).

## Install

Store listings are not published yet. TODO: Add Chrome Web Store, Edge Add-ons and Firefox Add-ons URLs once published.

For local installation in Chrome, Edge, Brave, Vivaldi, Opera, Arc or Firefox, see the [installation guide](guide/installation.md).

## Usage

The extension starts ON. Click its toolbar icon to switch OFF; click again to switch ON. See [usage](guide/usage.md).

## How it works

![Toolbar and page decisions](assets/decision.svg)

![Extension architecture](assets/architecture.svg)

The detector requires the observed overview attribute and heading inside the results area. Unrecognized layouts remain visible. Read [how it works](guide/how-it-works.md).

## Browser support

| Browser                                  | Build    | Status                                                     |
| ---------------------------------------- | -------- | ---------------------------------------------------------- |
| Chrome, Edge, Brave, Vivaldi, Opera, Arc | Chromium | Shared package; local validation required for each browser |
| Firefox desktop                          | Firefox  | Separate Manifest V3 package                               |
| Firefox Android                          | Firefox  | Not targeted or tested                                     |
| Safari                                   | None     | No build                                                   |

## Privacy and permissions

The extension stores only its ON/OFF setting locally. It requests storage and access to the listed Google search paths to change the page. It does not collect data or make network requests. See [privacy](guide/privacy.md).

## Help

Read the [FAQ](guide/faq.md) and [troubleshooting guide](guide/troubleshooting.md). Report a layout change using the bug report template.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [development guide](guide/development.md). TODO: Replace the repository links in the store listing after choosing the GitHub owner and slug.

## Roadmap

- Verify more Google domains and localized headings from real results.
- Review additional layouts using saved, minimal fixtures.
- Prepare store listings and screenshots.

## Licence

MIT. See [LICENSE](LICENSE).

## Credits and attribution

Built with TypeScript (Apache-2.0), esbuild, Vitest, jsdom, ESLint, Prettier and typescript-eslint (MIT), and web-ext (MPL-2.0). The logo and diagrams are original project artwork.

## Disclaimer

Overview Off is not affiliated with, endorsed by or sponsored by Google. Google and Google Search are trademarks of Google LLC.

## Support

Use the repository issue tracker when the repository is published. TODO: Add the support URL.
