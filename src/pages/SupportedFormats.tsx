import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Callout, DataTable, PageLayout, RelatedLinks } from "../components/PageLayout";
import { getPdfJs } from "../lib/pdf";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, toolPath } from "../lib/routes";
import { AppLink } from "../lib/router";

type Check = { label: string; ok: boolean; detail: string };

function BrowserCheck() {
  const [checks, setChecks] = useState<Check[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const results: Check[] = [];

      const canvas = document.createElement("canvas");
      canvas.width = 2;
      canvas.height = 2;
      const ctx = canvas.getContext("2d");
      results.push({
        label: "Canvas 2D",
        ok: Boolean(ctx),
        detail: ctx
          ? "Available — image conversion and PDF page rendering can run."
          : "Not available — the image tools cannot run in this browser.",
      });

      let webpEncode = false;
      try {
        webpEncode = canvas.toDataURL("image/webp").startsWith("data:image/webp");
      } catch {
        webpEncode = false;
      }
      results.push({
        label: "WebP encoding",
        ok: webpEncode,
        detail: webpEncode
          ? "Supported — JPG to WebP can produce WebP files here."
          : "Not supported — this browser may not produce valid WebP files.",
      });

      const webpDecode = await new Promise<boolean>((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth > 0);
        img.onerror = () => resolve(false);
        img.src = "data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==";
      });
      results.push({
        label: "WebP decoding",
        ok: webpDecode,
        detail: webpDecode ? "Supported — WebP images can be opened." : "Not supported — WebP input may fail to load.",
      });

      try {
        const pdfjs = await getPdfJs();
        results.push({
          label: "PDF rendering engine (PDF.js)",
          ok: Boolean(pdfjs),
          detail: "Loaded and ready.",
        });
      } catch {
        results.push({
          label: "PDF rendering engine (PDF.js)",
          ok: false,
          detail: "Could not load. Check your connection and reload the page.",
        });
      }

      if (!cancelled) setChecks(results);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!checks) {
    return (
      <div className="my-4 flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/60 p-4 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[.03] dark:text-slate-300">
        <Loader2 className="h-4 w-4 animate-spin text-violet-400" /> Checking this browser…
      </div>
    );
  }

  return (
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      {checks.map((c) => (
        <div
          key={c.label}
          className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[.03]"
        >
          {c.ok ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          )}
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white">{c.label}</p>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{c.detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SupportedFormats() {
  usePageMeta({
    title: "Supported Formats & File Security | NIYAS PDF",
    description:
      "Which input and output formats each NIYAS PDF tool supports, file size limits, browser compatibility and how your files are processed locally in your browser.",
    path: ROUTES.supportedFormats,
  });

  const pdfTools = Object.entries(TOOL_DIRECTORY).filter(([, t]) => t.category === "PDF Tools");
  const imageTools = Object.entries(TOOL_DIRECTORY).filter(([, t]) => t.category === "Image Tools");

  return (
    <PageLayout
      title="Supported Formats & File Security"
      subtitle="Exactly which formats each tool accepts and produces, the limits to be aware of, and how your files are handled."
      crumbs={[{ label: "Supported Formats & Security" }]}
      aside={
        <RelatedLinks
          links={[
            { href: ROUTES.howToUse, label: "How to Use NIYAS PDF Tools", description: "Step-by-step instructions for all ten tools." },
            { href: ROUTES.privacy, label: "Privacy Policy", description: "Files, cookies, third parties and your rights." },
            { href: ROUTES.terms, label: "Terms of Service", description: "Your responsibilities when processing files." },
            { href: ROUTES.tutorials, label: "Tutorials", description: "Detailed guides for common document tasks." },
          ]}
        />
      }
    >
      <h2>Format reference</h2>
      <p>
        The tables below list the formats each tool actually accepts and produces. NIYAS PDF does not read or write
        Word, Excel, PowerPoint or other office formats.
      </p>

      <h3>PDF tools</h3>
      <DataTable
        head={["Tool", "Input", "Output", "Size limit"]}
        rows={pdfTools.map(([id, t]) => [`[${t.name}](${toolPath(id)})`, t.accepts, t.produces, t.limit])}
      />

      <h3>Image tools</h3>
      <DataTable
        head={["Tool", "Input", "Output", "Size limit"]}
        rows={imageTools.map(([id, t]) => [`[${t.name}](${toolPath(id)})`, t.accepts, t.produces, t.limit])}
      />

      <h3>PDF input</h3>
      <p>
        PDF files are accepted by PDF to Image, Merge PDF, Split PDF, Compress PDF and Organize PDF. Each of these
        tools reads standard PDF documents up to 100 MB. Password-protected (encrypted) PDFs are not supported.
      </p>

      <h3>Image input</h3>
      <p>
        JPG and JPEG files are accepted by Image to PDF, JPG to PNG and JPG to WebP. PNG files are accepted by Image
        to PDF and PNG to JPG. WebP files are accepted by Image to PDF and WebP to JPG. Each image can be up to 30 MB.
      </p>

      <h3>PDF output</h3>
      <p>
        PDF files are produced by Image to PDF, Merge PDF, Split PDF, Compress PDF and Organize PDF. PDF to Image does
        not produce a PDF — it produces images.
      </p>

      <h3>Image output</h3>
      <p>
        JPG is produced by PDF to Image, PNG to JPG and WebP to JPG. PNG is produced by PDF to Image and JPG to PNG.
        WebP is produced by JPG to WebP.
      </p>

      <Callout tone="info" title="One image per page">
        Image to PDF places each image on its own page. It does not perform text recognition, so text inside a picture
        is not selectable or searchable in the finished PDF.
      </Callout>

      <h2>This browser</h2>
      <p>
        The tools rely on features built into your browser. The check below runs on your device right now and shows
        what this browser supports. No files are involved.
      </p>
      <BrowserCheck />

      <h2>How your files are handled</h2>
      <ul>
        <li>
          <strong>Processed in your browser.</strong> Files are read and converted on your own device by code running
          in the page — PDF.js for rendering, pdf-lib for PDF manipulation, the Canvas API for images and JSZip for
          batch downloads.
        </li>
        <li>
          <strong>Not uploaded.</strong> The tools contain no code that sends file content to a server, and NIYAS PDF
          has no backend that receives documents or images.
        </li>
        <li>
          <strong>Not stored.</strong> Because files never reach us, we do not keep them, back them up or share them.
          While a tool is open, your file and its previews are held in your browser&apos;s memory.
        </li>
        <li>
          <strong>Downloads stay on your device.</strong> Your browser saves the finished file wherever you choose. It
          remains there until you delete it.
        </li>
      </ul>

      <h2>Keeping your files safe</h2>
      <ul>
        <li>
          <strong>Keep backup copies.</strong> Every tool creates a new file and leaves your original untouched, but a
          backup of anything important is always worth having.
        </li>
        <li>
          <strong>Be careful on shared devices.</strong> On a public or shared computer, downloads may be visible to
          the next person. Delete them and close the browser when you finish.
        </li>
        <li>
          <strong>No encryption claims.</strong> NIYAS PDF does not encrypt your files and cannot promise permanent
          deletion of temporary data held by your browser or operating system.
        </li>
        <li>
          <strong>Password-protected PDFs.</strong> Encrypted PDFs cannot be opened by any tool here. Remove the
          password in the program that created the file first.
        </li>
        <li>
          <strong>Compression changes documents.</strong> Strong compression can reduce image quality, and in the
          rebuild mode text may no longer be selectable. Keep the original.
        </li>
      </ul>

      <h2>Limits and compatibility</h2>
      <ul>
        <li>PDF files: up to 100 MB each. Image files: up to 30 MB each.</li>
        <li>
          PDF tools work with one document at a time (Merge PDF accepts several). Image tools accept batches.
        </li>
        <li>
          Large documents with many pages, or very large images, use a lot of memory. If a conversion fails, close
          other tabs or process the file in smaller parts.
        </li>
        <li>
          PDF to Image at 300 DPI creates large images; 150 DPI is usually enough for sharing.
        </li>
        <li>
          WebP output depends on the browser, as shown in the check above.
        </li>
        <li>
          The PDF rendering engine downloads a worker file from a public CDN (jsDelivr) the first time a PDF tool is
          used, so an internet connection is needed for that download. Your files are not part of that request.
        </li>
        <li>
          Current versions of Chrome, Edge, Firefox and Safari are recommended. Older browsers may lack features the
          tools need.
        </li>
      </ul>

      <h2>Related reading</h2>
      <p>
        The <AppLink href={ROUTES.privacy}>Privacy Policy</AppLink> covers cookies, third-party services, advertising
        and your rights. The <AppLink href={ROUTES.terms}>Terms of Service</AppLink> explains your responsibilities
        when processing files.
      </p>
    </PageLayout>
  );
}
