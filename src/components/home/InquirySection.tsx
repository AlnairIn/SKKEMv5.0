import InquiryForm from "@/components/forms/InquiryForm";
import { tr } from "@/i18n/server";
import { contact } from "@/i18n/dict/contact";

export default async function InquirySection() {
  const t = (await tr(contact)).inquirySection;
  return (
    <section id="quote" className="container-x scroll-mt-24 py-20 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold text-navy-800 sm:text-4xl">{t.title}</h2>
          <p className="mt-4 leading-relaxed text-slate-500">
            {t.body}
          </p>
        </div>
        <div className="card p-6 sm:p-8 lg:col-span-7">
          <InquiryForm />
        </div>
      </div>
    </section>
  );
}
