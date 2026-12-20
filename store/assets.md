# Store assets

The original toolbar icons are generated at 16, 32, 48 and 128 pixels from the project artwork. The SVG sources are [on](../assets/logo.svg) and [off](../assets/logo-off.svg).

The Chrome Web Store artwork is ready in [chrome](chrome/).

| Asset                                     | Size       | Purpose                |
| ----------------------------------------- | ---------- | ---------------------- |
| [promo-small.png](chrome/promo-small.png) | 440 × 280  | Small promotional tile |
| [marquee.png](chrome/marquee.png)         | 1400 × 560 | Optional marquee tile  |

Regenerate the artwork with `npm run assets:generate`. Editable SVG sources accompany the PNGs.

The [Chrome artwork folder](chrome/) also contains 1280 × 800 demonstration captures. The built extension runs on a clearly labeled sample page. The ON capture shows the overview hidden and the OFF capture shows it restored. Run `npm run store:capture` after installing Playwright Chromium to regenerate them.

For a live Google results capture, use a clean browser profile with the extension installed and remove personal information. Live layouts vary by region and query. Review all images against the current store submission form before uploading.

See the [Chrome Web Store image requirements](https://developer.chrome.com/docs/webstore/images).
