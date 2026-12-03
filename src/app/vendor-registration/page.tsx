import type { Metadata } from "next";
import VendorRegistrationForm from "@/components/forms/VendorRegistrationForm";

export const metadata: Metadata = {
  title: "Vendor Registration",
  description: "Register your company as a supplier or service vendor with Saudi K-KEM (form FM/PU/17 Rev 03).",
  alternates: { canonical: "/vendor-registration" },
};

export default function VendorRegistrationPage() {
  return (
    <>
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-x">
          <p className="eyebrow !text-brand-400">Procurement · FM/PU/17 Rev 03</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">Vendor Registration</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            Register your company as a supplier or service vendor with Saudi K-KEM. Our Procurement team reviews every
            submission as part of vendor evaluation.
          </p>
        </div>
      </section>

      <section className="container-x max-w-4xl py-12">
        <VendorRegistrationForm />
      </section>
    </>
  );
}
