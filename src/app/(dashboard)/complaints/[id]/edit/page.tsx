import { updateComplaintAction } from "@/app/actions/complaint-actions";
import { ComplaintForm } from "@/components/complaints/ComplaintForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { getDictionary, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { ComplaintService } from "@/services/ComplaintService";

export default async function EditComplaintPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission(PERMISSIONS.UPDATE_COMPLAINTS);
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const complaint = await new ComplaintService().getComplaintById(Number(id));
  const orders = await prisma.order.findMany({ where: { id: complaint.orderId }, include: { customer: true } });

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Edit Complaint" : "Ubah Komplain"}
        description={complaint.complaintCode}
      />
      <FormError message={query.error} />
      <Card>
        <CardContent>
          <ComplaintForm
            action={updateComplaintAction.bind(null, complaint.id)}
            orders={orders.map((order) => ({ id: order.id, invoiceNumber: order.invoiceNumber, customerName: order.customer.name, status: order.status }))}
            initial={{
              orderId: complaint.orderId,
              category: complaint.category,
              priority: complaint.priority,
              title: complaint.title,
              description: complaint.description,
              compensationAmount: complaint.compensationAmount,
            }}
            lockedOrder
            locale={locale}
          />
        </CardContent>
      </Card>
    </div>
  );
}
