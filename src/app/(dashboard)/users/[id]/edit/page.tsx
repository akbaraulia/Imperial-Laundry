import { notFound } from "next/navigation";
import { updateUserAction } from "@/app/actions/user-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

export default async function EditUserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_USERS);
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const user = await prisma.user.findUnique({ where: { id: Number(id) } });
  if (!user) notFound();
  return (
    <div className="grid gap-6">
      <PageHeader title="Ubah Pengguna" description={user.email} actions={<ButtonLink href={`/users/${user.id}`} variant="secondary">Kembali</ButtonLink>} />
      <Card><CardHeader title="Data Pengguna" description="Kosongkan kata sandi jika tidak ingin mereset." /><CardContent>
        <form action={updateUserAction.bind(null, user.id)} className="grid gap-5">
          <FormError message={error ? decodeURIComponent(error) : null} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nama"><Input name="name" required defaultValue={user.name} /></Field>
            <Field label="Email"><Input name="email" type="email" required defaultValue={user.email} /></Field>
            <Field label="Kata sandi baru"><Input name="password" type="password" minLength={8} /></Field>
            <Field label="Konfirmasi kata sandi baru"><Input name="passwordConfirmation" type="password" minLength={8} /></Field>
            <Field label="Role"><Select name="role" defaultValue={user.role}><option value="OWNER">Pemilik</option><option value="ADMIN">Admin</option><option value="CASHIER">Kasir</option><option value="OPERATOR">Operator</option></Select></Field>
            <Field label="Status"><Select name="status" defaultValue={user.status}><option value="ACTIVE">Aktif</option><option value="INACTIVE">Nonaktif</option></Select></Field>
          </div>
          <div className="flex justify-end"><SubmitButton>Simpan Perubahan</SubmitButton></div>
        </form>
      </CardContent></Card>
    </div>
  );
}
