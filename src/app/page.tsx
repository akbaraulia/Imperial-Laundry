import type { Metadata } from "next";
import { brandConfig } from "@/config/brand";
import { demoConfig } from "@/config/demo";
import { AboutSection } from "@/components/landing/AboutSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { ContactSection } from "@/components/landing/ContactSection";
import { FeatureSpotlight } from "@/components/landing/FeatureSpotlight";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProcessSection } from "@/components/landing/ProcessSection";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { PublicNavbar } from "@/components/landing/PublicNavbar";
import { ServicesSection } from "@/components/landing/ServicesSection";
import { TrustStrip } from "@/components/landing/TrustStrip";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createPhoneUrl, createWhatsAppUrl, type LandingProfile, type LandingService } from "@/lib/landing";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: brandConfig.landingTitle,
  description: brandConfig.seoDescription,
  applicationName: brandConfig.productName,
  keywords: [...brandConfig.seoKeywords],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: brandConfig.landingTitle,
    description: brandConfig.seoDescription,
    type: "website",
    locale: brandConfig.openGraphLocale,
  },
};

const fallbackProfile: LandingProfile = {
  businessName: demoConfig.businessName,
  tagline: demoConfig.tagline,
  address: demoConfig.address,
  phone: demoConfig.phone,
  email: demoConfig.email,
  website: null,
  logoPath: null,
};

async function getLandingData() {
  try {
    const [profile, services] = await Promise.all([
      prisma.businessProfile.findFirst({ orderBy: { id: "asc" } }),
      prisma.laundryService.findMany({
        where: { isActive: true },
        orderBy: [{ serviceType: "asc" }, { name: "asc" }],
        take: 6,
      }),
    ]);

    const locale = (profile?.locale as "id" | "en") || "id";
    const currency = (profile?.currency as "IDR" | "USD") || "IDR";

    return {
      locale,
      currency,
      profile: profile
        ? {
            businessName: profile.businessName || fallbackProfile.businessName,
            tagline: profile.tagline,
            address: profile.address || fallbackProfile.address,
            phone: profile.phone || "",
            email: profile.email,
            website: profile.website,
            logoPath: profile.logoPath,
          }
        : fallbackProfile,
      services: services satisfies LandingService[],
    };
  } catch {
    return { locale: "id" as const, currency: "IDR" as const, profile: fallbackProfile, services: [] as LandingService[] };
  }
}

function buildLocalBusinessJsonLd(profile: LandingProfile) {
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: profile.businessName,
    address: profile.address,
  };

  if (profile.phone) jsonLd.telephone = profile.phone;
  if (profile.email) jsonLd.email = profile.email;
  if (profile.website) jsonLd.url = profile.website;

  return jsonLd;
}

export default async function LandingPage() {
  const [{ locale, currency, profile, services }, user] = await Promise.all([getLandingData(), getCurrentUser()]);
  const phoneHref = createPhoneUrl(profile.phone);
  const whatsAppHref = createWhatsAppUrl(profile.phone, `Halo ${profile.businessName}, saya ingin bertanya tentang layanan laundry.`);
  const contactHref = whatsAppHref || phoneHref || (profile.email ? `mailto:${profile.email}` : null);

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildLocalBusinessJsonLd(profile)) }}
      />
      <div className="min-h-screen bg-white">
        <PublicNavbar businessName={profile.businessName} logoPath={profile.logoPath} isAuthenticated={Boolean(user)} locale={locale} />
        <main>
          <HeroSection profile={profile} contactHref={contactHref} locale={locale} />
          <TrustStrip locale={locale} />
          <ServicesSection services={services} locale={locale} currency={currency} />
          <ProcessSection locale={locale} />
          <BenefitsSection businessName={profile.businessName} locale={locale} />
          <FeatureSpotlight businessName={profile.businessName} locale={locale} />
          <AboutSection profile={profile} locale={locale} />
          <ContactSection profile={profile} contactHref={contactHref} phoneHref={phoneHref} locale={locale} />
        </main>
        <PublicFooter profile={profile} isAuthenticated={Boolean(user)} locale={locale} />
      </div>
    </>
  );
}
