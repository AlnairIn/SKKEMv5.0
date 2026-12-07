import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ServiceCard from "@/components/services/ServiceCard";
import { servicesFor } from "@/lib/localized";
import { stats } from "@/lib/site";
import { getLocale, tr } from "@/i18n/server";
import { home } from "@/i18n/dict/home";

export default async function ServiceGrid() {
  const d = await tr(home);
  const t = d.serviceGrid;
  const services = servicesFor(await getLocale());
  const serviceLineCount = d.countWords[services.length] ?? String(services.length);
  return (
    <section id="services" className="container-x scroll-mt-20 py-20 sm:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">{t.eyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold text-navy-800 sm:text-4xl">
          {serviceLineCount} {t.titleSuffix}
        </h2>
        <p className="mt-4 leading-relaxed text-slate-500">
          {t.body}
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s.slug} className="relative">
            <ServiceCard service={s} showRfp={false} />
          </div>
        ))}

        {/* full-width banner so the grid stays balanced whatever the number of services */}
        <div className="flex flex-col gap-6 rounded-xl bg-navy-900 p-6 text-white sm:col-span-2 sm:p-8 lg:col-span-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p className="font-display text-5xl font-bold text-brand-400"><span dir="ltr">{stats[1].value}+</span></p>
            <div>
              <h3 className="text-xl font-semibold">{t.bannerTitle}</h3>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
                {t.bannerBody}
              </p>
            </div>
          </div>
          <Link href="/services" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-300 hover:text-white">
            {t.browse} <ArrowRight size={14} className="rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
