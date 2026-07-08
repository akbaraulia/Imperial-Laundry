import type { TimelineEntry } from "@/services/OperationalTimelineService";
import { formatDateTime } from "@/lib/formatters";

export function OperationalTimeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) return <p className="text-sm text-slate-500">Belum ada aktivitas operasional.</p>;
  return (
    <ol className="grid gap-3">
      {entries.map((entry) => (
        <li key={entry.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-medium text-slate-950">{entry.title}</p>
              {entry.description ? <p className="mt-1 text-sm text-slate-600">{entry.description}</p> : null}
              {entry.actorName ? <p className="mt-1 text-xs text-slate-500">Oleh {entry.actorName}</p> : null}
            </div>
            <time className="text-xs text-slate-500">{formatDateTime(entry.occurredAt)}</time>
          </div>
        </li>
      ))}
    </ol>
  );
}
