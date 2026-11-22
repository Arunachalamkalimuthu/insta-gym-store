"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductArt } from "@/components/product-art";
import { discountPercent } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import { flavourColors } from "@/lib/mock-data";
import { brandById, cheapestVariant, totalStock } from "@/lib/selectors";
import { cart } from "@/lib/store";
import type { Product } from "@/lib/types";
import { HeartIcon } from "./icons";
import { Price } from "./price";
import { Stars } from "./stars";
import { productPath } from "@/lib/routes";

export function ProductCard({ product }: { product: Product }) {
  const { t } = useLocale();
  const [liked, setLiked] = useState(false); // visual only in the demo
  const v = cheapestVariant(product);
  const brand = brandById(product.brandId);
  const out = totalStock(product) === 0;
  const prices = new Set(product.variants.map((x) => x.price));
  const accent = v.flavour ? flavourColors[v.flavour] : undefined;
  const pct = discountPercent(v);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-[0_6px_18px_rgba(26,29,33,0.09)] focus-within:shadow-[0_6px_18px_rgba(26,29,33,0.09)]">
      <div className="relative bg-[#f4f5f6]">
        <Link href={productPath(product.slug)} className="block" aria-label={`${brand?.name ?? ""} ${product.name}`} tabIndex={-1}>
          <ProductArt
            image={product.image}
            form={product.form}
            color={product.labelColor}
            accent={accent}
            brand={brand?.name ?? ""}
            name={product.name}
            className={`aspect-square w-full transition-transform duration-300 group-hover:scale-[1.04] ${out ? "opacity-50 grayscale" : ""}`}
          />
        </Link>
        {out ? (
          <span className="absolute start-2 top-2 rounded bg-iron px-1.5 py-0.5 text-[11px] font-bold text-white">{t("product.outOfStock")}</span>
        ) : (
          pct && <span className="tabular absolute start-2 top-2 rounded bg-plate-red px-1.5 py-0.5 text-[11px] font-bold text-white">-{pct}%</span>
        )}
        <button
          type="button"
          onClick={() => setLiked((l) => !l)}
          aria-pressed={liked}
          aria-label={`${t("card.wishlist")}: ${product.name}`}
          className="absolute end-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-white/95 text-iron shadow-sm transition-colors hover:text-plate-red"
        >
          <HeartIcon className={`size-[18px] ${liked ? "fill-plate-red text-plate-red" : ""}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="truncate text-xs text-steel">{brand?.name}</p>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-[13px] font-semibold leading-5">
          <Link href={productPath(product.slug)} className="after:absolute after:inset-0 after:z-0 hover:text-plate-red">
            {product.name}
          </Link>
        </h3>
        <Stars rating={product.rating} count={product.reviewCount} />
        <div className="mt-0.5">
          <Price variant={v} from={prices.size > 1} size="md" />
        </div>
        <button
          type="button"
          disabled={out}
          onClick={() => cart.add(product.id, v.id, 1)}
          className="relative z-10 mt-2 inline-flex w-full items-center justify-center rounded-md bg-plate-red px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-plate-red-dark disabled:cursor-not-allowed disabled:bg-[#e3e5e8] disabled:text-steel"
          aria-label={`${out ? t("product.outOfStock") : t("product.addToCart")}: ${product.name}`}
        >
          {out ? t("product.outOfStock") : t("product.addToCart")}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ products, cols = "lg:grid-cols-4" }: { products: Product[]; cols?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4 ${cols}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
