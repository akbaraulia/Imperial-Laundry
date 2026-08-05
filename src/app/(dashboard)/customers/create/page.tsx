import { createCustomerAction } from "@/app/actions/customer-actions";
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

export default async function CreateCustomerPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_CUSTOMERS);
  const { error } = await searchParams;

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.customers.createCustomer}
        actions={
          <ButtonLink href="/customers" variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Customer Information" : "Data Pelanggan"} />
        <CardContent>
          <form action={createCustomerAction} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={dict.customers.name}>
                <Input name="name" required />
              </Field>
              <Field label={dict.customers.phone}>
                <Input name="phone" required />
              </Field>
              <Field label={dict.customers.email}>
                <Input name="email" type="email" />
              </Field>
              <Field label={dict.common.status}>
                <Select name="isActive" defaultValue="true">
                  <option value="true">{isEn ? "Active" : "Aktif"}</option>
                  <option value="false">{isEn ? "Inactive" : "Nonaktif"}</option>
                </Select>
              </Field>
            </div>
            <Field label={dict.customers.address}>
              <Textarea name="address" />
            </Field>
            <Field label={isEn ? "Notes" : "Catatan"}>
              <Textarea name="notes" />
            </Field>
            <div className="flex justify-end">
              <SubmitButton>{isEn ? "Save Customer" : "Simpan Pelanggan"}</SubmitButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
