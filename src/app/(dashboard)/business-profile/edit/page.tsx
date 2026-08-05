import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { WhiteLabelSettingsForm } from "@/components/business-profile/WhiteLabelSettingsForm";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { getDictionary, type Locale } from "@/lib/i18n";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function EditBusinessProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission(PERMISSIONS.MANAGE_BUSINESS_PROFILE);
  const [{ error }, profile] = await Promise.all([searchParams, new BusinessProfileService().getProfile()]);

  const locale = (profile.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Edit Business Profile & White-Label Branding" : "Ubah Profil Bisnis & White-Label Branding"}
        actions={
          <ButtonLink href="/business-profile" variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader
          title={isEn ? "Identity, Theme, & Regional Settings" : "Pengaturan Identitas, Tema, & Regional"}
          description={
            isEn
              ? "Changes will immediately update the application theme, receipts, and invoices."
              : "Perubahan akan langsung memperbarui tampilan aplikasi dan struk invoice."
          }
        />
        <CardContent>
          <WhiteLabelSettingsForm profile={profile} error={error ? decodeURIComponent(error) : null} locale={locale} />
        </CardContent>
      </Card>
    </div>
  );
}
