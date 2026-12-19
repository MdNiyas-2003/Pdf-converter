import { Callout, PageLayout, RelatedLinks } from "../components/PageLayout";
import { usePageMeta } from "../lib/seo";
import { ROUTES, TOOL_DIRECTORY, TOOL_IDS, toolPath } from "../lib/routes";
import { AppLink } from "../lib/router";

const LAST_UPDATED = "19 December 2026";

export default function Terms() {
  usePageMeta({
    title: "Terms of Service | NIYAS PDF",
    description:
      "The terms for using NIYAS PDF: acceptable use, your responsibilities for the files you process, ownership of your documents, service availability, disclaimers and contact information.",
    path: ROUTES.terms,
  });

  return (
    <PageLayout
      title="Terms of Service"
      subtitle="The rules for using NIYAS PDF, written in plain language."
      crumbs={[{ label: "Terms of Service" }]}
      lastUpdated={LAST_UPDATED}
      aside={
        <RelatedLinks
          title="Related pages"
          links={[
            { href: ROUTES.privacy, label: "Privacy Policy", description: "How files and information are handled." },
            { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and file handling." },
            { href: ROUTES.howToUse, label: "How to Use NIYAS PDF Tools", description: "Step-by-step instructions for all ten tools." },
            { href: ROUTES.contact, label: "Contact NIYAS PDF", description: "Questions about these terms." },
          ]}
        />
      }
    >
      <p>
        Please read these terms before using NIYAS PDF. They explain what the service provides and what is expected of
        you when you use it. They are written for general information and are not legal advice.
      </p>

      <h2>1. Acceptance of terms</h2>
      <p>
        By opening or using NIYAS PDF, you agree to these Terms of Service. If you do not agree with them, please do
        not use the website. If you use NIYAS PDF on behalf of an organisation, you confirm that you are authorised to
        accept these terms for that organisation.
      </p>

      <h2>2. What NIYAS PDF provides</h2>
      <p>
        NIYAS PDF is a browser-based workspace of document and image tools. Files are processed on your own device and
        the results are provided as downloads. No account is required, and the website does not offer document
        storage, editing, OCR or AI features.
      </p>
      <p>The tools currently available are:</p>
      <ul>
        {TOOL_IDS.map((id) => (
          <li key={id}>
            <AppLink href={toolPath(id)}>{TOOL_DIRECTORY[id].name}</AppLink>
          </li>
        ))}
      </ul>
      <p>
        The exact formats, settings and limits of each tool are described on the{" "}
        <AppLink href={ROUTES.supportedFormats}>Supported Formats &amp; File Security</AppLink> page.
      </p>

      <h2>3. Acceptable use</h2>
      <p>When using NIYAS PDF, you agree that you will not:</p>
      <ul>
        <li>use the tools for any unlawful purpose, or to process content you are not allowed to handle;</li>
        <li>upload or process malware, or files designed to harm other systems;</li>
        <li>attempt to disrupt, overload or gain unauthorised access to the website or its infrastructure;</li>
        <li>copy, scrape or redistribute the website in a way that interferes with its normal operation;</li>
        <li>misrepresent NIYAS PDF, its tools or its output as your own product or service.</li>
      </ul>

      <h2>4. Your files and your responsibilities</h2>
      <p>
        You are responsible for the files you choose and for the results you produce with them. In particular:
      </p>
      <ul>
        <li>
          <strong>Rights and permissions.</strong> You must have the necessary rights and permissions to process the
          documents and images you select — including copyright, confidentiality and data-protection obligations.
        </li>
        <li>
          <strong>Keep your originals.</strong> NIYAS PDF creates new files and does not modify your originals, but you
          should always retain original copies of important documents before processing them.
        </li>
        <li>
          <strong>Check the output.</strong> Review the generated file before relying on it, sending it or submitting
          it anywhere. Page order, rotation, compression level and image fit all affect the result.
        </li>
        <li>
          <strong>Look after sensitive files.</strong> If you work on a shared device, delete downloads and close the
          browser when you finish.
        </li>
      </ul>

      <h2>5. Copyright and ownership</h2>
      <p>
        You keep all rights in the documents and images you process. NIYAS PDF claims no ownership of your files and
        does not use them for any purpose, because it never receives them. The website itself — including its design,
        logo, text and code — belongs to NIYAS PDF and may not be copied or imitated without permission.
      </p>

      <h2>6. Service availability</h2>
      <p>
        NIYAS PDF is provided on an &ldquo;as available&rdquo; basis. We do not promise that the website will be
        available at all times, that it will be free from interruptions or errors, or that every tool will work with
        every file. Tools may be changed, suspended or removed, and the website may be updated at any time.
      </p>
      <p>
        Processing happens on your device, so performance also depends on your browser, memory, processor and the size
        and complexity of your files.
      </p>

      <h2>7. Limitations and disclaimers</h2>
      <p>
        To the fullest extent permitted by law, NIYAS PDF is provided without warranties of any kind, whether express
        or implied, including fitness for a particular purpose, accuracy and non-infringement. We do not guarantee
        that the tools will produce a particular result, that output will be error-free, or that files will be
        compressed by a specific amount.
      </p>
      <ul>
        <li>Compression can reduce image quality, and in some modes may make text non-selectable.</li>
        <li>Password-protected and corrupted files may not be readable by the tools.</li>
        <li>Very large files or long documents may exceed the memory available in your browser.</li>
        <li>Output formats such as WebP depend on browser support.</li>
      </ul>
      <p>
        To the fullest extent permitted by law, NIYAS PDF is not liable for lost data, lost profits or indirect or
        consequential damages arising from your use of the website. Nothing in these terms excludes liability that
        cannot lawfully be excluded.
      </p>
      <Callout tone="warning" title="Keep backups">
        Always keep original copies of important documents. If a file matters, store a backup somewhere safe before
        you convert, split, compress or reorganise it.
      </Callout>

      <h2>8. Third-party services and advertisements</h2>
      <p>
        NIYAS PDF uses open-source libraries (including PDF.js, pdf-lib and JSZip) and loads some files from
        third-party providers, such as a public CDN for the PDF rendering worker and Google Fonts for typefaces. Those
        providers operate under their own terms and privacy policies.
      </p>
      <p>
        Advertising is not currently displayed on NIYAS PDF. If advertising is introduced in the future, third-party
        vendors such as Google may use cookies to serve ads, and this will be described in the{" "}
        <AppLink href={ROUTES.privacy}>Privacy Policy</AppLink> before it happens.
      </p>

      <h2>9. Changes to the tools and these terms</h2>
      <p>
        We may update these terms from time to time. The date at the top of the page shows the latest revision.
        Continuing to use NIYAS PDF after a change means you accept the updated terms. If you do not accept them,
        please stop using the website.
      </p>

      <h2>10. Contact</h2>
      <p>
        Questions about these terms can be sent through the <AppLink href={ROUTES.contact}>Contact page</AppLink>. No
        email address, phone number or postal address is published on this website.
      </p>
    </PageLayout>
  );
}
