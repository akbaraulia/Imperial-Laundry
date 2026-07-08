export function StatCard({ label, value, note }: { label: string; value?: number; note?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      {typeof value === "number" ? <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p> : null}
      {note ? <p className="mt-2 text-sm font-medium text-blue-700">{note}</p> : null}
    </div>
  );
}
