import path from "node:path";

const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export function sanitizeFileName(fileName: string) {
  const extension = path.extname(fileName).toLowerCase();
  const baseName = path
    .basename(fileName, extension)
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

  return `${baseName || "file"}${extension}`;
}

export function isAllowedImageExtension(fileName: string) {
  return allowedExtensions.has(path.extname(fileName).toLowerCase());
}

export function getAllowedImageExtensions() {
  return allowedExtensions;
}
