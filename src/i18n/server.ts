import { cookies } from "next/headers";
import { defaultLocale, isLocale, LOCALE_COOKIE, type Dict, type Locale } from "./config";

/** Current locale from the NEXT_LOCALE cookie (English when absent or invalid). Server components only. */
export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : defaultLocale;
}

/** `const t = await tr(aboutDict)` returns the dictionary for the current locale. */
export async function tr<T>(dict: Dict<T>): Promise<T> {
  return dict[await getLocale()];
}
