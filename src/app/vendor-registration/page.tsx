import type { Metadata } from "next";
import VendorRegistrationForm from "@/components/forms/VendorRegistrationForm";
import { tr } from "@/i18n/server";
import { vendorDict } from "@/i18n/dict/vendor";

export async function generateMetadata(): Promise<Metadata> {
  const t = await tr(vendorDict);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: "/vendor-registration" },
  };
}

export default async function VendorRegistrationPage() {
  const t = await tr(vendorDict);
  return (
    <>
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-x">
          <p className="eyebrow !text-brand-400">{t.page.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">{t.page.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">{t.page.intro}</p>
        </div>
      </section>

      <section className="container-x max-w-4xl py-12">
        <VendorRegistrationForm />
      </section>
    </>
  );
}
