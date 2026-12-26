import "pdfjs-dist/web/pdf_viewer.css";
import "./style.css";

import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import {
  EventBus,
  FindState,
  PDFFindController,
  PDFLinkService,
  PDFViewer,
} from "pdfjs-dist/web/pdf_viewer.mjs";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import { printDocument } from "./print";
import { $, isPdfName, readFileParam } from "./util";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

// ---- elements -------------------------------------------------------------
const container = $<HTMLDivElement>("viewer-container");
const empty = $("empty");
const fileInput = $<HTMLInputElement>("file");
const pageInput = $<HTMLInputElement>("page");
const pagesLabel = $("pages");
const zoomSelect = $<HTMLSelectElement>("zoom");
const findbar = $("findbar");
const findInput = $<HTMLInputElement>("find");
const findStatus = $("find-status");
const findToggle = $<HTMLButtonElement>("find-toggle");
const statusEl = $("status");
const dropHint = $("drop-hint");
const pwDialog = $<HTMLDialogElement>("password-dialog");
const pwInput = $<HTMLInputElement>("password");
const pwTitle = $("password-title");

// ---- pdf.js viewer --------------------------------------------------------
const eventBus = new EventBus();
const linkService = new PDFLinkService({ eventBus, externalLinkTarget: 2 /* _blank */ });
const findController = new PDFFindController({ eventBus, linkService });
const viewer = new PDFViewer({
  container,
  eventBus,
  linkService,
  findController,
  textLayerMode: 1,
  removePageBorders: false,
});
linkService.setViewer(viewer);

let doc: PDFDocumentProxy | null = null;
let task: PDFDocumentLoadingTask | null = null;
let currentName = "document.pdf";
let currentBytes: Uint8Array | null = null;

// ---- status ---------------------------------------------------------------
let statusTimer = 0;
function status(msg: string, kind: "info" | "error" = "info", sticky = false) {
  window.clearTimeout(statusTimer);
  statusEl.textContent = msg;
  statusEl.dataset.kind = kind;
  statusEl.hidden = false;
  if (!sticky) statusTimer = window.setTimeout(() => (statusEl.hidden = true), kind === "error" ? 8000 : 3000);
}
function clearStatus() {
  window.clearTimeout(statusTimer);
  statusEl.hidden = true;
}

// ---- opening --------------------------------------------------------------
function askPassword(retry: boolean): Promise<string | null> {
  pwTitle.textContent = retry ? "Wrong password — try again" : "This PDF is password protected";
  pwInput.value = "";
  pwDialog.showModal();
  return new Promise((resolve) => {
    const done = (v: string | null) => {
      pwDialog.removeEventListener("close", onClose);
      $("password-cancel").removeEventListener("click", onCancel);
      resolve(v);
    };
    const onClose = () => done(pwDialog.returnValue === "cancel" ? null : pwInput.value);
    const onCancel = () => pwDialog.close("cancel");
    pwDialog.returnValue = "";
    pwDialog.addEventListener("close", onClose);
    $("password-cancel").addEventListener("click", onCancel);
  });
}

async function openBytes(bytes: Uint8Array, name: string) {
  if (task) await task.destroy().catch(() => {});
  status(`Opening ${name}…`, "info", true);
  // pdf.js transfers the buffer to its worker; keep our own copy for Save.
  currentBytes = bytes.slice();
  currentName = name;
  task = pdfjs.getDocument({ data: bytes });
  task.onPassword = async (update: (pw: string) => void, reason: number) => {
    const pw = await askPassword(reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD);
    if (pw === null) {
      void task?.destroy();
      status("Not opened: no password entered.", "error");
      return;
    }
    update(pw);
  };
  try {
    const loaded = await task.promise;
    doc = loaded;
    viewer.setDocument(loaded);
    linkService.setDocument(loaded, null);
    document.title = `${name} — Maximus PDF`;
    empty.hidden = true;
    container.hidden = false;
    document.querySelectorAll<HTMLElement>(".needs-doc").forEach((el) => (el.hidden = false));
    pageInput.max = String(loaded.numPages);
    pagesLabel.textContent = `/ ${loaded.numPages}`;
    syncPage(1);
    clearStatus();
    container.focus({ preventScroll: true });
  } catch (err) {
    const e = err as { name?: string; message?: string };
    if (e?.name === "PasswordException") return; // cancelled, message already shown
    status(
      e?.name === "InvalidPDFException"
        ? `${name} isn't a valid PDF.`
        : `Couldn't open ${name}: ${e?.message ?? String(err)}`,
      "error",
    );
  }
}

