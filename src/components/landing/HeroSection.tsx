import Image from "next/image";
import { ArrowRight, CheckCircle2, Clock, CreditCard, Shirt, Sparkles, Star, Zap } from "lucide-react";
import { getBrandInitials } from "@/config/brand";
import type { LandingProfile } from "@/lib/landing";

/* ── Inline SVG Doodles ────────────────────────────────────── */
function BubbleDoodle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      style={style}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="40" cy="40" r="36" stroke="rgba(196,160,82,0.4)" strokeWidth="2" strokeDasharray="6 4" />
      <circle cx="40" cy="40" r="24" stroke="rgba(29,78,216,0.3)" strokeWidth="1.5" />
      <circle cx="40" cy="40" r="10" fill="rgba(196,160,82,0.15)" />
    </svg>
  );
}

function SparkDoodle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      style={style}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path d="M20 4 L22 18 L36 20 L22 22 L20 36 L18 22 L4 20 L18 18 Z" fill="rgba(196,160,82,0.5)" />
    </svg>
  );
}

function WaveDoodle({ className }: { className?: string }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      viewBox="0 0 120 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M0 15 C20 5, 40 25, 60 15 C80 5, 100 25, 120 15"
        stroke="rgba(29,78,216,0.35)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M0 20 C20 10, 40 30, 60 20 C80 10, 100 30, 120 20"
        stroke="rgba(196,160,82,0.25)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DotGridDoodle({ className }: { className?: string }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      {[0, 20, 40, 60, 80].map((x) =>
        [0, 20, 40, 60, 80].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="rgba(255,255,255,0.15)" />
        ))
      )}
    </svg>
  );
}

function ShirtDoodle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={`doodle-svg ${className}`}
      style={style}
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M10 10 L20 5 C22 12 38 12 40 5 L50 10 L54 22 L44 20 L44 54 L16 54 L16 20 L6 22 Z"
        stroke="rgba(196,160,82,0.45)"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="rgba(196,160,82,0.06)"
      />
    </svg>
  );
}

