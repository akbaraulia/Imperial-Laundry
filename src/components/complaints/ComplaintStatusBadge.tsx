import type { ComplaintStatus } from "@/generated/prisma/client";
import { complaintStatusLabel } from "@/lib/labels";
import type { Locale } from "@/lib/i18n";

const styles: Record<ComplaintStatus, string> = {
  OPEN: "bg-blue-50 text-blue-700 ring-blue-200",
  ASSIGNED: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  INVESTIGATING: "bg-amber-50 text-amber-700 ring-amber-200",
  WAITING_CUSTOMER: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  REJECTED: "bg-red-50 text-red-700 ring-red-200",
  CANCELLED: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function ComplaintStatusBadge({ status, locale = "id" }: { status: ComplaintStatus; locale?: Locale }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${styles[status]}`}>
      {complaintStatusLabel(status, locale)}
    </span>
  );
}
