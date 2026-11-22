"use client";

import { aed, discountPercent } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import type { Variant } from "@/lib/types";

export function Price({
  variant,
  from = false,
  size = "md",
  badge = false,
}: {
  variant: Variant;
  from?: boolean;
  size?: "sm" | "md" | "lg";
  badge?: boolean;
}) {
  const { t } = useLocale();
  const pct = discountPercent(variant);
  const main = size === "lg" ? "text-3xl" : size === "md" ? "text-xl" : "text-base";
  const old = size === "lg" ? "text-base" : "text-xs";
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      {from && <span className="text-xs text-steel">{t("card.from")}</span>}
      <span className={`tabular font-bold ${main} ${pct ? "text-plate-red" : "text-iron"}`}>{aed(variant.price)}</span>
      {pct && variant.compareAt && <s className={`tabular text-steel ${old}`}>{aed(variant.compareAt)}</s>}
      {badge && pct && <span className="rounded bg-plate-red px-1.5 py-0.5 text-xs font-bold text-white">-{pct}%</span>}
    </span>
  );
}
