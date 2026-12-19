import { useCallback, useEffect, useRef, useState } from "react";
import { Download, ImageIcon, Loader2, Trash2, X } from "lucide-react";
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
import { baseName, downloadBlob, downloadZip, formatBytes, validateImageFile } from "../lib/files";
import { convertImageBlob } from "../lib/pdf";

export type ImageConvertConfig = {
  id: string;
  title: string;
  description: string;
  fromLabel: string;
  toLabel: string;
  accept: string;
  allowedExts: string[];
  targetMime: string;
  targetExt: string;
  targetFormat: "jpg" | "png" | "webp";
};

type Item = { id: string; file: File; name: string; size: number; url: string; w: number; h: number };
type OutItem = { id: string; name: string; blob: Blob; size: number; url: string };

let counter = 0;
const uid = () => `c-${++counter}-${Date.now()}`;

export default function ImageConvert({ config, onBack }: { config: ImageConvertConfig; onBack: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [quality, setQuality] = useState(0.9);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [outputs, setOutputs] = useState<OutItem[]>([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      setItems((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.url));
        return prev;
      });
      setOutputs((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.url));
        return prev;
      });
    };
  }, []);

  const addFiles = useCallback(
    (files: File[]) => {
      setError("");
      setOutputs([]);
      const valid: File[] = [];
      for (const f of files) {
        const err = validateImageFile(f, config.allowedExts);
        if (err) setError(err);
        else valid.push(f);
      }
      for (const file of valid) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          if (!mounted.current) return;
          setItems((prev) => [...prev, { id: uid(), file, name: file.name, size: file.size, url, w: img.naturalWidth, h: img.naturalHeight }]);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          if (mounted.current) setError(`"${file.name}" could not be decoded as an image.`);
        };
        img.src = url;
      }
    },
    [config.allowedExts]
  );

  const removeItem = (id: string) => {
    setItems((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.url);
      return prev.filter((p) => p.id !== id);
    });
    setOutputs([]);
  };

  const reset = () => {
    setItems((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
    setOutputs((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
    setError("");
  };

  const process = async () => {
    if (!items.length) return;
    setProcessing(true);
    setError("");
    setOutputs([]);
    try {
      const outs: OutItem[] = [];
      for (const item of items) {
        const blob = await convertImageBlob(item.file, config.targetMime, quality);
        const name = `${baseName(item.name)}.${config.targetExt}`;
        outs.push({ id: item.id, name, blob, size: blob.size, url: URL.createObjectURL(blob) });
      }
      setOutputs(outs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const downloadAllZip = async () => {
    if (!outputs.length) return;
    await downloadZip(outputs.map((o) => ({ name: o.name, blob: o.blob })), `${config.fromLabel.toLowerCase()}-to-${config.toLabel.toLowerCase()}.zip`);
  };

  return (
    <div className="animate-fade-up">
      <WorkspaceHeader title={config.title} description={config.description} onBack={onBack} />
      <ErrorBanner message={error} />

      {items.length === 0 ? (
        <Dropzone
          accept={config.accept}
          multiple
          onFiles={addFiles}
          title={`Drop your ${config.fromLabel} images here`}
          subtitle={`or click to browse — ${config.allowedExts.join(", ").toUpperCase()} · batch supported`}
        />
      ) : (
        <div className="space-y-6">
          <div className="glass rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <SectionLabel>
                {items.length} image{items.length === 1 ? "" : "s"} · {config.fromLabel} → {config.toLabel}
              </SectionLabel>
              <Dropzone accept={config.accept} multiple compact onFiles={addFiles} title="Add more images" subtitle="drop or click" />
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <div key={item.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[.04]">
                  <img src={item.url} alt={item.name} className="aspect-[4/3] w-full object-cover" />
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
                <SectionLabel>Output format</SectionLabel>
                <div className="flex items-center gap-3 rounded-2xl bg-slate-900/[.04] px-4 py-3 ring-1 ring-slate-900/10 dark:bg-white/5 dark:ring-white/10">
                  <ImageIcon className="h-5 w-5 text-violet-400" />
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {config.fromLabel} → {config.toLabel}
                  </span>
                  <span className="ml-auto rounded-md bg-gradient-to-r from-violet-600 to-blue-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {config.toLabel}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {config.targetFormat === "jpg" && "JPG flattens transparency onto a white background."}
                  {config.targetFormat === "png" && "PNG keeps full quality and transparency."}
                  {config.targetFormat === "webp" && "WebP gives smaller files with modern compression."}
                </p>
              </div>
              <div>
                <SectionLabel>Quality — {Math.round(quality * 100)}%</SectionLabel>
                <input
                  type="range"
                  min={0.3}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full"
                  disabled={config.targetFormat === "png"}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {config.targetFormat === "png" ? "PNG is lossless — quality does not apply." : "Higher quality = larger files."}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton onClick={process} disabled={processing} className="flex-1 sm:flex-none sm:px-10">
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
                {processing ? "Converting…" : `Convert to ${config.toLabel}`}
              </PrimaryButton>
              <GhostButton onClick={reset}>
                <Trash2 className="h-4 w-4" /> Clear all
              </GhostButton>
            </div>
          </div>

          {processing && <ProcessingOverlay label={`Converting to ${config.toLabel}…`} />}

          {outputs.length > 0 && (
            <div className="space-y-4">
              <ResultPanel
                title="Conversion complete"
                subtitle={`${outputs.length} ${config.toLabel} file${outputs.length === 1 ? "" : "s"} ready — ${formatBytes(outputs.reduce((s, o) => s + o.size, 0))} total.`}
                onDownload={downloadAllZip}
                onStartAgain={reset}
                downloadLabel={outputs.length > 1 ? "Download ZIP" : "Download"}
              />
              <div className="glass rounded-3xl p-5 sm:p-6">
                <SectionLabel>Converted files</SectionLabel>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {outputs.map((o) => (
                    <div key={o.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10">
                      <img src={o.url} alt={o.name} className="aspect-[4/3] w-full object-cover" />
                      <div className="flex items-center justify-between gap-2 p-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{o.name}</p>
                          <p className="text-[11px] text-slate-500">{formatBytes(o.size)}</p>
                        </div>
                        <button
                          onClick={() => downloadBlob(o.blob, o.name)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-500"
                          aria-label={`Download ${o.name}`}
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
