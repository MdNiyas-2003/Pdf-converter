# NIYAS PDF — All Your PDF Tools in One Place

Premium, fully client-side PDF & image converter studio. Convert, merge and split PDFs instantly — **your files stay on your device**. No login, no backend, no uploads.

## Tools (10)

| # | Tool | What it does |
|---|------|--------------|
| 1 | **PDF to Image** | Render PDF pages to JPG/PNG with page selection, DPI (72/150/300) and quality control. Individual + ZIP download. |
| 2 | **Merge PDF** | Combine multiple PDFs with real page thumbnails, page counts and drag-and-drop reordering. |
| 3 | **Split PDF** | Split every page, custom ranges (`1-3, 5, 7-9`) or selected pages into new PDFs. ZIP download. |
| 4 | **Image to PDF** | JPG/JPEG/PNG/WebP → PDF with A4/A3/Letter, portrait/landscape, margins and fit modes. |
| 5 | **Compress PDF** | Lossless re-save first, then smart page rebuild at 4 levels. Shows original vs compressed size and reports honestly if no reduction is possible. |
| 6 | **Organize PDF** | Reorder (drag + arrows), rotate 90°, delete and extract pages with live thumbnails. |
| 7–10 | **JPG→PNG, PNG→JPG, WebP→JPG, JPG→WebP** | Batch image conversion via Canvas API with quality settings, previews, individual + ZIP downloads. |

## Pages and URLs

The app uses real, shareable URLs with a small History-API router (`src/lib/router.tsx`). Every route can be opened directly and refreshed.

| URL | Page |
|-----|------|
| `/` | Home — hero, tool search, all 10 tools |
| `/tools/<id>` | Tool workspace, e.g. `/tools/merge-pdf` |
| `/about` | About NIYAS PDF |
| `/contact` | Contact NIYAS PDF (form + status) |
| `/privacy` | Privacy Policy |
| `/terms` | Terms of Service |
| `/how-to-use` | How to Use NIYAS PDF Tools (all 10 tools) |
| `/supported-formats` | Supported Formats & File Security (with a live browser check) |
| `/tutorials` | Tutorials index |
| `/tutorials/merge-pdf` | How to Merge Multiple PDF Files |
| `/tutorials/jpg-to-pdf` | How to Convert JPG Images to PDF |
| `/tutorials/split-pdf` | How to Split PDF Pages |
| `/tutorials/compress-pdf` | How to Compress a PDF |

Each page sets its own title, meta description, Open Graph tags and canonical URL (`src/lib/seo.ts`).

## Tech stack

- **React + TypeScript + Vite + Tailwind CSS**
- **pdf-lib** — PDF manipulation (merge, split, organize, image→PDF, compress)
- **PDF.js (pdfjs-dist)** — PDF rendering & page previews
- **JSZip** — batch ZIP downloads
- **Canvas API** — image conversion & PDF→image rendering
- **Lucide React** — icons

All processing happens locally in the browser. Corrupted or password-protected PDFs are detected and reported with a clear message.

## Setup

```bash
npm install
npm run dev      # start dev server (http://localhost:5173)
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new) — framework preset **Vite**.
3. Build command: `npm run build` · Output directory: `dist`.
4. Deploy. No environment variables or backend required.

`vercel.json` contains the SPA rewrite (`/(.*) → /index.html`) so deep links such as `/privacy` or `/tutorials/merge-pdf` load correctly on refresh. On other hosts, enable an equivalent "history fallback" to `index.html`.

## Connecting the contact form

The contact page never pretends to send a message. Until an endpoint is configured it shows a clear notice, and submitting prepares the message for copying instead of transmitting it.

To connect a real email or form service:

```bash
# .env.local
VITE_CONTACT_ENDPOINT=https://formspree.io/f/xxxxxxxx   # or your own API endpoint
```

The form sends a JSON `POST` request with `{ name, email, subject, message }` and treats a 2xx response as success. Because Vite inlines `VITE_*` variables at build time, rebuild after changing them. Configuration lives in `src/config/contact.ts`.

## Project structure

```
src/
  App.tsx            — shell, hero, search, routing, header/footer, theme
  components/
    Logo.tsx         — NIYAS monogram logo (vector recreation)
    PageLayout.tsx   — shared layout for content pages (breadcrumbs, callouts, steps, tables)
    ui.tsx           — dropzone, buttons, banners, workspace chrome
  config/
    contact.ts       — contact form endpoint configuration
  data/
    toolGuides.ts    — verified how-to-use content for all 10 tools
    tutorials.ts     — the four tutorial articles
  lib/
    router.tsx       — History-API routing + <AppLink>
    routes.ts        — route constants + tool directory (formats, limits, SEO)
    seo.ts           — per-page title/description/OG/canonical
    pdf.ts           — PDF.js loading, rendering, range parsing, image conversion
    files.ts         — downloads, ZIP, validation, formatting
  pages/             — About, Contact, Privacy, Terms, HowToUse, SupportedFormats, Tutorials, TutorialArticle, NotFound
  tools/
    PdfToImage.tsx   MergePdf.tsx   SplitPdf.tsx
    ImageToPdf.tsx   CompressPdf.tsx  OrganizePdf.tsx
    ImageConvert.tsx (shared JPG/PNG/WebP converter)
```

## Privacy

Files are processed entirely on-device. Nothing is uploaded, stored or tracked. Close the tab and everything is gone. See the in-app Privacy Policy and Supported Formats & File Security pages for full details, including third-party services (PDF.js worker CDN, Google Fonts).
