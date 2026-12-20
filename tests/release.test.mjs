import { describe, expect, it } from "vitest";
import {
  compareVersions,
  nextVersion,
  parseVersion,
  releaseNotes,
} from "../scripts/release-utils.mjs";

describe("release versions", () => {
  it("increments the highest package or release version", () => {
    expect(nextVersion("1.0.0", [])).toBe("1.0.1");
    expect(nextVersion("1.0.0", ["v1.0.9", "v1.0.10", "v0.9.0"])).toBe(
      "1.0.11",
    );
    expect(nextVersion("2.0.0", ["v1.9.9"])).toBe("2.0.1");
    expect(nextVersion("1.0.0", ["v2.1.3", "v2.1.4-rc.1", "other"])).toBe(
      "2.1.4",
    );
  });
  it("rejects malformed versions", () => {
    for (const value of [
      "01.0.0",
      "1.2",
      "1.2.3-rc.1",
      "v1.2.3",
      "1.2.9007199254740992",
    ]) {
      expect(parseVersion(value)).toBeNull();
    }
    expect(() => nextVersion("bad", [])).toThrow();
    expect(compareVersions([1, 10, 0], [1, 2, 99])).toBe(1);
  });
  it("includes changes and both downloads in release notes", () => {
    const notes = releaseNotes("1.0.1", [
      { hash: "abc123", subject: "fix: update detector" },
    ]);
    expect(notes).toContain("fix: update detector (abc123)");
    expect(notes).toContain("Chromium");
    expect(notes).toContain("Firefox");
    expect(notes).toContain("1.0.1");
    expect(releaseNotes("1.0.1", [])).toContain("Source changes");
  });
});
