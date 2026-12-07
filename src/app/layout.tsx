import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Inter, Sora } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AccessibilityMenu from "@/components/layout/AccessibilityMenu";
import { services } from "@/lib/services";
import { productCategoriesFor, servicesFor } from "@/lib/localized";
import { siteConfig } from "@/lib/site";
import { dirOf } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { layoutDict } from "@/i18n/dict/layout";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
// Arabic (and matching Latin) face used when the site is in Arabic. Only downloaded when a page needs Arabic glyphs.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = layoutDict[locale];
  const description = t.metaDescription ?? siteConfig.description;
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t.metaTitle, template: "%s | Saudi K-KEM" },
    description,
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: t.metaOgTitle,
      description,
      url: siteConfig.url,
      locale: locale === "ar" ? "ar_SA" : "en_SA",
    },
    alternates: { canonical: "/" },
  };
}

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  email: siteConfig.email,
  telephone: siteConfig.phoneIntl,
  logo: `${siteConfig.url}/logo.png`,
  areaServed: { "@type": "Country", name: "Saudi Arabia" },
  address: {
    "@type": "PostalAddress",
    addressLocality: siteConfig.locality,
    addressRegion: siteConfig.region,
    addressCountry: siteConfig.country,
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Industrial services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, url: `${siteConfig.url}/services/${s.slug}` },
    })),
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = layoutDict[locale];
  const navServices = servicesFor(locale).map((x) => ({ slug: x.slug, icon: x.icon, shortName: x.shortName, tagline: x.tagline }));
  const navCategories = productCategoriesFor(locale).map((c) => ({ slug: c.slug, title: c.title, shortDescription: c.shortDescription }));
  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${inter.variable} ${sora.variable} ${plexArabic.variable}`}
      suppressHydrationWarning
    >
      <body>
        <LocaleProvider locale={locale}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-3 focus:py-2"
          >
            {t.skip}
          </a>
          <Navbar services={navServices} categories={navCategories} />
          <main id="main">{children}</main>
          <Footer />
          <AccessibilityMenu />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
        </LocaleProvider>
      </body>
    </html>
  );
}
