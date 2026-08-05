import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { brandConfig } from "@/config/brand";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const profile = await new BusinessProfileService().getProfile();
    const name = profile.businessName || brandConfig.productName;
    return {
      title: `${name} - ${brandConfig.productName}`,
      description: profile.tagline || brandConfig.appDescription,
    };
  } catch {
    return {
      title: brandConfig.productName,
      description: brandConfig.appDescription,
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let profile = null;
  try {
    profile = await new BusinessProfileService().getProfile();
  } catch {
    // Fallback if db is uninitialized during static build phase
  }

  const primaryColor = profile?.primaryColor || "#1D4ED8";
  const secondaryColor = profile?.secondaryColor || "#0B1736";
  const accentColor = profile?.accentColor || "#C4A052";
  const locale = profile?.locale || brandConfig.documentLanguage || "id";

  const themeStyle = {
    "--landing-blue": primaryColor,
    "--landing-navy": secondaryColor,
    "--landing-gold": accentColor,
    "--sidebar-bg": secondaryColor,
  } as React.CSSProperties;

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={themeStyle}
    >
      <body className="min-h-full bg-slate-50 text-slate-950">{children}</body>
    </html>
  );
}
