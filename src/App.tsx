import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  FileImage,
  FilePlus2,
  Files,
  Image as ImageIcon,
  ImagePlus,
  Lock,
  Menu,
  Minimize2,
  Moon,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { NiyasLogo, NiyasMark } from "./components/Logo";
import { cn } from "./utils/cn";
import { AppLink, navigate, useRoute } from "./lib/router";
import { usePageMeta } from "./lib/seo";
import { isToolId, ROUTES, TOOL_DIRECTORY, toolPath, type ToolId } from "./lib/routes";
import PdfToImage from "./tools/PdfToImage";
import MergePdf from "./tools/MergePdf";
import SplitPdf from "./tools/SplitPdf";
import ImageToPdf from "./tools/ImageToPdf";
import CompressPdf from "./tools/CompressPdf";
import OrganizePdf from "./tools/OrganizePdf";
import ImageConvert, { type ImageConvertConfig } from "./tools/ImageConvert";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import HowToUse from "./pages/HowToUse";
import SupportedFormats from "./pages/SupportedFormats";
import Tutorials from "./pages/Tutorials";
import TutorialArticle from "./pages/TutorialArticle";
import NotFound from "./pages/NotFound";

type ToolDef = {
  id: ToolId;
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  glow: string;
  badge?: string;
  keywords: string;
};

const TOOLS: ToolDef[] = [
  {
    id: "pdf-to-image",
    title: "PDF to Image",
    description: "Convert PDF pages to JPG or PNG with selectable pages and quality.",
    icon: FileImage,
    gradient: "from-violet-600 to-purple-500",
    glow: "shadow-violet-500/40",
    badge: "Popular",
    keywords: "pdf image jpg png convert pages render",
  },
  {
    id: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDFs into one file in the order you choose.",
    icon: Files,
    gradient: "from-blue-600 to-cyan-500",
    glow: "shadow-blue-500/40",
    badge: "Popular",
    keywords: "merge combine join pdf files order",
  },
  {
    id: "split-pdf",
    title: "Split PDF",
    description: "Split every page or extract custom page ranges into new PDFs.",
    icon: Scissors,
    gradient: "from-fuchsia-600 to-pink-500",
    glow: "shadow-fuchsia-500/40",
    keywords: "split extract ranges pages separate",
  },
  {
    id: "image-to-pdf",
    title: "Image to PDF",
    description: "Turn JPG, PNG and WebP images into a polished PDF document.",
    icon: ImagePlus,
    gradient: "from-cyan-600 to-sky-500",
    glow: "shadow-cyan-500/40",
    keywords: "image jpg png webp to pdf create a4 a3 letter",
  },
  {
    id: "compress-pdf",
    title: "Compress PDF",
    description: "Reduce PDF file size with smart levels while keeping it readable.",
    icon: Minimize2,
    gradient: "from-emerald-600 to-teal-500",
    glow: "shadow-emerald-500/40",
    keywords: "compress shrink reduce size optimize smaller",
  },
  {
    id: "organize-pdf",
    title: "Organize PDF",
    description: "Reorder, rotate, delete and extract pages with live thumbnails.",
    icon: ArrowUpDown,
    gradient: "from-amber-500 to-orange-500",
    glow: "shadow-amber-500/40",
    keywords: "organize reorder rotate delete extract pages arrange",
  },
  {
    id: "jpg-to-png",
    title: "JPG to PNG",
    description: "Convert JPG images to lossless PNG with batch support.",
    icon: ImageIcon,
    gradient: "from-orange-500 to-red-500",
    glow: "shadow-orange-500/40",
    keywords: "jpg jpeg to png image convert batch",
  },
  {
    id: "png-to-jpg",
    title: "PNG to JPG",
    description: "Convert PNG images to JPG with adjustable quality.",
    icon: FilePlus2,
    gradient: "from-sky-500 to-indigo-500",
    glow: "shadow-sky-500/40",
    keywords: "png to jpg jpeg image convert batch quality",
  },
  {
    id: "webp-to-jpg",
    title: "WebP to JPG",
    description: "Convert modern WebP images to universally compatible JPG.",
    icon: Sparkles,
    gradient: "from-teal-500 to-emerald-500",
    glow: "shadow-teal-500/40",
    keywords: "webp to jpg image convert batch",
  },
  {
    id: "jpg-to-webp",
    title: "JPG to WebP",
    description: "Convert JPG images to compact, modern WebP format.",
    icon: Zap,
    gradient: "from-indigo-500 to-violet-500",
    glow: "shadow-indigo-500/40",
    keywords: "jpg to webp image convert batch smaller",
  },
];

