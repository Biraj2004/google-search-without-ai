// @vitest-environment node
import { execFileSync } from "node:child_process";
import {
  cp,
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  appendFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { expect, it } from "vitest";
import { nextVersion } from "../scripts/release-utils.mjs";

it("prepares versioned ZIPs, reuses a tag on retry, and increments the next release", async () => {
  const root = await mkdtemp(join(tmpdir(), "overview-release-test-"));
  if (!root.startsWith(resolve(tmpdir()) + sep + "overview-release-test-"))
    throw new Error("Unexpected temporary path");
  const work = join(root, "work");
  const remote = join(root, "remote.git");
  const git = (args, cwd = work) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const run = (source) =>
    execFileSync(process.execPath, ["scripts/prepare-release.mjs"], {
      cwd: work,
      encoding: "utf8",
      env: {
        ...process.env,
        SOURCE_SHA: source,
        GITHUB_OUTPUT: join(root, "outputs"),
      },
      timeout: 120000,
    });
  try {
    await mkdir(work);
    for (const item of [
      "src",
      "scripts",
      "manifest",
      "assets",
      "package.json",
      "package-lock.json",
      "project.config.json",
      ".gitignore",
    ]) {
      await cp(resolve(item), join(work, item), { recursive: true });
    }
    await symlink(
      resolve("node_modules"),
      join(work, "node_modules"),
      "junction",
    );
    git(["init", "--bare", "--initial-branch=main", remote], root);
    git(["init", "--initial-branch=main"]);
    git([
      "add",
      "src",
      "scripts",
      "manifest",
      "assets",
      "package.json",
      "package-lock.json",
      "project.config.json",
      ".gitignore",
    ]);
    const commit = (message) =>
      git([
        "-c",
        "user.name=Release Test",
        "-c",
        "user.email=release-test@example.invalid",
        "commit",
        "-m",
        message,
      ]);
    commit("feat: initial source");
    git(["remote", "add", "origin", remote]);
    git(["push", "origin", "HEAD:refs/heads/main"]);
    const source = git(["rev-parse", "HEAD"]);
    const base = JSON.parse(
      await readFile(join(work, "package.json"), "utf8"),
    ).version;
    const first = nextVersion(base, []);
    run(source);
    expect(await readFile(join(root, "outputs"), "utf8")).toContain(
      `title=Google Search AI Suggestion Off [v${first}]`,
    );
    git(["fetch", "--tags", "origin"]);
    expect(git(["--git-dir", remote, "tag", "--list"])).toBe(`v${first}`);
    expect(JSON.parse(git(["show", `v${first}:package.json`])).version).toBe(
      first,
    );
    for (const browser of ["chromium", "firefox"]) {
      expect(
        JSON.parse(
          await readFile(join(work, "dist", browser, "manifest.json"), "utf8"),
        ).version,
      ).toBe(first);
      expect(
        (
          await readFile(
            join(work, "artifacts", `search-ai-suggestion-off-${browser}.zip`),
          )
        )
          .subarray(0, 2)
          .toString(),
      ).toBe("PK");
    }
    expect(
      await readFile(join(work, "artifacts", "release-notes.md"), "utf8"),
    ).toContain("feat: initial source");
    run(source);
    expect(git(["--git-dir", remote, "tag", "--list"])).toBe(`v${first}`);
    git(["checkout", "--detach", source]);
    await appendFile(
      join(work, "src", "core", "rules.ts"),
      "\n// First unreleased rule fixture.\n",
    );
    git(["add", "src/core/rules.ts"]);
    commit("fix: first unreleased rule change");
    await appendFile(
      join(work, "src", "core", "rules.ts"),
      "\n// Second unreleased rule fixture.\n",
    );
    git(["add", "src/core/rules.ts"]);
    commit("fix: adjust rule");
    const secondSource = git(["rev-parse", "HEAD"]);
    git(["push", "origin", "HEAD:refs/heads/main"]);
    run(secondSource);
    const second = nextVersion(base, [`v${first}`]);
    expect(git(["--git-dir", remote, "tag", "--list", `v${second}`])).toBe(
      `v${second}`,
    );
    expect(
      await readFile(join(work, "artifacts", "release-notes.md"), "utf8"),
    ).toContain("fix: adjust rule");
    expect(
      await readFile(join(work, "artifacts", "release-notes.md"), "utf8"),
    ).toContain("fix: first unreleased rule change");
  } finally {
    // Only remove the temporary directory created by this test.
    await rm(root, { recursive: true, force: true });
  }
}, 180000);
