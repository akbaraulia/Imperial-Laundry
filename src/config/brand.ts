export type BrandConfig = Readonly<{
  productName: string;
  productInitials: string;
  demoBusinessName: string;
  demoLoginEmail: string;
  documentLanguage: string;
  openGraphLocale: string;
  appDescription: string;
  landingTitle: string;
  seoDescription: string;
  seoKeywords: readonly string[];
}>;

function valueOrDefault(value: string | undefined, fallback: string) {
  const normalized = value?.trim();
  return normalized || fallback;
}

const productName = valueOrDefault(process.env.NEXT_PUBLIC_PRODUCT_NAME, "LaundryFlow");
const demoBusinessName = valueOrDefault(process.env.NEXT_PUBLIC_DEMO_BUSINESS_NAME, "Demo Laundry");
const seoDescription = valueOrDefault(
  process.env.NEXT_PUBLIC_SEO_DESCRIPTION,
  "Layanan laundry regular dan express dengan harga transparan, proses terstruktur, dan hasil yang dapat diandalkan.",
);

export const brandConfig: BrandConfig = Object.freeze({
  productName,
  productInitials: valueOrDefault(process.env.NEXT_PUBLIC_BRAND_INITIALS, "LF").slice(0, 4).toUpperCase(),
  demoBusinessName,
  demoLoginEmail: valueOrDefault(process.env.NEXT_PUBLIC_DEMO_LOGIN_EMAIL, "owner@laundryflow.local"),
  documentLanguage: valueOrDefault(process.env.NEXT_PUBLIC_APP_LOCALE, "id"),
  openGraphLocale: valueOrDefault(process.env.NEXT_PUBLIC_OPEN_GRAPH_LOCALE, "id_ID"),
  appDescription: valueOrDefault(
    process.env.NEXT_PUBLIC_APP_DESCRIPTION,
    "Sistem operasional internal bisnis laundry",
  ),
  landingTitle: valueOrDefault(
    process.env.NEXT_PUBLIC_SEO_TITLE,
    `${demoBusinessName} - Laundry Profesional, Bersih dan Tepat Waktu`,
  ),
  seoDescription,
  seoKeywords: valueOrDefault(
    process.env.NEXT_PUBLIC_SEO_KEYWORDS,
    `laundry profesional,laundry regular,laundry express,cuci setrika,${demoBusinessName}`,
  )
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean),
});

export function getBrandInitials(name: string | null | undefined, fallback = brandConfig.productInitials) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return initials || fallback;
}
