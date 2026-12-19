import { ArrowRight, BookOpen } from "lucide-react";
import { PageLayout, RelatedLinks } from "../components/PageLayout";
import { TUTORIALS } from "../data/tutorials";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, toolPath, tutorialPath } from "../lib/routes";
import { AppLink } from "../lib/router";

export default function Tutorials() {
  usePageMeta({
    title: "Tutorials | NIYAS PDF",
    description:
      "Original, beginner-friendly tutorials for NIYAS PDF: how to merge PDF files, convert JPG images to PDF, split PDF pages and compress a PDF.",
    path: ROUTES.tutorials,
  });

  return (
    <PageLayout
      title="Tutorials"
      subtitle="Detailed, beginner-friendly guides that walk through common document tasks step by step — including practical examples and the mistakes people usually make."
      crumbs={[{ label: "Tutorials" }]}
      aside={
        <RelatedLinks
          title="More help"
          links={[
            { href: ROUTES.howToUse, label: "How to Use NIYAS PDF Tools", description: "A reference for all ten tools." },
            { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and file handling." },
            { href: ROUTES.home, label: "All tools", description: "Open a tool and start working." },
            { href: ROUTES.contact, label: "Contact NIYAS PDF", description: "Ask a question or suggest a tutorial." },
          ]}
        />
      }
    >
      <h2>Choose a tutorial</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {TUTORIALS.map((t) => (
          <AppLink
            key={t.slug}
            href={tutorialPath(t.slug)}
            className="plain-link glass card-hover group flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-400 ring-1 ring-violet-400/30">
                <BookOpen className="h-3 w-3" /> {t.readTime}
              </span>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">{t.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{t.summary}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-violet-500 transition group-hover:gap-2.5 dark:text-violet-300">
              Read tutorial <ArrowRight className="h-4 w-4" />
            </span>
          </AppLink>
        ))}
      </div>

      <h2>Which tutorial do I need?</h2>
      <ul>
        {TUTORIALS.map((t) => (
          <li key={t.slug}>
            <AppLink href={tutorialPath(t.slug)}>{t.title}</AppLink> — uses the{" "}
            <AppLink href={toolPath(t.toolId)}>{TOOL_DIRECTORY[t.toolId].name}</AppLink> tool.
          </li>
        ))}
      </ul>

      <h2>How these tutorials are written</h2>
      <p>
        Each tutorial follows the same structure: what the task involves, what to check before you start, the steps in
        order, practical examples, common mistakes and what you receive at the end. Every step was checked against the
        tool as it works today, so the buttons and options described here match what you will see.
      </p>
    </PageLayout>
  );
}
