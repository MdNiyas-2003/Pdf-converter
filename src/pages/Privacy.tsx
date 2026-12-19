import { Callout, DataTable, PageLayout, RelatedLinks } from "../components/PageLayout";
import { usePageMeta } from "../lib/seo";
import { ROUTES } from "../lib/routes";
import { AppLink } from "../lib/router";

const LAST_UPDATED = "19 December 2026";

export default function Privacy() {
  usePageMeta({
    title: "Privacy Policy | NIYAS PDF",
    description:
      "How NIYAS PDF handles your files and information: browser-based processing, no file uploads, cookies, advertising and analytics disclosures, third-party services and your rights.",
    path: ROUTES.privacy,
  });

  return (
    <PageLayout
      title="Privacy Policy"
      subtitle="How NIYAS PDF handles your files and your information."
      crumbs={[{ label: "Privacy Policy" }]}
      lastUpdated={LAST_UPDATED}
      aside={
        <RelatedLinks
          title="Related pages"
          links={[
            { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and how files are processed." },
            { href: ROUTES.terms, label: "Terms of Service", description: "The rules for using NIYAS PDF." },
            { href: ROUTES.contact, label: "Contact NIYAS PDF", description: "Questions about this policy." },
            { href: ROUTES.about, label: "About NIYAS PDF", description: "What this workspace is and what it offers." },
          ]}
        />
      }
    >
      <p>
        This policy describes how the NIYAS PDF website works today. Where a feature is not currently enabled —
        advertising, analytics or a connected contact mail service — this is stated explicitly rather than implied.
      </p>

      <h2>1. What NIYAS PDF does</h2>
      <p>
        NIYAS PDF is a browser-based workspace with ten document and image tools: PDF to Image, Merge PDF, Split PDF,
        Image to PDF, Compress PDF, Organize PDF, JPG to PNG, PNG to JPG, WebP to JPG and JPG to WebP. You choose a
        file on your own device, the page processes it, and the result is offered back to you as a download.
      </p>

      <h2>2. How you interact with the tools</h2>
      <p>
        The tools run inside the web page you have open. When you select or drag a file onto a tool, your browser gives
        the page access to that file so it can be read and processed. You do not create an account, and you are not
        asked to log in.
      </p>

      <h2>3. Files are processed locally in your browser</h2>
      <p>
        The PDF and image tools process files locally, in your browser, on your own device. The file content is read
        and converted by code running in the page (PDF.js for rendering, pdf-lib for PDF manipulation, the Canvas API
        for image conversion and JSZip for batch downloads).
      </p>
      <p>
        <strong>Your files are not uploaded to NIYAS PDF servers.</strong> This website has no backend that receives
        documents or images, and the tools contain no code that transmits file content anywhere.
      </p>

      <h2>4. Storage and retention of files</h2>
      <ul>
        <li>NIYAS PDF does not store your files, because it never receives them.</li>
        <li>
          While a tool is open, your file and its previews are held in your browser&apos;s memory. Temporary download
          links created by the page are released after use.
        </li>
        <li>
          Closing or reloading the tab normally releases that data, but NIYAS PDF cannot control or guarantee how your
          browser, operating system or device manages memory, caches or temporary files.
        </li>
        <li>
          Files you download are saved by your browser to a location on your device. They stay there until you delete
          them.
        </li>
      </ul>

      <h2>5. Information that may be collected</h2>
      <h3>Contact form messages</h3>
      <p>
        The contact form asks for your name, email address, subject and message. When you press submit, the details you
        enter are sent by email through a third-party form-delivery service (FormSubmit) to the NIYAS PDF team, and
        are used only to read and reply to your message. Your uploaded documents are never part of this form.
      </p>
      <h3>Basic technical information</h3>
      <p>
        Like any website, the hosting provider that serves these pages may process basic connection data — such as
        your IP address, browser type and the URL requested — in order to deliver the site and protect it from abuse.
        NIYAS PDF has no user accounts, so there is no account information to collect.
      </p>

      <h2>6. Cookies and similar technologies</h2>
      <ul>
        <li>NIYAS PDF does not set cookies itself.</li>
        <li>
          The site uses your browser&apos;s local storage for one purpose: remembering whether you chose the light or
          dark theme (stored under the key <code>niyas-theme</code>). This value stays on your device and is not sent
          to us. You can clear it in your browser settings.
        </li>
        <li>Third-party services listed in section 8 may involve requests to other companies, described below.</li>
      </ul>

      <h2>7. Google AdSense and third-party advertising (when enabled)</h2>
      <p>
        <strong>Advertising is not currently enabled on NIYAS PDF</strong>, and this website does not place
        advertising cookies. If advertising is enabled in the future — for example through Google AdSense — the
        following would apply:
      </p>
      <ul>
        <li>
          Third-party vendors, including Google, may use cookies to serve ads based on a visitor&apos;s prior visits
          to this website or other websites.
        </li>
        <li>
          Google&apos;s use of advertising cookies enables it and its advertising partners to serve ads to visitors
          based on their visit to this site and/or other sites on the Internet.
        </li>
        <li>
          Where consent is required by law (for example in the EEA, the United Kingdom and Switzerland), advertising
          cookies must only be placed after consent has been obtained through a consent notice, and visitors must be
          able to change that choice.
        </li>
        <li>
          Visitors can manage or opt out of personalised advertising through{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>{" "}
          or{" "}
          <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
            aboutads.info
          </a>
          .
        </li>
        <li>This policy will be updated before advertising is switched on.</li>
      </ul>

      <h2>8. Analytics</h2>
      <p>
        No analytics service is installed on NIYAS PDF at the time of writing. If an analytics tool is added later,
        this policy will be updated to describe what is measured, which provider is used and how to opt out.
      </p>

      <h2>9. Third-party services</h2>
      <p>
        Some files used by the page come from other companies. Loading them involves an ordinary web request, which
        normally reveals your IP address and browser information to that provider. <strong>Your documents and images
        are never part of these requests.</strong>
      </p>
      <DataTable
        head={["Service", "Why it is used", "What the provider may process"]}
        rows={[
          [
            "jsDelivr CDN (cdn.jsdelivr.net)",
            "Downloads the PDF.js worker script that the PDF tools need to render pages.",
            "IP address and browser information, as with any file download.",
          ],
          [
            "Google Fonts (fonts.googleapis.com, fonts.gstatic.com)",
            "Loads the typefaces used by the design.",
            "IP address and browser information. See the [Google Fonts privacy FAQ](https://developers.google.com/fonts/faq/privacy).",
          ],
        ]}
      />
      <p>
        Google&apos;s handling of data is described in the{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Google Privacy Policy
        </a>
        . The PDF tools need the worker file the first time they are used, so an internet connection is required for
        that download; your browser may cache it afterwards.
      </p>

      <h2>10. Children&apos;s privacy</h2>
      <p>
        NIYAS PDF is a general-purpose utility and is not directed at children under 13, or the applicable age of
        digital consent in your region. We do not knowingly collect personal information from children. If you believe
        a child has submitted personal information through the contact form, please contact us so it can be removed.
      </p>

      <h2>11. Data security</h2>
      <p>
        Because your files never reach NIYAS PDF, their security depends on your own device, browser and operating
        system. NIYAS PDF does not apply its own encryption to your files and does not make claims about server
        security or permanent deletion of data held by your browser.
      </p>
      <Callout tone="warning" title="Shared devices">
        If you use NIYAS PDF on a shared or public computer, your files and downloads may remain accessible to the next
        person. Delete downloads and close the browser when you finish.
      </Callout>

      <h2>12. Your rights and choices</h2>
      <ul>
        <li>
          <strong>Your files.</strong> Because we never receive them, there is nothing for us to disclose, correct or
          delete. You control them entirely.
        </li>
        <li>
          <strong>Contact messages.</strong> If you sent us a message through the contact form, you may ask for
          access to, correction of or deletion of the messages you sent, and you may object to or restrict their
          processing, where applicable law provides these rights.
        </li>
        <li>
          <strong>Local data.</strong> You can clear the theme preference and any downloads through your browser
          settings.
        </li>
        <li>
          <strong>Advertising preferences.</strong> If advertising is enabled, you can manage personalised advertising
          through the links in section 7.
        </li>
      </ul>
      <p>
        NIYAS PDF does not sell personal information. If advertising is enabled in the future, some advertising
        activity may be treated as &ldquo;sharing&rdquo; or &ldquo;selling&rdquo; under certain US state privacy laws;
        in that case this policy will be updated and opt-out choices will be provided where required.
      </p>
      <p>
        To make a request, use the <AppLink href={ROUTES.contact}>Contact page</AppLink>.
      </p>

      <h2>13. Changes to this policy</h2>
      <p>
        This policy may be updated as the website changes — for example if advertising, analytics or a contact mail
        service is added. The date at the top of the page shows when it was last revised. Material changes will be
        described clearly on this page.
      </p>

      <h2>14. Contact</h2>
      <p>
        Questions about this policy can be sent through the <AppLink href={ROUTES.contact}>Contact page</AppLink>. No
        email address or postal address is published on this website.
      </p>
    </PageLayout>
  );
}
