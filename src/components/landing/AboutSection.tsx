import { Mail, MapPin, Phone, Globe, Sparkles } from "lucide-react";
import type { LandingProfile } from "@/lib/landing";

/* ── Laundry SVG illustration doodle ──────────────────────── */
function LaundryIllustration() {
  return (
    <svg
      viewBox="0 0 220 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="doodle-svg h-full w-full"
      aria-hidden
    >
      {/* Washing machine body */}
      <rect x="40" y="60" width="140" height="120" rx="12" fill="rgba(11,23,54,0.06)" stroke="rgba(11,23,54,0.15)" strokeWidth="2" />
      {/* Machine door circle */}
      <circle cx="110" cy="128" r="38" stroke="rgba(29,78,216,0.3)" strokeWidth="2.5" />
      <circle cx="110" cy="128" r="26" stroke="rgba(29,78,216,0.2)" strokeWidth="1.5" strokeDasharray="5 3" className="animate-spin-slow" />
      <circle cx="110" cy="128" r="10" fill="rgba(29,78,216,0.12)" />
      {/* Control panel */}
      <rect x="55" y="72" width="110" height="20" rx="6" fill="rgba(11,23,54,0.05)" stroke="rgba(11,23,54,0.1)" strokeWidth="1" />
      <circle cx="75" cy="82" r="5" fill="rgba(196,160,82,0.6)" />
      <circle cx="95" cy="82" r="5" fill="rgba(29,78,216,0.5)" />
      <circle cx="115" cy="82" r="5" fill="rgba(16,185,129,0.5)" />
      <rect x="128" y="77" width="28" height="10" rx="3" fill="rgba(11,23,54,0.08)" stroke="rgba(11,23,54,0.15)" strokeWidth="1" />
      {/* Bubbles floating */}
      <circle cx="60" cy="40" r="8" stroke="rgba(29,78,216,0.35)" strokeWidth="1.5" className="animate-float" />
      <circle cx="80" cy="20" r="5" stroke="rgba(196,160,82,0.45)" strokeWidth="1.5" className="animate-float-slow" />
      <circle cx="160" cy="30" r="6" stroke="rgba(29,78,216,0.3)" strokeWidth="1.5" className="animate-float" style={{ animationDelay: "1s" }} />
      <circle cx="175" cy="50" r="4" stroke="rgba(196,160,82,0.4)" strokeWidth="1.5" />
      {/* Sparkles */}
      <path d="M30 110 L32 118 L40 120 L32 122 L30 130 L28 122 L20 120 L28 118 Z" fill="rgba(196,160,82,0.4)" className="animate-bounce-subtle" />
      <path d="M185 90 L186.5 96 L192 97.5 L186.5 99 L185 105 L183.5 99 L178 97.5 L183.5 96 Z" fill="rgba(29,78,216,0.4)" className="animate-bounce-subtle" style={{ animationDelay: "0.8s" }} />
      {/* Shirt doodle */}
      <path
        d="M145 155 L152 151 C153 155 162 155 163 151 L170 155 L172 162 L167 161 L167 177 L148 177 L148 161 L143 162 Z"
        stroke="rgba(196,160,82,0.5)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="rgba(196,160,82,0.05)"
        className="animate-float"
        style={{ animationDelay: "2s" }}
      />
    </svg>
  );
}

const contactIconColors: Record<string, string> = {
  MapPin: "bg-blue-50 text-[#1D4ED8]",
  Phone: "bg-emerald-50 text-emerald-600",
  Mail: "bg-amber-50 text-amber-600",
  Globe: "bg-violet-50 text-violet-600",
};

export function AboutSection({
  profile,
  locale = "id",
}: {
  profile: LandingProfile;
  locale?: "id" | "en";
}) {
  const isEn = locale === "en";
  const contacts = [
    { icon: MapPin, label: profile.address, iconName: "MapPin" },
    { icon: Phone, label: profile.phone, iconName: "Phone" },
    { icon: Mail, label: profile.email, iconName: "Mail" },
    { icon: Globe, label: profile.website, iconName: "Globe" },
  ].filter((item) => item.label);

  return (
    <section id="about" className="relative overflow-hidden bg-white px-4 py-24 sm:px-6 lg:px-8">
      {/* Subtle background */}
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-64 w-64 rounded-full opacity-10 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(196,160,82,0.6), transparent)" }}
        aria-hidden
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left — Illustration */}
        <div className="relative hidden lg:block">
          <div className="flex h-80 w-full items-center justify-center rounded-3xl bg-gradient-to-br from-[#F8F6F0] to-blue-50 p-8">
            <LaundryIllustration />
          </div>
          {/* Floating badge */}
          <div className="absolute -bottom-4 -right-4 flex items-center gap-2 rounded-2xl border border-[#C4A052]/30 bg-white px-4 py-3 shadow-xl">
            <Sparkles size={15} className="text-[#C4A052]" fill="#C4A052" aria-hidden />
            <div>
              <p className="text-xs font-bold text-[#0B1736]">{isEn ? "Trusted" : "Terpercaya"}</p>
              <p className="text-[10px] text-slate-500">{isEn ? "Professional Laundry" : "Laundry Profesional"}</p>
            </div>
          </div>
        </div>

        {/* Right — copy + contacts */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">
            {isEn ? "ABOUT US" : "TENTANG KAMI"}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1736] sm:text-4xl">
            {profile.businessName}
          </h2>
          {profile.tagline ? (
            <p className="mt-3 text-lg font-semibold gradient-text">{profile.tagline}</p>
          ) : null}
          <p className="mt-5 text-base leading-8 text-slate-600">
            {isEn
              ? `${profile.businessName} provides premium, reliable, and clean laundry solutions for everyday and special garments. We prioritize process consistency, transparent service rates, and clear communication as key pillars of our customer experience.`
              : `${profile.businessName} hadir untuk pelanggan yang membutuhkan layanan laundry yang bersih, rapi, dan dapat diandalkan. Kami menempatkan standar proses, transparansi layanan, dan komunikasi yang jelas sebagai bagian penting dari pengalaman pelanggan.`}
          </p>

          <div className="mt-8 grid gap-3">
            {contacts.map((item) => {
              const Icon = item.icon;
              const colorClass = contactIconColors[item.iconName] ?? "bg-slate-50 text-slate-600";
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-[#F8F6F0] p-4 shadow-sm transition hover:border-blue-100 hover:shadow-md"
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colorClass}`}>
                    <Icon size={17} aria-hidden />
                  </span>
                  <span className="break-words pt-1.5 text-sm text-slate-700">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