const IMAGE_CONFIGS: Record<string, ImageConvertConfig> = {
  "jpg-to-png": {
    id: "jpg-to-png",
    title: "JPG to PNG",
    description: "Batch-convert JPG and JPEG images to lossless PNG. Preview, adjust quality and download individually or as a ZIP.",
    fromLabel: "JPG",
    toLabel: "PNG",
    accept: ".jpg,.jpeg,image/jpeg",
    allowedExts: [".jpg", ".jpeg"],
    targetMime: "image/png",
    targetExt: "png",
    targetFormat: "png",
  },
  "png-to-jpg": {
    id: "png-to-jpg",
    title: "PNG to JPG",
    description: "Batch-convert PNG images to JPG with adjustable quality. Transparency is flattened onto white.",
    fromLabel: "PNG",
    toLabel: "JPG",
    accept: ".png,image/png",
    allowedExts: [".png"],
    targetMime: "image/jpeg",
    targetExt: "jpg",
    targetFormat: "jpg",
  },
  "webp-to-jpg": {
    id: "webp-to-jpg",
    title: "WebP to JPG",
    description: "Batch-convert WebP images to JPG for maximum compatibility everywhere.",
    fromLabel: "WebP",
    toLabel: "JPG",
    accept: ".webp,image/webp",
    allowedExts: [".webp"],
    targetMime: "image/jpeg",
    targetExt: "jpg",
    targetFormat: "jpg",
  },
  "jpg-to-webp": {
    id: "jpg-to-webp",
    title: "JPG to WebP",
    description: "Batch-convert JPG images to modern WebP for smaller files and faster loading.",
    fromLabel: "JPG",
    toLabel: "WebP",
    accept: ".jpg,.jpeg,image/jpeg",
    allowedExts: [".jpg", ".jpeg"],
    targetMime: "image/webp",
    targetExt: "webp",
    targetFormat: "webp",
  },
};

const NAV_LINKS = [
  { label: "How to Use", href: ROUTES.howToUse },
  { label: "Tutorials", href: ROUTES.tutorials },
  { label: "Formats & Security", href: ROUTES.supportedFormats },
  { label: "About", href: ROUTES.about },
  { label: "Contact", href: ROUTES.contact },
];

function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("niyas-theme");
      if (saved) return saved === "dark";
    } catch {
      /* ignore */
    }
    return true;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("niyas-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);
  return { dark, toggle: () => setDark((d) => !d) };
}

function HomeMeta() {
  usePageMeta({
    title: "NIYAS PDF — All Your PDF Tools in One Place",
    description:
      "Convert, merge and split PDFs instantly with NIYAS PDF. Ten browser-based PDF and image tools — no login, no uploads, your files stay on your device.",
    path: ROUTES.home,
  });
  return null;
}

function ToolMeta({ id }: { id: ToolId }) {
  const info = TOOL_DIRECTORY[id];
  usePageMeta({ title: info.seoTitle, description: info.seoDescription, path: toolPath(id) });
  return null;
}

function ToolWorkspace({ id, onBack }: { id: ToolId; onBack: () => void }) {
  return (
    <>
      {id === "pdf-to-image" && <PdfToImage onBack={onBack} />}
      {id === "merge-pdf" && <MergePdf onBack={onBack} />}
      {id === "split-pdf" && <SplitPdf onBack={onBack} />}
      {id === "image-to-pdf" && <ImageToPdf onBack={onBack} />}
      {id === "compress-pdf" && <CompressPdf onBack={onBack} />}
      {id === "organize-pdf" && <OrganizePdf onBack={onBack} />}
      {IMAGE_CONFIGS[id] && <ImageConvert config={IMAGE_CONFIGS[id]} onBack={onBack} />}
    </>
  );
}

