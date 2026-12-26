import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { chromium, expect, test, type BrowserContext } from "@playwright/test";

// Loads the built extension (npm run build:extension) into Chromium and
// checks that PDF navigations land in the Maximus viewer.
const EXT = new URL("../dist-extension", import.meta.url).pathname;
const PDF = readFileSync(new URL("./fixtures/three-pages.pdf", import.meta.url));

let server: Server;
let base = "";
let ctx: BrowserContext;
let extId = "";

test.describe.configure({ mode: "serial" });
test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "desktop Chromium only");

test.beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === "/files/report.pdf" || req.url === "/download?id=7") {
      res.writeHead(200, { "content-type": "application/pdf" });
      res.end(PDF);
    } else {
      res.writeHead(200, { "content-type": "text/html" });
      res.end('<a id="l" href="/download?id=7">get</a>');
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address();
  base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
  ctx = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: true,
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
  });
  let [sw] = ctx.serviceWorkers();
  sw ??= await ctx.waitForEvent("serviceworker");
  extId = new URL(sw.url()).host;
  // Wait until the redirect rules are installed.
  await expect.poll(() => sw.evaluate(async () => {
    const c = (globalThis as unknown as { chrome: { declarativeNetRequest: { getDynamicRules(): Promise<unknown[]> } } }).chrome;
    return (await c.declarativeNetRequest.getDynamicRules()).length;
  })).toBe(2);
});

test.afterAll(async () => {
  await ctx?.close();
  server?.close();
});

test("a .pdf link opens in the Maximus viewer", async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/files/report.pdf`);
  await expect(page).toHaveURL(new RegExp(`^chrome-extension://${extId}/index.html\\?file=`));
  await expect(page.locator("#pages")).toHaveText("/ 3");
  await expect(page).toHaveTitle("report.pdf — Maximus PDF");
});

test("a PDF served without .pdf in the URL opens by its Content-Type", async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/`);
  await page.click("#l");
  await expect(page).toHaveURL(new RegExp(`^chrome-extension://${extId}/index.html\\?file=`));
  await expect(page.locator("#pages")).toHaveText("/ 3");
});

test("the toolbar viewer opens empty, ready for a local file", async () => {
  const page = await ctx.newPage();
  await page.goto(`chrome-extension://${extId}/index.html`);
  await expect(page.getByRole("heading", { name: "Open a PDF" })).toBeVisible();
  await page.locator("#file").setInputFiles(new URL("./fixtures/three-pages.pdf", import.meta.url).pathname);
  await expect(page.locator("#pages")).toHaveText("/ 3");
});
