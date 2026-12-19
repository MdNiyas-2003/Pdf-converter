import { Lock, ShieldCheck, Zap } from "lucide-react";
import { Callout, DataTable, PageLayout, RelatedLinks } from "../components/PageLayout";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, TOOL_IDS, toolPath } from "../lib/routes";
import { AppLink } from "../lib/router";

const VALUES = [
  {
    title: "Simple user experience",
    text: "Each tool opens straight into a workspace: drop a file, adjust a few clear settings, press one button. No accounts, no menus to hunt through.",
  },
  {
    title: "Privacy-conscious processing",
    text: "Files are processed in your browser rather than uploaded to a server. You can read exactly how files are handled on the Supported Formats & File Security page.",
  },
  {
    title: "Accessible tools",
    text: "The tools work on phones, tablets and desktops, with plain language, visible labels and keyboard-friendly controls.",
  },
  {
    title: "Clear instructions",
    text: "Every tool is documented step by step in our How to Use guide, and the tutorials explain common mistakes before they happen.",
  },
  {
    title: "Continuous improvement",
    text: "We refine the tools, the instructions and the interface as we learn what people actually need from them.",
  },
];

export default function About() {
  usePageMeta({
    title: "About NIYAS PDF | Our Tools, Mission & Values",
    description:
      "Learn what NIYAS PDF is, the ten PDF and image tools it offers, our mission and the values behind this browser-based document workspace.",
    path: ROUTES.about,
  });

  return (
    <PageLayout
      title="About NIYAS PDF"
      subtitle="An online PDF and image utility workspace designed to make everyday document tasks simple, convenient, and accessible."
      crumbs={[{ label: "About" }]}
      aside={
        <RelatedLinks
          links={[
            { href: ROUTES.howToUse, label: "How to Use NIYAS PDF Tools", description: "Step-by-step instructions for all ten tools." },
            { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and how your files are handled." },
            { href: ROUTES.tutorials, label: "Tutorials", description: "Detailed guides for common document tasks." },
            { href: ROUTES.contact, label: "Contact NIYAS PDF", description: "Questions, feedback and suggestions." },
          ]}
        />
      }
    >
      <p>
        NIYAS PDF is an online PDF and image utility workspace designed to make everyday document tasks simple,
        convenient, and accessible.
      </p>

      <h2>Our goal</h2>
      <p>
        Our goal is to provide easy-to-use tools for converting, merging, splitting, organizing, compressing, and
        transforming documents and images.
      </p>

      <h2>Our tools</h2>
      <p>Our tools include:</p>
      <ul>
        {TOOL_IDS.map((id) => (
          <li key={id}>
            <AppLink href={toolPath(id)}>{TOOL_DIRECTORY[id].name}</AppLink> — {TOOL_DIRECTORY[id].produces.toLowerCase()} from{" "}
            {TOOL_DIRECTORY[id].accepts.toLowerCase()}.
          </li>
        ))}
      </ul>

      <h2>Our mission</h2>
      <p>To make common document and image operations simple, fast, and convenient without unnecessary complexity.</p>

      <h2>Our values</h2>
      <ul>
        {VALUES.map((v) => (
          <li key={v.title}>
            <strong>{v.title}.</strong> {v.text}
          </li>
        ))}
      </ul>

      <h2>How NIYAS PDF works</h2>
      <p>
        NIYAS PDF runs in your web browser. When you choose a file, the file is read by the page on your own device,
        processed there, and offered back to you as a download. There is no account to create and no document to upload
        to a server.
      </p>
      <DataTable
        head={["What happens", "Where it happens"]}
        rows={[
          ["Choosing a file", "On your device, in your browser"],
          ["Reading and processing the file", "On your device, in your browser"],
          ["Creating the finished file", "On your device, in your browser"],
          ["Saving the download", "On your device, where your browser saves downloads"],
        ]}
      />
      <Callout tone="info" title="Your files stay on your device">
        Our tools process files locally in your browser. Read the details, including third-party services and limits, on{" "}
        <AppLink href={ROUTES.supportedFormats}>Supported Formats &amp; File Security</AppLink>.
      </Callout>

      <h2>What NIYAS PDF is not</h2>
      <p>
        NIYAS PDF focuses on a small set of reliable converters. It does not include document editors, OCR, AI
        features or office-suite conversions. Keeping the scope narrow is what lets us keep the tools dependable and
        easy to explain.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { Icon: Lock, title: "Local processing", text: "Files are handled in your browser, not on a server." },
          { Icon: ShieldCheck, title: "No account needed", text: "Open a tool and start working immediately." },
          { Icon: Zap, title: "Ten focused tools", text: "Convert, merge, split, compress, organize and transform." },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[.03]">
            <Icon className="h-5 w-5 text-violet-400" />
            <p className="mt-2 font-bold text-slate-900 dark:text-white">{title}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{text}</p>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