export function HeroSection({
  profile,
  contactHref,
  locale = "id",
}: {
  profile: LandingProfile;
  contactHref: string | null;
  locale?: "id" | "en";
}) {
  const isEn = locale === "en";

  return (
    <section id="home" className="relative overflow-hidden bg-[#0B1736] text-white">
      {/* Background layers */}
      <div className="absolute inset-0 landing-hero-sheen" aria-hidden />

      {/* Animated orb blobs */}
      <div className="orb orb-1" aria-hidden />
      <div className="orb orb-2" aria-hidden />
      <div className="orb orb-3" aria-hidden />

      {/* Dot grid pattern */}
      <div className="absolute inset-0 opacity-30" aria-hidden>
        <DotGridDoodle className="absolute left-12 top-20 h-20 w-20" />
        <DotGridDoodle className="absolute right-24 bottom-24 h-20 w-20" />
        <DotGridDoodle className="absolute left-1/2 top-40 h-16 w-16 -translate-x-1/2" />
      </div>

      {/* Floating doodle elements */}
      <BubbleDoodle className="absolute right-8 top-16 h-24 w-24 animate-float opacity-60" />
      <BubbleDoodle className="absolute bottom-20 left-8 h-16 w-16 animate-float-slow opacity-40" style={{ animationDelay: "2s" } as React.CSSProperties} />
      <SparkDoodle className="absolute left-1/4 top-12 h-8 w-8 animate-bounce-subtle opacity-70" />
      <SparkDoodle className="absolute right-1/3 bottom-16 h-6 w-6 animate-bounce-subtle opacity-50" style={{ animationDelay: "1.5s" } as React.CSSProperties} />
      <ShirtDoodle className="absolute bottom-12 right-12 h-14 w-14 animate-float opacity-30" style={{ animationDelay: "3s" } as React.CSSProperties} />
      <WaveDoodle className="absolute bottom-0 left-0 h-8 w-32 opacity-50" />

      {/* Main content grid */}
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        {/* Left — copy */}
        <div className="relative z-10 max-w-3xl landing-fade-up">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C4A052]/30 bg-[#C4A052]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C4A052]">
            <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#C4A052]" />
            {profile.businessName}
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {isEn ? "Professional Garment Care," : "Perawatan Pakaian "}{" "}
            <span className="gradient-text-gold">{isEn ? "Hassle-Free." : "Profesional,"}</span>
            <br />
            {isEn ? "Clean & On Time." : "Tanpa Ribet."}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            {isEn
              ? "From daily wear to delicate garments, every order is handled with strict quality standards, transparent rates, and dependable turnarounds."
              : "Dari pakaian harian hingga item khusus, setiap pesanan diproses dengan standar yang jelas, harga transparan, dan hasil yang dapat diandalkan."}
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#services"
              className="btn-glow inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-blue-500 px-7 text-sm font-semibold text-white shadow-xl shadow-blue-900/40"
            >
              {isEn ? "Explore Services" : "Lihat Layanan"}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
            {contactHref ? (
              <a
                href={contactHref}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 px-7 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]"
              >
                {isEn ? "Contact Us" : "Hubungi Kami"}
              </a>
            ) : null}
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: isEn ? "Transparent Pricing" : "Harga Transparan", icon: CheckCircle2 },
              { label: isEn ? "Tracked Process" : "Proses Terpantau", icon: CheckCircle2 },
              { label: isEn ? "Regular & Express" : "Regular & Express", icon: Zap },
              { label: isEn ? "Flexible Payment" : "Bayar Fleksibel", icon: Star },
            ].map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3 py-2.5 text-sm text-slate-100 backdrop-blur transition hover:bg-white/10"
              >
                <Icon size={15} className="shrink-0 text-emerald-400" aria-hidden />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Right — mock card */}
        <div className="relative z-10 landing-fade-up-delay">
          {/* Outer glow wrapper */}
          <div className="relative">
            {/* Glow ring */}
            <div
              className="absolute -inset-4 rounded-3xl opacity-30 blur-2xl"
              style={{ background: "radial-gradient(ellipse, rgba(29,78,216,0.5), rgba(196,160,82,0.2), transparent)" }}
              aria-hidden
            />

            {/* Glass card */}
            <div className="glass animate-float-slow relative rounded-2xl p-4 shadow-2xl shadow-black/40">
              {/* Inner white card */}
              <div className="rounded-xl bg-gradient-to-b from-[#F8F6F0] to-white p-5 text-[#0B1736]">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {profile.logoPath ? (
                      <Image
                        src={profile.logoPath}
                        alt={`Logo ${profile.businessName}`}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-xl object-contain shadow-sm"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1736] to-[#1D4ED8] text-sm font-bold text-white shadow-lg">
                        {getBrandInitials(profile.businessName)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold">{profile.businessName}</p>
                      <p className="text-xs text-slate-500">{profile.tagline || (isEn ? "Clean, neat, on time" : "Bersih, rapi, tepat waktu")}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {isEn ? "Operational" : "Siap Operasi"}
                  </span>
                </div>

                {/* Stats row */}
                <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-3">
                  {[
                    { label: isEn ? "Service" : "Layanan", value: "Regular" },
                    { label: isEn ? "Estimate" : "Estimasi", value: isEn ? "Clear" : "Jelas" },
                    { label: "Status", value: isEn ? "Active" : "Aktif" },
                  ].map((s) => (
                    <div key={s.label} className="px-4 text-center">
                      <p className="text-xs text-slate-500">{s.label}</p>
                      <p className="mt-0.5 text-sm font-bold text-[#0B1736]">{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Service items */}
                <div className="mt-4 grid gap-2">
                  {[
                    { icon: Shirt, label: isEn ? "Wash & Iron" : "Cuci Setrika", value: isEn ? "Kilogram" : "Kiloan" },
                    { icon: Clock, label: isEn ? "Estimated Time" : "Estimasi Selesai", value: isEn ? "48 hours" : "48 jam" },
                    { icon: CreditCard, label: isEn ? "Payment" : "Pembayaran", value: isEn ? "Recorded" : "Tercatat" },
                    { icon: Sparkles, label: isEn ? "Quality" : "Hasil", value: isEn ? "Neat & Clean" : "Rapi & Bersih" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-sm transition hover:border-blue-100 hover:shadow-md"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 text-[#1D4ED8]">
                            <Icon size={17} aria-hidden />
                          </span>
                          <span className="text-sm font-medium text-slate-700">{item.label}</span>
                        </div>
                        <span className="text-sm font-bold text-[#0B1736]">{item.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="glass absolute -right-4 -top-4 flex items-center gap-2 rounded-2xl px-4 py-2.5 shadow-xl">
              <Star size={14} className="text-[#C4A052]" fill="#C4A052" aria-hidden />
              <span className="text-xs font-semibold text-white">{isEn ? "Trusted" : "Terpercaya"}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
