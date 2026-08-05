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
import { getDictionary, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function EditUserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_USERS);
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const user = await prisma.user.findUnique({ where: { id: Number(id) } });
  if (!user) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Edit User" : "Ubah Pengguna"}
        description={user.email}
        actions={
          <ButtonLink href={`/users/${user.id}`} variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader
          title={isEn ? "User Information" : "Data Pengguna"}
          description={isEn ? "Leave password fields empty to keep current password." : "Kosongkan kata sandi jika tidak ingin mereset."}
        />
        <CardContent>
          <form action={updateUserAction.bind(null, user.id)} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={isEn ? "Name" : "Nama"}>
                <Input name="name" required defaultValue={user.name} />
              </Field>
              <Field label="Email">
                <Input name="email" type="email" required defaultValue={user.email} />
              </Field>
              <Field label={isEn ? "New password" : "Kata sandi baru"}>
                <Input name="password" type="password" minLength={8} />
              </Field>
              <Field label={isEn ? "Confirm new password" : "Konfirmasi kata sandi baru"}>
                <Input name="passwordConfirmation" type="password" minLength={8} />
              </Field>
              <Field label="Role">
                <Select name="role" defaultValue={user.role}>
                  <option value="OWNER">{dict.roles.OWNER}</option>
                  <option value="ADMIN">{dict.roles.ADMIN}</option>
                  <option value="CASHIER">{dict.roles.CASHIER}</option>
                  <option value="OPERATOR">{dict.roles.OPERATOR}</option>
                </Select>
              </Field>
              <Field label={dict.common.status}>
                <Select name="status" defaultValue={user.status}>
                  <option value="ACTIVE">{isEn ? "Active" : "Aktif"}</option>
                  <option value="INACTIVE">{isEn ? "Inactive" : "Nonaktif"}</option>
                </Select>
              </Field>
            </div>
            <div className="flex justify-end">
              <SubmitButton>{dict.common.saveChanges}</SubmitButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
