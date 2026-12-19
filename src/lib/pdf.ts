// PDF.js helpers — rendering, thumbnails, range parsing, error mapping.

export type PdfJsDoc = Awaited<ReturnType<typeof import("pdfjs-dist").getDocument>> extends never
  ? never
  : import("pdfjs-dist").PDFDocumentProxy;

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((lib) => {
      // Use CDN worker (version-matched) so the single-file build stays reliable.
      lib.GlobalWorkerOptions.workerSrc =
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/build/pdf.worker.min.mjs";
      return lib;
    });
  }
  return pdfjsPromise;
}

export async function loadPdfJsDoc(file: File): Promise<import("pdfjs-dist").PDFDocumentProxy> {
  const pdfjs = await getPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data, disableAutoFetch: true, disableStream: true });
  return task.promise;
}

export function friendlyPdfError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  const lower = msg.toLowerCase();
  if (lower.includes("password") || lower.includes("encrypted") || lower.includes("no password")) {
    return "This PDF is password-protected. NIYAS PDF cannot open encrypted files — please remove the password and try again.";
  }
  if (
    lower.includes("invalid") ||
    lower.includes("corrupt") ||
    lower.includes("malformed") ||
    lower.includes("unexpected") ||
    lower.includes("missing") ||
    lower.includes("failed to fetch") ||
    lower.includes("loading")
  ) {
    return "This file appears to be corrupted or is not a valid PDF. Please try a different file.";
  }
  if (lower.includes("worker")) {
    return "PDF engine failed to start. Please check your connection and reload the page.";
  }
  return msg ? `Could not read this PDF: ${msg}` : "Could not read this PDF. Please try a different file.";
}

export async function renderPageDataUrl(
  doc: import("pdfjs-dist").PDFDocumentProxy,
  pageNum: number,
  targetWidth = 320
): Promise<string> {
  const page = await doc.getPage(pageNum);
  const viewport1 = page.getViewport({ scale: 1 });
  const scale = targetWidth / viewport1.width;
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;
  return canvas.toDataURL("image/jpeg", 0.82);
}

export async function renderPageToBlob(
  doc: import("pdfjs-dist").PDFDocumentProxy,
  pageNum: number,
  dpi: number,
  format: "jpg" | "png",
  quality: number
): Promise<Blob> {
  const page = await doc.getPage(pageNum);
  const scale = dpi / 72;
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image encoding failed"))),
      format === "jpg" ? "image/jpeg" : "image/png",
      format === "jpg" ? quality : undefined
    );
  });
}

/** Parse "1-3, 5, 7-9" into sorted unique 1-based page numbers. Returns null on error. */
export function parsePageRanges(input: string, maxPages: number): number[] | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const result = new Set<number>();
  const parts = trimmed.split(",");
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) return null;
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    const singleMatch = part.match(/^(\d+)$/);
    if (rangeMatch) {
      const a = parseInt(rangeMatch[1], 10);
      const b = parseInt(rangeMatch[2], 10);
      if (a < 1 || b < 1 || a > maxPages || b > maxPages || a > b) return null;
      for (let i = a; i <= b; i++) result.add(i);
    } else if (singleMatch) {
      const n = parseInt(singleMatch[1], 10);
      if (n < 1 || n > maxPages) return null;
      result.add(n);
    } else {
      return null;
    }
  }
  return [...result].sort((a, b) => a - b);
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`"${file.name}" could not be decoded as an image.`));
    };
    img.src = url;
  });
}

export async function convertImageBlob(
  file: File,
  targetMime: string,
  quality: number
): Promise<Blob> {
  const img = await loadImageFromFile(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  if (targetMime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Conversion failed"))),
      targetMime,
      quality
    );
  });
}
