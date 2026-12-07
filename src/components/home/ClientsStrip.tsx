import Link from "next/link";
import { ArrowRight } from "lucide-react";
import OrgGrid from "@/components/about/OrgGrid";
import { clients } from "@/lib/clients";

import { tr } from "@/i18n/server";
import { home } from "@/i18n/dict/home";

export default async function ClientsStrip() {
  const t = (await tr(home)).clients;
  return (
    <section id="clients" className="container-x scroll-mt-20 py-20 sm:py-24">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold text-navy-800 sm:text-4xl">{t.title}</h2>
          <p className="mt-3 leading-relaxed text-slate-500">
            {t.body}
          </p>
        </div>
        <Link href="/about#clients" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          {t.viewAll} <ArrowRight size={14} className="rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>
      <div className="mt-8">
        <OrgGrid items={clients.slice(0, 10)} label={t.label} />
      </div>
    </section>
  );
}
