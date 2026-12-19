import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Download, FileImage, Loader2, Trash2, X } from "lucide-react";
import {
  Dropzone,
  ErrorBanner,
  GhostButton,
  PrimaryButton,
  ProcessingOverlay,
  ResultPanel,
  SectionLabel,
  SegmentedControl,
  WorkspaceHeader,
} from "../components/ui";
import { baseName, downloadBlob, downloadZip, formatBytes, validatePdfFile } from "../lib/files";
import { friendlyPdfError, loadPdfJsDoc, renderPageDataUrl, renderPageToBlob } from "../lib/pdf";
import { cn } from "../utils/cn";

type ResultItem = { page: number; blob: Blob; name: string; size: number; url: string };

export default function PdfToImage({ onBack }: { onBack: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [dpi, setDpi] = useState<number>(150);
  const [quality, setQuality] = useState(0.9);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<ResultItem[]>([]);
  const docRef = useRef<import("pdfjs-dist").PDFDocumentProxy | null>(null);
  const runId = useRef(0);

  useEffect(() => {
    return () => {
      docRef.current?.destroy().catch(() => {});
      results.forEach((r) => URL.revokeObjectURL(r.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setResults([]);
    setFile(f);
    setLoading(true);
    setThumbs([]);
    const id = ++runId.current;
    try {
      const doc = await loadPdfJsDoc(f);
      if (id !== runId.current) {
        doc.destroy().catch(() => {});
        return;
      }
      docRef.current = doc;
      const count = doc.numPages;
      setPageCount(count);
      setSelected(new Set(Array.from({ length: count }, (_, i) => i + 1)));
      const urls: string[] = [];
      for (let p = 1; p <= count; p++) {
        if (id !== runId.current) break;
        const url = await renderPageDataUrl(doc, p, 300);
        urls.push(url);
        setThumbs([...urls]);
      }
    } catch (e) {
      if (id === runId.current) setError(friendlyPdfError(e));
    } finally {
      if (id === runId.current) setLoading(false);
    }
  }, []);

  const togglePage = (p: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const process = async () => {
    if (!docRef.current || selected.size === 0) return;
    setProcessing(true);
    setError("");
    setResults([]);
    try {
      const pages = [...selected].sort((a, b) => a - b);
      const items: ResultItem[] = [];
      for (const p of pages) {
        const blob = await renderPageToBlob(docRef.current, p, dpi, format, quality);
        const name = `${baseName(file?.name ?? "page")}-page-${p}.${format}`;
        items.push({ page: p, blob, name, size: blob.size, url: URL.createObjectURL(blob) });
      }
      setResults(items);
    } catch (e) {
      setError(friendlyPdfError(e));
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    docRef.current?.destroy().catch(() => {});
    docRef.current = null;
    setFile(null);
    setPageCount(0);
    setThumbs([]);
    setSelected(new Set());
    setResults([]);
    setError("");
  };

  const downloadAllZip = async () => {
    if (!results.length) return;
    await downloadZip(
      results.map((r) => ({ name: r.name, blob: r.blob })),
      `${baseName(file?.name ?? "pdf")}-images.zip`
    );
  };

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader
        title="PDF to Image"
        description="Convert PDF pages to JPG or PNG. Preview, select pages and download individually or as a ZIP."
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
                  <FileImage className="h-5 w-5" />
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

          {loading && <ProcessingOverlay label="Rendering page previews…" />}

          {!loading && thumbs.length > 0 && (
            <>
              <div className="glass rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <SectionLabel>Select pages to convert ({selected.size} of {pageCount})</SectionLabel>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelected(new Set(Array.from({ length: pageCount }, (_, i) => i + 1)))}
                      className="rounded-lg bg-violet-500/15 px-3 py-1.5 text-xs font-bold text-violet-300 ring-1 ring-violet-400/30 transition hover:bg-violet-500/25"
                    >
                      Select all
                    </button>
                    <button
                      onClick={() => setSelected(new Set())}
                      className="rounded-lg bg-slate-500/15 px-3 py-1.5 text-xs font-bold text-slate-400 ring-1 ring-slate-400/30 transition hover:bg-slate-500/25"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {thumbs.map((src, i) => {
                    const p = i + 1;
                    const active = selected.has(p);
                    return (
                      <button
                        key={p}
                        onClick={() => togglePage(p)}
                        className={cn(
                          "group relative overflow-hidden rounded-2xl border-2 bg-white text-left transition",
                          active ? "border-violet-500 shadow-[0_0_24px_-6px_rgba(139,92,246,.6)]" : "border-slate-200 opacity-70 hover:opacity-100 dark:border-white/10"
                        )}
                      >
                        <img src={src} alt={`Page ${p}`} className="aspect-[3/4] w-full object-cover object-top" />
                        <span
                          className={cn(
                            "absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white",
                            active ? "bg-violet-600" : "bg-slate-900/40"
                          )}
                        >
                          {active && <Check className="h-4 w-4" />}
                        </span>
                        <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white">
                          Page {p}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="glass rounded-3xl p-5 sm:p-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <div>
                    <SectionLabel>Output format</SectionLabel>
                    <SegmentedControl
                      options={[
                        { value: "jpg", label: "JPG" },
                        { value: "png", label: "PNG" },
                      ]}
                      value={format}
                      onChange={setFormat}
                    />
                  </div>
                  <div>
                    <SectionLabel>Resolution</SectionLabel>
                    <SegmentedControl
                      options={[
                        { value: "72", label: "72 DPI" },
                        { value: "150", label: "150 DPI" },
                        { value: "300", label: "300 DPI" },
                      ]}
                      value={String(dpi)}
                      onChange={(v) => setDpi(Number(v))}
                    />
                  </div>
                  <div>
                    <SectionLabel>Quality — {Math.round(quality * 100)}%</SectionLabel>
                    <input
                      type="range"
                      min={0.4}
                      max={1}
                      step={0.05}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full"
                      disabled={format === "png"}
                    />
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {format === "png" ? "PNG is lossless — quality slider applies to JPG." : "Higher quality = larger files."}
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <PrimaryButton onClick={process} disabled={processing || selected.size === 0} className="flex-1 sm:flex-none sm:px-10">
                    {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileImage className="h-4 w-4" />}
                    {processing ? "Converting…" : `Convert ${selected.size} page${selected.size === 1 ? "" : "s"}`}
                  </PrimaryButton>
                  <GhostButton onClick={reset}>
                    <Trash2 className="h-4 w-4" /> Start over
                  </GhostButton>
                </div>
              </div>
            </>
          )}

          {processing && <ProcessingOverlay label="Converting pages to images…" />}

          {results.length > 0 && (
            <div className="space-y-4">
              <ResultPanel
                title="Conversion complete"
                subtitle={`${results.length} image${results.length === 1 ? "" : "s"} ready — ${formatBytes(results.reduce((s, r) => s + r.size, 0))} total.`}
                onDownload={downloadAllZip}
                onStartAgain={reset}
                downloadLabel={results.length > 1 ? "Download ZIP" : "Download"}
              />
              <div className="glass rounded-3xl p-5 sm:p-6">
                <SectionLabel>Converted images</SectionLabel>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {results.map((r) => (
                    <div key={r.page} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10">
                      <img src={r.url} alt={r.name} className="aspect-[3/4] w-full object-cover object-top" />
                      <div className="flex items-center justify-between gap-2 p-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{r.name}</p>
                          <p className="text-[11px] text-slate-500">{formatBytes(r.size)}</p>
                        </div>
                        <button
                          onClick={() => downloadBlob(r.blob, r.name)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-500"
                          aria-label={`Download ${r.name}`}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
