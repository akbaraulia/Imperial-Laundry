import type { Payment, User } from "@/generated/prisma/client";
import { cancelPaymentAction, rejectPaymentAction, verifyPaymentAction } from "@/app/actions/payment-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { Table, Td, Th } from "@/components/ui/Table";
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import { paymentMethodLabel, paymentStatusLabel } from "@/lib/labels";

type PaymentRow = Payment & {
  recordedBy: Pick<User, "name">;
  verifiedBy: Pick<User, "name"> | null;
};

export function PaymentTable({ payments, orderId, canVerify, canManage }: { payments: PaymentRow[]; orderId: number; canVerify: boolean; canManage: boolean }) {
  if (!payments.length) return <p className="text-sm text-slate-500">Belum ada pembayaran.</p>;
  return (
    <Table>
      <thead><tr><Th>Kode Pembayaran</Th><Th>Metode</Th><Th>Jumlah</Th><Th>Status</Th><Th>Dicatat Oleh</Th><Th>Diverifikasi Oleh</Th><Th>Waktu</Th><Th>Aksi</Th></tr></thead>
      <tbody className="divide-y divide-slate-100">
        {payments.map((payment) => (
          <tr key={payment.id}>
            <Td>{payment.paymentCode}</Td>
            <Td>{paymentMethodLabel(payment.method)}</Td>
            <Td>{formatRupiah(payment.amount)}</Td>
            <Td><Badge variant={payment.status === "VERIFIED" ? "active" : payment.status === "REJECTED" ? "express" : payment.status === "CANCELLED" ? "inactive" : "default"}>{paymentStatusLabel(payment.status)}</Badge></Td>
            <Td>{payment.recordedBy.name}</Td>
            <Td>{payment.verifiedBy?.name ?? "-"}</Td>
            <Td>{formatDateTime(payment.createdAt)}</Td>
            <Td>
              <div className="flex flex-wrap gap-2">
                {canVerify && payment.status === "PENDING" ? <ConfirmAction action={verifyPaymentAction.bind(null, payment.id, orderId)} label="Verifikasi" confirmMessage="Verifikasi pembayaran ini?" /> : null}
                {canVerify && payment.status === "PENDING" ? (
                  <form action={rejectPaymentAction.bind(null, payment.id, orderId)} className="flex gap-2">
                    <input name="rejectionReason" required placeholder="Alasan" className="h-10 w-32 rounded-md border border-slate-300 px-2 text-sm" />
                    <Button type="submit" variant="danger">Tolak</Button>
                  </form>
                ) : null}
                {canManage && payment.status !== "CANCELLED" ? <ConfirmAction action={cancelPaymentAction.bind(null, payment.id, orderId)} label="Batalkan" variant="danger" confirmMessage="Batalkan pembayaran ini?" /> : null}
              </div>
            </Td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
