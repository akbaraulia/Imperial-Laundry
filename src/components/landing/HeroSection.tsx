import Image from "next/image";
import { ArrowRight, CheckCircle2, Clock, CreditCard, Shirt, Sparkles } from "lucide-react";
import type { LandingProfile } from "@/lib/landing";

export function HeroSection({
  profile,
  contactHref,
}: {
  profile: LandingProfile;
  contactHref: string | null;
}) {
  return (
    <section id="home" className="relative overflow-hidden bg-[#0B1736] text-white">
      <div className="absolute inset-0 landing-hero-sheen" aria-hidden />
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div className="relative z-10 max-w-3xl landing-fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">Imperial Modern Laundry</p>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Perawatan Pakaian Profesional, Tanpa Ribet.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
            Dari pakaian harian hingga item khusus, setiap pesanan diproses dengan standar yang jelas, harga transparan, dan hasil yang dapat diandalkan.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#services" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-6 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]">
              Lihat Layanan <ArrowRight size={17} aria-hidden />
            </a>
            {contactHref ? (
              <a href={contactHref} className="inline-flex h-12 items-center justify-center rounded-md border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]">
                Hubungi Kami
              </a>
            ) : null}
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {["Harga Transparan", "Proses Terpantau", "Regular & Express", "Pembayaran Fleksibel"].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100">
                <CheckCircle2 size={16} className="text-emerald-300" aria-hidden />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 landing-fade-up-delay">
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-2xl shadow-black/30 backdrop-blur">
            <div className="rounded-xl bg-[#F8F6F0] p-5 text-[#0B1736]">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {profile.logoPath ? (
                    <Image src={profile.logoPath} alt={`Logo ${profile.businessName}`} width={48} height={48} className="h-12 w-12 rounded-lg object-contain" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0B1736] text-sm font-bold text-white">IL</div>
                  )}
                  <div>
                    <p className="text-sm font-bold">{profile.businessName}</p>
                    <p className="text-xs text-slate-500">{profile.tagline || "Bersih, rapi, tepat waktu"}</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Siap Operasi</span>
              </div>

              <div className="mt-6 grid gap-3">
                {[
                  { icon: Shirt, label: "Cuci Setrika", value: "Regular" },
                  { icon: Clock, label: "Estimasi", value: "Jelas" },
                  { icon: CreditCard, label: "Pembayaran", value: "Tercatat" },
                  { icon: Sparkles, label: "Hasil", value: "Rapi" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-[#1D4ED8]"><Icon size={18} aria-hidden /></span>
                        <span className="text-sm font-medium text-slate-700">{item.label}</span>
                      </div>
                      <span className="text-sm font-bold text-[#0B1736]">{item.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
