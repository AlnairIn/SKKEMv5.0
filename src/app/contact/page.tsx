import type { Metadata } from "next";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import SaudiMap from "@/components/contact/SaudiMap";
import InquiryForm from "@/components/forms/InquiryForm";
import { getPipingCategory } from "@/lib/piping-products";
import { getProductCategory } from "@/lib/products";
import { getService } from "@/lib/services";
import { siteConfig } from "@/lib/site";
import { pipingProductsFor, productCategoriesFor, servicesFor } from "@/lib/localized";
import { getLocale } from "@/i18n/server";
import { contact } from "@/i18n/dict/contact";

export async function generateMetadata(): Promise<Metadata> {
  const t = contact[await getLocale()];
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/contact" } };
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; service?: string; product?: string }>;
}) {
  const { type, service, product } = await searchParams;
  const locale = await getLocale();
  const t = contact[locale];
  const selected = service ? getService(service) : undefined;
  const selectedName = selected ? servicesFor(locale).find((s) => s.slug === selected.slug)?.name ?? selected.name : "";
  // `product` is a product line slug (/products/[slug]) or a piping family id on the PT&P page
  const selectedProduct = product ? (getProductCategory(product) ?? getPipingCategory(product)) : undefined;
  const selectedProductName = selectedProduct
    ? (productCategoriesFor(locale).find((c) => c.slug === product)?.title ??
      pipingProductsFor(locale).find((c) => c.id === product)?.title ??
      selectedProduct.title)
    : "";

  return (
    <div className="container-x py-16">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="mt-2 text-4xl font-bold text-navy-800">{t.title}</h1>
      {selected && <p className="mt-3 text-slate-500">{t.serviceSelected} {selectedName}</p>}
      {selectedProduct && <p className="mt-3 text-slate-500">{t.productCategory} {selectedProductName}</p>}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <ul className="space-y-5 text-sm lg:col-span-4">
          <li className="flex gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
            {t.headquarters} {t.address}
          </li>
          <li className="flex gap-3">
            <Building2 size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
            {t.branchOffice} {t.branchAddress}
          </li>
          <li className="flex gap-3">
            <Mail size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
            <a href={`mailto:${siteConfig.email}`} dir="ltr">{siteConfig.email}</a>
          </li>
          <li className="flex gap-3">
            <Phone size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
            <a href={siteConfig.phoneHref} dir="ltr">{siteConfig.phone}</a>
          </li>
          <li className="pt-2">
            <SaudiMap />
          </li>
        </ul>
        <div id="quote" className="card scroll-mt-24 p-6 sm:p-8 lg:col-span-8">
          <InquiryForm
            defaultService={selected?.name}
            defaultType={type}
            defaultMessage={
              selectedProduct ? contact.en.quoteRequestFor(selectedProduct.title) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
