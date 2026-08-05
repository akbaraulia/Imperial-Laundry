import { ClipboardCheck, Clock3, CreditCard, Workflow, Shield, Zap } from "lucide-react";

export function TrustStrip({ locale = "id" }: { locale?: "id" | "en" }) {
  const isEn = locale === "en";

  const rawItems = isEn
    ? [
        { icon: ClipboardCheck, label: "Standardized Care" },
        { icon: Clock3, label: "Clear Turnaround Time" },
        { icon: CreditCard, label: "Recorded Payments" },
        { icon: Workflow, label: "Transparent Progress" },
        { icon: Shield, label: "Garment Protection" },
        { icon: Zap, label: "Express Wash Available" },
      ]
    : [
        { icon: ClipboardCheck, label: "Penanganan Terstandar" },
        { icon: Clock3, label: "Estimasi Selesai Jelas" },
        { icon: CreditCard, label: "Pembayaran Tercatat" },
        { icon: Workflow, label: "Status Proses Transparan" },
        { icon: Shield, label: "Keamanan Cucian Terjaga" },
        { icon: Zap, label: "Layanan Express Tersedia" },
      ];

  const items = [...rawItems, ...rawItems];

  return (
    <section className="relative overflow-hidden border-y border-[#C4A052]/20 bg-[#0B1736] py-4">
      {/* Fade edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#0B1736] to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#0B1736] to-transparent" aria-hidden />

      <div className="flex w-max animate-marquee gap-6">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.label}-${i}`}
              className="flex shrink-0 items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-slate-200 backdrop-blur"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C4A052]/20 text-[#C4A052]">
                <Icon size={13} aria-hidden />
              </span>
              {item.label}
            </div>
          );
        })}
      </div>
    </section>
  );
}
