"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "#home", label: "Beranda" },
  { href: "#services", label: "Layanan" },
  { href: "#process", label: "Cara Kerja" },
  { href: "#benefits", label: "Keunggulan" },
  { href: "#about", label: "Tentang Kami" },
  { href: "#contact", label: "Kontak" },
];

export function PublicNavbar({
  businessName,
  logoPath,
  isAuthenticated,
}: {
  businessName: string;
  logoPath: string | null;
  isAuthenticated: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="landing-nav sticky top-0 z-50 border-b border-white/10 bg-[#0B1736]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Navigasi publik">
        <a href="#home" className="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]">
          {logoPath ? (
            <Image src={logoPath} alt={`Logo ${businessName}`} width={40} height={40} className="h-10 w-10 rounded-md object-contain" />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-md border border-[#C4A052]/40 bg-white/5 text-sm font-bold text-white">IL</span>
          )}
          <span className="text-sm font-semibold tracking-wide text-white">{businessName}</span>
        </a>

        <div className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-medium text-slate-200 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]">
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Link href="/dashboard" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#0B1736] shadow-sm transition hover:bg-[#F8F6F0]">
              Buka Dashboard
            </Link>
          ) : (
            <Link href="/login" className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
              Masuk
            </Link>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-white lg:hidden"
          aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </nav>
      {open ? (
        <div className="border-t border-white/10 bg-[#0B1736] px-4 py-4 lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium text-slate-100 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C4A052]">
                {item.label}
              </a>
            ))}
            <Link href={isAuthenticated ? "/dashboard" : "/login"} onClick={() => setOpen(false)} className="mt-2 rounded-md bg-white px-3 py-2 text-center text-sm font-semibold text-[#0B1736]">
              {isAuthenticated ? "Buka Dashboard" : "Masuk"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
