import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Globe2, Handshake, Users, type LucideIcon } from "lucide-react";
import { tr } from "@/i18n/server";
import { qualityPolicy } from "@/i18n/dict/policies";

export async function generateMetadata(): Promise<Metadata> {
  const t = await tr(qualityPolicy);
  return { title: t.meta.title, description: t.meta.description, alternates: { canonical: "/quality-policy" } };
}

const icons: LucideIcon[] = [Users, Handshake, Globe2, Award];

export default async function QualityPolicyPage() {
  const t = await tr(qualityPolicy);
  return (
    <>
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
            <Link href="/about" className="hover:text-white">
              {t.breadcrumbAbout}
            </Link>{" "}
            / {t.breadcrumbCurrent}
          </nav>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-brand-400/15 text-brand-400">
              <Award size={32} aria-hidden />
            </span>
            <div>
              <p className="eyebrow !text-brand-400">{t.eyebrow}</p>
              <h1 className="mt-2 max-w-3xl text-3xl font-bold sm:text-5xl">{t.title}</h1>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-navy-800 py-14 text-white sm:py-20">
        <div className="container-x max-w-5xl">
          <p className="rounded-xl border border-white/10 bg-white/5 p-6 text-lg leading-relaxed text-slate-200 sm:p-8">
            {t.intro}
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {t.principles.map(({ title, paragraphs, listIntro, list }, idx) => {
                const Icon = icons[idx];
                return (
              <section key={title} className="rounded-xl border border-white/10 bg-white/5 p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-400/15 text-brand-400">
                  <Icon size={22} aria-hidden />
                </span>
                <h2 className="mt-4 text-xl font-semibold uppercase tracking-wide">{title}</h2>
                <div className="mt-3 space-y-3 leading-relaxed text-slate-300">
                  {paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {listIntro && <p className="font-medium text-slate-200">{listIntro}</p>}
                  {list && (
                    <ul className="list-disc space-y-1.5 ps-5 marker:text-brand-400">
                      {list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
                );
              })}
          </div>

         <p className="mt-6 rounded-xl border border-white/10 bg-white/5 p-6 text-lg leading-relaxed text-slate-200 sm:p-8">
            
          </p> 

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/hse-policy" className="btn-outline">
              {t.hseCta} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
            </Link>
            <Link href="/contact" className="btn-primary">
              {t.contact}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
