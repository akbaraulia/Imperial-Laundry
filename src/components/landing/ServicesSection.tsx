import { Clock, Package, Shirt, Zap } from "lucide-react";
import type { LandingService } from "@/lib/landing";
import { getFallbackServiceDescription, getServiceMetaText, getServicePriceText } from "@/lib/landing";
import { serviceTypeLabel } from "@/lib/labels";

function ServiceIcon({ service }: { service: LandingService }) {
  const Icon = service.serviceType === "EXPRESS" ? Zap : service.unit === "PIECE" ? Package : Shirt;
  return <Icon size={22} aria-hidden />;
}

export function ServicesSection({ services }: { services: LandingService[] }) {
  return (
    <section id="services" className="bg-[#F8F6F0] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C4A052]">Layanan</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1736] sm:text-4xl">Layanan untuk Setiap Kebutuhan</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Pilih layanan sesuai kebutuhan pakaian, waktu pengerjaan, dan jenis item yang ingin dirawat.
          </p>
        </div>
        {services.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article key={service.id} className="group flex min-h-72 flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0B1736] text-white ring-4 ring-[#F8F6F0]">
                    <ServiceIcon service={service} />
                  </span>
                  <span className="rounded-full border border-[#C4A052]/30 bg-[#C4A052]/10 px-3 py-1 text-xs font-semibold text-[#7A6227]">
                    {serviceTypeLabel(service.serviceType)}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#0B1736]">{service.name}</h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{service.description || getFallbackServiceDescription(service)}</p>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-base font-bold text-[#1D4ED8]">{getServicePriceText(service)}</p>
                  <p className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Clock size={14} aria-hidden /> {getServiceMetaText(service)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Layanan aktif belum tersedia untuk ditampilkan. Silakan hubungi kami untuk informasi layanan terbaru.
          </div>
        )}
      </div>
    </section>
  );
}
