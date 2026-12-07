import type { Metadata } from "next";
import { getLocale, tr } from "@/i18n/server";
import { about } from "@/i18n/dict/about";
import { servicesFor } from "@/lib/localized";
import Link from "next/link";
import { ArrowRight, Download, Eye, Handshake, HardHat, Target, Users } from "lucide-react";
import OrgGrid from "@/components/about/OrgGrid";
import { clients, partners } from "@/lib/clients";
import { siteConfig, stats } from "@/lib/site";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export async function generateMetadata(): Promise<Metadata> {
  const t = await tr(about);
  return { title: t.meta.title, description: t.meta.description, alternates: { canonical: "/about" } };
}

// Company text below follows the About, Vision & Mission, HSE, Quality, Clients and Partners pages on saudikkem.com.
// TODO (content owner): confirm wording; add leadership, locations and certifications when approved.

export default async function AboutPage() {
  const t = await tr(about);
  const locale = await getLocale();
  const services = servicesFor(locale);
  return (
    <>
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-x">
          <p className="eyebrow !text-brand-400">{t.hero.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">
            {t.hero.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            {t.hero.headquarteredIn} {t.address}
            {t.hero.afterAddress}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              {t.hero.contact} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
            </Link>
            <a href="https://www.saudikkem.com/Files/SKKEM.pdf" target="_blank" rel="noopener noreferrer" className="btn-outline">
              <Download size={16} aria-hidden /> {t.hero.profile}
            </a>
          </div>
        </div>
      </section>

      <div className="container-x space-y-20 py-16">
        {/* Corporate overview + stats */}
        <section className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-semibold text-navy-800">{t.overview.title}</h2>
            <div className="mt-4 space-y-4 leading-relaxed text-slate-500">
              <p>
                {siteConfig.legalName} {t.overview.p1After}
              </p>
              <p>
                {t.overview.p2}
              </p>
            </div>
          </div>
          <dl className="grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {stats.map((s, i) => (
              <div key={s.label} className="card flex flex-col-reverse justify-end p-5">
                <dt className="mt-1 text-sm text-slate-500">{locale === "ar" ? t.statLabels[i] : s.label}</dt>
                <dd dir="ltr" className="font-display text-3xl font-bold text-navy-800 rtl:text-end">
                  {compact.format(s.value)}
                  {s.suffix}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Vision and mission */}
        <section>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-6 sm:p-8">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <Eye size={22} aria-hidden />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-navy-800">{t.vision.title}</h2>
              <p className="mt-2 leading-relaxed text-slate-500">
                {t.vision.text}
              </p>
            </div>
            <div className="card p-6 sm:p-8">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <Target size={22} aria-hidden />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-navy-800">{t.missionTitle}</h2>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 leading-relaxed text-slate-500">
                {t.mission.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* What we do */}
        <section>
          <h2 className="text-2xl font-semibold text-navy-800">{t.whatWeDo.title}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-500">
            {t.whatWeDo.text}
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.slug} className="card p-5">
                <Link href={`/services/${s.slug}`} className="font-semibold text-brand-600 hover:text-brand-700">
                  {s.name}
                </Link>
                <p className="mt-1.5 text-sm text-slate-500">{s.includes.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* HSE and quality */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col rounded-xl bg-navy-900 p-6 text-white sm:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-400/15 text-brand-400">
              <HardHat size={22} aria-hidden />
            </span>
            <h2 className="mt-4 text-xl font-semibold">{t.hseTitle}</h2>
            <ul className="mt-3 list-disc space-y-1.5 ps-5 text-slate-300">
              {t.hse.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Link href="/hse-policy" className="btn-outline">
                {t.hseCta} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="card flex flex-col p-6 sm:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <Users size={22} aria-hidden />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-navy-800">{t.qualityTitle}</h2>
            <dl className="mt-3 space-y-3">
              {t.quality.map((q) => (
                <div key={q.title}>
                  <dt className="text-sm font-semibold text-navy-800">{q.title}</dt>
                  <dd className="text-sm leading-relaxed text-slate-500">{q.text}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto pt-8">
              <Link href="/quality-policy" className="btn-outline-dark">
                {t.qualityCta} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        {/* Major clients */}
        <section id="clients" className="scroll-mt-24">
          <p className="eyebrow">{t.clients.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold text-navy-800">{t.clients.title}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-500">
            {t.clients.text}
          </p>
          <div className="mt-6">
            <OrgGrid items={clients} label={t.clients.label} />
          </div>
        </section>

        {/* Partners */}
        <section id="partners" className="scroll-mt-24">
          <h2 className="flex items-center gap-2 text-2xl font-semibold text-navy-800">
            <Handshake size={22} className="text-brand-600" aria-hidden /> {t.partners.title}
          </h2>
          <div className="mt-6 max-w-3xl">
            <OrgGrid items={partners} label={t.partners.label} />
          </div>
        </section>

       
      </div>
    </>
  );
}
