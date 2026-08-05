import { notFound } from "next/navigation";
import { updateLaundryServiceAction } from "@/app/actions/service-actions";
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
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function EditServicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_SERVICES);
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const service = await prisma.laundryService.findUnique({ where: { id: Number(id) } });
  if (!service) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Edit Service" : "Ubah Layanan"}
        description={service.serviceCode}
        actions={
          <ButtonLink href={`/services/${service.id}`} variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Service Information" : "Data Layanan"} />
        <CardContent>
          <form action={updateLaundryServiceAction.bind(null, service.id)} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={dict.services.name}>
                <Input name="name" required defaultValue={service.name} />
              </Field>
              <Field label={dict.services.type}>
                <Select name="serviceType" defaultValue={service.serviceType}>
                  <option value="REGULAR">Regular</option>
                  <option value="EXPRESS">Express</option>
                </Select>
              </Field>
              <Field label={dict.services.unit}>
                <Select name="unit" defaultValue={service.unit}>
                  <option value="KILOGRAM">Kilogram</option>
                  <option value="PIECE">{isEn ? "Unit / Piece" : "Satuan"}</option>
                </Select>
              </Field>
              <Field label={dict.services.price}>
                <Input name="price" type="number" min="1" required defaultValue={service.price} />
              </Field>
              <Field label={isEn ? "Duration (hours)" : "Durasi jam"}>
                <Input name="durationHours" type="number" min="1" required defaultValue={service.durationHours} />
              </Field>
              <Field label={dict.common.status}>
                <Select name="isActive" defaultValue={String(service.isActive)}>
                  <option value="true">{isEn ? "Active" : "Aktif"}</option>
                  <option value="false">{isEn ? "Inactive" : "Nonaktif"}</option>
                </Select>
              </Field>
            </div>
            <Field label={isEn ? "Description" : "Deskripsi"}>
              <Textarea name="description" defaultValue={service.description ?? ""} />
            </Field>
            <div className="flex justify-end">
              <SubmitButton>{dict.common.saveChanges}</SubmitButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
