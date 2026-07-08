import "server-only";

import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage, StoredFile } from "@/domain/storage/FileStorage";
import { StorageError } from "@/lib/errors/AppError";
import { getAllowedImageExtensions, sanitizeFileName } from "@/infrastructure/storage/file-utils";

const uploadRoot = path.join(process.cwd(), "public", "uploads");
const allowedExtensions = getAllowedImageExtensions();

function assertSafeDirectory(directory: string) {
  const normalized = directory.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized || normalized.includes("..")) {
    throw new StorageError("Direktori upload tidak valid.");
  }

  const absolute = path.resolve(uploadRoot, normalized);
  if (!absolute.startsWith(uploadRoot)) {
    throw new StorageError("Direktori upload tidak aman.");
  }

  return { normalized, absolute };
}

function assertSafeStoredPath(publicPath: string) {
  if (!publicPath.startsWith("/uploads/")) {
    throw new StorageError("Path file tidak valid.");
  }

  const relative = publicPath.replace(/^\/uploads\//, "");
  const absolute = path.resolve(uploadRoot, relative);
  if (!absolute.startsWith(uploadRoot)) {
    throw new StorageError("Path file tidak aman.");
  }

  return absolute;
}

export class LocalFileStorage implements FileStorage {
  async save(file: File, directory: string): Promise<StoredFile> {
    const { normalized, absolute } = assertSafeDirectory(directory);
    const safeOriginalName = sanitizeFileName(file.name);
    const extension = path.extname(safeOriginalName).toLowerCase();

    if (!allowedExtensions.has(extension)) {
      throw new StorageError("Ekstensi file tidak didukung.");
    }

    await mkdir(absolute, { recursive: true });

    const storedName = `${randomBytes(18).toString("hex")}${extension}`;
    const storedAbsolutePath = path.join(absolute, storedName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(storedAbsolutePath, buffer);

    return {
      originalName: safeOriginalName,
      storedName,
      path: `/uploads/${normalized}/${storedName}`,
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  async delete(publicPath: string): Promise<void> {
    const absolute = assertSafeStoredPath(publicPath);
    try {
      await unlink(absolute);
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error ? error.code : null;
      if (code !== "ENOENT") {
        throw new StorageError("File lama gagal dihapus.");
      }
    }
  }
}
