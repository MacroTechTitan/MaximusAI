# Maximus PDF

A free, simple PDF viewer that prints. Open, read, search, print, save, and nothing more.
Files never leave your device. No account, no tracking. Lives in the
[Maximus](https://maximus.macrotechtitan.com) repo at `pdf/`; the design pattern lives in DevOS (Architecture → Multi-Shell Distribution).

One codebase, shipped as:

| Shell | Status | How it installs |
|---|---|---|
| Web app | Built, tested | `pdf.macrotechtitan.com`; "Install app" in Chrome/Edge makes it a desktop app that can open `.pdf` files |
| Chrome extension | Built, tested | Chrome Web Store (listing pending); `.pdf` links and `Content-Type: application/pdf` pages open in Maximus PDF |
| Desktop installer (Tauri) | Planned | Signed installers via GitHub Releases |

## Features

- Open from the file picker, drag and drop, the OS "Open with" menu (installed web app), or a link (extension)
- Page navigation (buttons, typed page number), zoom (fit width, fit page, actual size, 50–300%, + / −)
- Text search with match count and next/previous
- **Print**: every page rendered at 150 DPI to the PDF's own paper size, then the system print dialog
- Save a copy (byte-identical to the original)
- Password-protected PDFs
- Works offline once loaded (web app)
- Keyboard: Ctrl/⌘+O open, +P print, +F search, +/− zoom

## Develop

```bash
npm install
npm run dev               # http://localhost:5173
npm run build             # web app → dist/
npm run build:extension   # extension → dist-extension/ + release/maximus-pdf-chrome-<version>.zip
npm run test:e2e          # Playwright: desktop 1366x768 + Pixel 7, plus the extension in Chromium
```

Load the extension unpacked: `chrome://extensions` → Developer mode → Load unpacked → `dist-extension/`.
To open local `file://` PDFs with it, turn on "Allow access to file URLs" in the extension's details (Chrome requires that for every extension).

## How it works

- **Engine:** [PDF.js](https://github.com/mozilla/pdf.js) (`pdfjs-dist`), unmodified. Rendering runs in a Web Worker.
- **Browser support:** Chrome/Edge 147 or later. PDF.js calls `Math.sumPrecise`, which arrived in Chrome 147, so the extension sets `minimum_chrome_version` to match. Re-check it when upgrading `pdfjs-dist`.
- **Security:** JavaScript inside PDFs never runs: the viewer has no pdf.js scripting manager, and the built page carries a Content-Security-Policy (`vite.config.ts`) that only allows the app's own script files.
- **Printing:** the on-screen viewer only renders visible pages, so `src/print.ts` renders each page to an image at print resolution, sets `@page` to the first page's size and calls `window.print()`. Images are freed on `afterprint`.
- **Extension:** `extension/background.js` installs two `declarativeNetRequest` redirect rules (URL ends in `.pdf`; response `Content-Type: application/pdf`) that send top-level PDF loads to the bundled viewer as `index.html?file=<url>`. The viewer fetches the PDF itself and renders it locally.

## Privacy

See [PRIVACY.md](PRIVACY.md). Short version: nothing is collected or uploaded.

## License

MIT. Bundles PDF.js (Apache 2.0); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
