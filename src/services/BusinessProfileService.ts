import "server-only";

import { demoConfig } from "@/config/demo";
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
        businessName: demoConfig.businessName,
        shortName: "LF",
        tagline: demoConfig.tagline,
        address: demoConfig.address,
        phone: demoConfig.phone,
        email: demoConfig.email,
        receiptFooter: demoConfig.receiptFooter,
        primaryColor: "#1D4ED8",
        secondaryColor: "#0B1736",
        accentColor: "#C4A052",
        backgroundColor: "#F8F6F0",
        surfaceColor: "#FFFFFF",
        textColor: "#0F172A",
        themePreset: "LAUNDRYFLOW_BLUE",
        locale: "id",
        currency: "IDR",
        timezone: "Asia/Jakarta",
        dateFormat: "DD/MM/YYYY",
        timeFormat: "24h",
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
      description: "Memperbarui profil bisnis dan branding.",
      metadata: {
        businessName: profile.businessName,
        locale: profile.locale,
        currency: profile.currency,
        themePreset: profile.themePreset,
        logoUpdated: Boolean(logoAsset),
        paymentQrUpdated: Boolean(paymentQrAsset),
        stampUpdated: Boolean(stampAsset),
      },
    });

    return profile;
  }
}
