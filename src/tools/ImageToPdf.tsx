import { useCallback, useEffect, useRef, useState } from "react";
import { FileImage, GripVertical, Loader2, Trash2, X } from "lucide-react";
import { PDFDocument, rgb } from "pdf-lib";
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
import { downloadBlob, formatBytes, validateImageFile } from "../lib/files";
import { convertImageBlob } from "../lib/pdf";
import { cn } from "../utils/cn";

type ImgItem = { id: string; file: File; name: string; size: number; url: string; w: number; h: number };

type PageSize = "A4" | "A3" | "Letter";
type Orientation = "portrait" | "landscape";
type Fit = "contain" | "cover" | "fill";

const PAGE_DIMS: Record<PageSize, { w: number; h: number }> = {
  A4: { w: 595.28, h: 841.89 },
  A3: { w: 841.89, h: 1190.55 },
  Letter: { w: 612, h: 792 },
};

let counter = 0;
const uid = () => `i-${++counter}-${Date.now()}`;

export default function ImageToPdf({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<ImgItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>("A4");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [margin, setMargin] = useState(36);
  const [fit, setFit] = useState<Fit>("contain");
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
      setItems((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.url));
        return prev;
      });
    };
  }, []);

  const addFiles = useCallback(async (files: File[]) => {
    setError("");
    setResult(null);
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const valid: File[] = [];
    for (const f of files) {
      const err = validateImageFile(f, allowed);
      if (err) setError(err);
      else valid.push(f);
    }
    if (!valid.length) return;

    for (const file of valid) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        if (!mounted.current) return;
        setItems((prev) => [
          ...prev,
          { id: uid(), file, name: file.name, size: file.size, url, w: img.naturalWidth, h: img.naturalHeight },
        ]);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        if (mounted.current) setError(`"${file.name}" could not be decoded as an image.`);
      };
      img.src = url;
    }
  }, []);

  const removeItem = (id: string) => {
    setItems((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.url);
      return prev.filter((p) => p.id !== id);
    });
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
    if (!items.length) return;
    setProcessing(true);
    setError("");
    setResult(null);
    try {
      const doc = await PDFDocument.create();
      const base = PAGE_DIMS[pageSize];
      const pw = orientation === "portrait" ? base.w : base.h;
      const ph = orientation === "portrait" ? base.h : base.w;
      const m = Math.min(margin, Math.min(pw, ph) / 2 - 4);
      const availW = pw - m * 2;
      const availH = ph - m * 2;

      for (const item of items) {
        const page = doc.addPage([pw, ph]);
        page.drawRectangle({ x: 0, y: 0, width: pw, height: ph, color: rgb(1, 1, 1) });

        const lower = item.file.name.toLowerCase();
        let embedded;
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
          embedded = await doc.embedJpg(await item.file.arrayBuffer());
        } else if (lower.endsWith(".png")) {
          embedded = await doc.embedPng(await item.file.arrayBuffer());
        } else {
          // WebP → convert to PNG via canvas
          const pngBlob = await convertImageBlob(item.file, "image/png", 1);
          embedded = await doc.embedPng(await pngBlob.arrayBuffer());
        }

        const iw = embedded.width;
        const ih = embedded.height;
        let dw: number, dh: number;
        if (fit === "fill") {
          dw = availW;
          dh = availH;
        } else if (fit === "cover") {
          const s = Math.max(availW / iw, availH / ih);
          dw = iw * s;
          dh = ih * s;
        } else {
          const s = Math.min(availW / iw, availH / ih);
          dw = iw * s;
          dh = ih * s;
        }
        page.drawImage(embedded, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
      }

      const out = await doc.save({ useObjectStreams: true });
      const blob = new Blob([out as unknown as BlobPart], { type: "application/pdf" });
      setResult({ blob, name: "images.pdf", pages: items.length, size: blob.size });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the PDF. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setItems((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
    setResult(null);
    setError("");
  };

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader
        title="Image to PDF"
        description="Turn JPG, PNG and WebP images into a single PDF with your choice of page size, orientation and margins."
        onBack={onBack}
      />
      <ErrorBanner message={error} />

      {items.length === 0 ? (
        <Dropzone
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          onFiles={addFiles}
          title="Drop your images here"
          subtitle="or click to browse — JPG, JPEG, PNG, WebP"
        />
      ) : (
        <div className="space-y-6">
          <div className="glass rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <SectionLabel>{items.length} image{items.length === 1 ? "" : "s"} — drag to reorder</SectionLabel>
              <Dropzone
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                multiple
                compact
                onFiles={addFiles}
                title="Add more images"
                subtitle="drop or click"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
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
                    "group relative cursor-grab overflow-hidden rounded-2xl border-2 bg-white transition active:cursor-grabbing dark:bg-white/[.04]",
                    dragOverId === item.id && dragId !== item.id ? "border-violet-400" : "border-slate-200 dark:border-white/10",
                    dragId === item.id && "opacity-50"
                  )}
                >
                  <img src={item.url} alt={item.name} className="aspect-[4/3] w-full object-cover" />
                  <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white">
                    <GripVertical className="h-3 w-3" /> {idx + 1}
                  </span>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500/90 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label={`Remove ${item.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.w}×{item.h} · {formatBytes(item.size)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl p-5 sm:p-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <SectionLabel>Page size</SectionLabel>
                <SegmentedControl
                  options={[
                    { value: "A4", label: "A4" },
                    { value: "A3", label: "A3" },
                    { value: "Letter", label: "Letter" },
                  ]}
                  value={pageSize}
                  onChange={setPageSize}
                />
              </div>
              <div>
                <SectionLabel>Orientation</SectionLabel>
                <SegmentedControl
                  options={[
                    { value: "portrait", label: "Portrait" },
                    { value: "landscape", label: "Landscape" },
                  ]}
                  value={orientation}
                  onChange={setOrientation}
                />
              </div>
              <div>
                <SectionLabel>Image fit</SectionLabel>
                <SegmentedControl
                  options={[
                    { value: "contain", label: "Fit (contain)" },
                    { value: "cover", label: "Fill (cover)" },
                    { value: "fill", label: "Stretch" },
                  ]}
                  value={fit}
                  onChange={setFit}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Contain keeps the whole image visible · Cover fills the page · Stretch fills exactly.
                </p>
              </div>
              <div>
                <SectionLabel>Margins — {margin} pt</SectionLabel>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={2}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">White space around each image.</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton onClick={process} disabled={processing} className="flex-1 sm:flex-none sm:px-10">
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileImage className="h-4 w-4" />}
                {processing ? "Creating PDF…" : "Create PDF"}
              </PrimaryButton>
              <GhostButton onClick={reset}>
                <Trash2 className="h-4 w-4" /> Clear all
              </GhostButton>
            </div>
          </div>

          {processing && <ProcessingOverlay label="Building your PDF…" />}

          {result && (
            <ResultPanel
              title="PDF created"
              subtitle={`${result.pages} image${result.pages === 1 ? "" : "s"} placed on ${pageSize} ${orientation} pages — ${formatBytes(result.size)}.`}
              onDownload={() => downloadBlob(result.blob, result.name)}
              onStartAgain={reset}
            />
          )}
        </div>
      )}
    </div>
  );
}
