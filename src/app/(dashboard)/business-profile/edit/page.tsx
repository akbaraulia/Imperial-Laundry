import { updateBusinessProfileAction } from "@/app/actions/business-profile-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FileUpload } from "@/components/ui/FileUpload";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function EditBusinessProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission(PERMISSIONS.MANAGE_BUSINESS_PROFILE);
  const [{ error }, profile] = await Promise.all([searchParams, new BusinessProfileService().getProfile()]);

  return (
    <div className="grid gap-6">
      <PageHeader title="Ubah Profil Bisnis" actions={<ButtonLink href="/business-profile" variant="secondary">Kembali</ButtonLink>} />
      <Card>
        <CardHeader title="Form Profil" description="Perubahan akan tercatat pada audit log." />
        <CardContent>
          <form action={updateBusinessProfileAction} className="grid gap-5" encType="multipart/form-data">
            <FormError message={error ? decodeURIComponent(error) : null} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nama bisnis"><Input name="businessName" required defaultValue={profile.businessName} /></Field>
              <Field label="Tagline"><Input name="tagline" defaultValue={profile.tagline ?? ""} /></Field>
              <Field label="Telepon"><Input name="phone" required defaultValue={profile.phone} /></Field>
              <Field label="Email"><Input name="email" type="email" defaultValue={profile.email ?? ""} /></Field>
              <Field label="Website"><Input name="website" type="url" defaultValue={profile.website ?? ""} /></Field>
              <Field label="NPWP"><Input name="taxNumber" defaultValue={profile.taxNumber ?? ""} /></Field>
            </div>
            <Field label="Alamat"><Textarea name="address" required defaultValue={profile.address} /></Field>
            <Field label="Footer struk"><Textarea name="receiptFooter" defaultValue={profile.receiptFooter ?? ""} /></Field>
            <div className="grid gap-4 md:grid-cols-3">
              <FileUpload name="logo" label="Logo" />
              <FileUpload name="paymentQr" label="QR Pembayaran" />
              <FileUpload name="stamp" label="Stempel" />
            </div>
            <div className="flex justify-end">
              <SubmitButton>Simpan Profil</SubmitButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
