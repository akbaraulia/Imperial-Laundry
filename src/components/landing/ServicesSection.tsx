import { Clock, Package, Shirt, Zap, ArrowRight } from "lucide-react";
import type { LandingService } from "@/lib/landing";
import { getFallbackServiceDescription, getServiceMetaText, getServicePriceText } from "@/lib/landing";
import { serviceTypeLabel } from "@/lib/labels";

function ServiceIcon({ service }: { service: LandingService }) {
  const Icon = service.serviceType === "EXPRESS" ? Zap : service.unit === "PIECE" ? Package : Shirt;
  return <Icon size={22} aria-hidden />;
}

const cardColors = [
  { from: "from-blue-600", to: "to-indigo-700", glow: "shadow-blue-200/60" },
  { from: "from-[#0B1736]", to: "to-[#1a2f5a]", glow: "shadow-slate-300/40" },
  { from: "from-amber-500", to: "to-orange-600", glow: "shadow-amber-200/60" },
  { from: "from-emerald-600", to: "to-teal-700", glow: "shadow-emerald-200/60" },
  { from: "from-violet-600", to: "to-purple-700", glow: "shadow-violet-200/60" },
  { from: "from-rose-500", to: "to-pink-700", glow: "shadow-rose-200/60" },
];

export function ServicesSection({
  services,
  locale = "id",
  currency = "IDR",
}: {
  services: LandingService[];
  locale?: "id" | "en";
  currency?: "IDR" | "USD";
}) {
  const isEn = locale === "en";

  return (
    <section id="services" className="relative bg-[#F8F6F0] px-4 py-24 sm:px-6 lg:px-8">
      {/* Background accent */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(29,78,216,0.3), transparent)" }}
        aria-hidden
      />

      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">
            {isEn ? "SERVICES" : "LAYANAN"}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1736] sm:text-4xl">
            {isEn ? "Services for " : "Layanan untuk "}
            <span className="gradient-text">{isEn ? "Every Need" : "Setiap Kebutuhan"}</span>
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            {isEn
              ? "Choose tailored services according to your clothing needs, turnaround time, and item care requirements."
              : "Pilih layanan sesuai kebutuhan pakaian, waktu pengerjaan, dan jenis item yang ingin dirawat."}
          </p>
        </div>

        {services.length ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service, index) => {
              const color = cardColors[index % cardColors.length];
              return (
                <article
                  key={service.id}
                  className={`card-tilt group flex min-h-72 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xl ${color.glow}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br ${color.from} ${color.to} p-3 text-white shadow-lg`}
                    >
                      <ServiceIcon service={service} />
                    </span>
                    <span className="rounded-full border border-[#C4A052]/30 bg-gradient-to-r from-[#C4A052]/10 to-amber-50 px-3 py-1 text-xs font-semibold text-[#7A6227]">
                      {serviceTypeLabel(service.serviceType, locale)}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#0B1736] group-hover:text-[#1D4ED8] transition-colors">
                    {service.name}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                    {service.description || getFallbackServiceDescription(service, locale)}
                  </p>

                  <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-base font-bold text-[#1D4ED8]">
                        {getServicePriceText(service, locale, currency)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Clock size={12} aria-hidden /> {getServiceMetaText(service, locale)}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-[#1D4ED8]/10 group-hover:text-[#1D4ED8]">
                      <ArrowRight size={14} aria-hidden />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Shirt size={40} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">
              {isEn
                ? "No active services available at the moment. Please contact us for details."
                : "Layanan aktif belum tersedia. Silakan hubungi kami untuk informasi layanan terbaru."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
