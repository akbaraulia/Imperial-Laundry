import { ArrowRight, Mail, Phone } from "lucide-react";
import type { LandingProfile } from "@/lib/landing";

export function ContactSection({
  profile,
  contactHref,
  phoneHref,
}: {
  profile: LandingProfile;
  contactHref: string | null;
  phoneHref: string | null;
}) {
  return (
    <section id="contact" className="bg-[#F8F6F0] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10 lg:p-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C4A052]">Kontak</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1736] sm:text-4xl">Pakaian Bersih. Waktu Tetap Milik Anda.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Hubungi {profile.businessName} untuk informasi layanan, estimasi pengerjaan, dan kebutuhan laundry Anda.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            {contactHref ? (
              <a href={contactHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-6 text-sm font-semibold text-white transition hover:bg-blue-700">
                Hubungi Sekarang <ArrowRight size={16} aria-hidden />
              </a>
            ) : null}
            <a href="#services" className="inline-flex h-12 items-center justify-center rounded-md border border-slate-300 px-6 text-sm font-semibold text-[#0B1736] transition hover:bg-slate-50">
              Lihat Layanan
            </a>
          </div>
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {phoneHref ? <a href={phoneHref} className="flex items-center gap-3 rounded-lg bg-slate-50 p-4 text-sm font-medium text-slate-700"><Phone size={17} aria-hidden />{profile.phone}</a> : null}
          {profile.email ? <a href={`mailto:${profile.email}`} className="flex items-center gap-3 rounded-lg bg-slate-50 p-4 text-sm font-medium text-slate-700"><Mail size={17} aria-hidden />{profile.email}</a> : null}
          {profile.website ? <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg bg-slate-50 p-4 text-sm font-medium text-slate-700">Website</a> : null}
        </div>
      </div>
    </section>
  );
}
