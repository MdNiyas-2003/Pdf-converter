import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Download, FileText, Loader2, Scissors, X } from "lucide-react";
import { PDFDocument } from "pdf-lib";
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
import { friendlyPdfError, loadPdfJsDoc, parsePageRanges, renderPageDataUrl } from "../lib/pdf";
import { cn } from "../utils/cn";

type SplitMode = "every" | "ranges" | "select";
type OutFile = { name: string; blob: Blob; size: number };

export default function SplitPdf({ onBack }: { onBack: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [mode, setMode] = useState<SplitMode>("every");
  const [rangeInput, setRangeInput] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [outputs, setOutputs] = useState<OutFile[]>([]);
  const docRef = useRef<import("pdfjs-dist").PDFDocumentProxy | null>(null);
  const runId = useRef(0);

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
    setOutputs([]);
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
        urls.push(await renderPageDataUrl(doc, p, 300));
        setThumbs([...urls]);
      }
    } catch (e) {
      if (id === runId.current) setError(friendlyPdfError(e));
    } finally {
      if (id === runId.current) setLoading(false);
    }
  }, []);

  const reset = () => {
    docRef.current?.destroy().catch(() => {});
    docRef.current = null;
    setFile(null);
    setPageCount(0);
    setThumbs([]);
    setSelected(new Set());
    setOutputs([]);
    setError("");
    setRangeInput("");
  };

  const togglePage = (p: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const process = async () => {
    if (!file) return;
    setProcessing(true);
    setError("");
    setOutputs([]);
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const base = baseName(file.name);
      const outs: OutFile[] = [];

      const makePdf = async (indices: number[], name: string) => {
        const doc = await PDFDocument.create();
        const pages = await doc.copyPages(src, indices);
        pages.forEach((p) => doc.addPage(p));
        const out = await doc.save({ useObjectStreams: true });
        const blob = new Blob([out as unknown as BlobPart], { type: "application/pdf" });
        outs.push({ name, blob, size: blob.size });
      };

      if (mode === "every") {
        for (let i = 0; i < src.getPageCount(); i++) {
          await makePdf([i], `${base}-page-${i + 1}.pdf`);
        }
      } else if (mode === "ranges") {
        const parsed = parsePageRanges(rangeInput, pageCount);
        if (!parsed || parsed.length === 0) {
          throw new Error(`Invalid page range. Use format like "1-3, 5, 7-9" (pages 1–${pageCount}).`);
        }
        // Group consecutive pages into ranges
        const groups: number[][] = [];
        let current: number[] = [parsed[0]];
        for (let i = 1; i < parsed.length; i++) {
          if (parsed[i] === parsed[i - 1] + 1) current.push(parsed[i]);
          else {
            groups.push(current);
            current = [parsed[i]];
          }
        }
        groups.push(current);
        for (const g of groups) {
          const label = g.length === 1 ? `page-${g[0]}` : `pages-${g[0]}-${g[g.length - 1]}`;
          await makePdf(g.map((n) => n - 1), `${base}-${label}.pdf`);
        }
      } else {
        if (selected.size === 0) throw new Error("Select at least one page to extract.");
        const pages = [...selected].sort((a, b) => a - b);
        await makePdf(pages.map((n) => n - 1), `${base}-extracted.pdf`);
      }

      setOutputs(outs);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Split failed.";
      setError(msg.includes("password") || msg.includes("encrypted") ? friendlyPdfError(e) : msg);
    } finally {
      setProcessing(false);
    }
  };

  const downloadZipAll = async () => {
    if (!outputs.length || !file) return;
    await downloadZip(outputs.map((o) => ({ name: o.name, blob: o.blob })), `${baseName(file.name)}-split.zip`);
  };

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader
        title="Split PDF"
        description="Split every page, extract custom ranges, or pick pages to extract into a new PDF."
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
                  <Scissors className="h-5 w-5" />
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
                <SectionLabel>Split mode</SectionLabel>
                <SegmentedControl
                  options={[
                    { value: "every", label: "Every page" },
                    { value: "ranges", label: "Custom ranges" },
                    { value: "select", label: "Select pages" },
                  ]}
                  value={mode}
                  onChange={setMode}
                />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {mode === "every" && "Each page becomes its own PDF file."}
                  {mode === "ranges" && "Enter ranges like 1-3, 5, 7-9 — each range becomes one PDF."}
                  {mode === "select" && "Pick pages below to extract into a single new PDF."}
                </p>

                {mode === "ranges" && (
                  <div className="mt-4">
                    <SectionLabel>Page ranges (1–{pageCount})</SectionLabel>
                    <input
                      value={rangeInput}
                      onChange={(e) => setRangeInput(e.target.value)}
                      placeholder="e.g. 1-3, 5, 7-9"
                      className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/30 dark:border-white/15 dark:bg-white/5 dark:text-white"
                    />
                  </div>
                )}
              </div>

              {mode === "select" && (
                <div className="glass rounded-3xl p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <SectionLabel>Select pages ({selected.size} of {pageCount})</SectionLabel>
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
                            "relative overflow-hidden rounded-2xl border-2 bg-white text-left transition",
                            active ? "border-violet-500 shadow-[0_0_24px_-6px_rgba(139,92,246,.6)]" : "border-slate-200 opacity-70 hover:opacity-100 dark:border-white/10"
                          )}
                        >
                          <img src={src} alt={`Page ${p}`} className="aspect-[3/4] w-full object-cover object-top" />
                          <span className={cn("absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white", active ? "bg-violet-600" : "bg-slate-900/40")}>
                            {active && <Check className="h-4 w-4" />}
                          </span>
                          <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white">Page {p}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <PrimaryButton onClick={process} disabled={processing} className="flex-1 sm:flex-none sm:px-10">
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
                  {processing ? "Splitting…" : "Split PDF"}
                </PrimaryButton>
                <GhostButton onClick={reset}>Start over</GhostButton>
              </div>
            </>
          )}

          {processing && <ProcessingOverlay label="Splitting your PDF…" />}

          {outputs.length > 0 && (
            <div className="space-y-4">
              <ResultPanel
                title="Split complete"
                subtitle={`${outputs.length} file${outputs.length === 1 ? "" : "s"} created — ${formatBytes(outputs.reduce((s, o) => s + o.size, 0))} total.`}
                onDownload={downloadZipAll}
                onStartAgain={reset}
                downloadLabel={outputs.length > 1 ? "Download ZIP" : "Download"}
              />
              <div className="glass rounded-3xl p-5 sm:p-6">
                <SectionLabel>Output files</SectionLabel>
                <div className="space-y-2">
                  {outputs.map((o) => (
                    <div key={o.name} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[.04]">
                      <FileText className="h-5 w-5 shrink-0 text-violet-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{o.name}</p>
                        <p className="text-xs text-slate-500">{formatBytes(o.size)}</p>
                      </div>
                      <button
                        onClick={() => downloadBlob(o.blob, o.name)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500"
                        aria-label={`Download ${o.name}`}
                      >
                        <Download className="h-4 w-4" />
                      </button>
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
