import { createComplaintAction } from "@/app/actions/complaint-actions";
import { ComplaintForm } from "@/components/complaints/ComplaintForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { getDictionary, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function CreateComplaintPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission(PERMISSIONS.CREATE_COMPLAINTS);
  const params = await searchParams;
  const orderId = params.orderId ? Number(params.orderId) : undefined;
  const orders = await prisma.order.findMany({
    where: { status: { notIn: ["DRAFT", "CANCELLED"] } },
    include: { customer: true },
    orderBy: { receivedAt: "desc" },
    take: 100,
  });
  const selected = orderId ? orders.find((order) => order.id === orderId) : orders[0];

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.complaints.createComplaint}
        description={isEn ? "Record a customer complaint for a valid order." : "Catat komplain pelanggan berdasarkan pesanan yang valid."}
      />
      <FormError message={params.error} />
      <Card>
        <CardContent>
          <ComplaintForm
            action={createComplaintAction}
            orders={orders.map((order) => ({ id: order.id, invoiceNumber: order.invoiceNumber, customerName: order.customer.name, status: order.status }))}
            initial={selected ? { orderId: selected.id, category: "OTHER", priority: "MEDIUM", title: "", description: "", compensationAmount: 0 } : undefined}
            lockedOrder={Boolean(orderId)}
            locale={locale}
          />
        </CardContent>
      </Card>
    </div>
  );
}
