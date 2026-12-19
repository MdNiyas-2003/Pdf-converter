import { type ReactNode, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, CloudUpload, Loader2, Lock, RotateCcw, Download } from "lucide-react";
import { cn } from "../utils/cn";

export function Dropzone({
  accept,
  multiple = false,
  onFiles,
  title,
  subtitle,
  compact = false,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  subtitle: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={title}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      }}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed p-8 text-center transition-all duration-300 sm:p-12",
        dragOver
          ? "border-violet-400 bg-violet-500/10 shadow-[0_0_50px_-10px_rgba(139,92,246,.5)]"
          : "border-slate-300/60 bg-white/[.03] hover:border-violet-400/60 hover:bg-violet-500/[.06] dark:border-white/15 dark:bg-white/[.03]",
        compact && "p-6 sm:p-8"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(multiple ? files : files.slice(0, 1));
          e.target.value = "";
        }}
      />
      <div
        className={cn(
          "mx-auto mb-4 flex items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/25 to-blue-600/25 ring-1 ring-violet-400/30 transition-transform duration-300 group-hover:scale-110",
          compact ? "h-12 w-12" : "h-16 w-16"
        )}
      >
        <CloudUpload className={cn("text-violet-300", compact ? "h-6 w-6" : "h-8 w-8")} />
      </div>
      <p className={cn("font-semibold text-slate-900 dark:text-white", compact ? "text-base" : "text-lg")}>{title}</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300 ring-1 ring-violet-400/30">
        <Lock className="h-3 w-3" /> Your files stay on your device
      </span>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200 dark:text-red-200">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
      <span>{message}</span>
    </div>
  );
}

export function SuccessBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
      <span>{message}</span>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white",
        className
      )}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  disabled,
  className,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300/70 bg-white/60 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-400/50 hover:text-violet-600 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:text-violet-300",
        className
      )}
    >
      {children}
    </button>
  );
}

export function WorkspaceHeader({
  title,
  description,
  onBack,
}: {
  title: string;
  description: string;
  onBack: () => void;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <button
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
        >
          <ArrowLeft className="h-4 w-4" /> All tools
        </button>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
        <Lock className="h-3.5 w-3.5" /> Your files stay on your device
      </span>
    </div>
  );
}

export function ResultPanel({
  title,
  subtitle,
  onDownload,
  onStartAgain,
  downloadLabel = "Download",
  extra,
}: {
  title: string;
  subtitle: string;
  onDownload: () => void;
  onStartAgain: () => void;
  downloadLabel?: string;
  extra?: ReactNode;
}) {
  return (
    <div className="animate-fade-up rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/10 via-white/[.04] to-violet-500/10 p-6 text-center sm:p-8">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/40">
        <CheckCircle2 className="h-9 w-9 text-emerald-400" />
      </div>
      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      {extra}
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <PrimaryButton onClick={onDownload}>
          <Download className="h-4 w-4" /> {downloadLabel}
        </PrimaryButton>
        <GhostButton onClick={onStartAgain}>
          <RotateCcw className="h-4 w-4" /> Start Again
        </GhostButton>
      </div>
    </div>
  );
}

export function ProcessingOverlay({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-violet-400/25 bg-violet-500/10 px-4 py-3 text-sm font-medium text-violet-200">
      <Loader2 className="h-5 w-5 animate-spin text-violet-300" />
      <span>{label}</span>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
      {children}
    </p>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-2xl bg-slate-900/[.04] p-1 ring-1 ring-slate-900/10 dark:bg-white/5 dark:ring-white/10">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition",
            value === opt.value
              ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
