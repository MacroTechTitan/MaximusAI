import type { PDFDocumentProxy } from "pdfjs-dist";

// Print by rendering every page to an image at print resolution, then using
// the browser's print dialog — the same approach pdf.js's own viewer takes.
// The on-screen viewer only renders visible pages, so it can't be printed
// directly. 150 DPI keeps text sharp without huge memory use.
const PRINT_DPI = 150;
const CSS_DPI = 96;
const PDF_DPI = 72;

export async function printDocument(
  doc: PDFDocumentProxy,
  holder: HTMLElement,
  onProgress: (done: number, total: number) => void,
): Promise<void> {
  holder.replaceChildren();
  document.querySelectorAll("style[data-maximus-print]").forEach((el) => el.remove());
  const urls: string[] = [];
  const style = document.createElement("style");
  style.dataset.maximusPrint = "";

  try {
    const first = (await doc.getPage(1)).getViewport({ scale: 1 });
    // Match the paper to the first page (in points → CSS inches).
    style.textContent = `@page { size: ${first.width / PDF_DPI}in ${first.height / PDF_DPI}in; margin: 0; }`;
    document.head.append(style);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas unavailable");

    for (let n = 1; n <= doc.numPages; n++) {
      onProgress(n, doc.numPages);
      const page = await doc.getPage(n);
      const vp = page.getViewport({ scale: PRINT_DPI / PDF_DPI });
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport: vp, intent: "print" }).promise;
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
      if (!blob) throw new Error(`couldn't render page ${n}`);
      const url = URL.createObjectURL(blob);
      urls.push(url);

      const wrap = document.createElement("div");
      wrap.className = "print-page";
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      // Size each page as it is in the PDF.
      const unscaled = page.getViewport({ scale: 1 });
      img.style.width = `${(unscaled.width / PDF_DPI) * CSS_DPI}px`;
      img.style.height = `${(unscaled.height / PDF_DPI) * CSS_DPI}px`;
      wrap.append(img);
      holder.append(wrap);
      page.cleanup();
    }
    await Promise.all(
      [...holder.querySelectorAll("img")].map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {}))),
    );

    document.body.classList.add("is-printing");
    // Clean up only after the dialog closes: freeing the images any earlier
    // can print blank pages in browsers where print() doesn't block. If
    // afterprint never fires, the next print clears the leftovers.
    const cleanup = () => {
      window.removeEventListener("afterprint", cleanup);
      document.body.classList.remove("is-printing");
      holder.replaceChildren();
      urls.forEach((u) => URL.revokeObjectURL(u));
      style.remove();
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  } catch (err) {
    holder.replaceChildren();
    urls.forEach((u) => URL.revokeObjectURL(u));
    style.remove();
    throw err;
  }
}
