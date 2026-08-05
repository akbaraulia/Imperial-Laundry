import { createUserAction } from "@/app/actions/user-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { getDictionary, type Locale } from "@/lib/i18n";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function CreateUserPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_USERS);
  const { error } = await searchParams;

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Add User" : "Tambah Pengguna"}
        actions={
          <ButtonLink href="/users" variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader title={isEn ? "User Information" : "Data Pengguna"} />
        <CardContent>
          <form action={createUserAction} className="grid gap-5">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={isEn ? "Name" : "Nama"}>
                <Input name="name" required />
              </Field>
              <Field label="Email">
                <Input name="email" type="email" required />
              </Field>
              <Field label={isEn ? "Password" : "Kata sandi"}>
                <Input name="password" type="password" minLength={8} required />
              </Field>
              <Field label={isEn ? "Confirm password" : "Konfirmasi kata sandi"}>
                <Input name="passwordConfirmation" type="password" minLength={8} required />
              </Field>
              <Field label="Role">
                <Select name="role" defaultValue="OPERATOR">
                  <option value="OWNER">{dict.roles.OWNER}</option>
                  <option value="ADMIN">{dict.roles.ADMIN}</option>
                  <option value="CASHIER">{dict.roles.CASHIER}</option>
                  <option value="OPERATOR">{dict.roles.OPERATOR}</option>
                </Select>
              </Field>
              <Field label={dict.common.status}>
                <Select name="status" defaultValue="ACTIVE">
                  <option value="ACTIVE">{isEn ? "Active" : "Aktif"}</option>
                  <option value="INACTIVE">{isEn ? "Inactive" : "Nonaktif"}</option>
                </Select>
              </Field>
            </div>
            <div className="flex justify-end">
              <SubmitButton>{isEn ? "Save User" : "Simpan Pengguna"}</SubmitButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
