import { ClipboardCheck, Clock3, CreditCard, Workflow } from "lucide-react";

const items = [
  { icon: ClipboardCheck, label: "Penanganan Terstandar" },
  { icon: Clock3, label: "Estimasi Selesai Jelas" },
  { icon: CreditCard, label: "Pembayaran Tercatat" },
  { icon: Workflow, label: "Status Proses Transparan" },
];

export function TrustStrip() {
  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F8F6F0] text-[#C4A052]"><Icon size={18} aria-hidden /></span>
              {item.label}
            </div>
          );
        })}
      </div>
    </section>
  );
}
