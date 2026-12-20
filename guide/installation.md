# Installation

Store listings are pending. Once published, use the Chrome Web Store for Chrome and compatible Chromium browsers, Edge Add-ons for Edge, or Firefox Add-ons for Firefox. Availability and installation controls vary by browser.

## Load locally

Run `npm ci` and `npm run build` from the repository.

- Chrome, Brave, Vivaldi and Arc: open the browser's extensions page, enable developer mode, choose **Load unpacked**, and select `dist/chromium`.
- Edge: open `edge://extensions`, enable developer mode, then choose **Load unpacked** and select `dist/chromium`.
- Opera: open the extensions manager, enable developer mode, and load the unpacked Chromium directory.
- Firefox desktop: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `dist/firefox/manifest.json`. Temporary add-ons are removed when Firefox restarts.

Pin the toolbar action if it is hidden in the browser's extensions menu.
