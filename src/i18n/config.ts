/** Shared i18n constants. Safe to import from both server and client code. */
export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

/** English is always the default on first load. */
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (v: unknown): v is Locale => v === "en" || v === "ar";
export const dirOf = (l: Locale): "ltr" | "rtl" => (l === "ar" ? "rtl" : "ltr");

/** A pair of translations with the same shape. Declare Arabic as `typeof en` so tsc flags missing strings. */
export type Dict<T> = { en: T; ar: T };

/** Recursively optional: used for Arabic overlays of the data files (anything missing falls back to English). */
export type DeepPartial<T> = T extends (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/** Overlay merge: strings in `ar` replace the English ones; arrays merge by index; anything missing stays English. */
export function overlay<T>(base: T, ar: DeepPartial<T> | undefined): T {
  if (ar === undefined || ar === null) return base;
  if (Array.isArray(base)) {
    const a = ar as unknown[];
    return base.map((b, i) => overlay(b, a[i] as never)) as unknown as T;
  }
  if (base && typeof base === "object") {
    const o = ar as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(base as Record<string, unknown>)) out[k] = overlay(v, o[k] as never);
    return out as T;
  }
  return (typeof ar === typeof base ? ar : base) as T;
}

/** Date formatting. Arabic uses Gregorian dates with Latin digits so numbers stay readable next to codes. */
export function formatDate(iso: string, locale: Locale, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { ...opts, timeZone: "UTC" }).format(d);
}
