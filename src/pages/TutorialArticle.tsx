import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { Callout, DataTable, PageLayout, RelatedLinks, RichText, Steps } from "../components/PageLayout";
import { getTutorial, TUTORIALS, type Block } from "../data/tutorials";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, toolPath, tutorialPath } from "../lib/routes";
import { AppLink } from "../lib/router";
import NotFound from "./NotFound";

function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return (
        <p>
          <RichText text={block.text} />
        </p>
      );
    case "h3":
      return <h3>{block.text}</h3>;
    case "ul":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "steps":
      return <Steps items={block.items} />;
    case "table":
      return <DataTable head={block.head} rows={block.rows} />;
    case "callout":
      return (
        <Callout tone={block.tone} title={block.title}>
          <RichText text={block.text} />
        </Callout>
      );
  }
}

export default function TutorialArticle({ slug }: { slug: string }) {
  const tutorial = getTutorial(slug);

  const jsonLd = useMemo(() => {
    if (!tutorial) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: tutorial.title,
      description: tutorial.seoDescription,
      author: { "@type": "Organization", name: "NIYAS PDF" },
      publisher: { "@type": "Organization", name: "NIYAS PDF" },
      mainEntityOfPage: window.location.origin + tutorialPath(tutorial.slug),
    };
  }, [tutorial]);

  usePageMeta({
    title: tutorial ? tutorial.seoTitle : "Page not found | NIYAS PDF",
    description: tutorial
      ? tutorial.seoDescription
      : "The page you were looking for could not be found on NIYAS PDF.",
    path: tutorial ? tutorialPath(tutorial.slug) : window.location.pathname,
    type: "article",
    jsonLd,
  });

  if (!tutorial) return <NotFound />;

  const tool = TOOL_DIRECTORY[tutorial.toolId];
  const related = tutorial.related
    .map((s) => TUTORIALS.find((t) => t.slug === s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <PageLayout
      title={tutorial.title}
      subtitle={tutorial.summary}
      crumbs={[{ label: "Tutorials", href: ROUTES.tutorials }, { label: tutorial.title }]}
      lastUpdated={tutorial.readTime}
      aside={
        <>
          <section className="mt-10 rounded-3xl border border-violet-400/25 bg-gradient-to-br from-violet-600/15 via-white/[.04] to-blue-600/15 p-6 text-center">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Ready to try it?</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Open the {tool.name} workspace and follow the steps in this tutorial. Your files stay on your device.
            </p>
            <AppLink
              href={toolPath(tutorial.toolId)}
              className="cta-link btn-primary mt-5 inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white"
            >
              Open {tool.name} <ArrowRight className="h-4 w-4" />
            </AppLink>
          </section>
          <RelatedLinks
            title="Related tutorials"
            links={related.map((t) => ({
              href: tutorialPath(t.slug),
              label: t.title,
              description: t.summary,
            }))}
          />
          <RelatedLinks
            title="Reference"
            links={[
              { href: ROUTES.howToUse, label: "How to Use NIYAS PDF Tools", description: "Instructions for all ten tools." },
              { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and file handling." },
              { href: ROUTES.tutorials, label: "All tutorials", description: "Browse every guide." },
              { href: ROUTES.home, label: "All tools", description: "Open the tool workspace." },
            ]}
          />
        </>
      }
    >
      <nav aria-label="On this page" className="mb-6 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[.03]">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">On this page</p>
        <ul className="mt-2 space-y-1 text-sm">
          {tutorial.sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.heading}</a>
            </li>
          ))}
        </ul>
      </nav>

      {tutorial.sections.map((section) => (
        <section key={section.id} id={section.id} className="scroll-mt-24">
          <h2>{section.heading}</h2>
          {section.blocks.map((block, i) => (
            <BlockRenderer key={`${section.id}-${i}`} block={block} />
          ))}
        </section>
      ))}
    </PageLayout>
  );
}
