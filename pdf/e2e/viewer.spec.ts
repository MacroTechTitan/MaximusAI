import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

const fx = (name: string) => new URL(`./fixtures/${name}`, import.meta.url).pathname;

async function open(page: Page, name = "three-pages.pdf") {
  await page.goto("/");
  await page.locator("#file").setInputFiles(fx(name));
}

async function opened(page: Page) {
  await expect(page.locator("#pages")).toHaveText("/ 3");
  await expect(page.locator(".pdfViewer .page").first().locator("canvas")).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  // Every flow must work inside the page's own Content-Security-Policy.
  page.on("console", (m) => {
    if (/Content Security Policy/i.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  (page as unknown as { __errors: string[] }).__errors = errors;
});
test.afterEach(({ page }) => {
  expect((page as unknown as { __errors: string[] }).__errors).toEqual([]);
});

test("empty state: open prompt, privacy note, no document tools", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Open a PDF" })).toBeVisible();
  await expect(page.getByText("Your file stays on this device. Nothing is uploaded.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Powered by Maximus.macrotechtitan.com" })).toHaveAttribute("href", "https://maximus.macrotechtitan.com");
  await expect(page.getByRole("button", { name: "Print" })).toBeHidden();
});

test("opens a PDF from the file picker and renders it", async ({ page }) => {
  await open(page);
  await opened(page);
  await expect(page).toHaveTitle("three-pages.pdf — Maximus PDF");
  await expect(page.locator(".pdfViewer .page")).toHaveCount(3);
  await expect(page.locator(".textLayer").first()).toContainText("Fixture page 1");
});

test("page navigation: buttons, typed page number, limits", async ({ page }) => {
  await open(page);
  await opened(page);
  await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByLabel("Page number")).toHaveValue("2");
  await page.getByLabel("Page number").fill("3");
  await page.getByLabel("Page number").press("Enter");
  await expect(page.getByLabel("Page number")).toHaveValue("3");
  await expect(page.getByRole("button", { name: "Next page" })).toBeDisabled();
  await page.getByLabel("Page number").fill("99");
  await page.getByLabel("Page number").press("Enter");
  await expect(page.getByLabel("Page number")).toHaveValue("3");
});

test("zoom: presets, + and −", async ({ page }) => {
  await open(page);
  await opened(page);
  const width = () => page.locator(".pdfViewer .page").first().evaluate((el) => el.getBoundingClientRect().width);
  await page.getByLabel("Zoom", { exact: true }).selectOption("1");
  await expect.poll(width).toBeGreaterThan(600);
  const at100 = await width();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(width).toBeGreaterThan(at100 * 1.05);
  await page.getByLabel("Zoom", { exact: true }).selectOption("0.5");
  await expect.poll(width).toBeLessThan(at100 * 0.6);
  await page.getByRole("button", { name: "Zoom out" }).click();
  await expect(page.getByLabel("Zoom", { exact: true })).not.toHaveValue("0.5");
});

test("search: counts matches, steps through them, reports none", async ({ page }) => {
  await open(page);
  await opened(page);
  await page.keyboard.press("ControlOrMeta+f");
  const box = page.getByRole("searchbox", { name: "Search in document" });
  await expect(box).toBeFocused();
  await box.fill("needle");
  await expect(page.locator("#find-status")).toHaveText("1 of 2");
  await page.getByRole("button", { name: "Next match" }).click();
  await expect(page.locator("#find-status")).toHaveText("2 of 2");
  await expect(page.getByLabel("Page number")).toHaveValue("3");
  await box.fill("zzzz");
  await expect(page.locator("#find-status")).toHaveText("No matches");
});

test("print: every page goes to the printer at the PDF's paper size", async ({ page }) => {
  await open(page);
  await opened(page);
  await page.evaluate(() => {
    (window as unknown as { __printed: number }).__printed = 0;
    window.print = () => {
      (window as unknown as { __printed: number }).__printed++;
    };
  });
  await page.getByRole("button", { name: "Print" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __printed: number }).__printed)).toBe(1);
  await expect(page.locator("#print-container img")).toHaveCount(3);
  // Render what the printer would get (Chromium's print path).
  const printed = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true }));
  expect(printed.getPageCount()).toBe(3);
  const { width, height } = printed.getPage(0).getSize();
  expect(Math.round(width)).toBe(612);
  expect(Math.round(height)).toBe(792);
  // Dialog closed → images freed.
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("#print-container img")).toHaveCount(0);
});

