import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Loader2, Minimize2, X } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import {
  Dropzone,
  ErrorBanner,
  GhostButton,
  PrimaryButton,
  ProcessingOverlay,
  ResultPanel,
  SectionLabel,
  WorkspaceHeader,
} from "../components/ui";
import { baseName, downloadBlob, formatBytes, validatePdfFile } from "../lib/files";
import { friendlyPdfError, loadPdfJsDoc } from "../lib/pdf";
import { cn } from "../utils/cn";

type Level = "low" | "medium" | "high" | "extreme";

const LEVELS: { value: Level; label: string; desc: string; dpi: number; quality: number }[] = [
  { value: "low", label: "Low", desc: "Light optimization, best quality", dpi: 200, quality: 0.92 },
  { value: "medium", label: "Medium", desc: "Balanced size & quality", dpi: 150, quality: 0.82 },
  { value: "high", label: "High", desc: "Smaller file, good quality", dpi: 110, quality: 0.72 },
  { value: "extreme", label: "Extreme", desc: "Smallest file, lower quality", dpi: 72, quality: 0.55 },
];

export default function CompressPdf({ onBack }: { onBack: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [level, setLevel] = useState<Level>("medium");
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    name: string;
    originalSize: number;
    newSize: number;
    reduced: boolean;
    method: string;
  } | null>(null);
  const docRef = useRef<import("pdfjs-dist").PDFDocumentProxy | null>(null);

  useEffect(() => {
    return () => {
      docRef.current?.destroy().catch(() => {});
    };
  }, []);

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const vErr = validatePdfFile(f);
    if (vErr) {
      setError(vErr);
      return;
    }
    setError("");
    setResult(null);
    setFile(f);
    setLoading(true);
    try {
      const doc = await loadPdfJsDoc(f);
      docRef.current?.destroy().catch(() => {});
      docRef.current = doc;
      setPageCount(doc.numPages);
    } catch (e) {
      setError(friendlyPdfError(e));
      setFile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = () => {
    docRef.current?.destroy().catch(() => {});
    docRef.current = null;
    setFile(null);
    setPageCount(0);
    setResult(null);
    setError("");
  };

  /**
   * Real compression strategy:
   * 1) Try lossless re-save with pdf-lib (object streams) — best quality.
   * 2) If that doesn't shrink enough, rebuild pages as optimized JPEGs at the
   *    chosen level's resolution/quality and embed them in a fresh PDF.
   * 3) Return whichever is smaller; report honestly if nothing shrank.
   */
  const process = async () => {
    if (!file || !docRef.current) return;
    setProcessing(true);
    setError("");
    setResult(null);
    const cfg = LEVELS.find((l) => l.value === level) ?? LEVELS[1];
    try {
      const bytes = await file.arrayBuffer();

      // Step 1: lossless re-save
      let bestBlob: Blob | null = null;
      let method = "lossless re-save";
      try {
        const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
        const saved = await src.save({ useObjectStreams: true });
        bestBlob = new Blob([saved as unknown as BlobPart], { type: "application/pdf" });
      } catch {
        bestBlob = null;
      }

      // Step 2: rendered rebuild (only if needed for a meaningful reduction)
      const needsRebuild = !bestBlob || bestBlob.size >= file.size * 0.95;
      if (needsRebuild) {
        const doc = docRef.current;
        const out = await PDFDocument.create();
        for (let p = 1; p <= doc.numPages; p++) {
          const page = await doc.getPage(p);
          const viewport1 = page.getViewport({ scale: 1 });
          const scale = cfg.dpi / 72;
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas not supported");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;
          const jpegBlob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encoding failed"))), "image/jpeg", cfg.quality)
          );
          const embedded = await out.embedJpg(await jpegBlob.arrayBuffer());
          const pdfPage = out.addPage([viewport1.width, viewport1.height]);
          pdfPage.drawImage(embedded, { x: 0, y: 0, width: viewport1.width, height: viewport1.height });
        }
        const saved = await out.save({ useObjectStreams: true });
        const rebuilt = new Blob([saved as unknown as BlobPart], { type: "application/pdf" });
        if (!bestBlob || rebuilt.size < bestBlob.size) {
          bestBlob = rebuilt;
          method = `page rebuild at ${cfg.dpi} DPI`;
        }
      }

      if (!bestBlob) throw new Error("Compression failed for this file.");

      const reduced = bestBlob.size < file.size;
      setResult({
        blob: bestBlob,
        name: `${baseName(file.name)}-compressed.pdf`,
        originalSize: file.size,
        newSize: bestBlob.size,
        reduced,
        method,
      });
    } catch (e) {
      setError(friendlyPdfError(e));
    } finally {
      setProcessing(false);
    }
  };

  const savedPct = result ? Math.max(0, Math.round((1 - result.newSize / result.originalSize) * 100)) : 0;

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader
        title="Compress PDF"
        description="Shrink PDF file size while preserving readability. We try lossless optimization first, then smart page rebuild."
        onBack={onBack}
      />
      <ErrorBanner message={error} />

      {!file ? (
        <Dropzone
          accept=".pdf,application/pdf"
          onFiles={handleFiles}
          title="Drop your PDF here"
          subtitle="or click to browse — PDF files only, up to 100 MB"
        />
      ) : (
        <div className="space-y-6">
          <div className="glass glow-border rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-white">
                  <Minimize2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="max-w-[260px] truncate font-bold text-slate-900 dark:text-white sm:max-w-md">{file.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatBytes(file.size)} · {pageCount} page{pageCount === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <GhostButton onClick={reset}>
                <X className="h-4 w-4" /> Remove
              </GhostButton>
            </div>
          </div>

          <div className="glass rounded-3xl p-5 sm:p-6">
            <SectionLabel>Compression level</SectionLabel>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {LEVELS.map((l) => (
                <button
                  key={l.value}
                  onClick={() => setLevel(l.value)}
                  className={cn(
                    "rounded-2xl border-2 p-4 text-left transition",
                    level === l.value
                      ? "border-violet-500 bg-violet-500/10 shadow-[0_0_24px_-8px_rgba(139,92,246,.6)]"
                      : "border-slate-200 hover:border-violet-400/50 dark:border-white/10"
                  )}
                >
                  <p className="font-extrabold text-slate-900 dark:text-white">{l.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{l.desc}</p>
                  <p className="mt-2 text-[11px] font-bold text-violet-400">{l.dpi} DPI · {Math.round(l.quality * 100)}%</p>
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton onClick={process} disabled={processing || loading} className="flex-1 sm:flex-none sm:px-10">
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
                {processing ? "Compressing…" : "Compress PDF"}
              </PrimaryButton>
              <GhostButton onClick={reset}>Start over</GhostButton>
            </div>
          </div>

          {processing && <ProcessingOverlay label="Compressing your PDF…" />}

          {result && (
            <div className="space-y-4">
              <div className="glass rounded-3xl p-5 sm:p-6">
                <SectionLabel>Size comparison</SectionLabel>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[.04]">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Original</p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{formatBytes(result.originalSize)}</p>
                  </div>
                  <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-violet-300">Compressed</p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{formatBytes(result.newSize)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">via {result.method}</p>
                  </div>
                  <div
                    className={cn(
                      "rounded-2xl border p-4",
                      result.reduced ? "border-emerald-400/30 bg-emerald-500/10" : "border-amber-400/30 bg-amber-500/10"
                    )}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Result</p>
                    {result.reduced ? (
                      <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-emerald-400">
                        <CheckCircle2 className="h-6 w-6" /> −{savedPct}%
                      </p>
                    ) : (
                      <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-amber-400">
                        <AlertCircle className="h-5 w-5" /> No reduction
                      </p>
                    )}
                  </div>
                </div>
                {!result.reduced && (
                  <p className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                    This file could not be reduced further — it is likely already optimized (for example, it contains
                    compressed images or vector content). You can still download the re-saved version below.
                  </p>
                )}
              </div>
              <ResultPanel
                title={result.reduced ? "Compression complete" : "Compression finished"}
                subtitle={
                  result.reduced
                    ? `Saved ${formatBytes(result.originalSize - result.newSize)} (${savedPct}%) with ${LEVELS.find((l) => l.value === level)?.label} level.`
                    : "The file was already as small as possible. Download the re-saved copy if you need it."
                }
                onDownload={() => downloadBlob(result.blob, result.name)}
                onStartAgain={reset}
              />
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <FileText className="h-4 w-4" /> Output: {result.name}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
