import type { LaundryService, ServiceUnit } from "@/generated/prisma/client";
import { formatDurationHours, formatRupiah } from "@/lib/formatters";
import { serviceTypeLabel, serviceUnitLabel } from "@/lib/labels";

export type LandingProfile = {
  businessName: string;
  tagline: string | null;
  address: string;
  phone: string;
  email: string | null;
  website: string | null;
  logoPath: string | null;
};

export type LandingService = Pick<
  LaundryService,
  "id" | "name" | "serviceType" | "unit" | "price" | "durationHours" | "description"
>;

export function normalizeIndonesianPhone(phone: string | null | undefined) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function createWhatsAppUrl(phone: string | null | undefined, message?: string) {
  const normalized = normalizeIndonesianPhone(phone);
  if (!normalized || normalized.length < 10) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${normalized}${text}`;
}

export function createPhoneUrl(phone: string | null | undefined) {
  const normalized = normalizeIndonesianPhone(phone);
  return normalized ? `tel:+${normalized}` : null;
}

export function getServicePriceText(service: LandingService) {
  const suffix = service.unit === "KILOGRAM" ? "/kg" : "/item";
  return `Tersedia mulai ${formatRupiah(service.price)}${suffix}`;
}

export function getServiceMetaText(service: LandingService) {
  return `${serviceTypeLabel(service.serviceType)} - ${serviceUnitLabel(service.unit)} - ${formatDurationHours(service.durationHours)}`;
}

export function getFallbackServiceDescription(service: LandingService) {
  const unitText = service.unit === "KILOGRAM" ? "berbasis berat" : "per item";
  return `Layanan ${serviceTypeLabel(service.serviceType).toLowerCase()} ${unitText} dengan estimasi pengerjaan yang jelas.`;
}

export function serviceUnitShort(unit: ServiceUnit) {
  return unit === "KILOGRAM" ? "kg" : "item";
}