test("browser-menu print without the Print button says how to print", async ({ page }) => {
  await open(page);
  await opened(page);
  await page.emulateMedia({ media: "print" });
  const msg = await page.evaluate(() => getComputedStyle(document.body, "::before").content);
  expect(msg).toContain("use the Print button");
});

test("save: downloads an identical copy with the original name", async ({ page }) => {
  await open(page);
  await opened(page);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save" }).click()]);
  expect(dl.suggestedFilename()).toBe("three-pages.pdf");
  const got = readFileSync(await dl.path());
  expect(Buffer.compare(got, readFileSync(fx("three-pages.pdf")))).toBe(0);
});

test("a file that isn't a valid PDF shows an error and keeps the empty state", async ({ page }) => {
  await open(page, "not-a-pdf.pdf");
  await expect(page.getByRole("status")).toContainText("not-a-pdf.pdf isn't a valid PDF.");
  await expect(page.getByRole("heading", { name: "Open a PDF" })).toBeVisible();
});

test("JavaScript inside a PDF doesn't run", async ({ page }) => {
  const dialogs: string[] = [];
  page.on("dialog", (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  await open(page, "scripted.pdf");
  await opened(page);
  const field = page.locator(".annotationLayer input").first();
  await field.click();
  await field.pressSequentially("abc");
  await expect(field).toHaveValue("abc");
  expect(await page.evaluate(() => "__pdfScriptRan" in globalThis)).toBe(false);
  expect(dialogs).toEqual([]);
});

test("the page's CSP blocks injected script", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const w = window as unknown as { __injected?: boolean };
    const s = document.createElement("script");
    s.textContent = "window.__injected = true";
    document.body.append(s);
    // From a timer, because code DevTools evaluates directly may bypass the CSP.
    const evalBlocked = await new Promise<boolean>((resolve) =>
      setTimeout(() => {
        try {
          new Function("return 1")();
          resolve(false);
        } catch {
          resolve(true);
        }
      }),
    );
    return { inlineRan: w.__injected === true, evalBlocked };
  });
  expect(result).toEqual({ inlineRan: false, evalBlocked: true });
  // The two blocked attempts above are the point of this test.
  (page as unknown as { __errors: string[] }).__errors.length = 0;
});

test("password-protected PDF: wrong password, then right one", async ({ page }) => {
  await open(page, "locked.pdf");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "This PDF is password protected" })).toBeVisible();
  await dialog.getByLabel("Password").fill("wrong");
  await dialog.getByRole("button", { name: "Open" }).click();
  await expect(dialog.getByRole("heading", { name: "Wrong password — try again" })).toBeVisible();
  await dialog.getByLabel("Password").fill("open-sesame");
  await dialog.getByRole("button", { name: "Open" }).click();
  await opened(page);
});

test("password dialog cancel leaves the app usable", async ({ page }) => {
  await open(page, "locked.pdf");
  await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("status")).toContainText("no password entered");
  await page.locator("#file").setInputFiles(fx("three-pages.pdf"));
  await opened(page);
});

test("drag and drop opens a PDF", async ({ page }) => {
  await page.goto("/");
  const bytes = [...readFileSync(fx("three-pages.pdf"))];
  const dt = await page.evaluateHandle((b) => {
    const d = new DataTransfer();
    d.items.add(new File([new Uint8Array(b)], "dropped.pdf", { type: "application/pdf" }));
    return d;
  }, bytes);
  await page.dispatchEvent("body", "dragenter", { dataTransfer: dt });
  await expect(page.getByText("Drop to open")).toBeVisible();
  await page.dispatchEvent("body", "drop", { dataTransfer: dt });
  await opened(page);
  await expect(page).toHaveTitle("dropped.pdf — Maximus PDF");
});

test("?file= opens a PDF link (the Chrome extension hand-off)", async ({ page }) => {
  await page.route("https://files.e2e.test/**", (r) =>
    r.fulfill({ status: 200, contentType: "application/pdf", body: readFileSync(fx("three-pages.pdf")), headers: { "access-control-allow-origin": "*" } }),
  );
  await page.goto("/?file=" + encodeURIComponent("https://files.e2e.test/docs/report%20q4.pdf"));
  await opened(page);
  await expect(page).toHaveTitle("report q4.pdf — Maximus PDF");
});

test("installable: manifest with PDF file handler and a service worker", async ({ page }) => {
  await page.goto("/");
  const manifest = await (await page.request.get("/manifest.webmanifest")).json();
  expect(manifest.name).toBe("Maximus PDF");
  expect(manifest.file_handlers[0].accept["application/pdf"]).toEqual([".pdf"]);
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toBe("http://localhost:4180/");
});
