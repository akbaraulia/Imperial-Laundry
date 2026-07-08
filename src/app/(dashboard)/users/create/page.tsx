import { createUserAction } from "@/app/actions/user-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";

export default async function CreateUserPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_USERS);
  const { error } = await searchParams;
  return (
    <div className="grid gap-6">
      <PageHeader title="Tambah Pengguna" actions={<ButtonLink href="/users" variant="secondary">Kembali</ButtonLink>} />
      <Card><CardHeader title="Data Pengguna" /><CardContent>
        <form action={createUserAction} className="grid gap-5">
          <FormError message={error ? decodeURIComponent(error) : null} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nama"><Input name="name" required /></Field>
            <Field label="Email"><Input name="email" type="email" required /></Field>
            <Field label="Kata sandi"><Input name="password" type="password" minLength={8} required /></Field>
            <Field label="Konfirmasi kata sandi"><Input name="passwordConfirmation" type="password" minLength={8} required /></Field>
            <Field label="Role"><Select name="role" defaultValue="OPERATOR"><option value="OWNER">Pemilik</option><option value="ADMIN">Admin</option><option value="CASHIER">Kasir</option><option value="OPERATOR">Operator</option></Select></Field>
            <Field label="Status"><Select name="status" defaultValue="ACTIVE"><option value="ACTIVE">Aktif</option><option value="INACTIVE">Nonaktif</option></Select></Field>
          </div>
          <div className="flex justify-end"><SubmitButton>Simpan Pengguna</SubmitButton></div>
        </form>
      </CardContent></Card>
    </div>
  );
}
