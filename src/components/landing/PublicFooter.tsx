import Image from "next/image";
import Link from "next/link";
import { brandConfig, getBrandInitials } from "@/config/brand";
import type { LandingProfile } from "@/lib/landing";

const footerNavMap = {
  id: [
    ["Beranda", "#home"],
    ["Layanan", "#services"],
    ["Cara Kerja", "#process"],
    ["Keunggulan", "#benefits"],
    ["Tentang Kami", "#about"],
    ["Kontak", "#contact"],
  ],
  en: [
    ["Home", "#home"],
    ["Services", "#services"],
    ["How It Works", "#process"],
    ["Benefits", "#benefits"],
    ["About Us", "#about"],
    ["Contact", "#contact"],
  ],
};

export function PublicFooter({
  profile,
  isAuthenticated,
  locale = "id",
}: {
  profile: LandingProfile;
  isAuthenticated: boolean;
  locale?: "id" | "en";
}) {
  const isEn = locale === "en";
  const footerNav = footerNavMap[locale] || footerNavMap.id;

  return (
    <footer className="relative overflow-hidden bg-[#060d1f] px-4 pt-12 pb-8 text-white sm:px-6 lg:px-8">
      {/* Top golden divider */}
      <div className="mx-auto mb-10 max-w-7xl">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#C4A052]/40 to-transparent" />
      </div>

      {/* Content grid */}
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.4fr_0.8fr_1fr]">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            {profile.logoPath ? (
              <Image
                src={profile.logoPath}
                alt={`Logo ${profile.businessName}`}
                width={44}
                height={44}
                className="h-11 w-11 rounded-xl object-contain"
              />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C4A052]/40 bg-gradient-to-br from-[#1D4ED8]/20 to-[#C4A052]/10 text-sm font-bold">
                {getBrandInitials(profile.businessName)}
              </span>
            )}
            <div>
              <p className="font-bold tracking-wide">{profile.businessName}</p>
              <p className="text-xs text-[#C4A052]/80">
                {profile.tagline || (isEn ? "Neat professional laundry" : "Laundry profesional yang rapi")}
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">{profile.address}</p>
          {profile.phone ? (
            <p className="mt-2 text-sm text-slate-400">{profile.phone}</p>
          ) : null}
        </div>

        {/* Navigation */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C4A052]">
            {isEn ? "NAVIGATION" : "NAVIGASI"}
          </p>
          <div className="mt-5 grid gap-2.5">
            {footerNav.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-sm text-slate-400 transition hover:text-white"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* Access */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C4A052]">
            {isEn ? "ACCESS" : "AKSES"}
          </p>
          <div className="mt-5 grid gap-2.5 text-sm text-slate-400">
            <Link href="/login" className="transition hover:text-white">
              {isEn ? "System Login" : "Masuk ke Sistem"}
            </Link>
            {isAuthenticated ? (
              <Link href="/dashboard" className="transition hover:text-white">
                {isEn ? "Open Dashboard" : "Buka Dashboard"}
              </Link>
            ) : null}
            {profile.email ? <span>{profile.email}</span> : null}
          </div>

          {/* Small CTA */}
          <div className="mt-6">
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-blue-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:opacity-90"
            >
              {isAuthenticated
                ? isEn
                  ? "Dashboard →"
                  : "Dashboard →"
                : isEn
                  ? "Sign In →"
                  : "Masuk →"}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/5 pt-6 text-xs text-slate-500">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <span>
            © {new Date().getFullYear()} {profile.businessName}.{" "}
            {isEn ? "All rights reserved." : "Seluruh hak cipta dilindungi."}
          </span>
          <span className="text-[#C4A052]/60">Powered by {brandConfig.productName}</span>
        </div>
      </div>
    </footer>
  );
}