async function openFile(file: File) {
  if (file.type !== "application/pdf" && !isPdfName(file.name)) {
    status(`${file.name} isn't a PDF.`, "error");
    return;
  }
  await openBytes(new Uint8Array(await file.arrayBuffer()), file.name);
}

async function openUrl(url: string) {
  let name = "document.pdf";
  try {
    const u = new URL(url, location.href);
    if (u.protocol !== "https:" && u.protocol !== "http:" && u.protocol !== "file:") throw new Error("unsupported");
    name = decodeURIComponent(u.pathname.split("/").pop() || "") || name;
    status(`Downloading ${name}…`, "info", true);
    // The extension has host permission, so it can send the site's cookies
    // (PDFs behind a login). The web app is bound by CORS and sends none.
    const res = await fetch(u.href, { credentials: import.meta.env.MODE === "extension" ? "include" : "omit" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await openBytes(new Uint8Array(await res.arrayBuffer()), name);
  } catch (err) {
    status(`Couldn't load ${name}: ${(err as Error).message}`, "error");
  }
}

// ---- toolbar ---------------------------------------------------------------
const pickFile = () => fileInput.click();
$("open").addEventListener("click", pickFile);
$("open-empty").addEventListener("click", pickFile);
fileInput.addEventListener("change", () => {
  const f = fileInput.files?.[0];
  if (f) void openFile(f);
  fileInput.value = "";
});

$("prev").addEventListener("click", () => viewer.previousPage());
$("next").addEventListener("click", () => viewer.nextPage());
pageInput.addEventListener("change", () => {
  const n = Math.round(Number(pageInput.value));
  if (doc && n >= 1 && n <= doc.numPages) viewer.currentPageNumber = n;
  else pageInput.value = String(viewer.currentPageNumber);
});

$("zoom-in").addEventListener("click", () => viewer.increaseScale());
$("zoom-out").addEventListener("click", () => viewer.decreaseScale());
zoomSelect.addEventListener("change", () => {
  viewer.currentScaleValue = zoomSelect.value;
});

eventBus.on("pagesinit", () => {
  viewer.currentScaleValue = "page-width";
});
function syncPage(n: number) {
  pageInput.value = String(n);
  $<HTMLButtonElement>("prev").disabled = n <= 1;
  $<HTMLButtonElement>("next").disabled = !doc || n >= doc.numPages;
}
eventBus.on("pagechanging", (e: { pageNumber: number }) => syncPage(e.pageNumber));
eventBus.on("scalechanging", (e: { scale: number; presetValue?: string }) => {
  const preset = e.presetValue && [...zoomSelect.options].some((o) => o.value === e.presetValue);
  if (preset) {
    zoomSelect.value = e.presetValue!;
  } else {
    const match = [...zoomSelect.options].find((o) => Number(o.value) === e.scale);
    if (match) zoomSelect.value = match.value;
    else {
      const custom = zoomSelect.querySelector<HTMLOptionElement>('option[value="custom"]')!;
      custom.textContent = `${Math.round(e.scale * 100)}%`;
      zoomSelect.value = "custom";
    }
  }
});

// ---- search ---------------------------------------------------------------
function setFindOpen(open: boolean) {
  findbar.hidden = !open;
  findToggle.setAttribute("aria-expanded", String(open));
  if (open) {
    findInput.focus();
    findInput.select();
  } else {
    eventBus.dispatch("findbarclose", { source: null });
    container.focus({ preventScroll: true });
  }
}
function find(type: "" | "again", findPrevious = false) {
  eventBus.dispatch("find", {
    source: null,
    type,
    query: findInput.value,
    caseSensitive: false,
    entireWord: false,
    highlightAll: true,
    findPrevious,
    matchDiacritics: false,
  });
}
findToggle.addEventListener("click", () => setFindOpen(findbar.hidden !== false));
findInput.addEventListener("input", () => find(""));
findInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    find("again", e.shiftKey);
  } else if (e.key === "Escape") setFindOpen(false);
});
$("find-next").addEventListener("click", () => find("again"));
$("find-prev").addEventListener("click", () => find("again", true));
eventBus.on(
  "updatefindmatchescount",
  (e: { matchesCount: { current: number; total: number } }) => {
    const { current, total } = e.matchesCount;
    findStatus.textContent = findInput.value ? (total ? `${current} of ${total}` : "No matches") : "";
  },
);
eventBus.on(
  "updatefindcontrolstate",
  (e: { state: number; matchesCount: { current: number; total: number } }) => {
    if (e.state === FindState.NOT_FOUND) findStatus.textContent = findInput.value ? "No matches" : "";
    else if (e.matchesCount?.total) findStatus.textContent = `${e.matchesCount.current} of ${e.matchesCount.total}`;
  },
);

