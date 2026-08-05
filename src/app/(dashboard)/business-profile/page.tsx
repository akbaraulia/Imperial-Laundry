import Image from "next/image";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { THEME_PRESETS, ThemePresetKey, checkAccessibilityContrast } from "@/lib/whitelabel";
import { BusinessProfileService } from "@/services/BusinessProfileService";

function AssetPreview({ label, path, emptyText }: { label: string; path?: string | null; emptyText: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      {path ? (
        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <Image src={path} alt={label} width={360} height={180} className="h-36 w-full object-contain" />
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">{emptyText}</p>
      )}
    </div>
  );
}

function ColorBadge({ label, colorHex }: { label: string; colorHex?: string | null }) {
  const hex = colorHex || "#CCCCCC";
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium">
      <span className="text-slate-700">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-slate-500">{hex}</span>
        <span className="h-4 w-4 rounded-full border border-slate-300 shadow-sm" style={{ backgroundColor: hex }} />
      </div>
    </div>
  );
}

export default async function BusinessProfilePage() {
  await requirePermission(PERMISSIONS.MANAGE_BUSINESS_PROFILE);
  const profile = await new BusinessProfileService().getProfile();

  const locale = (profile.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const presetInfo = THEME_PRESETS[(profile.themePreset as ThemePresetKey) || "LAUNDRYFLOW_BLUE"];
  const contrast = checkAccessibilityContrast(profile.textColor || "#0F172A", profile.backgroundColor || "#F8F6F0");

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.settings.title}
        description={
          isEn
            ? "Configure business identity, color themes, and regional application settings."
            : "Pengaturan identitas brand, tema warna, dan konfigurasi regional aplikasi."
        }
        actions={
          <ButtonLink href="/business-profile/edit">
            {isEn ? "Edit Profile & Theme" : "Ubah Profil & Theme"}
          </ButtonLink>
        }
      />

      {/* Primary Info */}
      <Card>
        <CardHeader title={isEn ? "Business Identity Information" : "Informasi Identitas Bisnis"} />
        <CardContent>
          <DetailGrid
            items={[
              { label: isEn ? "Business Name" : "Nama Bisnis", value: profile.businessName },
              { label: isEn ? "Brand Initials" : "Singkatan Brand", value: profile.shortName || "LF" },
              { label: "Tagline", value: profile.tagline },
              { label: isEn ? "Address" : "Alamat", value: profile.address },
              { label: isEn ? "Phone" : "Telepon", value: profile.phone },
              { label: "Email", value: profile.email },
              { label: "Website", value: profile.website },
              { label: isEn ? "Tax ID / NPWP" : "NPWP", value: profile.taxNumber },
              { label: isEn ? "Receipt Footer" : "Footer Struk", value: profile.receiptFooter },
              { label: isEn ? "Last Updated" : "Terakhir Diperbarui", value: formatDateTime(profile.updatedAt, locale) },
            ]}
          />
        </CardContent>
      </Card>

      {/* White-Label Branding & Colors */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader
            title={dict.settings.colorPalette}
            description={`Preset: ${presetInfo?.label || "Custom"}`}
          />
          <CardContent className="grid gap-2.5">
            <ColorBadge label={dict.settings.primaryColor} colorHex={profile.primaryColor} />
            <ColorBadge label={dict.settings.secondaryColor} colorHex={profile.secondaryColor} />
            <ColorBadge label={dict.settings.accentColor} colorHex={profile.accentColor} />
            <ColorBadge label={dict.settings.backgroundColor} colorHex={profile.backgroundColor} />
            <ColorBadge label={dict.settings.surfaceColor} colorHex={profile.surfaceColor} />
            <ColorBadge label={dict.settings.textColor} colorHex={profile.textColor} />

            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  {isEn ? "WCAG Contrast Analysis:" : "Analisis Kontras WCAG:"}
                </span>
                <span className={`font-bold ${contrast.passAA ? "text-emerald-700" : "text-amber-700"}`}>
                  {contrast.ratio}:1 ({contrast.passAA ? (isEn ? "Pass AA" : "Lolos AA") : (isEn ? "Warning" : "Peringatan")})
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={dict.settings.localizationRegional} />
          <CardContent>
            <DetailGrid
              items={[
                { label: dict.settings.language, value: profile.locale === "en" ? "English (en)" : "Bahasa Indonesia (id)" },
                { label: dict.settings.currency, value: profile.currency || "IDR" },
                { label: dict.settings.timezone, value: profile.timezone || "Asia/Jakarta" },
                { label: dict.settings.dateFormat, value: profile.dateFormat || "DD/MM/YYYY" },
                { label: isEn ? "Time Format" : "Format Waktu", value: profile.timeFormat || "24h" },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      {/* Assets */}
      <Card>
        <CardHeader title={isEn ? "Business Assets & Media" : "Aset Media & Logo Bisnis"} />
        <CardContent className="grid gap-4 md:grid-cols-3">
          <AssetPreview label={isEn ? "Business Logo" : "Logo Bisnis"} path={profile.logoPath} emptyText={isEn ? "Not uploaded yet." : "Belum diunggah."} />
          <AssetPreview label={isEn ? "Payment QR" : "QR Pembayaran"} path={profile.paymentQrPath} emptyText={isEn ? "Not uploaded yet." : "Belum diunggah."} />
          <AssetPreview label={isEn ? "Business Stamp" : "Stempel Bisnis"} path={profile.stampPath} emptyText={isEn ? "Not uploaded yet." : "Belum diunggah."} />
        </CardContent>
      </Card>
    </div>
  );
}
