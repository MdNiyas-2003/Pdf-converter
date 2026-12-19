import { Compass } from "lucide-react";
import { PageLayout } from "../components/PageLayout";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, TOOL_IDS, toolPath } from "../lib/routes";
import { AppLink } from "../lib/router";

export default function NotFound() {
  usePageMeta({
    title: "Page not found | NIYAS PDF",
    description: "The page you were looking for could not be found. Browse the ten NIYAS PDF tools or our guides instead.",
    path: window.location.pathname,
  });

  return (
    <PageLayout
      title="Page not found"
      subtitle="The address you opened does not match a page on NIYAS PDF. It may have been mistyped or moved."
      crumbs={[{ label: "Page not found" }]}
    >
      <div className="flex items-start gap-3 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4">
        <Compass className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
        <p className="text-sm text-slate-700 dark:text-violet-100">
          Try one of the tools below, or return to the <AppLink href={ROUTES.home}>home page</AppLink>.
        </p>
      </div>

      <h2>Tools</h2>
      <ul>
        {TOOL_IDS.map((id) => (
          <li key={id}>
            <AppLink href={toolPath(id)}>{TOOL_DIRECTORY[id].name}</AppLink>
          </li>
        ))}
      </ul>

      <h2>Guides and information</h2>
      <ul>
        <li>
          <AppLink href={ROUTES.howToUse}>How to Use NIYAS PDF Tools</AppLink>
        </li>
        <li>
          <AppLink href={ROUTES.tutorials}>Tutorials</AppLink>
        </li>
        <li>
          <AppLink href={ROUTES.supportedFormats}>Supported Formats &amp; File Security</AppLink>
        </li>
        <li>
          <AppLink href={ROUTES.about}>About NIYAS PDF</AppLink>
        </li>
        <li>
          <AppLink href={ROUTES.contact}>Contact NIYAS PDF</AppLink>
        </li>
      </ul>
    </PageLayout>
  );
}
