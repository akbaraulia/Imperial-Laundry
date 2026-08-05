"use client";

import { useState } from "react";
import Image from "next/image";
import { updateBusinessProfileAction } from "@/app/actions/business-profile-actions";
import { FileUpload } from "@/components/ui/FileUpload";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { getDictionary, type Locale } from "@/lib/i18n";
import { THEME_PRESETS, ThemePresetKey, checkAccessibilityContrast } from "@/lib/whitelabel";

interface BusinessProfileData {
  businessName: string;
  shortName?: string | null;
  tagline?: string | null;
  address: string;
  phone: string;
  email?: string | null;
  website?: string | null;
  taxNumber?: string | null;
  receiptFooter?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
  backgroundColor?: string | null;
  surfaceColor?: string | null;
  textColor?: string | null;
  themePreset?: string | null;
  locale?: string | null;
  currency?: string | null;
  timezone?: string | null;
  dateFormat?: string | null;
  timeFormat?: string | null;
  logoPath?: string | null;
}

export function WhiteLabelSettingsForm({
  profile,
  error,
  locale = "id",
}: {
  profile: BusinessProfileData;
  error?: string | null;
  locale?: Locale;
}) {
  const isEn = locale === "en";
  const dict = getDictionary(locale);

  const [colors, setColors] = useState({
    primaryColor: profile.primaryColor || "#1D4ED8",
    secondaryColor: profile.secondaryColor || "#0B1736",
    accentColor: profile.accentColor || "#C4A052",
    backgroundColor: profile.backgroundColor || "#F8F6F0",
    surfaceColor: profile.surfaceColor || "#FFFFFF",
    textColor: profile.textColor || "#0F172A",
  });

  const [preset, setPreset] = useState<string>(profile.themePreset || "LAUNDRYFLOW_BLUE");
  const [businessName, setBusinessName] = useState(profile.businessName || "LaundryFlow");
  const [shortName, setShortName] = useState(profile.shortName || "LF");

  const contrastResult = checkAccessibilityContrast(colors.textColor, colors.backgroundColor);

  const applyPreset = (key: ThemePresetKey) => {
    const selected = THEME_PRESETS[key];
    if (selected) {
      setPreset(key);
      setColors(selected.colors);
    }
  };

  const handleResetDefaults = () => {
    applyPreset("LAUNDRYFLOW_BLUE");
  };

  return (
    <form action={updateBusinessProfileAction} className="grid gap-8">
      <FormError message={error} />

      {/* Identitas Bisnis & Brand */}
      <div className="grid gap-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          1. {isEn ? "Business & Brand Identity" : "Identitas Bisnis & Brand"}
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={isEn ? "Business Name" : "Nama Bisnis"}>
            <Input
              name="businessName"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </Field>
          <Field label={isEn ? "Brand Initials" : "Singkatan Brand / Initials"}>
            <Input
              name="shortName"
              placeholder={isEn ? "Example: LF" : "Contoh: LF"}
              maxLength={10}
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
            />
          </Field>
          <Field label="Tagline">
            <Input name="tagline" defaultValue={profile.tagline ?? ""} />
          </Field>
          <Field label={isEn ? "Phone / WhatsApp" : "Telepon / WhatsApp"}>
            <Input name="phone" required defaultValue={profile.phone} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" defaultValue={profile.email ?? ""} />
          </Field>
          <Field label="Website">
            <Input name="website" type="url" defaultValue={profile.website ?? ""} />
          </Field>
          <Field label={isEn ? "Tax ID / NPWP" : "NPWP / Tax ID"}>
            <Input name="taxNumber" defaultValue={profile.taxNumber ?? ""} />
          </Field>
        </div>
        <Field label={isEn ? "Business Address" : "Alamat Bisnis"}>
          <Textarea name="address" required defaultValue={profile.address} />
        </Field>
        <Field label={isEn ? "Receipt Footer" : "Footer Struk / Receipt Footer"}>
          <Textarea name="receiptFooter" defaultValue={profile.receiptFooter ?? ""} />
        </Field>
      </div>

      {/* Preset Skema Warna */}
      <div className="grid gap-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          2. {dict.settings.themePresets}
        </h3>
        <input type="hidden" name="themePreset" value={preset} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(THEME_PRESETS) as ThemePresetKey[]).map((key) => {
            const p = THEME_PRESETS[key];
            const isSelected = preset === key;
            return (
              <button
                type="button"
                key={key}
                onClick={() => applyPreset(key)}
                className={`flex items-center justify-between rounded-xl border p-3.5 text-left text-sm transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/60 font-semibold ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div>
                  <p className="font-semibold text-slate-900">{p.label}</p>
                  <p className="text-xs text-slate-500">{isEn ? "Theme Preset" : "Preset Theme"}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-5 w-5 rounded-full border border-slate-200 shadow-sm" style={{ backgroundColor: p.colors.primaryColor }} />
                  <span className="h-5 w-5 rounded-full border border-slate-200 shadow-sm" style={{ backgroundColor: p.colors.secondaryColor }} />
                  <span className="h-5 w-5 rounded-full border border-slate-200 shadow-sm" style={{ backgroundColor: p.colors.accentColor }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kustomisasi Warna & Kontras WCAG */}
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            3. {dict.settings.customColors}
          </h3>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            {dict.settings.resetDefaults}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label={dict.settings.primaryColor}>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.primaryColor}
                onChange={(e) => setColors({ ...colors, primaryColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <Input
                name="primaryColor"
                value={colors.primaryColor}
                onChange={(e) => setColors({ ...colors, primaryColor: e.target.value })}
              />
            </div>
          </Field>

          <Field label={dict.settings.secondaryColor}>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.secondaryColor}
                onChange={(e) => setColors({ ...colors, secondaryColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <Input
                name="secondaryColor"
                value={colors.secondaryColor}
                onChange={(e) => setColors({ ...colors, secondaryColor: e.target.value })}
              />
            </div>
          </Field>

          <Field label={dict.settings.accentColor}>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.accentColor}
                onChange={(e) => setColors({ ...colors, accentColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <Input
                name="accentColor"
                value={colors.accentColor}
                onChange={(e) => setColors({ ...colors, accentColor: e.target.value })}
              />
            </div>
          </Field>

          <Field label={dict.settings.backgroundColor}>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.backgroundColor}
                onChange={(e) => setColors({ ...colors, backgroundColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <Input
                name="backgroundColor"
                value={colors.backgroundColor}
                onChange={(e) => setColors({ ...colors, backgroundColor: e.target.value })}
              />
            </div>
          </Field>

          <Field label={dict.settings.surfaceColor}>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.surfaceColor}
                onChange={(e) => setColors({ ...colors, surfaceColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <Input
                name="surfaceColor"
                value={colors.surfaceColor}
                onChange={(e) => setColors({ ...colors, surfaceColor: e.target.value })}
              />
            </div>
          </Field>

          <Field label={dict.settings.textColor}>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.textColor}
                onChange={(e) => setColors({ ...colors, textColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <Input
                name="textColor"
                value={colors.textColor}
                onChange={(e) => setColors({ ...colors, textColor: e.target.value })}
              />
            </div>
          </Field>
        </div>

        {/* Accessibility Contrast Ratio Feedback */}
        <div
          className={`flex items-center justify-between rounded-xl p-4 text-xs font-semibold ${
            contrastResult.passAA
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          <div>
            <p className="font-bold">{isEn ? "WCAG Contrast Analysis" : "Analisis Aksesibilitas Kontras WCAG"}</p>
            <p className="mt-0.5 text-[11px] font-normal">
              {isEn ? "Text vs Background ratio: " : "Rasio kontras teks vs background: "}
              <strong className="font-bold">{contrastResult.ratio}:1</strong>
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
              contrastResult.passAA ? "bg-emerald-200 text-emerald-900" : "bg-amber-200 text-amber-900"
            }`}
          >
            {contrastResult.passAA ? (isEn ? "✓ Passes WCAG AA" : "✓ Lolos WCAG AA") : (isEn ? "⚠️ Low Contrast Warning" : "⚠️ Peringatan Kontras Rendah")}
          </span>
        </div>
      </div>

      {/* Bahasa & Regional */}
      <div className="grid gap-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          4. {dict.settings.localizationRegional}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={dict.settings.language}>
            <Select name="locale" defaultValue={profile.locale || "id"}>
              <option value="id">Bahasa Indonesia (id)</option>
              <option value="en">English (en)</option>
            </Select>
          </Field>

          <Field label={dict.settings.currency}>
            <Select name="currency" defaultValue={profile.currency || "IDR"}>
              <option value="IDR">Rupiah (IDR)</option>
              <option value="USD">US Dollar (USD)</option>
            </Select>
          </Field>

          <Field label={dict.settings.timezone}>
            <Select name="timezone" defaultValue={profile.timezone || "Asia/Jakarta"}>
              <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
              <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
              <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
              <option value="UTC">UTC / GMT</option>
              <option value="Europe/London">Europe/London (GMT/BST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="Australia/Sydney">Australia/Sydney (AEST)</option>
            </Select>
          </Field>

          <Field label={dict.settings.dateFormat}>
            <Select name="dateFormat" defaultValue={profile.dateFormat || "DD/MM/YYYY"}>
              <option value="DD/MM/YYYY">DD/MM/YYYY ({isEn ? "Example" : "Contoh"}: 05/08/2026)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY ({isEn ? "Example" : "Contoh"}: 08/05/2026)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD ({isEn ? "Example" : "Contoh"}: 2026-08-05)</option>
            </Select>
          </Field>
        </div>
      </div>

      {/* File Uploads */}
      <div className="grid gap-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          5. {isEn ? "Business Assets & Media (Logo, QR, Stamp)" : "Aset & Media (Logo, QR, Stempel)"}
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <FileUpload name="logo" label={isEn ? "Business Logo" : "Logo Bisnis"} />
          <FileUpload name="paymentQr" label={isEn ? "Payment QR" : "QR Pembayaran"} />
          <FileUpload name="stamp" label={isEn ? "Business Stamp" : "Stempel Bisnis"} />
        </div>
      </div>

      {/* Live Preview Card */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 p-5 shadow-sm" style={{ backgroundColor: colors.backgroundColor }}>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {isEn ? "Branding Live Preview" : "Live Preview Tampilan Branding"}
        </h3>

        <div className="rounded-xl border p-5 shadow-md" style={{ backgroundColor: colors.surfaceColor, color: colors.textColor }}>
          <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
            <div className="flex items-center gap-3">
              {profile.logoPath ? (
                <Image src={profile.logoPath} alt="Logo" width={40} height={40} className="h-10 w-10 rounded-lg object-contain" />
              ) : (
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white shadow-sm"
                  style={{ backgroundColor: colors.primaryColor }}
                >
                  {shortName || "LF"}
                </div>
              )}
              <div>
                <p className="text-sm font-bold">{businessName}</p>
                <p className="text-xs opacity-75">{profile.tagline || "Clean, Neat, On Time"}</p>
              </div>
            </div>

            <span
              className="rounded-full px-3 py-1 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: colors.accentColor }}
            >
              Express Ready
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-semibold">{isEn ? "Branding Button Simulation" : "Simulasi Tombol Branding"}</span>
            <button
              type="button"
              className="rounded-lg px-4 py-2 text-xs font-bold text-white shadow-md"
              style={{ backgroundColor: colors.primaryColor }}
            >
              {isEn ? "Process Laundry →" : "Proses Cucian →"}
            </button>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3 pt-2">
        <SubmitButton>{isEn ? "Save Profile & Branding" : "Simpan Profil & Branding"}</SubmitButton>
      </div>
    </form>
  );
}
