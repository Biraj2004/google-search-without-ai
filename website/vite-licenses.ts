import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

// Include the license text for each package that contributes to the client bundle.
export function bundledLicenses(): Plugin {
  let serverBuild = false;
  return {
    name: "bundled-license-notices",
    apply: "build",
    configResolved(config) {
      serverBuild = Boolean(config.build.ssr);
    },
    generateBundle(_options, bundle) {
      if (serverBuild) return;
      const packages = new Map<string, string>();
      for (const output of Object.values(bundle)) {
        if (output.type !== "chunk") continue;
        for (const id of output.moduleIds) {
          const normalized = id.replaceAll("\\", "/").split("?")[0] ?? "";
          const marker = "/node_modules/";
          const index = normalized.lastIndexOf(marker);
          if (index < 0) continue;
          const tail = normalized.slice(index + marker.length).split("/");
          const first = tail[0];
          if (!first) continue;
          const name = first.startsWith("@")
            ? tail.slice(0, 2).join("/")
            : first;
          const directory = normalized.slice(0, index + marker.length) + name;
          packages.set(directory, name);
        }
      }
      const notices = [...packages.entries()]
        .sort((a, b) => a[1].localeCompare(b[1], "en"))
        .map(([directory, name]) => {
          const pkg = JSON.parse(
            readFileSync(join(directory, "package.json"), "utf8"),
          ) as { version: string };
          const license = [
            "LICENSE",
            "LICENSE.md",
            "LICENSE.txt",
            "LICENCE",
            "COPYING",
          ]
            .map((file) => join(directory, file))
            .find(existsSync);
          if (!license) throw new Error(`Missing bundled license for ${name}`);
          return `${name} ${pkg.version}\n\n${readFileSync(license, "utf8").trim()}\n`;
        });
      this.emitFile({
        type: "asset",
        fileName: "third-party-licenses.txt",
        source: notices.join("\n" + "=".repeat(72) + "\n\n"),
      });
    },
  };
}
