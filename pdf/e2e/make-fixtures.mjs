// Builds the e2e fixture PDFs (test-only; never shipped). Output: e2e/fixtures/.
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { PDFDocument, StandardFonts } from "pdf-lib";

const dir = new URL("./fixtures/", import.meta.url);
mkdirSync(dir, { recursive: true });

const doc = await PDFDocument.create();
const font = await doc.embedFont(StandardFonts.Helvetica);
for (let n = 1; n <= 3; n++) {
  const page = doc.addPage([612, 792]); // US Letter
  page.drawText(`Fixture page ${n}`, { x: 72, y: 700, size: 28, font });
  if (n !== 2) page.drawText("needle in the haystack", { x: 72, y: 640, size: 14, font });
}
writeFileSync(new URL("three-pages.pdf", dir), await doc.save());
writeFileSync(new URL("not-a-pdf.pdf", dir), "this is plain text, not a PDF\n");

// Password-protected copy (user password "open-sesame") when qpdf is present.
try {
  execFileSync("qpdf", [
    "--encrypt", "open-sesame", "owner-pw", "256", "--",
    new URL("three-pages.pdf", dir).pathname,
    new URL("locked.pdf", dir).pathname,
  ]);
} catch {
  console.warn("qpdf not found: skipping locked.pdf");
}
console.log("fixtures written");