export default function App() {
  const { dark, toggle } = useTheme();
  const route = useRoute();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = route.path === "/";
  const toolMatch = route.path.match(/^\/tools\/([^/]+)$/);
  const toolParam = toolMatch?.[1] ?? null;
  const activeTool: ToolId | null = toolParam && isToolId(toolParam) ? toolParam : null;
  const tutorialMatch = route.path.match(/^\/tutorials\/([^/]+)$/);
  const tutorialSlug = tutorialMatch?.[1] ?? null;

  // Scroll to an anchor when present, otherwise to the top of the new page.
  useEffect(() => {
    const id = route.hash ? route.hash.slice(1) : "";
    if (id) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [route.path, route.hash]);

  useEffect(() => {
    setMenuOpen(false);
  }, [route.path]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.keywords.includes(q)
    );
  }, [query]);

  const renderPage = () => {
    if (activeTool) return <ToolWorkspace id={activeTool} onBack={() => navigate(ROUTES.home)} />;
    if (tutorialSlug) return <TutorialArticle slug={tutorialSlug} />;
    switch (route.path) {
      case ROUTES.about:
        return <About />;
      case ROUTES.contact:
        return <Contact />;
      case ROUTES.privacy:
        return <Privacy />;
      case ROUTES.terms:
        return <Terms />;
      case ROUTES.howToUse:
        return <HowToUse />;
      case ROUTES.supportedFormats:
        return <SupportedFormats />;
      case ROUTES.tutorials:
        return <Tutorials />;
      default:
        return <NotFound />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 transition-colors duration-300 dark:bg-[#04060f] dark:text-slate-100">
      {isHome && <HomeMeta />}
      {activeTool && <ToolMeta id={activeTool} />}

      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[130px] dark:bg-violet-600/25" />
        <div className="absolute right-[-180px] top-[380px] h-[420px] w-[420px] rounded-full bg-blue-600/15 blur-[120px] dark:bg-blue-600/20" />
        <div className="absolute left-[-180px] top-[720px] h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px] dark:bg-cyan-500/15" />
        <div className="grid-bg absolute inset-0" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-900/[.06] bg-white/70 backdrop-blur-xl dark:border-white/[.07] dark:bg-[#04060f]/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <AppLink href={ROUTES.home} className="flex items-center gap-3" aria-label="NIYAS PDF home">
            <NiyasMark className="h-10 w-10 shrink-0" />
            <span className="hidden flex-col items-start leading-none sm:flex">
              <span className="font-serif text-xl font-bold tracking-wide text-slate-900 dark:text-white">NIYAS</span>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-violet-500">PDF Studio</span>
            </span>
          </AppLink>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex dark:text-slate-300">
            <AppLink href={ROUTES.home} className="transition hover:text-violet-500">
              Tools
            </AppLink>
            {NAV_LINKS.map((l) => (
              <AppLink key={l.href} href={l.href} className="transition hover:text-violet-500">
                {l.label}
              </AppLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-600 xl:inline-flex dark:text-emerald-300">
              <Lock className="h-3 w-3" /> Your files stay on your device
            </span>
            <button
              onClick={toggle}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 text-slate-700 transition hover:border-violet-400/50 hover:text-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 text-slate-700 transition hover:border-violet-400/50 hover:text-violet-500 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {menuOpen && (
          <nav className="border-t border-slate-900/[.06] bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden dark:border-white/[.07] dark:bg-[#04060f]/95">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              <AppLink
                href={ROUTES.home}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-500 dark:text-slate-200"
              >
                Tools
              </AppLink>
              {NAV_LINKS.map((l) => (
                <AppLink
                  key={l.href}
                  href={l.href}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-500 dark:text-slate-200"
                >
                  {l.label}
                </AppLink>
              ))}
              <span className="mt-2 inline-flex items-center gap-1.5 px-3 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                <Lock className="h-3.5 w-3.5" /> Your files stay on your device
              </span>
            </div>
          </nav>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {isHome ? (
          <>
            {/* Hero */}
            <section className="pt-12 text-center sm:pt-16">
              <div className="animate-fade-up mx-auto mb-6 flex justify-center">
                <div className="animate-float-slow rounded-[2rem] bg-[#05070f] p-4 shadow-[0_24px_70px_-20px_rgba(124,58,237,.55)] ring-1 ring-violet-400/30 sm:p-5">
                  <NiyasLogo className="h-16 w-auto sm:h-20" />
                </div>
              </div>
              <h1 className="animate-fade-up mx-auto max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                All Your <span className="text-gradient">PDF Tools</span> in One Place
              </h1>
              <p className="animate-fade-up mx-auto mt-4 max-w-xl text-base text-slate-500 sm:text-lg dark:text-slate-400">
                Convert, merge and split PDFs instantly.
              </p>

              {/* Search */}
              <div className="animate-fade-up mx-auto mt-8 max-w-xl">
                <div className="glass glow-border flex items-center gap-3 rounded-2xl px-4 py-1.5 shadow-xl">
                  <Search className="h-5 w-5 shrink-0 text-violet-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search tools — try “merge”, “compress”, “jpg”…"
                    className="w-full bg-transparent py-2.5 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                    aria-label="Search tools"
                  />
                  {query && (
                    <button
                      onClick={() => setQuery("")}
                      className="shrink-0 rounded-lg bg-violet-500/15 px-2.5 py-1 text-xs font-bold text-violet-400 transition hover:bg-violet-500/25"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/60 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> 100% private — runs in your browser
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/60 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">
                  <Zap className="h-3.5 w-3.5 text-amber-400" /> No signup · No uploads · No limits
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/60 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">
                  <Lock className="h-3.5 w-3.5 text-violet-400" /> Your files stay on your device
                </span>
              </div>
            </section>

            {/* Tools grid */}
            <section className="mt-14">
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-400">10 professional tools</p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {query ? `${filtered.length} result${filtered.length === 1 ? "" : "s"} for “${query}”` : "Choose a tool to get started"}
                  </h2>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="glass rounded-3xl p-10 text-center">
                  <p className="text-lg font-bold">No tools found</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try searching for “merge”, “split”, “compress” or “image”.</p>
                  <button
                    onClick={() => setQuery("")}
                    className="btn-primary mt-5 rounded-2xl px-6 py-3 text-sm font-bold text-white"
                  >
                    Show all tools
                  </button>
                </div>
              ) : (
                <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <AppLink
                        key={tool.id}
                        href={toolPath(tool.id)}
                        className="glass card-hover group relative block overflow-hidden rounded-3xl p-5 text-left"
                      >
                        {tool.badge && (
                          <span className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                            {tool.badge}
                          </span>
                        )}
                        <div
                          className={cn(
                            "mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3",
                            tool.gradient,
                            tool.glow
                          )}
                        >
                          <Icon className="h-7 w-7" />
                        </div>
                        <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">{tool.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{tool.description}</p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-violet-500 transition group-hover:gap-2.5 dark:text-violet-300">
                          Open tool <ArrowRight className="h-4 w-4" />
                        </span>
                      </AppLink>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Features */}
            <section id="features" className="mt-20 scroll-mt-24">
              <p className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-violet-400">Why NIYAS PDF</p>
              <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight">Premium tools, private by design</h2>
              <div className="stagger mt-10 grid gap-4 md:grid-cols-3">
                {[
                  {
                    icon: ShieldCheck,
                    title: "Private by design",
                    text: "Every conversion runs locally in your browser with pdf-lib and PDF.js. Your files never leave your device — no servers, no uploads, no tracking.",
                  },
                  {
                    icon: Zap,
                    title: "Fast & reliable",
                    text: "Real processing with live page previews, drag-and-drop reordering and honest progress. Success only appears after the file is truly generated.",
                  },
                  {
                    icon: Sparkles,
                    title: "No signup, no limits",
                    text: "Open a tool and start working immediately. No accounts, no watermarks, no file-count limits — just clean, professional results.",
                  },
                ].map((f) => (
                  <div key={f.title} className="glass card-hover rounded-3xl p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/30">
                      <f.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-extrabold">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{f.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* How it works */}
            <section id="how" className="mt-20 scroll-mt-24">
              <p className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-violet-400">How it works</p>
              <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight">Three steps, done</h2>
              <div className="stagger mt-10 grid gap-4 md:grid-cols-3">
                {[
                  { n: "01", title: "Pick a tool", text: "Choose from 10 converters — merge, split, compress, organize and image tools." },
                  { n: "02", title: "Drop your files", text: "Drag and drop or browse. Preview pages, reorder and tune settings before processing." },
                  { n: "03", title: "Download instantly", text: "Get a real, ready-to-use file. Download individually or grab everything as a ZIP." },
                ].map((s) => (
                  <div key={s.n} className="glass rounded-3xl p-6">
                    <p className="text-gradient font-serif text-4xl font-bold">{s.n}</p>
                    <h3 className="mt-3 text-lg font-extrabold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{s.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Privacy banner */}
            <section id="privacy" className="mt-20 scroll-mt-24">
              <div className="glow-border relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-600/20 via-[#0b0f1e] to-blue-600/20 p-8 text-center sm:p-12 dark:from-violet-600/25 dark:via-[#0b0f1e] dark:to-blue-600/25">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/40">
                  <Lock className="h-7 w-7" />
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Your files stay on your device</h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  NIYAS PDF processes everything locally in your browser. No uploads, no cloud storage, no login.
                  Close the tab and your files are gone — exactly as it should be.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <AppLink
                    href={ROUTES.privacy}
                    className="rounded-2xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:border-violet-300/60 hover:bg-white/15"
                  >
                    Read the Privacy Policy
                  </AppLink>
                  <AppLink
                    href={ROUTES.supportedFormats}
                    className="rounded-2xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:border-violet-300/60 hover:bg-white/15"
                  >
                    Supported Formats &amp; File Security
                  </AppLink>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="pt-8 sm:pt-10">{renderPage()}</section>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-900/[.06] bg-white/60 backdrop-blur-xl dark:border-white/[.07] dark:bg-[#04060f]/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="rounded-2xl bg-[#05070f] p-3 ring-1 ring-violet-400/25">
                <NiyasLogo className="h-12 w-auto" />
              </div>
              <p className="mt-4 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                All your PDF tools in one place. Convert, merge and split PDFs instantly — privately, in your browser.
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                <Lock className="h-3 w-3" /> Your files stay on your device
              </span>
            </div>
            <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-4">
              <div>
                <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400">PDF Tools</p>
                <ul className="space-y-2 font-medium text-slate-600 dark:text-slate-300">
                  {TOOLS.filter((t) => TOOL_DIRECTORY[t.id].category === "PDF Tools").map((t) => (
                    <li key={t.id}>
                      <AppLink href={toolPath(t.id)} className="transition hover:text-violet-500">
                        {t.title}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400">Image Tools</p>
                <ul className="space-y-2 font-medium text-slate-600 dark:text-slate-300">
                  {TOOLS.filter((t) => TOOL_DIRECTORY[t.id].category === "Image Tools").map((t) => (
                    <li key={t.id}>
                      <AppLink href={toolPath(t.id)} className="transition hover:text-violet-500">
                        {t.title}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400">Guides</p>
                <ul className="space-y-2 font-medium text-slate-600 dark:text-slate-300">
                  <li>
                    <AppLink href={ROUTES.howToUse} className="transition hover:text-violet-500">
                      How to Use
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href={ROUTES.tutorials} className="transition hover:text-violet-500">
                      Tutorials
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href={ROUTES.supportedFormats} className="transition hover:text-violet-500">
                      Supported Formats &amp; Security
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href="/#features" className="transition hover:text-violet-500">
                      Features
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href="/#how" className="transition hover:text-violet-500">
                      How it works
                    </AppLink>
                  </li>
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400">Company &amp; Legal</p>
                <ul className="space-y-2 font-medium text-slate-600 dark:text-slate-300">
                  <li>
                    <AppLink href={ROUTES.about} className="transition hover:text-violet-500">
                      About
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href={ROUTES.contact} className="transition hover:text-violet-500">
                      Contact
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href={ROUTES.privacy} className="transition hover:text-violet-500">
                      Privacy Policy
                    </AppLink>
                  </li>
                  <li>
                    <AppLink href={ROUTES.terms} className="transition hover:text-violet-500">
                      Terms of Service
                    </AppLink>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-900/[.06] pt-6 text-xs text-slate-500 sm:flex-row dark:border-white/[.07] dark:text-slate-400">
            <p>© {new Date().getFullYear()} NIYAS PDF. All rights reserved.</p>
            <p className="inline-flex items-center gap-1.5">
              <NiyasMark className="h-5 w-5" /> Crafted for privacy — files never leave your device.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
