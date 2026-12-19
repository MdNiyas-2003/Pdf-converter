import type { ToolId } from "../lib/routes";

export type ToolGuide = {
  id: ToolId;
  what: string;
  when: string[];
  steps: { title: string; text: string }[];
  output: string;
  outputList?: string[];
  notes: string[];
};

/**
 * Every statement below was checked against the tool implementations in src/tools
 * (accepted formats, limits, settings, buttons and output file names).
 */
export const TOOL_GUIDES: ToolGuide[] = [
  {
    id: "pdf-to-image",
    what: "[PDF to Image](/tools/pdf-to-image) turns the pages of a PDF into JPG or PNG image files. Each page becomes its own image, and you decide which pages to convert.",
    when: [
      "You want to share a single page in a chat, an email or a social post.",
      "You need to place a page or a chart into a slide deck or a design tool.",
      "A website or online form only accepts image uploads.",
      "You want to keep a page as a picture for reference.",
    ],
    steps: [
      { title: "Open PDF to Image", text: "Go to [PDF to Image](/tools/pdf-to-image). The workspace opens straight away — no account and no upload." },
      { title: "Add your PDF", text: "Drag the PDF onto the drop area, or click it to browse your device. PDF files up to 100 MB are accepted." },
      { title: "Preview and select pages", text: "Thumbnails of every page appear. Click a page to select or deselect it, or use **Select all** and **Clear** to change the selection quickly." },
      { title: "Choose format, resolution and quality", text: "Pick **JPG** or **PNG**, then a resolution of **72**, **150** or **300 DPI**. The quality slider (40–100%) applies to JPG; PNG is lossless." },
      { title: "Convert the pages", text: "Click the convert button — it shows how many pages will be converted, for example **Convert 4 pages**." },
      { title: "Download your images", text: "Use the download button on any image card to save that page on its own, or click **Download ZIP** to get all of them at once." },
    ],
    output: "One image for every selected page, named after your PDF (for example `report-page-3.jpg`). The ZIP download is named after your PDF with `-images.zip` added.",
    notes: [
      "Password-protected PDFs cannot be opened by this tool.",
      "300 DPI creates large, detailed images — 150 DPI is usually enough for everyday sharing.",
      "PNG ignores the quality slider because the format is lossless.",
    ],
  },
  {
    id: "merge-pdf",
    what: "[Merge PDF](/tools/merge-pdf) combines two or more PDF files into a single document, keeping every page and the order you choose.",
    when: [
      "You want to send a cover letter and a CV as one attachment.",
      "A report is split into chapters that should become one file.",
      "You scanned a document in several batches and want it in one PDF.",
      "You need to bundle invoices or receipts into a single document.",
    ],
    steps: [
      { title: "Open Merge PDF", text: "Go to [Merge PDF](/tools/merge-pdf)." },
      { title: "Select multiple PDF files", text: "Drag several PDFs onto the drop area at once, or click it and choose more than one file. You can add more later with the **Add more PDFs** box." },
      { title: "Arrange the files in the required order", text: "Drag a row to move it up or down. The numbered badge shows the position each file will have in the final document." },
      { title: "Check the selected files", text: "Each row shows a thumbnail of the first page, the file size and the page count. Remove anything that does not belong with the **X** button." },
      { title: "Click the merge button", text: "Press **Merge PDFs**. The button stays disabled until at least two files are ready." },
      { title: "Download the combined PDF", text: "When processing has finished, a result panel appears. Click **Download** to save `merged.pdf`." },
    ],
    output: "A single PDF containing every page of every file you added, in the order shown in the list.",
    notes: [
      "Merging does not compress or change the pages — the combined file is roughly the sum of the originals.",
      "Password-protected PDFs cannot be merged.",
      "Each file can be up to 100 MB.",
    ],
  },
  {
    id: "split-pdf",
    what: "[Split PDF](/tools/split-pdf) breaks a PDF into smaller PDFs. You can separate every page, define custom page ranges, or extract selected pages into a new document.",
    when: [
      "You only need to send a few pages to someone.",
      "A multi-invoice PDF should become one file per invoice.",
      "You want to pull a signature page or a single form out of a longer document.",
      "You scanned a batch of pages and want them as separate documents.",
    ],
    steps: [
      { title: "Open Split PDF", text: "Go to [Split PDF](/tools/split-pdf)." },
      { title: "Select a PDF file", text: "Drag your PDF onto the drop area or click to browse. Files up to 100 MB are accepted." },
      { title: "Preview the pages", text: "Thumbnails of every page are rendered so you can see what each page contains before choosing." },
      { title: "Choose a split mode", text: "Pick **Every page**, **Custom ranges** or **Select pages**." },
      { title: "Enter ranges or pick pages", text: "For custom ranges, type something like `1-3, 5, 7-9`. For selected pages, click the thumbnails you want to keep." },
      { title: "Start splitting", text: "Press **Split PDF** and wait for the result panel." },
      { title: "Download the generated PDF files", text: "Use the download button next to any file to save it on its own, or download the ZIP to get them all." },
    ],
    output: "New PDF files named after your document and the pages they contain.",
    outputList: [
      "**Every page** — one PDF per page, for example `report-page-1.pdf`.",
      "**Custom ranges** — one PDF per range, for example `report-pages-1-3.pdf`.",
      "**Select pages** — a single PDF containing only the chosen pages, for example `report-extracted.pdf`.",
      "**ZIP** — all generated PDFs in `<your-file>-split.zip`.",
    ],
    notes: [
      "Page numbers start at 1 and must stay within the document. A range such as `5-2` is not valid.",
      "Extracting selected pages creates one PDF; separating every page creates many PDFs.",
      "The ZIP button always downloads a ZIP, even when only one file was created. Use the individual download buttons if you want a single PDF directly.",
    ],
  },
  {
    id: "image-to-pdf",
    what: "[Image to PDF](/tools/image-to-pdf) builds a PDF from image files, placing one image on each page.",
    when: [
      "You photographed receipts or documents and want one tidy attachment.",
      "An application portal accepts a single PDF rather than a batch of images.",
      "You want consistent page size and margins for printing.",
      "You want to send several images as one file.",
    ],
    steps: [
      { title: "Open Image to PDF", text: "Go to [Image to PDF](/tools/image-to-pdf)." },
      { title: "Select your images", text: "Drag JPG, JPEG, PNG or WebP files onto the drop area, or click to browse. Each image can be up to 30 MB." },
      { title: "Arrange the images in the desired order", text: "Drag the cards to reorder them — the number badge shows the page each image will become. Remove an image with the **X** button." },
      { title: "Review the page settings", text: "Choose a page size (**A4**, **A3** or **Letter**), an orientation (**Portrait** or **Landscape**), an image fit and a margin." },
      { title: "Generate the PDF", text: "Click **Create PDF**." },
      { title: "Download the finished PDF", text: "Click **Download** in the result panel to save `images.pdf`." },
    ],
    output: "A single PDF with one image per page, on white pages of the size and orientation you selected.",
    notes: [
      "Text inside images stays part of the picture — the PDF is not text-searchable (there is no OCR).",
      "**Fit (contain)** keeps the whole image visible, **Fill (cover)** fills the page and may crop the edges, and **Stretch** fills the page exactly but can distort the image.",
      "WebP images are converted automatically so they can be placed in the PDF.",
    ],
  },
  {
    id: "compress-pdf",
    what: "[Compress PDF](/tools/compress-pdf) reduces the file size of a PDF. It first tries a lossless re-save, and if that is not enough it rebuilds the pages at a lower resolution and quality.",
    when: [
      "An email provider refuses an attachment because it is too large.",
      "An upload portal has a strict file-size limit.",
      "You want to share a large scan more quickly.",
      "You need a smaller copy for archiving or messaging.",
    ],
    steps: [
      { title: "Open Compress PDF", text: "Go to [Compress PDF](/tools/compress-pdf)." },
      { title: "Select a PDF", text: "Drag your PDF onto the drop area or click to browse. Files up to 100 MB are accepted." },
      { title: "Choose a compression setting", text: "Pick **Low** (200 DPI, 92%), **Medium** (150 DPI, 82%), **High** (110 DPI, 72%) or **Extreme** (72 DPI, 55%)." },
      { title: "Start compression", text: "Click **Compress PDF** and wait while the file is processed." },
      { title: "Review the resulting file", text: "The tool shows the original size, the compressed size and the percentage saved — or a clear **No reduction** message." },
      { title: "Download the compressed PDF", text: "Click **Download** to save `<your-file>-compressed.pdf`." },
    ],
    output: "A PDF file plus a size comparison. When the tool cannot make the file smaller, it says so plainly instead of claiming a saving.",
    notes: [
      "If the pages are rebuilt as images, text may no longer be selectable and links, form fields or bookmarks may be lost. Use **Low** for documents you need to edit or print.",
      "Text-only PDFs often cannot shrink much, because there is very little data to remove.",
      "Keep your original file — the rebuild mode is lossy.",
    ],
  },
  {
    id: "organize-pdf",
    what: "[Organize PDF](/tools/organize-pdf) lets you reorder, rotate, delete and extract pages, then download the modified document.",
    when: [
      "A scan came out in the wrong order.",
      "Some pages are upside down or sideways.",
      "You want to remove blank or incorrect pages.",
      "You only need to keep part of a longer document.",
    ],
    steps: [
      { title: "Open Organize PDF", text: "Go to [Organize PDF](/tools/organize-pdf)." },
      { title: "Select a PDF", text: "Drag your PDF onto the drop area or click to browse. Files up to 100 MB are accepted." },
      { title: "Wait for the page thumbnails", text: "Every page is rendered as a preview so you can see what you are working with." },
      { title: "Reorder the pages", text: "Drag a page card to a new position, or use the arrow buttons to move it one step left or right." },
      { title: "Rotate or delete pages", text: "The rotate button turns a page 90° each time you click it. The bin button marks a page for deletion — click it again to restore the page." },
      { title: "Download the modified PDF", text: "Click **Download organized PDF**, then use **Download** in the result panel to save `<your-file>-organized.pdf`." },
    ],
    output: "A new PDF containing the pages you kept, in your chosen order, with rotations applied.",
    notes: [
      "Your original file is never changed — deleted pages are simply left out of the new PDF.",
      "At least one page must remain before the PDF can be created.",
    ],
  },
  {
    id: "jpg-to-png",
    what: "[JPG to PNG](/tools/jpg-to-png) converts JPG and JPEG images into PNG files using your browser's image encoder.",
    when: [
      "A website or form only accepts PNG.",
      "You want a lossless copy for further editing.",
      "You plan to edit an image repeatedly and want to avoid extra quality loss.",
    ],
    steps: [
      { title: "Open JPG to PNG", text: "Go to [JPG to PNG](/tools/jpg-to-png)." },
      { title: "Add your images", text: "Drag one or many JPG/JPEG files onto the drop area, or click to browse. Each image can be up to 30 MB." },
      { title: "Check the previews", text: "Each card shows the image, its pixel dimensions and its file size. Remove anything wrong with the **X** button." },
      { title: "Convert", text: "Click **Convert to PNG**. PNG is lossless, so the quality slider is disabled for this tool." },
      { title: "Download", text: "Use the button on any card to save a single image, or click **Download ZIP** for all of them." },
    ],
    output: "One PNG file per image, named after the original (for example `photo.png`), plus a ZIP named `jpg-to-png.zip`.",
    notes: [
      "PNG files are usually larger than the JPG originals because the format stores every pixel exactly.",
    ],
  },
  {
    id: "png-to-jpg",
    what: "[PNG to JPG](/tools/png-to-jpg) converts PNG images into JPG files with an adjustable quality setting.",
    when: [
      "You want smaller files for email or messaging.",
      "A service rejects PNG uploads.",
      "The image has no transparency, so JPG is a good fit.",
    ],
    steps: [
      { title: "Open PNG to JPG", text: "Go to [PNG to JPG](/tools/png-to-jpg)." },
      { title: "Add your images", text: "Drag one or many PNG files onto the drop area, or click to browse. Each image can be up to 30 MB." },
      { title: "Check the previews", text: "Each card shows the image, its pixel dimensions and its file size." },
      { title: "Set the quality", text: "Use the slider (30–100%). Higher quality means a larger file." },
      { title: "Convert and download", text: "Click **Convert to JPG**, then download individual files or the ZIP." },
    ],
    output: "One JPG file per image, named after the original (for example `logo.jpg`), plus a ZIP named `png-to-jpg.zip`.",
    notes: [
      "JPG cannot store transparency — transparent areas are filled with white.",
    ],
  },
  {
    id: "webp-to-jpg",
    what: "[WebP to JPG](/tools/webp-to-jpg) converts WebP images into JPG files that open everywhere.",
    when: [
      "A program, device or website does not open WebP files.",
      "You need a format that older software understands.",
      "You want to share images with people whose apps may not support WebP.",
    ],
    steps: [
      { title: "Open WebP to JPG", text: "Go to [WebP to JPG](/tools/webp-to-jpg)." },
      { title: "Add your images", text: "Drag one or many WebP files onto the drop area, or click to browse. Each image can be up to 30 MB." },
      { title: "Check the previews", text: "Each card shows the image, its pixel dimensions and its file size." },
      { title: "Set the quality", text: "Use the slider (30–100%) to balance size and quality." },
      { title: "Convert and download", text: "Click **Convert to JPG**, then download individual files or the ZIP." },
    ],
    output: "One JPG file per image, named after the original (for example `banner.jpg`), plus a ZIP named `webp-to-jpg.zip`.",
    notes: [
      "Any transparency in the WebP image is filled with white in the JPG.",
    ],
  },
  {
    id: "jpg-to-webp",
    what: "[JPG to WebP](/tools/jpg-to-webp) converts JPG and JPEG images into compact WebP files.",
    when: [
      "You want smaller images for a website or a blog.",
      "You want faster loading times on the web.",
      "You need a modern format that keeps good quality at a smaller size.",
    ],
    steps: [
      { title: "Open JPG to WebP", text: "Go to [JPG to WebP](/tools/jpg-to-webp)." },
      { title: "Add your images", text: "Drag one or many JPG/JPEG files onto the drop area, or click to browse. Each image can be up to 30 MB." },
      { title: "Check the previews", text: "Each card shows the image, its pixel dimensions and its file size." },
      { title: "Set the quality", text: "Use the slider (30–100%) to balance size and quality." },
      { title: "Convert and download", text: "Click **Convert to WebP**, then download individual files or the ZIP." },
    ],
    output: "One WebP file per image, named after the original (for example `photo.webp`), plus a ZIP named `jpg-to-webp.zip`.",
    notes: [
      "WebP output depends on your browser. The [Supported Formats & File Security](/supported-formats) page checks whether this browser can encode WebP.",
    ],
  },
];
