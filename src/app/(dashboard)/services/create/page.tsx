import { createLaundryServiceAction } from "@/app/actions/service-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { getDictionary, type Locale } from "@/lib/i18n";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function CreateServicePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_SERVICES);
  const { error } = await searchParams;

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.services.createService}
        actions={
          <ButtonLink href="/services" variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Service Information" : "Data Layanan"} />
        <CardContent>
          <form action={createLaundryServiceAction} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={dict.services.name}>
                <Input name="name" required />
              </Field>
              <Field label={dict.services.type}>
                <Select name="serviceType" defaultValue="REGULAR">
                  <option value="REGULAR">Regular</option>
                  <option value="EXPRESS">Express</option>
                </Select>
              </Field>
              <Field label={dict.services.unit}>
                <Select name="unit" defaultValue="KILOGRAM">
                  <option value="KILOGRAM">Kilogram</option>
                  <option value="PIECE">{isEn ? "Unit / Piece" : "Satuan"}</option>
                </Select>
              </Field>
              <Field label={dict.services.price}>
                <Input name="price" type="number" min="1" required />
              </Field>
              <Field label={isEn ? "Duration (hours)" : "Durasi jam"}>
                <Input name="durationHours" type="number" min="1" required />
              </Field>
              <Field label={dict.common.status}>
                <Select name="isActive" defaultValue="true">
                  <option value="true">{isEn ? "Active" : "Aktif"}</option>
                  <option value="false">{isEn ? "Inactive" : "Nonaktif"}</option>
                </Select>
              </Field>
            </div>
            <Field label={isEn ? "Description" : "Deskripsi"}>
              <Textarea name="description" />
            </Field>
            <div className="flex justify-end">
              <SubmitButton>{isEn ? "Save Service" : "Simpan Layanan"}</SubmitButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
