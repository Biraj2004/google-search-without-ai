export const MARKER = "data-overview-off-hidden";
const STYLE_ID = "overview-off-style";

export function ensureStyle(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `[${MARKER}] { display: none !important; }`;
  (doc.head ?? doc.documentElement)?.append(style);
}

export function hide(elements: readonly Element[]): void {
  for (const element of elements) element.setAttribute(MARKER, "");
}

export function unhide(root: ParentNode): void {
  for (const element of root.querySelectorAll(`[${MARKER}]`))
    element.removeAttribute(MARKER);
}
