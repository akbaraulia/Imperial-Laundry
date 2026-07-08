import Image from "next/image";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { BusinessProfileService } from "@/services/BusinessProfileService";

function AssetPreview({ label, path }: { label: string; path?: string | null }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      {path ? (
        <div className="mt-3 overflow-hidden rounded-md border border-slate-200 bg-white">
          <Image src={path} alt={label} width={360} height={180} className="h-36 w-full object-contain" />
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">Belum diunggah.</p>
      )}
    </div>
  );
}

export default async function BusinessProfilePage() {
  await requirePermission(PERMISSIONS.MANAGE_BUSINESS_PROFILE);
  const profile = await new BusinessProfileService().getProfile();

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Profil Bisnis"
        description="Identitas bisnis yang digunakan pada operasional laundry."
        actions={<ButtonLink href="/business-profile/edit">Ubah Profil</ButtonLink>}
      />
      <Card>
        <CardHeader title="Informasi Utama" />
        <CardContent>
          <DetailGrid
            items={[
              { label: "Nama Bisnis", value: profile.businessName },
              { label: "Tagline", value: profile.tagline },
              { label: "Alamat", value: profile.address },
              { label: "Telepon", value: profile.phone },
              { label: "Email", value: profile.email },
              { label: "Website", value: profile.website },
              { label: "NPWP", value: profile.taxNumber },
              { label: "Footer Struk", value: profile.receiptFooter },
              { label: "Diperbarui", value: formatDateTime(profile.updatedAt) },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Aset Bisnis" />
        <CardContent className="grid gap-4 md:grid-cols-3">
          <AssetPreview label="Logo" path={profile.logoPath} />
          <AssetPreview label="QR Pembayaran" path={profile.paymentQrPath} />
          <AssetPreview label="Stempel" path={profile.stampPath} />
        </CardContent>
      </Card>
    </div>
  );
}
