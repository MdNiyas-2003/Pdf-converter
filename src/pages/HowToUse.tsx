import { ArrowRight } from "lucide-react";
import { Callout, DataTable, PageLayout, RelatedLinks, RichText, Steps } from "../components/PageLayout";
import { TOOL_GUIDES, type ToolGuide } from "../data/toolGuides";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, TOOL_IDS, toolPath } from "../lib/routes";
import { AppLink } from "../lib/router";

function GuideSection({ guide }: { guide: ToolGuide }) {
  const info = TOOL_DIRECTORY[guide.id];
  return (
    <section
      id={guide.id}
      className="mt-6 rounded-2xl border border-slate-200/80 bg-white/60 p-5 sm:p-6 dark:border-white/10 dark:bg-white/[.03]"
    >
      <h3>
        <AppLink href={toolPath(guide.id)}>{info.name}</AppLink>
      </h3>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-400">
        {info.category} · accepts {info.accepts} · produces {info.produces}
      </p>

      <h4>What it does</h4>
      <p>
        <RichText text={guide.what} />
      </p>

      <h4>When to use it</h4>
      <ul>
        {guide.when.map((w) => (
          <li key={w}>
            <RichText text={w} />
          </li>
        ))}
      </ul>

      <h4>Step-by-step</h4>
      <Steps items={guide.steps} />

      <h4>What you get</h4>
      <p>
        <RichText text={guide.output} />
      </p>
      {guide.outputList && (
        <ul>
          {guide.outputList.map((o) => (
            <li key={o}>
              <RichText text={o} />
            </li>
          ))}
        </ul>
      )}

      <h4>Good to know</h4>
      <ul>
        {guide.notes.map((n) => (
          <li key={n}>
            <RichText text={n} />
          </li>
        ))}
      </ul>

      <AppLink
        href={toolPath(guide.id)}
        className="cta-link btn-primary mt-4 inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white"
      >
        Open {info.name} <ArrowRight className="h-4 w-4" />
      </AppLink>
    </section>
  );
}

export default function HowToUse() {
  usePageMeta({
    title: "How to Use NIYAS PDF Tools | Step-by-Step Guide",
    description:
      "Beginner-friendly instructions for all ten NIYAS PDF tools: PDF to Image, Merge, Split, Image to PDF, Compress, Organize and the JPG, PNG and WebP converters.",
    path: ROUTES.howToUse,
  });

  const pdfGuides = TOOL_GUIDES.filter((g) => TOOL_DIRECTORY[g.id].category === "PDF Tools");
  const imageGuides = TOOL_GUIDES.filter((g) => TOOL_DIRECTORY[g.id].category === "Image Tools");

  return (
    <PageLayout
      title="How to Use NIYAS PDF Tools"
      subtitle="Simple, step-by-step instructions for every tool — what it does, when to use it, how to use it and what you receive."
      crumbs={[{ label: "How to Use" }]}
      aside={
        <RelatedLinks
          links={[
            { href: ROUTES.tutorials, label: "Tutorials", description: "Detailed guides for common document tasks." },
            { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and how files are handled." },
            { href: ROUTES.home, label: "All tools", description: "Open the tool workspace and start working." },
            { href: ROUTES.contact, label: "Contact NIYAS PDF", description: "Still stuck? Send us a message." },
          ]}
        />
      }
    >
      <h2>How every tool works</h2>
      <p>
        All ten tools follow the same pattern, so once you have used one, the rest feel familiar:
      </p>
      <Steps
        items={[
          { title: "Open the tool", text: "Choose a tool from the [home page](/) or from the links on this page." },
          { title: "Add your files", text: "Drag files onto the drop area, or click it to browse your device. Image tools accept several files at once." },
          { title: "Check the previews", text: "PDF tools show thumbnails of your pages; image tools show each image with its size. Reorder or remove items if needed." },
          { title: "Adjust the settings", text: "Pick the format, quality, page size or compression level that suits your document." },
          { title: "Press the action button", text: "The button shows what will happen, for example **Convert 4 pages** or **Merge PDFs**. Wait until processing has finished." },
          { title: "Download the result", text: "A result panel appears only after the file has really been created. Download individual files, a ZIP, or the finished PDF." },
        ]}
      />
      <p>
        Every workspace also has a <strong>Start Again</strong> button, so you can convert another file without
        reloading the page.
      </p>

      <h2>Before you start</h2>
      <DataTable
        head={["Topic", "What to know"]}
        rows={[
          ["PDF files", "Up to 100 MB per file. Password-protected PDFs cannot be opened."],
          ["Image files", "Up to 30 MB per image. JPG, JPEG, PNG and WebP are supported where the tool lists them."],
          ["Browsers", "Use a current version of Chrome, Edge, Firefox or Safari. WebP output depends on the browser."],
          ["Privacy", "Files are processed in your browser and are not uploaded. See [Supported Formats & File Security](/supported-formats)."],
          ["Originals", "Keep your original files. Every tool creates a new file and leaves the original untouched."],
        ]}
      />

      <h2>PDF tools</h2>
      {pdfGuides.map((g) => (
        <GuideSection key={g.id} guide={g} />
      ))}

      <h2>Image tools</h2>
      {imageGuides.map((g) => (
        <GuideSection key={g.id} guide={g} />
      ))}

      <h2>Troubleshooting</h2>
      <h3>&ldquo;This PDF is password-protected&rdquo;</h3>
      <p>
        Encrypted PDFs cannot be opened by the tools. Open the file in the program that created it, remove the
        password, save a copy and try again.
      </p>
      <h3>&ldquo;This file appears to be corrupted&rdquo;</h3>
      <p>
        The file could not be read as a valid PDF. Check that the download finished completely, or export the document
        to PDF again from the original program.
      </p>
      <h3>&ldquo;Not a supported image&rdquo;</h3>
      <p>
        Each image tool accepts only the formats listed on its drop area. For example, the JPG to PNG tool accepts JPG
        and JPEG files, not WebP.
      </p>
      <h3>Nothing happens when I press the button</h3>
      <p>
        Check that the required files are present — Merge PDF needs at least two PDFs, and Organize PDF needs at least
        one page to remain. If the page feels stuck on a very large file, close other browser tabs to free memory and
        try a smaller file.
      </p>
      <h3>The output is larger than expected</h3>
      <p>
        Merging does not compress, and PNG files are usually larger than JPG. To reduce size, use{" "}
        <AppLink href={toolPath("compress-pdf")}>Compress PDF</AppLink> for documents or{" "}
        <AppLink href={toolPath("jpg-to-webp")}>JPG to WebP</AppLink> for images.
      </p>

      <Callout tone="info" title="Quick links to every tool">
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {TOOL_IDS.map((id) => (
            <AppLink key={id} href={toolPath(id)}>
              {TOOL_DIRECTORY[id].name}
            </AppLink>
          ))}
        </span>
      </Callout>
    </PageLayout>
  );
}
