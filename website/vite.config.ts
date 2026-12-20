import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { bundledLicenses } from "./vite-licenses.ts";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ command, isPreview }) => ({
  root,
  base: command === "build" || isPreview ? "/google-search-without-ai/" : "/",
  publicDir: fileURLToPath(new URL("../assets", import.meta.url)),
  plugins: [react(), bundledLicenses()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
}));
