import { useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Send } from "lucide-react";
import { Callout, PageLayout, RelatedLinks } from "../components/PageLayout";
import { CONTACT_FORM_ENDPOINT, type ContactPayload } from "../config/contact";
import { usePageMeta } from "../lib/seo";
import { ROUTES } from "../lib/routes";
import { cn } from "../utils/cn";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Contact() {
  usePageMeta({
    title: "Contact NIYAS PDF | Questions, Feedback & Support",
    description:
      "Contact the NIYAS PDF team about technical problems, tool-related questions, website feedback, suggestions or business enquiries.",
    path: ROUTES.contact,
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof ContactPayload, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const validate = (): ContactPayload | null => {
    const next: Partial<Record<keyof ContactPayload, string>> = {};
    if (name.trim().length < 2) next.name = "Please enter your full name.";
    if (!EMAIL_PATTERN.test(email.trim())) next.email = "Please enter a valid email address.";
    if (subject.trim().length < 3) next.subject = "Please add a short subject (at least 3 characters).";
    if (message.trim().length < 10) next.message = "Please write a message of at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return null;
    return { name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = validate();
    if (!payload) return;

    setStatus({ kind: "sending" });
    try {
      const response = await fetch(CONTACT_FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...payload,
          _subject: `NIYAS PDF contact: ${payload.subject}`,
          _template: "table",
          _captcha: "false",
          _honey: "",
        }),
      });
      let data: { success?: string | boolean; message?: string } = {};
      try {
        data = await response.json();
      } catch {
        /* non-JSON response */
      }
      const ok = response.ok && data.success !== false && data.success !== "false";
      if (!ok) {
        throw new Error(data.message || `The service responded with status ${response.status}.`);
      }
      setStatus({ kind: "sent" });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatus({
        kind: "error",
        message:
          err instanceof Error
            ? `Your message could not be sent. ${err.message}`
            : "Your message could not be sent. Please try again later.",
      });
    }
  };

  const sending = status.kind === "sending";

  return (
    <PageLayout
      title="Contact NIYAS PDF"
      subtitle="Questions about a tool, a problem you ran into, or an idea for making NIYAS PDF better — we would like to hear from you."
      crumbs={[{ label: "Contact" }]}
      aside={
        <RelatedLinks
          title="Helpful pages"
          links={[
            { href: ROUTES.howToUse, label: "How to Use NIYAS PDF Tools", description: "Step-by-step instructions for all ten tools." },
            { href: ROUTES.supportedFormats, label: "Supported Formats & File Security", description: "Formats, limits and how files are handled." },
            { href: ROUTES.tutorials, label: "Tutorials", description: "Detailed guides for common document tasks." },
            { href: ROUTES.privacy, label: "Privacy Policy", description: "How information is handled on this website." },
          ]}
        />
      }
    >
      <h2>What you can contact us about</h2>
      <ul>
        <li>
          <strong>Technical problems.</strong> A tool does not open your file, stops unexpectedly or produces an output
          you did not expect.
        </li>
        <li>
          <strong>Tool-related questions.</strong> You are unsure which tool to use, or which setting fits your
          document.
        </li>
        <li>
          <strong>Website feedback.</strong> Something is confusing, slow or hard to find on phones or desktops.
        </li>
        <li>
          <strong>Suggestions.</strong> Improvements to existing tools, or ideas for documentation and tutorials.
        </li>
        <li>
          <strong>Business enquiries.</strong> Partnerships, licensing or other commercial questions.
        </li>
      </ul>

      <h2>Send a message</h2>
      <p>
        Fill in the form below. Fields marked with an asterisk (*) are required. Please describe what you were trying to
        do and what happened — but do not include confidential documents or sensitive personal information in your
        message.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-200">
              Full name *
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              placeholder="Your name"
              className={cn(
                "w-full rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:ring-2 focus:ring-violet-500/30 dark:bg-white/5 dark:text-white",
                errors.name ? "border-red-400" : "border-slate-300 focus:border-violet-400 dark:border-white/15"
              )}
            />
            {errors.name && (
              <p id="contact-name-error" className="mt-1.5 text-xs font-semibold text-red-500 dark:text-red-400">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-200">
              Email address *
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              placeholder="you@example.com"
              className={cn(
                "w-full rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:ring-2 focus:ring-violet-500/30 dark:bg-white/5 dark:text-white",
                errors.email ? "border-red-400" : "border-slate-300 focus:border-violet-400 dark:border-white/15"
              )}
            />
            {errors.email && (
              <p id="contact-email-error" className="mt-1.5 text-xs font-semibold text-red-500 dark:text-red-400">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-200">
            Subject *
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? "contact-subject-error" : undefined}
            placeholder="For example: Merge PDF stops at 80%"
            className={cn(
              "w-full rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:ring-2 focus:ring-violet-500/30 dark:bg-white/5 dark:text-white",
              errors.subject ? "border-red-400" : "border-slate-300 focus:border-violet-400 dark:border-white/15"
            )}
          />
          {errors.subject && (
            <p id="contact-subject-error" className="mt-1.5 text-xs font-semibold text-red-500 dark:text-red-400">
              {errors.subject}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-200">
            Message *
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            placeholder="Tell us what you were trying to do, which tool you used and what happened."
            className={cn(
              "w-full rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:ring-2 focus:ring-violet-500/30 dark:bg-white/5 dark:text-white",
              errors.message ? "border-red-400" : "border-slate-300 focus:border-violet-400 dark:border-white/15"
            )}
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1.5 text-xs font-semibold text-red-500 dark:text-red-400">
              {errors.message}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={sending}
            className="btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {sending ? "Sending…" : "Submit message"}
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Your message is sent by email to the NIYAS PDF team.
          </span>
        </div>
      </form>

      {status.kind === "sent" && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="font-bold text-slate-900 dark:text-white">Message sent</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Your message has been sent to the NIYAS PDF team. Thank you for contacting us — we will reply to the email address you provided.
            </p>
          </div>
        </div>
      )}

      {status.kind === "error" && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div>
            <p className="font-bold text-slate-900 dark:text-white">Message not sent</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{status.message}</p>
          </div>
        </div>
      )}

      <h2>Before you write</h2>
      <p>
        Many questions are answered on the <strong>How to Use</strong> page, in the tutorials, and on the{" "}
        <strong>Supported Formats &amp; File Security</strong> page. Password-protected PDFs and corrupted files, for
        example, are explained there.
      </p>
      <Callout tone="info" title="Please do not send documents">
        NIYAS PDF never needs to see your files to answer a question. Describe the problem in words — file type, file
        size, the tool you used and what happened — instead of attaching the document.
      </Callout>

    </PageLayout>
  );
}
