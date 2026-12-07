"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { services } from "@/lib/services";
import { servicesFor } from "@/lib/localized";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { contact } from "@/i18n/dict/contact";

type Status = "idle" | "sending" | "sent" | "error";

const typeValues = ["rfp", "demo", "proposal", "quote", "technical"];

export default function InquiryForm({
  defaultService = "",
  defaultType = "rfp",
  defaultMessage = "",
}: {
  defaultService?: string;
  defaultType?: string;
  defaultMessage?: string;
}) {
  const locale = useLocale();
  const t = useT(contact).form;
  const localized = servicesFor(locale);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, locale }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? t.genericError);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.genericError);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-xl border border-brand-100 bg-brand-50 p-8 text-center">
        <CheckCircle2 className="mx-auto text-brand-600" size={36} aria-hidden />
        <h3 className="mt-3 text-lg font-semibold text-navy-800">{t.received}</h3>
        <p className="mt-1 text-sm text-slate-700">{t.receivedBody}</p>
      </div>
    );
  }

  const typeValue = typeValues.includes(defaultType) ? defaultType : "rfp";
  const serviceValue = services.some((s) => s.name === defaultService) ? defaultService : "";

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      {/* honeypot field for basic bot filtering */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <label className="text-sm font-medium text-slate-700">
        {t.name}
        <input name="name" required className="input mt-1" autoComplete="name" />
      </label>
      <label className="text-sm font-medium text-slate-700">
        {t.company}
        <input name="company" required className="input mt-1" autoComplete="organization" />
      </label>
      <label className="text-sm font-medium text-slate-700">
        {t.email}
        <input name="email" type="email" dir="ltr" required className="input mt-1" autoComplete="email" />
      </label>
      <label className="text-sm font-medium text-slate-700">
        {t.phone}
        <input name="phone" type="tel" dir="ltr" className="input mt-1" autoComplete="tel" />
      </label>
      <label className="text-sm font-medium text-slate-700">
        {t.type}
        <select name="type" className="input mt-1" defaultValue={typeValue}>
          {typeValues.map((v) => (
            <option key={v} value={v}>
              {t.types[v]}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium text-slate-700">
        {t.service}
        <select name="service" className="input mt-1" defaultValue={serviceValue}>
          <option value="">{t.serviceNone}</option>
          {services.map((s, i) => (
            <option key={s.slug} value={s.name}>
              {localized[i]?.name ?? s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        {t.site}
        <input name="site" className="input mt-1" placeholder={t.sitePlaceholder} />
      </label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        {t.message}
        <textarea name="message" rows={4} required defaultValue={defaultMessage} className="input mt-1" />
      </label>

      {status === "error" && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === "sending"} className="btn-primary disabled:opacity-60">
          {status === "sending" && <Loader2 className="animate-spin" size={16} aria-hidden />}
          {t.send}
        </button>
      </div>
    </form>
  );
}
