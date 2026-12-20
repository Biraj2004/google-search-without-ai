# Store assets

Build output includes original PNG icons at 16, 32, 48 and 128 pixels. The SVG source is in [assets/logo.svg](../assets/logo.svg).

Prepare screenshots at 1280 × 800, a small promotional tile at 440 × 280, and optionally a marquee at 1400 × 560. Capture All results and the OFF toolbar state. Check each store's current upload form for accepted formats and dimensions.

Generated layout placeholders are in `store/placeholders/`. Replace the screenshot placeholder with a real capture before submission. Regenerate the artwork with `node scripts/export-assets.mjs`.
