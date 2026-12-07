import type { Metadata } from "next";
import Link from "next/link";
import ServiceCard from "@/components/services/ServiceCard";
import { rfpHref } from "@/lib/services";
import { servicesFor } from "@/lib/localized";
import { getLocale, tr } from "@/i18n/server";
import { servicePages } from "@/i18n/dict/servicePages";
import { home } from "@/i18n/dict/home";

export async function generateMetadata(): Promise<Metadata> {
  const t = await tr(servicePages);
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/services" } };
}

export default async function ServicesPage() {
  const locale = await getLocale();
  const t = servicePages[locale];
  const services = servicesFor(locale);
  const countWords = home[locale].countWords;
  const serviceLineCount = countWords[services.length] ?? String(services.length);
  return (
    <>
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-x">
          <p className="eyebrow !text-brand-400">{t.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">{t.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            {t.intro(serviceLineCount)}
          </p>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-xl bg-slate-50 p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-navy-800">{t.tenderTitle}</h2>
            <p className="mt-1 text-sm text-slate-500">{t.tenderBody}</p>
          </div>
          <Link href={rfpHref()} className="btn-primary shrink-0">
            {t.rfp}
          </Link>
        </div>
      </section>
    </>
  );
}
