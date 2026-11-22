"use client";

import { useLocale } from "@/lib/i18n";
import type { Product } from "@/lib/types";

// Styled after the facts panel on a tub: heavy rules, bold title, amount / %DV columns.
export function NutritionPanel({ product }: { product: Product }) {
  const { t } = useLocale();
  const hasDv = product.nutrition.some((r) => r.dv);
  return (
    <div className="w-full max-w-sm border-2 border-black bg-white p-2 font-sans text-black" lang="en" dir="ltr">
      <h3 className="text-4xl font-black leading-none tracking-tight" style={{ fontStretch: "80%" }}>
        {t("product.nutrition")}
      </h3>
      <p className="mt-1.5 border-b border-black pb-1 text-sm">
        <span className="font-bold">Serving size</span> {product.servingSize}
      </p>
      <div className="border-b-[10px] border-black py-1 text-sm font-bold">Amount per serving</div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-4 border-black text-xs font-bold">
            <th scope="col" className="py-1 text-start">
              <span className="sr-only">Nutrient</span>
            </th>
            <th scope="col" className="py-1 text-end">
              Amount
            </th>
            {hasDv && (
              <th scope="col" className="w-20 py-1 text-end">
                % DV*
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {product.nutrition.map((r, i) => {
            const sub = /^of which/i.test(r.label);
            return (
              <tr key={i} className="border-b border-black/70 last:border-b-0">
                <th scope="row" className={`py-1 text-start ${sub ? "ps-4 font-normal" : "font-bold"}`}>
                  {r.label}
                </th>
                <td className="tabular py-1 text-end">{r.amount}</td>
                {hasDv && <td className="tabular py-1 text-end font-bold">{r.dv ?? ""}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-0 border-t-[6px] border-black pt-1.5 text-[11px] leading-snug">
        * Percent daily values are based on a 2,000 calorie diet. Your values may be higher or lower depending on your needs.
      </p>
    </div>
  );
}
