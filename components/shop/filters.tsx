"use client";

import { useId } from "react";
import { useLocale } from "@/lib/i18n";
import { brands, categories } from "@/lib/mock-data";
import type { Goal } from "@/lib/types";
import { ChevronDownIcon } from "./icons";
import { btnDark, inputCls } from "./ui";

export interface Filters {
  q: string;
  category: string | null;
  brands: string[];
  goals: string[];
  sale: boolean;
  stock: boolean;
  pmin: number | null;
  pmax: number | null;
}

export type Facets = {
  category: Record<string, number>;
  brand: Record<string, number>;
  goal: Record<string, number>;
};

const GOALS: Goal[] = ["muscle", "fat-loss", "energy", "recovery", "health"];

function Group({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded text-sm font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDownIcon className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

export function FilterPanel({
  filters,
  facets,
  setParam,
  setParams,
  onClear,
  hasFilters,
}: {
  filters: Filters;
  facets: Facets;
  setParam: (k: string, v: string | null) => void;
  setParams: (kv: Record<string, string | null>) => void;
  onClear: () => void;
  hasFilters: boolean;
}) {
  const { t, locale } = useLocale();
  const uid = useId();
  const row = "flex cursor-pointer items-center gap-2.5 py-1.5 text-sm";
  const count = (n: number | undefined) => <span className="tabular ms-auto text-xs text-steel">{n ?? 0}</span>;

  const toggleIn = (key: "brand" | "goal", list: string[], value: string) => {
    const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    setParam(key, next.length ? next.join(",") : null);
  };

  return (
    <div>
      <div className="border-b border-line pb-3">
        <label className={row}>
          <input type="checkbox" checked={filters.sale} onChange={(e) => setParam("sale", e.target.checked ? "1" : null)} className="size-4 accent-plate-red" />
          {t("listing.onSale")}
        </label>
        <label className={row}>
          <input type="checkbox" checked={filters.stock} onChange={(e) => setParam("stock", e.target.checked ? "1" : null)} className="size-4 accent-plate-red" />
          {t("listing.inStock")}
        </label>
      </div>

      <Group title={t("listing.category")}>
        <div role="radiogroup" aria-label={t("listing.category")}>
          {categories.map((c) => {
            const on = filters.category === c.slug;
            return (
              <label key={c.id} className={row}>
                <input
                  type="radio"
                  name={`${uid}-cat`}
                  checked={on}
                  onChange={() => setParam("category", c.slug)}
                  onClick={() => on && setParam("category", null)}
                  className="size-4 accent-plate-red"
                />
                <span className={on ? "font-semibold" : ""}>{locale === "ar" ? c.nameAr : c.name}</span>
                {count(facets.category[c.id])}
              </label>
            );
          })}
        </div>
      </Group>

      <Group title={t("listing.brand")}>
        {brands.map((b) => (
          <label key={b.id} className={row}>
            <input type="checkbox" checked={filters.brands.includes(b.id)} onChange={() => toggleIn("brand", filters.brands, b.id)} className="size-4 accent-plate-red" />
            <span className={filters.brands.includes(b.id) ? "font-semibold" : ""}>{b.name}</span>
            {count(facets.brand[b.id])}
          </label>
        ))}
      </Group>

      <Group title={t("listing.goal")}>
        {GOALS.map((g) => (
          <label key={g} className={row}>
            <input type="checkbox" checked={filters.goals.includes(g)} onChange={() => toggleIn("goal", filters.goals, g)} className="size-4 accent-plate-red" />
            <span className={filters.goals.includes(g) ? "font-semibold" : ""}>{t(`goal.${g}`)}</span>
            {count(facets.goal[g])}
          </label>
        ))}
      </Group>

      <Group title={`${t("listing.price")} (AED)`}>
        <form
          key={`${filters.pmin}-${filters.pmax}`}
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            const num = (k: string) => {
              const raw = String(d.get(k) ?? "").trim();
              const n = Number(raw);
              return raw && Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : null;
            };
            setParams({ pmin: num("pmin"), pmax: num("pmax") });
          }}
          className="flex items-center gap-2"
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">{t("listing.min")}</span>
            <input name="pmin" type="number" min={0} inputMode="numeric" placeholder={t("listing.min")} defaultValue={filters.pmin ?? ""} className={`${inputCls} !px-2.5 !py-2`} dir="ltr" />
          </label>
          <span aria-hidden="true" className="text-steel">
            –
          </span>
          <label className="min-w-0 flex-1">
            <span className="sr-only">{t("listing.max")}</span>
            <input name="pmax" type="number" min={0} inputMode="numeric" placeholder={t("listing.max")} defaultValue={filters.pmax ?? ""} className={`${inputCls} !px-2.5 !py-2`} dir="ltr" />
          </label>
          <button type="submit" className={`${btnDark} !px-3 !py-2`}>
            {t("listing.apply")}
          </button>
        </form>
      </Group>

      {hasFilters && (
        <button type="button" onClick={onClear} className="mt-4 text-sm font-semibold text-plate-red underline-offset-4 hover:underline">
          {t("listing.clear")}
        </button>
      )}
    </div>
  );
}
