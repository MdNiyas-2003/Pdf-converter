import type { ToolId, TutorialSlug } from "../lib/routes";

export type Block =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "callout"; tone: "info" | "success" | "warning" | "danger"; title?: string; text: string };

export type TutorialSection = { id: string; heading: string; blocks: Block[] };

export type Tutorial = {
  slug: TutorialSlug;
  title: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  readTime: string;
  toolId: ToolId;
  sections: TutorialSection[];
  related: TutorialSlug[];
};

/** Original, beginner-friendly tutorials. Every step was checked against the live tool behaviour. */
export const TUTORIALS: Tutorial[] = [
  {
    slug: "merge-pdf",
    title: "How to Merge Multiple PDF Files",
    seoTitle: "How to Merge Multiple PDF Files (Step-by-Step) | NIYAS PDF",
    seoDescription:
      "Learn how to combine several PDF files into one document with NIYAS PDF's Merge PDF tool: selecting files, arranging the order, checking your list and downloading the merged PDF.",
    summary: "Combine a cover letter, a CV or a stack of scans into one tidy PDF — in six steps, entirely in your browser.",
    readTime: "4 min read",
    toolId: "merge-pdf",
    related: ["split-pdf", "compress-pdf"],
    sections: [
      {
        id: "what-merging-does",
        heading: "What merging actually does",
        blocks: [
          {
            type: "p",
            text: "Merging takes the pages of two or more PDF files and puts them into a single document, in the order you decide. Nothing is re-printed, re-scanned or re-compressed: the pages are copied as they are, so the merged file looks exactly like the originals.",
          },
          {
            type: "p",
            text: "That also means the merged file is roughly as large as all the originals added together. If size matters, merge first and then run the result through [Compress PDF](/tools/compress-pdf).",
          },
          {
            type: "callout",
            tone: "info",
            title: "Your files stay on your device",
            text: "NIYAS PDF merges files inside your browser. Your PDFs are not uploaded to a server — see [Supported Formats & File Security](/supported-formats) for the details.",
          },
        ],
      },
      {
        id: "before-you-start",
        heading: "Before you start",
        blocks: [
          {
            type: "ul",
            items: [
              "Every file must be a PDF. Word documents, spreadsheets and images need to be saved as PDF first.",
              "Password-protected PDFs cannot be opened by the tool. Remove the password in the program that created the file.",
              "Each file can be up to 100 MB.",
              "Keep your original files. Merging creates a new document and never changes the originals, but a backup is good practice.",
            ],
          },
        ],
      },
      {
        id: "steps",
        heading: "Step-by-step: merge PDFs in six steps",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Open Merge PDF", text: "Go to [Merge PDF](/tools/merge-pdf). The workspace opens immediately — no account and no upload." },
              { title: "Select multiple PDF files", text: "Drag several PDFs onto the drop area at once, or click it and select more than one file in the file picker. You can add more files later with the **Add more PDFs** box." },
              { title: "Arrange the files in the required order", text: "Drag a file by its row to move it up or down. The numbered badge on the left shows the position each file will have in the final document." },
              { title: "Check the selected files", text: "Each row shows a thumbnail of the first page, the file size and the page count. Compare them with what you expected, and remove anything wrong with the **X** button." },
              { title: "Click the merge button", text: "Press **Merge PDFs**. The button stays disabled until at least two files are ready. When processing has finished, a result panel appears." },
              { title: "Download the combined PDF", text: "Click **Download** in the result panel. The file is saved as `merged.pdf`." },
            ],
          },
        ],
      },
      {
        id: "examples",
        heading: "Practical examples",
        blocks: [
          { type: "h3", text: "Cover letter and CV" },
          { type: "p", text: "Select both files, drag the cover letter above the CV, check the page counts, then merge. You send one attachment instead of two, and the reader sees the pages in the right order." },
          { type: "h3", text: "Monthly invoices" },
          { type: "p", text: "Add twelve invoices, order them by month and send a single PDF to your accountant. If each invoice should stay separate instead, use [Split PDF](/tools/split-pdf) on a combined file." },
          { type: "h3", text: "Scanned contract pages" },
          { type: "p", text: "If you scanned a contract in two batches, add both files and put the second batch underneath the first. The thumbnails show the first page of each file, which is usually enough to recognise the batch." },
          { type: "h3", text: "Report chapters" },
          { type: "p", text: "Merge the chapters first. If a page comes out sideways or a blank sheet sneaks in, open [Organize PDF](/tools/organize-pdf) afterwards to rotate or remove it." },
        ],
      },
      {
        id: "common-mistakes",
        heading: "Common mistakes (and how to avoid them)",
        blocks: [
          {
            type: "ul",
            items: [
              "**Wrong order.** Files merge in the order shown in the list, not the order you selected them. Always check the numbers before merging.",
              "**A missing file.** If the merged PDF is shorter than expected, compare the page count shown on each row with your original documents.",
              "**Duplicate pages.** Adding the same file twice is easy when names look alike. Remove duplicates with the **X** button.",
              "**Expecting a smaller file.** Merging does not compress. Run the merged file through [Compress PDF](/tools/compress-pdf) if you need to email it.",
              "**Password-protected or damaged files.** The tool explains the problem and leaves the file out — fix the source file and add it again.",
              "**Very large merges.** Dozens of large PDFs take time and memory. If the browser struggles, merge in smaller groups.",
            ],
          },
        ],
      },
      {
        id: "what-you-receive",
        heading: "What you receive",
        blocks: [
          { type: "p", text: "A single PDF that contains every page of every file you added, in the order shown in the list." },
          {
            type: "ul",
            items: [
              "File name: `merged.pdf`",
              "Page order: exactly as arranged in the list",
              "Page content: unchanged from the originals",
              "File size: close to the total of the originals",
            ],
          },
        ],
      },
      {
        id: "try-it",
        heading: "Try it now",
        blocks: [
          {
            type: "p",
            text: "Open [Merge PDF](/tools/merge-pdf) and combine your files. For a reference covering every tool, see [How to Use NIYAS PDF Tools](/how-to-use).",
          },
        ],
      },
    ],
  },
  {
    slug: "jpg-to-pdf",
    title: "How to Convert JPG Images to PDF",
    seoTitle: "How to Convert JPG Images to PDF (Step-by-Step) | NIYAS PDF",
    seoDescription:
      "Turn photos and scanned documents into a single PDF with NIYAS PDF's Image to PDF tool: arrange images, choose page size, orientation, margins and fit, then download.",
    summary: "Turn a handful of photos or scans into one tidy PDF you can email, upload or print.",
    readTime: "5 min read",
    toolId: "image-to-pdf",
    related: ["compress-pdf", "merge-pdf"],
    sections: [
      {
        id: "when-it-is-useful",
        heading: "When converting JPG images to PDF is useful",
        blocks: [
          {
            type: "ul",
            items: [
              "**Scanned documents.** Phone photos of a signed form become one attachment instead of five separate images.",
              "**Receipts and expenses.** A folder of receipt photos becomes a single PDF for an expense claim.",
              "**Application portals.** Many upload forms accept one PDF but not a batch of images.",
              "**Printing.** A PDF keeps the page size and margins consistent, so images print the way you expect.",
              "**Sharing.** One file is easier to send, name and archive than a set of images.",
            ],
          },
          {
            type: "p",
            text: "NIYAS PDF places each image on its own page. It does not run text recognition, so text inside a photo stays part of the picture: you can read it, but you cannot select or search it.",
          },
        ],
      },
      {
        id: "before-you-start",
        heading: "Before you start",
        blocks: [
          {
            type: "ul",
            items: [
              "Use JPG, JPEG, PNG or WebP images. Each image can be up to 30 MB.",
              "Decide the page order — you can also rearrange the images after adding them.",
              "Very large photos work, but many of them use a lot of memory. If a large batch fails, convert in smaller groups.",
              "Keep the original images. The PDF is a new file.",
            ],
          },
        ],
      },
      {
        id: "steps",
        heading: "Step-by-step: JPG to PDF in six steps",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Open Image to PDF", text: "Go to [Image to PDF](/tools/image-to-pdf)." },
              { title: "Select JPG images", text: "Drag several images onto the drop area at once, or click it and choose more than one file. Add more later with the **Add more images** box." },
              { title: "Arrange the images in the desired order", text: "Drag the cards to reorder them. The number badge shows the page each image will become, and the **X** button removes an image." },
              { title: "Review the page settings", text: "Choose the page size, orientation, image fit and margins — the table below explains each option." },
              { title: "Generate the PDF", text: "Click **Create PDF** and wait for the result panel." },
              { title: "Download the finished PDF", text: "Click **Download** to save `images.pdf`." },
            ],
          },
        ],
      },
      {
        id: "page-settings",
        heading: "The page settings explained",
        blocks: [
          {
            type: "table",
            head: ["Setting", "Options", "Choose it when"],
            rows: [
              ["Page size", "A4, A3, Letter", "A4 for everyday documents, A3 for large scans or posters, Letter for US paperwork."],
              ["Orientation", "Portrait, Landscape", "Portrait for documents; landscape for wide photos, receipts or screenshots."],
              ["Image fit", "Fit (contain), Fill (cover), Stretch", "Contain keeps the whole image visible; cover fills the page and may crop the edges; stretch fills the page exactly but can distort the picture."],
              ["Margins", "0–100 pt slider", "0 for edge-to-edge pages, the default for a comfortable border, larger values when pages will be bound or annotated."],
            ],
          },
        ],
      },
      {
        id: "examples",
        heading: "Practical examples",
        blocks: [
          { type: "h3", text: "Photos of a signed contract" },
          { type: "p", text: "Use A4, portrait, **Fit (contain)** and the default margin. Contain keeps every edge of the page visible, so a signature at the bottom is not cropped." },
          { type: "h3", text: "A wide receipt or screenshot" },
          { type: "p", text: "Switch the orientation to landscape and keep **Fit (contain)**. The image fills more of the page and nothing is cut off." },
          { type: "h3", text: "A batch of document scans" },
          { type: "p", text: "Keep the images in the order the form asks for. The number badge on each card shows which page it will become." },
          { type: "h3", text: "Images you want to print" },
          { type: "p", text: "Choose A4 or Letter with a margin of roughly 36–50 pt so the printer does not cut off the edges." },
        ],
      },
      {
        id: "common-mistakes",
        heading: "Common mistakes (and how to avoid them)",
        blocks: [
          {
            type: "ul",
            items: [
              "**Using Fill (cover) on documents.** Cover crops the edges, which can cut off a signature or a line of text. Use **Fit (contain)** for anything that must stay complete.",
              "**Stretching images.** Stretch fills the page but changes the proportions — circles become ovals.",
              "**Wrong orientation.** Landscape photos on a portrait page leave large empty areas. Switch the orientation instead.",
              "**Wrong order.** Check the number badge on each card before generating the PDF.",
              "**Expecting searchable text.** The PDF contains images, not text.",
              "**Mixing very large and very small images.** Each image keeps its own proportions, so a small image can look tiny on an A4 page.",
            ],
          },
        ],
      },
      {
        id: "what-you-receive",
        heading: "What you receive",
        blocks: [
          { type: "p", text: "A single PDF with one image per page, on white pages of the size and orientation you selected." },
          {
            type: "ul",
            items: [
              "File name: `images.pdf`",
              "Pages: one per image, in your order",
              "Page size and orientation: as selected",
              "Margins and image fit: as selected",
            ],
          },
        ],
      },
      {
        id: "try-it",
        heading: "Try it now",
        blocks: [
          {
            type: "p",
            text: "Open [Image to PDF](/tools/image-to-pdf) and build your PDF. If the finished file is too large to send, run it through [Compress PDF](/tools/compress-pdf).",
          },
        ],
      },
    ],
  },
  {
    slug: "split-pdf",
    title: "How to Split PDF Pages",
    seoTitle: "How to Split PDF Pages (Step-by-Step) | NIYAS PDF",
    seoDescription:
      "Learn how to split a PDF into separate files, extract selected pages or use custom page ranges with NIYAS PDF's Split PDF tool, then download the results.",
    summary: "Separate every page, extract a few pages, or split by page ranges — and download exactly the files you need.",
    readTime: "5 min read",
    toolId: "split-pdf",
    related: ["merge-pdf", "compress-pdf"],
    sections: [
      {
        id: "splitting-vs-extracting",
        heading: "Splitting versus extracting — the difference",
        blocks: [
          { type: "p", text: "These two ideas sound similar but produce different results:" },
          {
            type: "table",
            head: ["Your goal", "Mode to use", "What you get"],
            rows: [
              ["One PDF per page", "Every page", "A separate PDF for each page of the document."],
              ["A few pages as one document", "Select pages", "A single PDF containing only the pages you picked."],
              ["One PDF per section", "Custom ranges", "One PDF for each range you type, for example `1-3, 5, 7-9`."],
            ],
          },
          { type: "p", text: "In short: **extracting** keeps your chosen pages together in one file, while **separating** turns one document into many." },
        ],
      },
      {
        id: "before-you-start",
        heading: "Before you start",
        blocks: [
          {
            type: "ul",
            items: [
              "The file must be a PDF, up to 100 MB, and not password-protected.",
              "Note the page count — the tool shows it as soon as the file is opened.",
              "Page numbers start at 1, and every range must stay inside the document.",
            ],
          },
        ],
      },
      {
        id: "steps",
        heading: "Step-by-step: split a PDF in six steps",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Open Split PDF", text: "Go to [Split PDF](/tools/split-pdf)." },
              { title: "Select a PDF file", text: "Drag your PDF onto the drop area, or click it to browse your device." },
              { title: "Preview the pages", text: "Thumbnails of every page are rendered, so you can see what is on each page before choosing." },
              { title: "Choose the page-range or extraction option", text: "Pick **Every page**, **Custom ranges** or **Select pages**." },
              { title: "Start splitting", text: "For custom ranges, type something like `1-3, 5, 7-9`. For selected pages, click the thumbnails you want. Then press **Split PDF**." },
              { title: "Download the generated PDF files", text: "Use the download button beside any file to save it on its own, or download the ZIP to get all of them at once." },
            ],
          },
        ],
      },
      {
        id: "modes",
        heading: "The three modes explained",
        blocks: [
          { type: "h3", text: "Every page" },
          { type: "p", text: "Creates one PDF for every page. A twelve-page document becomes twelve files named `report-page-1.pdf` up to `report-page-12.pdf`. This is useful for scanned batches and for systems that expect one page per file." },
          { type: "h3", text: "Custom ranges" },
          { type: "p", text: "Type ranges separated by commas, such as `1-3, 5, 7-9`. Each range becomes one PDF, so this example creates three files: pages 1–3, page 5 and pages 7–9. Consecutive pages are grouped automatically, so `1-3, 4-6` still creates two files." },
          { type: "h3", text: "Select pages" },
          { type: "p", text: "Click the page thumbnails to choose exactly which pages to keep. All selected pages are extracted into **one** new PDF. This is the mode to use when you want a shorter version of a document." },
        ],
      },
      {
        id: "examples",
        heading: "Practical examples",
        blocks: [
          { type: "h3", text: "Send only the relevant pages" },
          { type: "p", text: "Use **Select pages**, click pages 4, 5 and 6, then split. You get one small PDF to email instead of the whole report." },
          { type: "h3", text: "One file per invoice" },
          { type: "p", text: "If invoices start on pages 1, 4 and 9 of a twelve-page file, use custom ranges `1-3, 4-8, 9-12` to create three separate documents." },
          { type: "h3", text: "A scanned batch of forms" },
          { type: "p", text: "**Every page** gives you one file per form, which is ideal when each form must be uploaded separately." },
          { type: "h3", text: "Extract a signature page" },
          { type: "p", text: "Use **Select pages**, click the signature page, split and download. The result is a single-page PDF." },
        ],
      },
      {
        id: "common-mistakes",
        heading: "Common mistakes (and how to avoid them)",
        blocks: [
          {
            type: "ul",
            items: [
              "**Confusing extraction with separation.** Select pages creates one PDF; Every page creates many.",
              "**Invalid ranges.** `5-2` is not accepted, and page numbers larger than the document are rejected. The tool explains the problem so you can correct it.",
              "**Forgetting commas.** Separate ranges with commas; spaces around them are fine.",
              "**Skipping the preview.** Thumbnails confirm that the page numbers match the content you expect.",
              "**Expecting the original to change.** Splitting creates new files; your original PDF is untouched.",
            ],
          },
        ],
      },
      {
        id: "what-you-receive",
        heading: "What you receive",
        blocks: [
          {
            type: "ul",
            items: [
              "Individual PDFs named after your file and the pages they contain.",
              "A ZIP file named `<your-file>-split.zip` with all generated PDFs.",
              "Unchanged page content — nothing is re-compressed or re-rendered.",
            ],
          },
        ],
      },
      {
        id: "try-it",
        heading: "Try it now",
        blocks: [
          {
            type: "p",
            text: "Open [Split PDF](/tools/split-pdf) and separate your document. If you need to put files back together afterwards, use [Merge PDF](/tools/merge-pdf).",
          },
        ],
      },
    ],
  },
  {
    slug: "compress-pdf",
    title: "How to Compress a PDF",
    seoTitle: "How to Compress a PDF (Step-by-Step) | NIYAS PDF",
    seoDescription:
      "Reduce PDF file size with NIYAS PDF's Compress PDF tool. Learn how the compression levels work, why quality can change, and what to do when a file cannot be reduced.",
    summary: "Shrink a PDF for email or upload — and understand exactly what happens to quality.",
    readTime: "5 min read",
    toolId: "compress-pdf",
    related: ["merge-pdf", "split-pdf"],
    sections: [
      {
        id: "why-pdfs-are-large",
        heading: "Why PDFs become large",
        blocks: [
          {
            type: "ul",
            items: [
              "**Scanned pages and photos.** Each page is a picture, and pictures make up most of a large PDF.",
              "**High-resolution images.** Images saved at print quality take far more space than screen-quality ones.",
              "**Repeated structure.** PDFs store internal objects that can sometimes be written more efficiently.",
            ],
          },
          { type: "p", text: "Compression works by removing data that is not needed — either redundant structure, or image detail that the eye barely notices." },
        ],
      },
      {
        id: "how-it-works",
        heading: "How compression works in NIYAS PDF",
        blocks: [
          { type: "p", text: "The tool tries two approaches and keeps the smaller result:" },
          {
            type: "ul",
            items: [
              "**Lossless re-save.** The document is rewritten in a more compact form. Pages, text and images stay exactly as they were.",
              "**Page rebuild.** If the re-save does not shrink the file enough, each page is rendered as a JPEG image at a lower resolution and quality, and the PDF is rebuilt from those images.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "The page rebuild changes the document",
            text: "Text may no longer be selectable, and links, form fields or bookmarks may be lost. Choose **Low** for documents you need to edit, search or print.",
          },
        ],
      },
      {
        id: "steps",
        heading: "Step-by-step: compress a PDF in six steps",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Open Compress PDF", text: "Go to [Compress PDF](/tools/compress-pdf)." },
              { title: "Select a PDF", text: "Drag your PDF onto the drop area, or click it to browse. Files up to 100 MB are accepted." },
              { title: "Choose a compression setting", text: "Pick **Low**, **Medium**, **High** or **Extreme** — the table below explains each level." },
              { title: "Start compression", text: "Click **Compress PDF** and wait while the file is processed." },
              { title: "Review the resulting file", text: "Check the original size, the compressed size and the percentage saved — or the **No reduction** message." },
              { title: "Download the compressed PDF", text: "Click **Download** to save `<your-file>-compressed.pdf`." },
            ],
          },
        ],
      },
      {
        id: "levels",
        heading: "The compression levels",
        blocks: [
          {
            type: "table",
            head: ["Level", "Page resolution", "Image quality", "Best for"],
            rows: [
              ["Low", "200 DPI", "92%", "Documents you will print, edit or search."],
              ["Medium", "150 DPI", "82%", "Everyday sharing and email."],
              ["High", "110 DPI", "72%", "Large scans you mostly read on screen."],
              ["Extreme", "72 DPI", "55%", "Maximum size reduction when quality matters less."],
            ],
          },
        ],
      },
      {
        id: "quality",
        heading: "Why quality may change",
        blocks: [
          {
            type: "ul",
            items: [
              "Lower resolution makes fine text and thin lines look softer.",
              "JPEG compression removes subtle detail, which shows most on photos and gradients.",
              "Because pages are rebuilt as images, text is no longer selectable in the rebuild result.",
              "The more you compress, the more visible the difference — which is why the tool always shows the original size next to the new one.",
            ],
          },
        ],
      },
      {
        id: "no-reduction",
        heading: "When a file cannot be reduced",
        blocks: [
          {
            type: "p",
            text: "Some PDFs are already optimised. A text-only document, or a file that was compressed before, may not get smaller at all. NIYAS PDF reports this honestly with a **No reduction** message instead of claiming a saving, and you can still download the re-saved copy if you want it.",
          },
          {
            type: "callout",
            tone: "info",
            text: "If the file is image-heavy, try a stronger level. If it is mostly text, it may already be as small as it needs to be.",
          },
        ],
      },
      {
        id: "examples",
        heading: "Practical examples",
        blocks: [
          { type: "h3", text: "Email attachment limits" },
          { type: "p", text: "**Medium** often brings a scan under a 10 MB or 25 MB limit. Check the size shown in the comparison before downloading." },
          { type: "h3", text: "Upload portals" },
          { type: "p", text: "**High** is usually enough for a portal that only needs a readable copy." },
          { type: "h3", text: "Archiving" },
          { type: "p", text: "Keep the original and store a **Low** or **Medium** copy for quick reference." },
          { type: "h3", text: "Printing" },
          { type: "p", text: "Use **Low**, or skip compression entirely for professional printing." },
        ],
      },
      {
        id: "common-mistakes",
        heading: "Common mistakes (and how to avoid them)",
        blocks: [
          {
            type: "ul",
            items: [
              "**Choosing Extreme by default.** It is meant for maximum reduction, not for documents you care about.",
              "**Compressing the only copy.** Always keep the original — compression cannot be undone.",
              "**Compressing repeatedly.** Each rebuild loses more detail; compress once, starting from the original.",
              "**Expecting huge savings from text PDFs.** There is very little data to remove.",
              "**Ignoring the size comparison.** Check that the new file really is smaller before you send it.",
            ],
          },
        ],
      },
      {
        id: "what-you-receive",
        heading: "What you receive",
        blocks: [
          {
            type: "ul",
            items: [
              "A PDF named `<your-file>-compressed.pdf`.",
              "A size comparison showing the original size, the compressed size and the percentage saved.",
              "A clear message when no reduction was possible.",
            ],
          },
        ],
      },
      {
        id: "try-it",
        heading: "Try it now",
        blocks: [
          {
            type: "p",
            text: "Open [Compress PDF](/tools/compress-pdf) and test the levels on your file. For more detail on every tool, see [How to Use NIYAS PDF Tools](/how-to-use).",
          },
        ],
      },
    ],
  },
];

export function getTutorial(slug: string): Tutorial | undefined {
  return TUTORIALS.find((t) => t.slug === slug);
}
