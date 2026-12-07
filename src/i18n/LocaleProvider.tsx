"use client";

import { createContext, useContext } from "react";
import { defaultLocale, type Dict, type Locale } from "./config";

const Ctx = createContext<Locale>(defaultLocale);

/** Mounted once in the root layout with the locale read on the server. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}

/** Client components: `const locale = useLocale()`. */
export const useLocale = (): Locale => useContext(Ctx);

/** Client components: `const t = useT(dict)` returns the dictionary for the current locale. */
export function useT<T>(dict: Dict<T>): T {
  return dict[useContext(Ctx)];
}
