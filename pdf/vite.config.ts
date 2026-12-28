import { defineConfig } from "vite";

// One codebase, two outputs:
//   default   → dist/            (web app at pdf.macrotechtitan.com, installable)
//   extension → dist-extension/  (Chrome extension viewer page; no service worker)

// Second line of defence against a malicious PDF: even if one got script into
// the page, the browser won't run it. PDFs load from any site (?file=), so
// connect-src stays open. Build only: Vite's dev server needs inline script.
const CSP = [
  "default-src 'none'",
  // pdf.js compiles PDF functions to WebAssembly; this doesn't allow JS eval.
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data: blob:",
  "connect-src 'self' http: https: file: data: blob:",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [
    {
      name: "csp",
      apply: "build",
      transformIndexHtml: () => [
        { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" },
      ],
    },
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
