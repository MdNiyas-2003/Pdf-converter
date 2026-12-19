import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, Loader2, RotateCw, Trash2, X } from "lucide-react";
import { PDFDocument, degrees } from "pdf-lib";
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
import { friendlyPdfError, loadPdfJsDoc, renderPageDataUrl } from "../lib/pdf";
import { cn } from "../utils/cn";

type PageItem = { id: string; pageNum: number; thumb: string; rotation: number; deleted: boolean };

let counter = 0;
const uid = () => `o-${++counter}-${Date.now()}`;

export default function OrganizePdf({ onBack }: { onBack: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ blob: Blob; name: string; pages: number; size: number } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const runId = useRef(0);

  useEffect(() => {
    return () => {
      runId.current++;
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
    setPages([]);
    setLoading(true);
    const id = ++runId.current;
    try {
      const doc = await loadPdfJsDoc(f);
      const items: PageItem[] = [];
      for (let p = 1; p <= doc.numPages; p++) {
        if (id !== runId.current) break;
        const thumb = await renderPageDataUrl(doc, p, 300);
        items.push({ id: uid(), pageNum: p, thumb, rotation: 0, deleted: false });
        setPages([...items]);
      }
      doc.destroy().catch(() => {});
    } catch (e) {
      if (id === runId.current) {
        setError(friendlyPdfError(e));
        setFile(null);
      }
    } finally {
      if (id === runId.current) setLoading(false);
    }
  }, []);

  const reset = () => {
    runId.current++;
    setFile(null);
    setPages([]);
    setResult(null);
    setError("");
  };

  const move = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setPages((prev) => {
      const from = prev.findIndex((p) => p.id === fromId);
      const to = prev.findIndex((p) => p.id === toId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const moveBy = (id: string, delta: number) => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      const target = idx + delta;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const rotate = (id: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p)));
    setResult(null);
  };

  const toggleDelete = (id: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, deleted: !p.deleted } : p)));
    setResult(null);
  };

  const process = async () => {
    if (!file) return;
    const active = pages.filter((p) => !p.deleted);
    if (!active.length) {
      setError("All pages are marked for deletion. Keep at least one page.");
      return;
    }
    setProcessing(true);
    setError("");
    setResult(null);
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, active.map((p) => p.pageNum - 1));
      copied.forEach((page, i) => {
        const rot = active[i].rotation;
        if (rot) {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + rot) % 360));
        }
        out.addPage(page);
      });
      const saved = await out.save({ useObjectStreams: true });
      const blob = new Blob([saved as unknown as BlobPart], { type: "application/pdf" });
      setResult({ blob, name: `${baseName(file.name)}-organized.pdf`, pages: active.length, size: blob.size });
    } catch (e) {
      setError(friendlyPdfError(e));
    } finally {
      setProcessing(false);
    }
  };

  const activeCount = pages.filter((p) => !p.deleted).length;

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader
        title="Organize PDF"
        description="Reorder, rotate, delete and extract pages. Drag cards or use the arrows, then download the result."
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
              <div>
                <p className="max-w-[260px] truncate font-bold text-slate-900 dark:text-white sm:max-w-md">{file.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatBytes(file.size)} · {pages.length} pages · {activeCount} kept
                </p>
              </div>
              <GhostButton onClick={reset}>
                <X className="h-4 w-4" /> Remove
              </GhostButton>
            </div>
          </div>

          {loading && <ProcessingOverlay label="Rendering page previews…" />}

          {!loading && pages.length > 0 && (
            <>
              <div className="glass rounded-3xl p-5 sm:p-6">
                <SectionLabel>Pages — drag to reorder · rotate · delete</SectionLabel>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {pages.map((p, idx) => (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={() => setDragId(p.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setDragOverId(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverId(p.id);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragId) move(dragId, p.id);
                        setDragId(null);
                        setDragOverId(null);
                      }}
                      className={cn(
                        "group relative cursor-grab overflow-hidden rounded-2xl border-2 bg-white transition active:cursor-grabbing dark:bg-white/[.04]",
                        dragOverId === p.id && dragId !== p.id ? "border-violet-400" : "border-slate-200 dark:border-white/10",
                        dragId === p.id && "opacity-50",
                        p.deleted && "opacity-40 saturate-0"
                      )}
                    >
                      <div className="relative">
                        <img
                          src={p.thumb}
                          alt={`Page ${p.pageNum}`}
                          className="aspect-[3/4] w-full object-cover object-top transition-transform duration-300"
                          style={{ transform: `rotate(${p.rotation}deg)` }}
                        />
                        <span className="absolute left-2 top-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white">
                          #{idx + 1} · p.{p.pageNum}
                        </span>
                        {p.deleted && (
                          <span className="absolute inset-0 flex items-center justify-center bg-slate-900/50 text-xs font-extrabold uppercase tracking-widest text-white">
                            Deleted
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 p-2">
                        <div className="flex gap-1">
                          <button
                            onClick={() => moveBy(p.id, -1)}
                            disabled={idx === 0}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-500/10 text-slate-500 transition hover:bg-slate-500/20 disabled:opacity-30 dark:text-slate-300"
                            aria-label="Move left"
                          >
                            <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                          </button>
                          <button
                            onClick={() => moveBy(p.id, 1)}
                            disabled={idx === pages.length - 1}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-500/10 text-slate-500 transition hover:bg-slate-500/20 disabled:opacity-30 dark:text-slate-300"
                            aria-label="Move right"
                          >
                            <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                          </button>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => rotate(p.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400 transition hover:bg-violet-500/25"
                            aria-label="Rotate 90°"
                            title="Rotate 90°"
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => toggleDelete(p.id)}
                            className={cn(
                              "flex h-7 w-7 items-center justify-center rounded-lg transition",
                              p.deleted ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/15 text-red-400 hover:bg-red-500/25"
                            )}
                            aria-label={p.deleted ? "Restore page" : "Delete page"}
                            title={p.deleted ? "Restore" : "Delete"}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <PrimaryButton onClick={process} disabled={processing || activeCount === 0} className="flex-1 sm:flex-none sm:px-10">
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  {processing ? "Building PDF…" : `Download organized PDF (${activeCount} pages)`}
                </PrimaryButton>
                <GhostButton onClick={reset}>Start over</GhostButton>
              </div>
            </>
          )}

          {processing && <ProcessingOverlay label="Building your organized PDF…" />}

          {result && (
            <ResultPanel
              title="Organized PDF ready"
              subtitle={`${result.pages} pages in your custom order — ${formatBytes(result.size)}.`}
              onDownload={() => downloadBlob(result.blob, result.name)}
              onStartAgain={reset}
            />
          )}
        </div>
      )}
    </div>
  );
}
