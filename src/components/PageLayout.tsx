import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ChevronRight, Info, ShieldAlert } from "lucide-react";
import { AppLink } from "../lib/router";
import { ROUTES } from "../lib/routes";
import { cn } from "../utils/cn";

export type Crumb = { label: string; href?: string };

export function PageLayout({
  title,
  subtitle,
  crumbs = [],
  lastUpdated,
  children,
  aside,
}: {
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  lastUpdated?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="animate-fade-up mx-auto max-w-4xl">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <AppLink href={ROUTES.home} className="transition hover:text-violet-500">
          Home
        </AppLink>
        {crumbs.map((c) => (
          <span key={c.label} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5" />
            {c.href ? (
              <AppLink href={c.href} className="transition hover:text-violet-500">
                {c.label}
              </AppLink>
            ) : (
              <span className="text-slate-700 dark:text-slate-200">{c.label}</span>
            )}
          </span>
        ))}
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-500 dark:text-slate-400 sm:text-lg">{subtitle}</p>
        )}
        {lastUpdated && (
          <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">Last updated: {lastUpdated}</p>
        )}
      </header>

      <div className="glass rounded-3xl p-6 sm:p-10">
        <div className="prose-niyas">{children}</div>
      </div>

      {aside}
    </div>
  );
}

/**
 * Renders authored content safely without raw HTML.
 * Supported tokens: **bold**, `code` and [label](/path) links.
 */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[1] !== undefined) {
      parts.push(<strong key={`b-${i}`}>{match[1]}</strong>);
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3];
      parts.push(
        href.startsWith("/") ? (
          <AppLink key={`l-${i}`} href={href}>
            {label}
          </AppLink>
        ) : (
          <a key={`l-${i}`} href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        )
      );
    } else if (match[4] !== undefined) {
      parts.push(<code key={`c-${i}`}>{match[4]}</code>);
    }
    last = match.index + match[0].length;
    i++;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

const TONES = {
  info: {
    box: "border-violet-400/30 bg-violet-500/[.08] text-slate-700 dark:text-violet-100",
    icon: "text-violet-400",
    Icon: Info,
  },
  success: {
    box: "border-emerald-400/30 bg-emerald-500/[.08] text-slate-700 dark:text-emerald-100",
    icon: "text-emerald-400",
    Icon: CheckCircle2,
  },
  warning: {
    box: "border-amber-400/30 bg-amber-500/[.08] text-slate-700 dark:text-amber-100",
    icon: "text-amber-400",
    Icon: AlertTriangle,
  },
  danger: {
    box: "border-red-400/30 bg-red-500/[.08] text-slate-700 dark:text-red-100",
    icon: "text-red-400",
    Icon: ShieldAlert,
  },
} as const;

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: keyof typeof TONES;
  title?: string;
  children: ReactNode;
}) {
  const t = TONES[tone];
  const Icon = t.Icon;
  return (
    <div className={cn("my-5 flex gap-3 rounded-2xl border p-4 text-sm leading-relaxed", t.box)}>
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", t.icon)} />
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        <div className={title ? "mt-1" : undefined}>{children}</div>
      </div>
    </div>
  );
}

export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="step-list mt-4 space-y-3">
      {items.map((step, i) => (
        <li
          key={step.title}
          className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[.03]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-sm font-extrabold text-white">
            {i + 1}
          </span>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white">{step.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <RichText text={step.text} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="my-5 overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-white/10">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RelatedLinks({
  title = "Continue reading",
  links,
}: {
  title?: string;
  links: { href: string; label: string; description: string }[];
}) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-lg font-extrabold tracking-tight">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {links.map((l) => (
          <AppLink
            key={l.href}
            href={l.href}
            className="glass card-hover group flex items-start justify-between gap-3 rounded-2xl p-4"
          >
            <span className="min-w-0">
              <span className="block font-bold text-slate-900 dark:text-white">{l.label}</span>
              <span className="mt-0.5 block text-sm text-slate-500 dark:text-slate-400">{l.description}</span>
            </span>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-violet-400 transition group-hover:translate-x-1" />
          </AppLink>
        ))}
      </div>
    </section>
  );
}
