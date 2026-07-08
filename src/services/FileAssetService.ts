import "server-only";

import type { FileCategory } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import type { FileStorage } from "@/domain/storage/FileStorage";
import { LocalFileStorage } from "@/infrastructure/storage/LocalFileStorage";
import { getUploadMaxSizeMb } from "@/lib/constants";
import { StorageError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { AuditLogService } from "@/services/AuditLogService";

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export class FileAssetService {
  private auditLogService = new AuditLogService();

  constructor(private readonly storage: FileStorage = new LocalFileStorage()) {}

  async upload(file: File, category: FileCategory, directory: string, uploadedById: number, oldPath?: string | null) {
    this.validateFile(file);
    const storedFile = await this.storage.save(file, directory);

    const asset = await prisma.fileAsset.create({
      data: {
        originalName: storedFile.originalName,
        storedName: storedFile.storedName,
        path: storedFile.path,
        mimeType: storedFile.mimeType,
        sizeBytes: storedFile.sizeBytes,
        category,
        uploadedById,
      },
    });

    if (oldPath) {
      await this.replaceOldFile(oldPath);
    }

    await this.auditLogService.log({
      userId: uploadedById,
      action: AuditAction.UPLOAD,
      entityType: "FileAsset",
      entityId: asset.id,
      description: `Mengunggah file ${category}.`,
      metadata: { path: asset.path, sizeBytes: asset.sizeBytes, mimeType: asset.mimeType },
    });

    return asset;
  }

  private validateFile(file: File) {
    if (file.size <= 0) throw new StorageError("File tidak boleh kosong.");
    const maxSize = getUploadMaxSizeMb() * 1024 * 1024;
    if (file.size > maxSize) throw new StorageError(`Ukuran file maksimal ${getUploadMaxSizeMb()} MB.`);
    if (!allowedMimeTypes.has(file.type)) {
      throw new StorageError("Format file harus JPG, PNG, atau WebP.");
    }
  }

  private async replaceOldFile(oldPath: string) {
    await prisma.fileAsset.deleteMany({ where: { path: oldPath } });
    await this.storage.delete(oldPath);
  }
}
