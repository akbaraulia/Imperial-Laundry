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

export default async function CreateCustomerPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_CUSTOMERS);
  const { error } = await searchParams;
  return (
    <div className="grid gap-6">
      <PageHeader title="Tambah Pelanggan" actions={<ButtonLink href="/customers" variant="secondary">Kembali</ButtonLink>} />
      <Card>
        <CardHeader title="Data Pelanggan" />
        <CardContent>
          <form action={createCustomerAction} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nama"><Input name="name" required /></Field>
              <Field label="Telepon"><Input name="phone" required /></Field>
              <Field label="Email"><Input name="email" type="email" /></Field>
              <Field label="Status">
                <Select name="isActive" defaultValue="true">
                  <option value="true">Aktif</option>
                  <option value="false">Nonaktif</option>
                </Select>
              </Field>
            </div>
            <Field label="Alamat"><Textarea name="address" /></Field>
            <Field label="Catatan"><Textarea name="notes" /></Field>
            <div className="flex justify-end"><SubmitButton>Simpan Pelanggan</SubmitButton></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
