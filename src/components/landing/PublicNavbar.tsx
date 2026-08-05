"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { getBrandInitials } from "@/config/brand";

const navItemsMap = {
  id: [
    { href: "#home", label: "Beranda" },
    { href: "#services", label: "Layanan" },
    { href: "#process", label: "Cara Kerja" },
    { href: "#benefits", label: "Keunggulan" },
    { href: "#about", label: "Tentang Kami" },
    { href: "#contact", label: "Kontak" },
  ],
  en: [
    { href: "#home", label: "Home" },
    { href: "#services", label: "Services" },
    { href: "#process", label: "How It Works" },
    { href: "#benefits", label: "Benefits" },
    { href: "#about", label: "About Us" },
    { href: "#contact", label: "Contact" },
  ],
};

export function PublicNavbar({
  businessName,
  logoPath,
  isAuthenticated,
  locale = "id",
}: {
  businessName: string;
  logoPath: string | null;
  isAuthenticated: boolean;
  locale?: "id" | "en";
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navItems = navItemsMap[locale] || navItemsMap.id;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`landing-nav sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-white/10 bg-[#0B1736]/95 shadow-2xl shadow-black/30 backdrop-blur-2xl"
          : "border-b border-transparent bg-[#0B1736]/80 backdrop-blur-xl"
      }`}
    >
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Navigasi publik"
      >
        {/* Logo */}
        <a
          href="#home"
          className="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]"
        >
          {logoPath ? (
            <Image
              src={logoPath}
              alt={`Logo ${businessName}`}
              width={40}
              height={40}
              className="h-10 w-10 rounded-md object-contain"
            />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C4A052]/50 bg-gradient-to-br from-[#1D4ED8]/30 to-[#C4A052]/20 text-sm font-bold text-white shadow-lg shadow-blue-900/20">
              {getBrandInitials(businessName)}
            </span>
          )}
          <div>
            <span className="block text-sm font-bold tracking-wide text-white">
              {businessName}
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#C4A052]/80">
              {locale === "en" ? "Professional Laundry" : "Profesional Laundry"}
            </span>
          </div>
        </a>

        {/* Desktop nav */}
        <div className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link-animated text-sm font-medium text-slate-300 transition-colors duration-200 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4A052]"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="btn-glow rounded-xl bg-gradient-to-r from-[#1D4ED8] to-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition"
            >
              {locale === "en" ? "Open Dashboard" : "Buka Dashboard"}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {locale === "en" ? "Sign In" : "Masuk"}
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white transition hover:bg-white/10 lg:hidden"
          aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {open ? (
        <div className="border-t border-white/10 bg-[#0B1736]/98 px-4 py-4 lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C4A052]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 border-t border-white/10 pt-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/login"}
                onClick={() => setOpen(false)}
                className="block rounded-xl bg-gradient-to-r from-[#1D4ED8] to-blue-500 px-4 py-3 text-center text-sm font-semibold text-white"
              >
                {isAuthenticated
                  ? locale === "en"
                    ? "Open Dashboard"
                    : "Buka Dashboard"
                  : locale === "en"
                    ? "Sign In"
                    : "Masuk"}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
