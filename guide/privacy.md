# Privacy and data protection

## Extension data

The extension checks the current Google Search URL and page structure in the browser to identify a matching AI Overview and its follow-up prompt. A search term can be present in the URL, but the extension only reads it locally while deciding what to hide. It does not save search terms, browsing history, page content, or identifiers.

The only value the extension stores is its enabled or disabled setting, in browser-local extension storage. It does not use synced extension storage.

## Telemetry and network activity

The extension collects no telemetry. It has no analytics, usage metrics, crash or diagnostic reporting, advertising, remote configuration, or data upload. It makes no network requests.

The extension hides matching page elements with a local style marker; it does not delete results or change the search request. Turning the extension off removes its markers and restores the hidden elements. Google and the browser handle search requests and browser data independently under their own settings; this extension does not control those services.

## Permissions

The `storage` permission saves the enabled setting locally. The content script is limited to the configured Google Search paths so it can inspect and hide matching results in the page. See the [permission justification](../store/permissions-justification.md).

## Project website

The documentation website does not use analytics, advertising cookies, or third-party fonts. The browser requests site files from the hosting provider, which may process technical information such as IP addresses and request logs to serve the site. Opening an external link sends the browser to that provider.

For questions, use the [project issue tracker](https://github.com/Biraj2004/google-search-without-ai/issues). Avoid including personal search history in reports.
