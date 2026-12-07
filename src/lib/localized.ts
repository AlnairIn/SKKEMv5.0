/**
 * Localized views of the catalog data files. English stays the source of truth in services.ts, products.ts,
 * piping-products.ts, solutions.ts and news.ts. The Arabic overlays live in src/i18n/ar/*.ts and are merged here.
 * Safe to call from server and client components (the results are cached per locale).
 */
import { overlay, type Locale } from "@/i18n/config";
import { servicesAr } from "@/i18n/ar/services";
import { productCategoriesAr, pipingProductsAr, solutionPillarsAr, solutionsIntroAr } from "@/i18n/ar/catalog";
import { newsAr, newsCategoriesAr } from "@/i18n/ar/news";
import { services } from "@/lib/services";
import { productCategories } from "@/lib/products";
import { pipingProducts } from "@/lib/piping-products";
import { solutionPillars, solutionsIntro } from "@/lib/solutions";
import { newsArticles, type NewsCategory } from "@/lib/news";

function memo<T>(fn: (l: Locale) => T): (l: Locale) => T {
  const cache = new Map<Locale, T>();
  return (l) => {
    if (!cache.has(l)) cache.set(l, fn(l));
    return cache.get(l) as T;
  };
}

export const servicesFor = memo((l) => (l === "ar" ? services.map((s) => overlay(s, servicesAr[s.slug])) : services));
export const productCategoriesFor = memo((l) =>
  l === "ar" ? productCategories.map((c) => overlay(c, productCategoriesAr[c.slug])) : productCategories,
);
export const pipingProductsFor = memo((l) => (l === "ar" ? pipingProducts.map((p) => overlay(p, pipingProductsAr[p.id])) : pipingProducts));
export const solutionPillarsFor = memo((l) => (l === "ar" ? solutionPillars.map((p) => overlay(p, solutionPillarsAr[p.id])) : solutionPillars));
export const solutionsIntroFor = memo((l) => (l === "ar" ? overlay(solutionsIntro, solutionsIntroAr) : solutionsIntro));
export const newsFor = memo((l) => (l === "ar" ? newsArticles.map((n) => overlay(n, newsAr[n.slug])) : newsArticles));

/** Display label of a news category (the English value stays the filter key). */
export const newsCategoryLabel = (c: NewsCategory, l: Locale): string => (l === "ar" ? newsCategoriesAr[c] : c);
