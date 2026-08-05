import { notFound } from "next/navigation";
import { updateCustomerAction } from "@/app/actions/customer-actions";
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

export default async function EditCustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission(PERMISSIONS.MANAGE_CUSTOMERS);
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const customer = await prisma.customer.findUnique({ where: { id: Number(id) } });
  if (!customer) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Edit Customer" : "Ubah Pelanggan"}
        description={customer.customerCode}
        actions={
          <ButtonLink href={`/customers/${customer.id}`} variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Customer Information" : "Data Pelanggan"} />
        <CardContent>
          <form action={updateCustomerAction.bind(null, customer.id)} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={dict.customers.name}>
                <Input name="name" required defaultValue={customer.name} />
              </Field>
              <Field label={dict.customers.phone}>
                <Input name="phone" required defaultValue={customer.phone} />
              </Field>
              <Field label={dict.customers.email}>
                <Input name="email" type="email" defaultValue={customer.email ?? ""} />
              </Field>
              <Field label={dict.common.status}>
                <Select name="isActive" defaultValue={String(customer.isActive)}>
                  <option value="true">{isEn ? "Active" : "Aktif"}</option>
                  <option value="false">{isEn ? "Inactive" : "Nonaktif"}</option>
                </Select>
              </Field>
            </div>
            <Field label={dict.customers.address}>
              <Textarea name="address" defaultValue={customer.address ?? ""} />
            </Field>
            <Field label={isEn ? "Notes" : "Catatan"}>
              <Textarea name="notes" defaultValue={customer.notes ?? ""} />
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
