/**
 * Central route + tool directory.
 * Format details below were verified against the tool implementations in src/tools.
 */

export const ROUTES = {
  home: "/",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  howToUse: "/how-to-use",
  supportedFormats: "/supported-formats",
  tutorials: "/tutorials",
} as const;

export const TOOL_IDS = [
  "pdf-to-image",
  "merge-pdf",
  "split-pdf",
  "image-to-pdf",
  "compress-pdf",
  "organize-pdf",
  "jpg-to-png",
  "png-to-jpg",
  "webp-to-jpg",
  "jpg-to-webp",
] as const;

export type ToolId = (typeof TOOL_IDS)[number];

export type ToolInfo = {
  name: string;
  category: "PDF Tools" | "Image Tools";
  accepts: string;
  produces: string;
  limit: string;
  seoTitle: string;
  seoDescription: string;
};

export const TOOL_DIRECTORY: Record<ToolId, ToolInfo> = {
  "pdf-to-image": {
    name: "PDF to Image",
    category: "PDF Tools",
    accepts: "PDF",
    produces: "JPG or PNG images",
    limit: "Up to 100 MB per PDF",
    seoTitle: "PDF to Image — Convert PDF Pages to JPG or PNG | NIYAS PDF",
    seoDescription:
      "Convert PDF pages to JPG or PNG in your browser. Preview every page, select the pages you need, choose resolution and quality, then download images or a ZIP.",
  },
  "merge-pdf": {
    name: "Merge PDF",
    category: "PDF Tools",
    accepts: "PDF (two or more files)",
    produces: "One PDF",
    limit: "Up to 100 MB per file",
    seoTitle: "Merge PDF — Combine PDF Files Online | NIYAS PDF",
    seoDescription:
      "Merge multiple PDF files into one document. See real page thumbnails and page counts, drag to reorder, then download the combined PDF. Processed on your device.",
  },
  "split-pdf": {
    name: "Split PDF",
    category: "PDF Tools",
    accepts: "PDF",
    produces: "One or more PDFs",
    limit: "Up to 100 MB per PDF",
    seoTitle: "Split PDF — Extract Pages & Custom Ranges | NIYAS PDF",
    seoDescription:
      "Split a PDF into separate files. Separate every page, use custom page ranges, or extract selected pages into a new PDF, then download individually or as a ZIP.",
  },
  "image-to-pdf": {
    name: "Image to PDF",
    category: "PDF Tools",
    accepts: "JPG, JPEG, PNG, WebP",
    produces: "One PDF",
    limit: "Up to 30 MB per image",
    seoTitle: "Image to PDF — JPG, PNG & WebP to PDF | NIYAS PDF",
    seoDescription:
      "Turn JPG, PNG and WebP images into a single PDF. Reorder images, choose A4, A3 or Letter, portrait or landscape, adjust margins and image fit, then download.",
  },
  "compress-pdf": {
    name: "Compress PDF",
    category: "PDF Tools",
    accepts: "PDF",
    produces: "One PDF",
    limit: "Up to 100 MB per PDF",
    seoTitle: "Compress PDF — Reduce PDF File Size | NIYAS PDF",
    seoDescription:
      "Reduce PDF file size with four compression levels. See the original and compressed sizes, and get an honest report when a file cannot be reduced further.",
  },
  "organize-pdf": {
    name: "Organize PDF",
    category: "PDF Tools",
    accepts: "PDF",
    produces: "One PDF",
    limit: "Up to 100 MB per PDF",
    seoTitle: "Organize PDF — Reorder, Rotate & Delete Pages | NIYAS PDF",
    seoDescription:
      "Organize PDF pages with live thumbnails. Reorder pages by drag and drop, rotate pages 90°, delete unwanted pages and download the modified PDF.",
  },
  "jpg-to-png": {
    name: "JPG to PNG",
    category: "Image Tools",
    accepts: "JPG, JPEG",
    produces: "PNG",
    limit: "Up to 30 MB per image",
    seoTitle: "JPG to PNG — Batch Convert JPG Images | NIYAS PDF",
    seoDescription:
      "Convert JPG and JPEG images to lossless PNG in your browser. Add multiple images at once, preview the results and download individually or as a ZIP.",
  },
  "png-to-jpg": {
    name: "PNG to JPG",
    category: "Image Tools",
    accepts: "PNG",
    produces: "JPG",
    limit: "Up to 30 MB per image",
    seoTitle: "PNG to JPG — Batch Convert PNG Images | NIYAS PDF",
    seoDescription:
      "Convert PNG images to JPG with an adjustable quality setting. Batch conversion with previews, individual downloads and ZIP download — all on your device.",
  },
  "webp-to-jpg": {
    name: "WebP to JPG",
    category: "Image Tools",
    accepts: "WebP",
    produces: "JPG",
    limit: "Up to 30 MB per image",
    seoTitle: "WebP to JPG — Convert WebP Images to JPG | NIYAS PDF",
    seoDescription:
      "Convert WebP images to widely compatible JPG. Batch conversion with quality control, previews, individual downloads and ZIP download.",
  },
  "jpg-to-webp": {
    name: "JPG to WebP",
    category: "Image Tools",
    accepts: "JPG, JPEG",
    produces: "WebP",
    limit: "Up to 30 MB per image",
    seoTitle: "JPG to WebP — Convert JPG Images to WebP | NIYAS PDF",
    seoDescription:
      "Convert JPG images to compact WebP files. Batch conversion with quality control, previews, individual downloads and ZIP download.",
  },
};

export function isToolId(value: string): value is ToolId {
  return (TOOL_IDS as readonly string[]).includes(value);
}

export function toolPath(id: ToolId | string): string {
  return `/tools/${id}`;
}

export const TUTORIAL_SLUGS = ["merge-pdf", "jpg-to-pdf", "split-pdf", "compress-pdf"] as const;
export type TutorialSlug = (typeof TUTORIAL_SLUGS)[number];

export function tutorialPath(slug: TutorialSlug | string): string {
  return `/tutorials/${slug}`;
}
