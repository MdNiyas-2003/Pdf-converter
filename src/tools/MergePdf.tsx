import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, GripVertical, Loader2, Plus, Trash2, X } from "lucide-react";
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
import { downloadBlob, formatBytes, validatePdfFile } from "../lib/files";
import { friendlyPdfError, loadPdfJsDoc, renderPageDataUrl } from "../lib/pdf";
import { cn } from "../utils/cn";

type MergeItem = {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  thumb: string | null;
  loading: boolean;
};

let counter = 0;
const uid = () => `m-${++counter}-${Date.now()}`;

export default function MergePdf({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string; pages: number; size: number } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const addFiles = useCallback(async (files: File[]) => {
    setError("");
    setResult(null);
    const valid: File[] = [];
    for (const f of files) {
      const err = validatePdfFile(f);
      if (err) {
        setError(err);
      } else {
        valid.push(f);
      }
    }
    if (!valid.length) return;

    const newItems: MergeItem[] = valid.map((file) => ({
      id: uid(),
      file,
      name: file.name,
      size: file.size,
      pageCount: 0,
      thumb: null,
      loading: true,
    }));
    setItems((prev) => [...prev, ...newItems]);

    for (const item of newItems) {
      try {
        const doc = await loadPdfJsDoc(item.file);
        const thumb = await renderPageDataUrl(doc, 1, 280);
        const count = doc.numPages;
        doc.destroy().catch(() => {});
        if (!mounted.current) return;
        setItems((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, pageCount: count, thumb, loading: false } : p))
        );
      } catch (e) {
        if (!mounted.current) return;
        setItems((prev) => prev.filter((p) => p.id !== item.id));
        setError(friendlyPdfError(e));
      }
    }
  }, []);

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
    setResult(null);
  };

  const move = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setItems((prev) => {
      const from = prev.findIndex((p) => p.id === fromId);
      const to = prev.findIndex((p) => p.id === toId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const process = async () => {
    if (items.length < 2) {
      setError("Add at least 2 PDF files to merge.");
      return;
    }
    setProcessing(true);
    setError("");
    setResult(null);
    try {
      const merged = await PDFDocument.create();
      let totalPages = 0;
      for (const item of items) {
        const bytes = await item.file.arrayBuffer();
        let src: PDFDocument;
        try {
          src = await PDFDocument.load(bytes, { ignoreEncryption: false });
        } catch (e) {
          throw new Error(`"${item.name}": ${friendlyPdfError(e)}`);
        }
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
        totalPages += src.getPageCount();
      }
      const out = await merged.save({ useObjectStreams: true });
      const blob = new Blob([out as unknown as BlobPart], { type: "application/pdf" });
      setResult({ blob, name: "merged.pdf", pages: totalPages, size: blob.size });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Merge failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setItems([]);
    setResult(null);
    setError("");
  };

  const totalPages = items.reduce((s, i) => s + i.pageCount, 0);
  const anyLoading = items.some((i) => i.loading);

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader
        title="Merge PDF"
        description="Combine multiple PDFs into one. Drag to reorder, then download the merged file."
        onBack={onBack}
      />
      <ErrorBanner message={error} />

      {items.length === 0 ? (
        <Dropzone
          accept=".pdf,application/pdf"
          multiple
          onFiles={addFiles}
          title="Drop your PDFs here"
          subtitle="or click to browse — add 2 or more PDF files"
        />
      ) : (
        <div className="space-y-6">
          <div className="glass rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <SectionLabel>
                {items.length} file{items.length === 1 ? "" : "s"} · {totalPages} pages total — drag to reorder
              </SectionLabel>
              <Dropzone
                accept=".pdf,application/pdf"
                multiple
                compact
                onFiles={addFiles}
                title="Add more PDFs"
                subtitle="drop or click"
              />
            </div>
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragId(item.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setDragOverId(null);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverId(item.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragId) move(dragId, item.id);
                    setDragId(null);
                    setDragOverId(null);
                  }}
                  className={cn(
                    "flex cursor-grab items-center gap-3 rounded-2xl border bg-white/60 p-3 transition active:cursor-grabbing dark:bg-white/[.04]",
                    dragOverId === item.id && dragId !== item.id
                      ? "border-violet-400 shadow-[0_0_24px_-8px_rgba(139,92,246,.7)]"
                      : "border-slate-200 dark:border-white/10",
                    dragId === item.id && "opacity-50"
                  )}
                >
                  <GripVertical className="h-5 w-5 shrink-0 text-slate-400" />
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                    {idx + 1}
                  </span>
                  {item.thumb ? (
                    <img src={item.thumb} alt="" className="h-14 w-11 shrink-0 rounded-md border border-slate-200 object-cover object-top dark:border-white/10" />
                  ) : (
                    <div className="flex h-14 w-11 shrink-0 items-center justify-center rounded-md bg-slate-100 dark:bg-white/5">
                      <FileText className="h-5 w-5 text-slate-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{item.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatBytes(item.size)} · {item.loading ? "reading…" : `${item.pageCount} page${item.pageCount === 1 ? "" : "s"}`}
                    </p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400 ring-1 ring-red-400/25 transition hover:bg-red-500/20"
                    aria-label={`Remove ${item.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton onClick={process} disabled={processing || anyLoading || items.length < 2} className="flex-1 sm:flex-none sm:px-10">
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {processing ? "Merging…" : "Merge PDFs"}
              </PrimaryButton>
              <GhostButton onClick={reset}>
                <Trash2 className="h-4 w-4" /> Clear all
              </GhostButton>
            </div>
            {items.length < 2 && (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Add at least one more PDF to enable merging.</p>
            )}
          </div>

          {processing && <ProcessingOverlay label="Merging your PDFs…" />}

          {result && (
            <ResultPanel
              title="Merge complete"
              subtitle={`${result.pages} pages combined into ${result.name} (${formatBytes(result.size)}).`}
              onDownload={() => downloadBlob(result.blob, result.name)}
              onStartAgain={reset}
            />
          )}
        </div>
      )}
    </div>
  );
}
