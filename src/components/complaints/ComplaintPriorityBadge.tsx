import type { ComplaintPriority } from "@/generated/prisma/client";
import { complaintPriorityLabel } from "@/lib/labels";
import type { Locale } from "@/lib/i18n";

const styles: Record<ComplaintPriority, string> = {
  LOW: "bg-slate-100 text-slate-700 ring-slate-200",
  MEDIUM: "bg-blue-50 text-blue-700 ring-blue-200",
  HIGH: "bg-orange-50 text-orange-700 ring-orange-200",
  CRITICAL: "bg-red-50 text-red-700 ring-red-200",
};

export function ComplaintPriorityBadge({ priority, locale = "id" }: { priority: ComplaintPriority; locale?: Locale }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${styles[priority]}`}>
      {complaintPriorityLabel(priority, locale)}
    </span>
  );
}
