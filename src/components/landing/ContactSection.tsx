import { ArrowRight, Mail, Phone, MessageCircle } from "lucide-react";
import type { LandingProfile } from "@/lib/landing";

export function ContactSection({
  profile,
  contactHref,
  phoneHref,
  locale = "id",
}: {
  profile: LandingProfile;
  contactHref: string | null;
  phoneHref: string | null;
  locale?: "id" | "en";
}) {
  const isEn = locale === "en";

  return (
    <section id="contact" className="relative overflow-hidden bg-[#0B1736] px-4 py-24 sm:px-6 lg:px-8">
      {/* Radial glow bg */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-full w-full -translate-x-1/2 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(29,78,216,0.5), transparent 70%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(196,160,82,0.5), transparent)" }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-5xl">
        {/* Glass CTA card */}
        <div className="glass rounded-3xl p-8 shadow-2xl shadow-black/30 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C4A052]">
                {isEn ? "CONTACT" : "KONTAK"}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {isEn ? "Fresh Clothes." : "Pakaian Bersih."}{" "}
                <span className="gradient-text-gold">
                  {isEn ? "Your Time Remains Yours." : "Waktu Tetap Milik Anda."}
                </span>
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-300">
                {isEn
                  ? `Contact ${profile.businessName} for service details, turnaround estimates, and custom laundry requests.`
                  : `Hubungi ${profile.businessName} untuk informasi layanan, estimasi pengerjaan, dan kebutuhan laundry Anda.`}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              {contactHref ? (
                <a
                  href={contactHref}
                  className="btn-glow inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 text-sm font-semibold text-white shadow-xl shadow-emerald-900/30"
                >
                  <MessageCircle size={16} aria-hidden />
                  {isEn ? "Contact Now" : "Hubungi Sekarang"}
                  <ArrowRight size={15} aria-hidden />
                </a>
              ) : null}
              <a
                href="#services"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {isEn ? "View Services" : "Lihat Layanan"}
              </a>
            </div>
          </div>

          {/* Contact detail pills */}
          <div className="mt-8 flex flex-wrap gap-3">
            {phoneHref ? (
              <a
                href={phoneHref}
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-sm font-medium text-slate-200 backdrop-blur transition hover:bg-white/15 hover:text-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Phone size={14} aria-hidden />
                </span>
                {profile.phone}
              </a>
            ) : null}
            {profile.email ? (
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-sm font-medium text-slate-200 backdrop-blur transition hover:bg-white/15 hover:text-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
                  <Mail size={14} aria-hidden />
                </span>
                {profile.email}
              </a>
            ) : null}
            {profile.website ? (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-sm font-medium text-slate-200 backdrop-blur transition hover:bg-white/15 hover:text-white"
              >
                Website
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
