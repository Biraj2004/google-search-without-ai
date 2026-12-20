import { spawnSync } from "node:child_process";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { nextVersion, releaseNotes } from "./release-utils.mjs";

function git(args, optional = false) {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.status !== 0) {
    if (optional) return "";
    throw new Error(result.stderr || `git ${args[0]} failed`);
  }
  return result.stdout.trim();
}

function npm(args) {
  const windows = process.platform === "win32";
  const npmCli = process.env.npm_execpath;
  if (windows && !npmCli)
    throw new Error("Run release preparation through npm on Windows");
  const result = spawnSync(
    windows ? process.execPath : "npm",
    windows ? [npmCli, ...args] : args,
    {
      stdio: "inherit",
    },
  );
  if (result.status !== 0) throw new Error(`npm ${args.join(" ")} failed`);
}

const source = process.env.SOURCE_SHA;
if (!source || !/^[a-f0-9]{40}$/i.test(source)) {
  throw new Error("SOURCE_SHA must be the full pushed commit SHA");
}

git(["fetch", "--tags", "origin"]);
const tags = git(["tag", "--list", "v*"]).split("\n").filter(Boolean);
// A retry can reuse the version commit already tagged for this source.
const existing = tags.find(
  (tag) =>
    git(["show", "-s", "--format=%P", tag], true) === source &&
    git(["show", "-s", "--format=%s", tag], true) === `chore(release): ${tag}`,
);
let version;
let tag;
if (existing) {
  tag = existing;
  version = tag.slice(1);
  git(["checkout", "--detach", tag]);
} else {
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  version = nextVersion(pkg.version, tags);
  tag = `v${version}`;
  npm(["version", version, "--no-git-tag-version"]);
  git(["add", "package.json", "package-lock.json"]);
  git([
    "-c",
    "user.name=github-actions[bot]",
    "-c",
    "user.email=41898282+github-actions[bot]@users.noreply.github.com",
    "commit",
    "-m",
    `chore(release): ${tag}`,
  ]);
}

// Build and validate the exact versioned source before creating the tag.
npm(["run", "package"]);
npm(["run", "lint:firefox"]);
if (!existing) git(["push", "origin", `HEAD:refs/tags/${tag}`]);

const before = process.env.PUSH_BEFORE;
const range =
  before &&
  /^[a-f0-9]{40}$/i.test(before) &&
  !/^0+$/.test(before) &&
  git(["cat-file", "-t", before], true) === "commit"
    ? `${before}..${source}`
    : source;
const lines = git(
  [
    "log",
    "-n",
    "30",
    "--format=%h%x09%s",
    range,
    "--",
    "src",
    "assets/logo.svg",
    "assets/logo-off.svg",
    "scripts",
    "manifest",
    "tests",
    "package.json",
    "package-lock.json",
    "project.config.json",
    "tsconfig.json",
    "vitest.config.ts",
    "eslint.config.mjs",
    ".github/workflows/release.yml",
    ":(exclude,glob)**/*.md",
    ":(exclude,glob)**/docs/**",
  ],
  true,
);
const commits = lines
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [hash, ...subject] = line.split("\t");
    return { hash, subject: subject.join("\t") };
  });
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/release-notes.md", releaseNotes(version, commits));
const config = JSON.parse(await readFile("project.config.json", "utf8"));
if (process.env.GITHUB_OUTPUT) {
  await appendFile(
    process.env.GITHUB_OUTPUT,
    `tag=${tag}\ntitle=${config.fullName} [${tag}]\n`,
  );
}
console.log(`Prepared ${tag}`);
