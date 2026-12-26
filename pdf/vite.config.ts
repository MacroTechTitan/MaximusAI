import { defineConfig } from "vite";

// One codebase, two outputs:
//   default   → dist/            (web app at pdf.macrotechtitan.com, installable)
//   extension → dist-extension/  (Chrome extension viewer page; no service worker)
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [
    {
      name: "extension-html",
      // The extension has no web-app manifest; drop the link so it doesn't 404.
      transformIndexHtml: (html: string) =>
        mode === "extension" ? html.replace(/\s*<link rel="manifest"[^>]*>/, "") : html,
    },
  ],
  build: {
    outDir: mode === "extension" ? "dist-extension" : "dist",
    emptyOutDir: true,
    target: "es2022",
    sourcemap: mode !== "extension",
    // pdf.js itself is ~500 kB; there is nothing to split off.
    chunkSizeWarningLimit: 900,
  },
  worker: { format: "es" },
}));
