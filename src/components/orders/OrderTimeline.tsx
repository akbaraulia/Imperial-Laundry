import type { OrderStatusHistory, User } from "@/generated/prisma/client";
import { formatDateTime } from "@/lib/formatters";
import { orderStatusLabel } from "@/lib/labels";

export function OrderTimeline({ histories }: { histories: (OrderStatusHistory & { changedBy: Pick<User, "name"> })[] }) {
  return (
    <ol className="grid gap-3">
      {histories.map((history) => (
        <li key={history.id} className="rounded-md border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-slate-900">
              {history.previousStatus ? `${orderStatusLabel(history.previousStatus)} -> ` : ""}
              {orderStatusLabel(history.newStatus)}
            </p>
            <p className="text-xs text-slate-500">{formatDateTime(history.createdAt)}</p>
          </div>
          <p className="mt-1 text-sm text-slate-500">Oleh {history.changedBy.name}</p>
          {history.notes ? <p className="mt-2 text-sm text-slate-700">{history.notes}</p> : null}
        </li>
      ))}
    </ol>
  );
}