// ---- print & save ----------------------------------------------------------
let printing = false;
async function print() {
  if (!doc || printing) return;
  printing = true;
  try {
    await printDocument(doc, $("print-container"), (done, total) =>
      status(`Preparing to print: page ${done} of ${total}`, "info", true),
    );
    clearStatus();
  } catch (err) {
    status(`Print failed: ${(err as Error).message}`, "error");
  } finally {
    printing = false;
  }
}
$("print").addEventListener("click", () => void print());

function download() {
  if (!currentBytes) return;
  const blob = new Blob([currentBytes as BlobPart], { type: "application/pdf" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = isPdfName(currentName) ? currentName : `${currentName}.pdf`;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
$("download").addEventListener("click", download);

// ---- keyboard ---------------------------------------------------------------
window.addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (!mod) return;
  const k = e.key.toLowerCase();
  if (k === "o") {
    e.preventDefault();
    pickFile();
  } else if (k === "p" && doc) {
    e.preventDefault();
    void print();
  } else if (k === "f" && doc) {
    e.preventDefault();
    setFindOpen(true);
  } else if ((k === "=" || k === "+") && doc) {
    e.preventDefault();
    viewer.increaseScale();
  } else if (k === "-" && doc) {
    e.preventDefault();
    viewer.decreaseScale();
  }
});

// ---- drag & drop ------------------------------------------------------------
let dragDepth = 0;
window.addEventListener("dragenter", (e) => {
  if (!e.dataTransfer?.types.includes("Files")) return;
  e.preventDefault();
  dragDepth++;
  dropHint.hidden = false;
});
window.addEventListener("dragover", (e) => {
  if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
});
window.addEventListener("dragleave", () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dropHint.hidden = true;
});
window.addEventListener("drop", (e) => {
  e.preventDefault();
  dragDepth = 0;
  dropHint.hidden = true;
  const f = e.dataTransfer?.files?.[0];
  if (f) void openFile(f);
});

// ---- launch sources ---------------------------------------------------------
// Installed web app opened with a PDF (manifest file_handlers).
type LaunchParams = { files: FileSystemFileHandle[] };
const lq = (window as unknown as { launchQueue?: { setConsumer(cb: (p: LaunchParams) => void): void } }).launchQueue;
lq?.setConsumer(async (params) => {
  const handle = params.files?.[0];
  if (handle) await openFile(await handle.getFile());
});

// ?file=<url> — the Chrome extension hands over PDF links this way. Its
// redirect puts the URL in raw (it may hold its own ? & #), so take
// everything after "file=" rather than parsing it as a query string.
const fileParam = readFileParam(location.href);
if (fileParam) void openUrl(fileParam);

// Offline + installable. Not in the extension (it is already local).
if ("serviceWorker" in navigator && import.meta.env.MODE !== "extension" && import.meta.env.PROD) {
  void navigator.serviceWorker.register("./sw.js").catch(() => {});
}
