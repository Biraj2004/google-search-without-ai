# How it works

![Decision flow](../assets/decision.svg)

The content script checks the URL before reading the setting. It skips other search modes, including `udm=50`. When enabled, it marks a matching container and applies a stylesheet. Removing the marker restores the page.

On 20 December 2026, a live English Google result for “what is photosynthesis” showed an **AI Overview** heading inside a container with `data-dvz-sf="aio"`. The AI Mode link was outside that container and opened a URL with `udm=50`. This observation is one layout, not a guarantee for every region or query.

The rule requires both the attribute and exact heading within the results area. No localized headings have been verified, so they are not included. If the layout changes, detection may stop until a release updates the rule.

![Architecture](../assets/architecture.svg)
