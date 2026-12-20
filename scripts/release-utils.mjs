export function parseVersion(value) {
  const match = /^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)$/.exec(
    value,
  );
  if (!match) return null;
  const parts = match.slice(1).map(Number);
  return parts.every(Number.isSafeInteger) ? parts : null;
}

export function compareVersions(left, right) {
  for (let index = 0; index < 3; index++) {
    if (left[index] !== right[index])
      return left[index] < right[index] ? -1 : 1;
  }
  return 0;
}

export function nextVersion(packageVersion, tags) {
  let latest = parseVersion(packageVersion);
  if (!latest) throw new Error("Package version must use major.minor.patch");
  for (const tag of tags) {
    const version = tag.startsWith("v") ? parseVersion(tag.slice(1)) : null;
    if (version && compareVersions(version, latest) > 0) latest = version;
  }
  if (!Number.isSafeInteger(latest[2] + 1))
    throw new Error("Patch version is too large");
  return [latest[0], latest[1], latest[2] + 1].join(".");
}

export function releaseNotes(version, commits) {
  const changes = commits.length
    ? commits.map(({ hash, subject }) => `- ${subject} (${hash})`).join("\n")
    : "- Source changes included in this release.";
  return `## Changes\n\n${changes}\n\n## Downloads\n\n- Chromium extension ZIP\n- Firefox extension ZIP\n\nBoth packages use version ${version}.\n`;
}
