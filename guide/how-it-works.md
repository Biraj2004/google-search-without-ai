# How it works

![Decision flow](../assets/decision.svg)

The content script checks the URL before reading the setting. It skips other search modes, including `udm=50`. On supported All results, it looks for the exact **AI Overview** heading and Google's overview-content marker. Current Google layouts can render those in separate result elements; the extension hides the heading block and the result card containing the matching marker. It also hides an **Ask anything** follow-up prompt when Google exposes it as a labelled search control on the All results page. If an overview shell contains only the detected overview and its **Show more** control, that empty shell is hidden too so it does not leave a reserved blank area. Other result content prevents the shell from being hidden. Removing the markers restores the page.

On 20 December 2026, a live English Google result for “avengers kang dynasty” showed the **AI Overview** heading outside the element with `data-dvz-sf="aio"`. The overview body and its heading were separate parts of the result card. The detector now handles that structure while leaving neighboring web results alone. This is one observed layout, not a guarantee for every region or query.

The overview detector requires both the content marker and an exact heading in the results area. The follow-up prompt detector uses its accessible label or placeholder and stays scoped to result content; it does not hide the AI Mode tab. No localized headings or prompt labels have been verified, so they are not included. If Google changes the layout, unfamiliar content is left visible until a release updates the rule.

![Architecture](../assets/architecture.svg)
