import type { Payment, User } from "@/generated/prisma/client";
import { cancelPaymentAction, rejectPaymentAction, verifyPaymentAction } from "@/app/actions/payment-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { Table, Td, Th } from "@/components/ui/Table";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import type { Locale } from "@/lib/i18n";
import { paymentMethodLabel, paymentStatusLabel } from "@/lib/labels";

type PaymentRow = Payment & {
  recordedBy: Pick<User, "name">;
  verifiedBy: Pick<User, "name"> | null;
};

export function PaymentTable({
  payments,
  orderId,
  canVerify,
  canManage,
  locale = "id",
  currency = "IDR",
}: {
  payments: PaymentRow[];
  orderId: number;
  canVerify: boolean;
  canManage: boolean;
  locale?: Locale;
  currency?: "IDR" | "USD";
}) {
  const isEn = locale === "en";

  if (!payments.length) return <p className="text-sm text-slate-500">{isEn ? "No payments recorded yet." : "Belum ada pembayaran."}</p>;
  return (
    <Table>
      <thead>
        <tr>
          <Th>{isEn ? "Payment Code" : "Kode Pembayaran"}</Th>
          <Th>{isEn ? "Method" : "Metode"}</Th>
          <Th>{isEn ? "Amount" : "Jumlah"}</Th>
          <Th>Status</Th>
          <Th>{isEn ? "Recorded By" : "Dicatat Oleh"}</Th>
          <Th>{isEn ? "Verified By" : "Diverifikasi Oleh"}</Th>
          <Th>{isEn ? "Time" : "Waktu"}</Th>
          <Th>{isEn ? "Actions" : "Aksi"}</Th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {payments.map((payment) => (
          <tr key={payment.id}>
            <Td>{payment.paymentCode}</Td>
            <Td>{paymentMethodLabel(payment.method, locale)}</Td>
            <Td>{formatCurrency(payment.amount, currency, locale)}</Td>
            <Td>
              <Badge
                variant={
                  payment.status === "VERIFIED"
                    ? "active"
                    : payment.status === "REJECTED"
                      ? "express"
                      : payment.status === "CANCELLED"
                        ? "inactive"
                        : "default"
                }
              >
                {paymentStatusLabel(payment.status, locale)}
              </Badge>
            </Td>
            <Td>{payment.recordedBy.name}</Td>
            <Td>{payment.verifiedBy?.name ?? "-"}</Td>
            <Td>{formatDateTime(payment.createdAt, locale)}</Td>
            <Td>
              <div className="flex flex-wrap gap-2">
                {canVerify && payment.status === "PENDING" ? (
                  <ConfirmAction
                    action={verifyPaymentAction.bind(null, payment.id, orderId)}
                    label={isEn ? "Verify" : "Verifikasi"}
                    confirmMessage={isEn ? "Verify this payment?" : "Verifikasi pembayaran ini?"}
                  />
                ) : null}
                {canVerify && payment.status === "PENDING" ? (
                  <form action={rejectPaymentAction.bind(null, payment.id, orderId)} className="flex gap-2">
                    <input
                      name="rejectionReason"
                      required
                      placeholder={isEn ? "Reason" : "Alasan"}
                      className="h-10 w-32 rounded-md border border-slate-300 px-2 text-sm"
                    />
                    <Button type="submit" variant="danger">
                      {isEn ? "Reject" : "Tolak"}
                    </Button>
                  </form>
                ) : null}
                {canManage && payment.status !== "CANCELLED" ? (
                  <ConfirmAction
                    action={cancelPaymentAction.bind(null, payment.id, orderId)}
                    label={isEn ? "Cancel" : "Batalkan"}
                    variant="danger"
                    confirmMessage={isEn ? "Cancel this payment?" : "Batalkan pembayaran ini?"}
                  />
                ) : null}
              </div>
            </Td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
