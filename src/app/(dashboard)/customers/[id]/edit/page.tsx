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
import { prisma } from "@/lib/prisma";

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
  return (
    <div className="grid gap-6">
      <PageHeader title="Ubah Pelanggan" description={customer.customerCode} actions={<ButtonLink href={`/customers/${customer.id}`} variant="secondary">Kembali</ButtonLink>} />
      <Card>
        <CardHeader title="Data Pelanggan" />
        <CardContent>
          <form action={updateCustomerAction.bind(null, customer.id)} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nama"><Input name="name" required defaultValue={customer.name} /></Field>
              <Field label="Telepon"><Input name="phone" required defaultValue={customer.phone} /></Field>
              <Field label="Email"><Input name="email" type="email" defaultValue={customer.email ?? ""} /></Field>
              <Field label="Status">
                <Select name="isActive" defaultValue={String(customer.isActive)}>
                  <option value="true">Aktif</option>
                  <option value="false">Nonaktif</option>
                </Select>
              </Field>
            </div>
            <Field label="Alamat"><Textarea name="address" defaultValue={customer.address ?? ""} /></Field>
            <Field label="Catatan"><Textarea name="notes" defaultValue={customer.notes ?? ""} /></Field>
            <div className="flex justify-end"><SubmitButton>Simpan Perubahan</SubmitButton></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
