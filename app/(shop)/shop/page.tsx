"use client";

import Link from "next/link";
import { Suspense, useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FilterPanel, type Facets, type Filters } from "@/components/shop/filters";
import { ChevronIcon, CloseIcon, FilterIcon } from "@/components/shop/icons";
import { ProductGrid } from "@/components/shop/product-card";
import { Sheet } from "@/components/shop/sheet";
import { btnPrimary, btnSecondary, inputCls, Skeleton, wrap } from "@/components/shop/ui";
import { useLocale } from "@/lib/i18n";
import { activeProducts, brandById, categoryBySlug, cheapestVariant, isOnSale, totalStock } from "@/lib/selectors";
import { useDemoData } from "@/lib/store";
import type { Product } from "@/lib/types";

const SORTS = ["popular", "price-asc", "price-desc", "rating", "new"] as const;
type Sort = (typeof SORTS)[number];

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const numParam = (v: string | null) => {
  if (v === null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

function matches(p: Product, f: Filters, skip?: "category" | "brand" | "goal"): boolean {
  if (skip !== "category" && f.category && p.categoryId !== categoryBySlug(f.category)?.id) return false;
  if (skip !== "brand" && f.brands.length && !f.brands.includes(p.brandId)) return false;
  if (skip !== "goal" && f.goals.length && !f.goals.some((g) => p.goals.includes(g as never))) return false;
  if (f.sale && !isOnSale(p)) return false;
  if (f.stock && totalStock(p) === 0) return false;
  const price = cheapestVariant(p).price;
  if (f.pmin !== null && price < f.pmin) return false;
  if (f.pmax !== null && price > f.pmax) return false;
  if (f.q) {
    const hay = `${p.name} ${brandById(p.brandId)?.name ?? ""} ${p.description}`.toLowerCase();
    if (!hay.includes(f.q.toLowerCase())) return false;
  }
  return true;
}

function Listing() {
  const { t, locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const products = activeProducts(useDemoData().products);
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);

  const spKey = sp.toString();
  const filters: Filters = useMemo(() => {
    const p = new URLSearchParams(spKey);
    return {
      q: (p.get("q") ?? "").trim(),
      category: p.get("category"),
      brands: list(p.get("brand")),
      goals: list(p.get("goal")),
      sale: p.get("sale") === "1",
      stock: p.get("stock") === "1",
      pmin: numParam(p.get("pmin")),
      pmax: numParam(p.get("pmax")),
    };
  }, [spKey]);
  const category = filters.category ? categoryBySlug(filters.category) : undefined;
  const sortParam = sp.get("sort");
  const sort: Sort = SORTS.includes(sortParam as Sort) ? (sortParam as Sort) : "popular";

  const apply = useCallback(
    (kv: Record<string, string | null>) => {
      const next = new URLSearchParams(spKey);
      for (const [k, v] of Object.entries(kv)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [spKey, router, pathname],
  );
  const setParam = useCallback((k: string, v: string | null) => apply({ [k]: v }), [apply]);
  const hasFilters = ["q", "category", "brand", "goal", "sale", "stock", "pmin", "pmax"].some((k) => sp.get(k));
  const clear = () => router.replace(pathname, { scroll: false });

  const results = useMemo(() => {
    const price = (p: Product) => cheapestVariant(p).price;
    return products
      .filter((p) => matches(p, filters))
      .sort((a, b) => {
        switch (sort) {
          case "price-asc":
            return price(a) - price(b);
          case "price-desc":
            return price(b) - price(a);
          case "rating":
            return b.rating - a.rating || b.reviewCount - a.reviewCount;
          case "new":
            return b.createdAt.localeCompare(a.createdAt);
          default:
            return b.reviewCount - a.reviewCount;
        }
      });
  }, [products, filters, sort]);

  const facets: Facets = useMemo(() => {
    const out: Facets = { category: {}, brand: {}, goal: {} };
    for (const p of products) {
      if (matches(p, filters, "category")) out.category[p.categoryId] = (out.category[p.categoryId] ?? 0) + 1;
      if (matches(p, filters, "brand")) out.brand[p.brandId] = (out.brand[p.brandId] ?? 0) + 1;
      if (matches(p, filters, "goal")) for (const g of p.goals) out.goal[g] = (out.goal[g] ?? 0) + 1;
    }
    return out;
  }, [products, filters]);

  const sortLabels: Record<Sort, string> = {
    popular: t("listing.sort.popular"),
    "price-asc": t("listing.sort.priceAsc"),
    "price-desc": t("listing.sort.priceDesc"),
    rating: t("listing.sort.rating"),
    new: t("listing.sort.new"),
  };
  const catName = category ? (locale === "ar" ? category.nameAr : category.name) : "";
  const singleBrand = filters.brands.length === 1 ? brandById(filters.brands[0])?.name : undefined;
  const title = filters.q
    ? t("listing.resultsFor", { q: filters.q })
    : catName || singleBrand || (filters.sale ? t("nav.deals") : t("listing.title.all"));

  // Active filter chips
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (filters.q) chips.push({ key: "q", label: t("listing.search", { q: filters.q }), remove: () => setParam("q", null) });
  if (category) chips.push({ key: "cat", label: catName, remove: () => setParam("category", null) });
  for (const id of filters.brands)
    chips.push({ key: `b-${id}`, label: brandById(id)?.name ?? id, remove: () => setParam("brand", filters.brands.filter((x) => x !== id).join(",") || null) });
  for (const g of filters.goals)
    chips.push({ key: `g-${g}`, label: t(`goal.${g as "muscle"}`), remove: () => setParam("goal", filters.goals.filter((x) => x !== g).join(",") || null) });
  if (filters.pmin !== null || filters.pmax !== null)
    chips.push({
      key: "price",
      label:
        filters.pmin !== null && filters.pmax !== null
          ? t("listing.priceRange", { a: filters.pmin, b: filters.pmax })
          : filters.pmin !== null
            ? t("listing.priceFrom", { a: filters.pmin })
            : t("listing.priceTo", { b: filters.pmax ?? 0 }),
      remove: () => apply({ pmin: null, pmax: null }),
    });
  if (filters.sale) chips.push({ key: "sale", label: t("listing.onSale"), remove: () => setParam("sale", null) });
  if (filters.stock) chips.push({ key: "stock", label: t("listing.inStock"), remove: () => setParam("stock", null) });

  const panel = <FilterPanel filters={filters} facets={facets} setParam={setParam} setParams={apply} onClear={clear} hasFilters={hasFilters} />;

  return (
    <div className={`${wrap} py-5 lg:py-8`}>
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-steel">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:underline">
              {t("common.home")}
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronIcon className="size-3 rtl:rotate-180" />
            {category || filters.q || filters.sale || filters.brands.length ? (
              <Link href="/shop" className="hover:underline">
                {t("listing.title.all")}
              </Link>
            ) : (
              <span aria-current="page" className="text-iron">
                {t("listing.title.all")}
              </span>
            )}
          </li>
          {(category || singleBrand) && (
            <li className="flex items-center gap-1" aria-current="page">
              <ChevronIcon className="size-3 rtl:rotate-180" />
              <span className="text-iron">{catName || singleBrand}</span>
            </li>
          )}
        </ol>
      </nav>

      <header className="mb-4 border-b border-line pb-4">
        <h1 className="display text-3xl sm:text-4xl">{title}</h1>
        {category && !filters.q && <p className="mt-1.5 max-w-2xl text-sm text-steel">{category.blurb}</p>}
      </header>

      <div className="grid gap-8 lg:grid-cols-[16.5rem_1fr]">
        <aside className="hidden lg:block" aria-label={t("listing.filters")}>
          <h2 className="mb-1 text-base font-bold">{t("listing.filters")}</h2>
          {panel}
        </aside>
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="tabular text-sm text-steel" aria-live="polite">
              {t("listing.results", { n: results.length })}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSheet(true)} className={`${btnSecondary} !gap-1.5 !px-3 !py-2 lg:hidden`}>
                <FilterIcon className="size-4" />
                {t("listing.filters")}
                {chips.length > 0 && <span className="tabular grid size-5 place-items-center rounded-full bg-plate-red text-[11px] text-white">{chips.length}</span>}
              </button>
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only sm:not-sr-only sm:text-steel">{t("listing.sortBy")}</span>
                <select value={sort} onChange={(e) => setParam("sort", e.target.value)} className={`${inputCls} !w-auto !py-2`}>
                  {SORTS.map((s) => (
                    <option key={s} value={s}>
                      {sortLabels[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {chips.length > 0 && (
            <ul className="mb-4 flex flex-wrap items-center gap-2" aria-label={t("listing.active")}>
              {chips.map((c) => (
                <li key={c.key}>
                  <button
                    type="button"
                    onClick={c.remove}
                    aria-label={t("listing.remove", { f: c.label })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-band py-1 ps-3 pe-2 text-xs font-medium hover:border-iron"
                  >
                    {c.label}
                    <CloseIcon className="size-3.5" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clear} className="px-1 text-xs font-semibold text-plate-red hover:underline">
                  {t("listing.clear")}
                </button>
              </li>
            </ul>
          )}

          {results.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#cfd3d8] bg-band p-10 text-center">
              <p className="mx-auto max-w-sm text-sm text-steel">{t("listing.empty")}</p>
              <button type="button" onClick={clear} className={`${btnPrimary} mt-4`}>
                {t("listing.clear")}
              </button>
            </div>
          ) : (
            <ProductGrid products={results} cols="lg:grid-cols-4" />
          )}
        </div>
      </div>

      <Sheet open={sheet} onClose={closeSheet} label={t("listing.filters")} side="bottom">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-lg font-bold">{t("listing.filters")}</h2>
          <button type="button" onClick={closeSheet} className="grid size-9 place-items-center rounded-full hover:bg-band" aria-label={t("listing.closeFilters")}>
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-2">{panel}</div>
        <div className="border-t border-line bg-white p-4">
          <button type="button" onClick={closeSheet} className={`${btnPrimary} w-full`}>
            {t("listing.show", { n: results.length })}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className={`${wrap} py-8`}>
          <Skeleton className="h-10 w-64" />
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[3/4]" />
            ))}
          </div>
        </div>
      }
    >
      <Listing />
    </Suspense>
  );
}
