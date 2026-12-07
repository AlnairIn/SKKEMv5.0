import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { tr } from "@/i18n/server";
import { home } from "@/i18n/dict/home";

export default async function CareersBand() {
  const t = (await tr(home)).careers;
  return (
    <section className="container-x pb-20 sm:pb-24">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy-900 p-8 text-white sm:p-10 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="eyebrow !text-brand-400">{t.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{t.title}</h2>
          <p className="mt-2 text-slate-300">{t.body}</p>
        </div>
        <Link href="/careers" className="btn-primary shrink-0">
          {t.cta} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
