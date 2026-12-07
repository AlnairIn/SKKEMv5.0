"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE, type Locale } from "./config";
import { useLocale } from "./LocaleProvider";

/**
 * EN / عربي toggle. Saves the choice in the NEXT_LOCALE cookie (1 year), then refreshes the route so the server
 * re-renders with the new <html lang dir>. English is the default when no cookie exists.
 */
export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    try {
      localStorage.setItem(LOCALE_COOKIE, next);
    } catch {
      /* storage unavailable: the cookie is enough */
    }
    start(() => router.refresh());
  };

  const btn = (l: Locale, text: string, full: string) => (
    <button
      type="button"
      onClick={() => choose(l)}
      lang={l}
      aria-pressed={locale === l}
      aria-label={full}
      disabled={pending}
      className={`rounded px-2.5 py-1 text-xs font-semibold leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400 ${
        locale === l ? "bg-brand-600 text-white" : "text-slate-300 hover:text-white"
      }`}
    >
      {text}
    </button>
  );

  return (
    <div
      role="group"
      aria-label={locale === "ar" ? "اللغة" : "Language"}
      dir="ltr"
      className={`inline-flex items-center gap-0.5 rounded-md border border-white/20 p-0.5 ${className}`}
    >
      {btn("en", "EN", "English")}
      {btn("ar", "عربي", "العربية")}
    </div>
  );
}
