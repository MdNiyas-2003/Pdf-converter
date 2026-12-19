import JSZip from "jszip";

export function formatBytes(bytes: number): string {
  if (!bytes && bytes !== 0) return "—";
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  const val = bytes / Math.pow(k, i);
  return `${val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2)} ${sizes[i]}`;
}

export function baseName(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w\- ]+/g, "")
      .replace(/^niyas[-_ ]*/i, "")
      .trim() || "file"
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadZip(
  files: { name: string; blob: Blob }[],
  zipName: string
): Promise<Blob> {
  // A single file does not need a ZIP: download it directly.
  if (files.length === 1) {
    downloadBlob(files[0].blob, files[0].name);
    return files[0].blob;
  }
  const zip = new JSZip();
  const used = new Map<string, number>();
  for (const f of files) {
    let name = f.name;
    const count = used.get(name) ?? 0;
    if (count > 0) {
      const dot = name.lastIndexOf(".");
      name = dot >= 0 ? `${name.slice(0, dot)} (${count + 1})${name.slice(dot)}` : `${name} (${count + 1})`;
    }
    used.set(f.name, count + 1);
    zip.file(name, f.blob);
  }
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  downloadBlob(blob, zipName);
  return blob;
}

export function validatePdfFile(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return `"${file.name}" is not a PDF file. Please upload a .pdf file.`;
  if (file.size === 0) return `"${file.name}" is empty.`;
  if (file.size > 100 * 1024 * 1024) return `"${file.name}" is larger than 100 MB.`;
  return null;
}

export function validateImageFile(file: File, allowed: string[]): string | null {
  const ok = allowed.some(
    (ext) => file.name.toLowerCase().endsWith(ext) || file.type === `image/${ext.replace(".", "")}`
  );
  if (!ok) return `"${file.name}" is not a supported image. Allowed: ${allowed.join(", ")}`;
  if (file.size === 0) return `"${file.name}" is empty.`;
  if (file.size > 30 * 1024 * 1024) return `"${file.name}" is larger than 30 MB.`;
  return null;
}
