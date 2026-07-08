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

export default async function CreateServicePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_SERVICES);
  const { error } = await searchParams;
  return (
    <div className="grid gap-6">
      <PageHeader title="Tambah Layanan" actions={<ButtonLink href="/services" variant="secondary">Kembali</ButtonLink>} />
      <Card><CardHeader title="Data Layanan" /><CardContent>
        <form action={createLaundryServiceAction} className="grid gap-5">
          <FormError message={error ? decodeURIComponent(error) : null} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nama"><Input name="name" required /></Field>
            <Field label="Tipe"><Select name="serviceType" defaultValue="REGULAR"><option value="REGULAR">Regular</option><option value="EXPRESS">Express</option></Select></Field>
            <Field label="Satuan"><Select name="unit" defaultValue="KILOGRAM"><option value="KILOGRAM">Kilogram</option><option value="PIECE">Satuan</option></Select></Field>
            <Field label="Harga"><Input name="price" type="number" min="1" required /></Field>
            <Field label="Durasi jam"><Input name="durationHours" type="number" min="1" required /></Field>
            <Field label="Status"><Select name="isActive" defaultValue="true"><option value="true">Aktif</option><option value="false">Nonaktif</option></Select></Field>
          </div>
          <Field label="Deskripsi"><Textarea name="description" /></Field>
          <div className="flex justify-end"><SubmitButton>Simpan Layanan</SubmitButton></div>
        </form>
      </CardContent></Card>
    </div>
  );
}
