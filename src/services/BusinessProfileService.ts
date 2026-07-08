import "server-only";

import { AuditAction } from "@/generated/prisma/client";
import { UPLOAD_DIRECTORIES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { businessProfileSchema } from "@/lib/validation/business-profile";
import { AuditLogService } from "@/services/AuditLogService";
import { FileAssetService } from "@/services/FileAssetService";

type BusinessProfileFileInput = {
  logo?: File | null;
  paymentQr?: File | null;
  stamp?: File | null;
};

export class BusinessProfileService {
  private auditLogService = new AuditLogService();
  private fileAssetService = new FileAssetService();

  async getProfile() {
    const existing = await prisma.businessProfile.findFirst({ orderBy: { id: "asc" } });
    if (existing) return existing;

    return prisma.businessProfile.create({
      data: {
        businessName: "Laundry Management System",
        address: "Alamat bisnis belum diatur",
        phone: "-",
      },
    });
  }

  async update(input: unknown, files: BusinessProfileFileInput, actorId: number) {
    const data = businessProfileSchema.parse(input);
    const current = await this.getProfile();

    const logoAsset = files.logo?.size
      ? await this.fileAssetService.upload(files.logo, "BUSINESS_LOGO", UPLOAD_DIRECTORIES.businessLogo, actorId, current.logoPath)
      : null;
    const paymentQrAsset = files.paymentQr?.size
      ? await this.fileAssetService.upload(files.paymentQr, "PAYMENT_QR", UPLOAD_DIRECTORIES.paymentQr, actorId, current.paymentQrPath)
      : null;
    const stampAsset = files.stamp?.size
      ? await this.fileAssetService.upload(files.stamp, "BUSINESS_STAMP", UPLOAD_DIRECTORIES.businessStamp, actorId, current.stampPath)
      : null;

    const profile = await prisma.businessProfile.update({
      where: { id: current.id },
      data: {
        ...data,
        logoPath: logoAsset?.path ?? current.logoPath,
        paymentQrPath: paymentQrAsset?.path ?? current.paymentQrPath,
        stampPath: stampAsset?.path ?? current.stampPath,
      },
    });

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.UPDATE,
      entityType: "BusinessProfile",
      entityId: profile.id,
      description: "Memperbarui profil bisnis.",
      metadata: {
        businessName: profile.businessName,
        logoUpdated: Boolean(logoAsset),
        paymentQrUpdated: Boolean(paymentQrAsset),
        stampUpdated: Boolean(stampAsset),
      },
    });

    return profile;
  }
}
