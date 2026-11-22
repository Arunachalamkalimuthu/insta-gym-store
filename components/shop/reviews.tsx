"use client";

import { formatDate } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { Stars } from "./stars";

export function Reviews({ product }: { product: Product }) {
  const { t } = useLocale();
  return (
    <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
      <div>
        <p className="tabular text-5xl font-bold">{product.rating.toFixed(1)}</p>
        <Stars rating={product.rating} size="size-5" className="mt-1" />
        <p className="mt-1 text-sm text-steel">
          <span className="tabular">{product.reviewCount}</span> {t("product.reviews")}
        </p>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {product.reviews.map((r) => (
          <li key={r.id} className="py-5">
            <Stars rating={r.rating} size="size-4" />
            <h3 className="mt-1.5 font-semibold">{r.title}</h3>
            <p className="mt-1 text-sm text-iron/90">{r.body}</p>
            <p className="mt-2 text-xs text-steel">
              {r.author}
              {r.verified && ` · ${t("order.verified")}`} · {formatDate(r.date)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
