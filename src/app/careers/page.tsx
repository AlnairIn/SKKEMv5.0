import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getLocale } from "@/i18n/server";
import { careers } from "@/i18n/dict/careers";

export async function generateMetadata(): Promise<Metadata> {
  const t = careers[await getLocale()];
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/careers" } };
}

export default async function CareersPage() {
  const t = careers[await getLocale()];
  return (
    <>
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-x">
          <p className="eyebrow !text-brand-400">{t.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">{t.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            {t.intro}
          </p>
        </div>
      </section>

      <section className="container-x py-12">
        <h2 className="mb-4 text-xl font-semibold text-navy-800">{t.openings}</h2>

        {/* Odoo ERP job board. Sandboxed: it keeps scripts, forms and its own cookies, but gets no access to this site.
            The Odoo site header is hidden by shifting the frame up inside a clipped container (cross-origin, so it can't be removed with CSS).
            Adjust the top offset below if Odoo's header height changes. */}
        <div className="card relative h-[750px] overflow-hidden">
          <iframe
            src={siteConfig.careersUrl}
            title={t.iframeTitle}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
            className="absolute start-0 w-full border-0"
            style={{ top: "-110px", height: "calc(100% + 180px)" }}
          />
        </div>
      </section>
    </>
  );
}
