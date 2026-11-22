"use client";

import { ProductArt } from "@/components/product-art";
import { variantLabel } from "@/lib/format";
import { aed } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import { flavourColors } from "@/lib/mock-data";
import { brandById } from "@/lib/selectors";
import type { ResolvedLine } from "@/lib/store";
import type { Totals } from "@/lib/format";
import { TotalsTable } from "./cart-parts";

export function CheckoutSummary({ lines, totals, couponCode }: { lines: ResolvedLine[]; totals: Totals; couponCode: string | null }) {
  const { t } = useLocale();
  return (
    <div>
      <ul className="divide-y divide-line">
        {lines.map((r) => (
          <li key={r.variant.id} className="flex items-center gap-3 py-3">
            <div className="relative size-16 shrink-0 rounded-lg border border-line bg-[#f4f5f6]">
              <ProductArt image={r.product.image} form={r.product.form} color={r.product.labelColor} accent={r.variant.flavour ? flavourColors[r.variant.flavour] : undefined} brand={brandById(r.product.brandId)?.name ?? ""} name={r.product.name} className="size-full rounded-lg" />
              <span className="tabular absolute -end-2 -top-2 grid min-w-5 place-items-center rounded-full bg-iron px-1 text-[11px] font-bold leading-5 text-white">{r.line.qty}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{r.product.name}</p>
              <p className="text-xs text-steel">{variantLabel(r.variant)}</p>
            </div>
            <span className="tabular text-sm font-semibold">{aed(r.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 border-t border-line pt-3">
        <h3 className="sr-only">{t("checkout.summary")}</h3>
        <TotalsTable totals={totals} couponCode={couponCode} />
      </div>
    </div>
  );
}
