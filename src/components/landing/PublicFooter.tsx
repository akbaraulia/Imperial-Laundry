import Image from "next/image";
import Link from "next/link";
import type { LandingProfile } from "@/lib/landing";

const footerNav = [
  ["Beranda", "#home"],
  ["Layanan", "#services"],
  ["Cara Kerja", "#process"],
  ["Keunggulan", "#benefits"],
  ["Tentang Kami", "#about"],
  ["Kontak", "#contact"],
];

export function PublicFooter({ profile, isAuthenticated }: { profile: LandingProfile; isAuthenticated: boolean }) {
  return (
    <footer className="bg-[#0B1736] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.2fr_0.8fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            {profile.logoPath ? <Image src={profile.logoPath} alt={`Logo ${profile.businessName}`} width={44} height={44} className="h-11 w-11 rounded-md object-contain" /> : <span className="flex h-11 w-11 items-center justify-center rounded-md border border-[#C4A052]/40 text-sm font-bold">IL</span>}
            <div>
              <p className="font-bold">{profile.businessName}</p>
              <p className="text-sm text-slate-300">{profile.tagline || "Laundry profesional yang rapi dan terpercaya"}</p>
            </div>
          </div>
          <p className="mt-6 max-w-md text-sm leading-6 text-slate-300">{profile.address}</p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#C4A052]">Navigasi</p>
          <div className="mt-4 grid gap-2">
            {footerNav.map(([label, href]) => <a key={href} href={href} className="text-sm text-slate-300 hover:text-white">{label}</a>)}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#C4A052]">Akses</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-300">
            <Link href="/login" className="hover:text-white">Masuk</Link>
            {isAuthenticated ? <Link href="/dashboard" className="hover:text-white">Buka Dashboard</Link> : null}
            {profile.phone ? <span>{profile.phone}</span> : null}
            {profile.email ? <span>{profile.email}</span> : null}
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-sm text-slate-400">
        © {new Date().getFullYear()} {profile.businessName}. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
