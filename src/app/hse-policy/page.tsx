import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { tr } from "@/i18n/server";
import { hsePolicy } from "@/i18n/dict/policies";

export async function generateMetadata(): Promise<Metadata> {
  const t = await tr(hsePolicy);
  return { title: t.meta.title, description: t.meta.description, alternates: { canonical: "/hse-policy" } };
}

export default async function HsePolicyPage() {
  const t = await tr(hsePolicy);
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
              <ShieldCheck size={32} aria-hidden />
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
          <div className="space-y-4 rounded-xl border border-white/10 bg-white/5 p-6 text-lg leading-relaxed text-slate-200 sm:p-8">
            {t.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <ol className="mt-6 grid gap-4 md:grid-cols-2">
            {t.arrangements.map((text, i) => (
              <li
                key={text}
                className={`flex gap-4 rounded-xl border border-white/10 bg-white/5 p-6 ${
                  i === t.arrangements.length - 1 && t.arrangements.length % 2 === 1 ? "md:col-span-2" : ""
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-400/15 font-display text-sm font-bold text-brand-400">
                  {i + 1}
                </span>
                <p className="leading-relaxed text-slate-200">{text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/quality-policy" className="btn-outline">
              {t.qualityCta} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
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
