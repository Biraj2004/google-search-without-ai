import { GOOGLE_DOMAINS } from "../shared/constants";

export function isGoogleSearch(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      GOOGLE_DOMAINS.some(
        (domain) =>
          parsed.hostname === domain || parsed.hostname === `www.${domain}`,
      ) &&
      parsed.pathname === "/search"
    );
  } catch {
    return false;
  }
}

export function isAllResults(url: string): boolean {
  if (!isGoogleSearch(url)) return false;
  const params = new URL(url).searchParams;
  // Other verticals use udm or tbm; unknown values are left alone too.
  return !params.get("udm") && !params.get("tbm");
}
