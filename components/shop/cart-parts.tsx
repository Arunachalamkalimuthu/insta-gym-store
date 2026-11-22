"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductArt } from "@/components/product-art";
import { aed, variantLabel } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import { flavourColors } from "@/lib/mock-data";
import { brandById } from "@/lib/selectors";
import { cart, type ResolvedLine } from "@/lib/store";
import type { Totals } from "@/lib/format";
import { TrashIcon } from "./icons";
import { QtyStepper } from "./qty-stepper";
import { btnSecondary, inputCls } from "./ui";
import { productPath } from "@/lib/routes";

export function CartLineItem({ r, compact = false }: { r: ResolvedLine; compact?: boolean }) {
  const { t } = useLocale();
  const { product, variant, line } = r;
  const brand = brandById(product.brandId);
  return (
    <li className="flex gap-3 py-4">
      <Link
        href={productPath(product.slug)}
        className={`shrink-0 overflow-hidden rounded-lg border border-line bg-[#f4f5f6] ${compact ? "size-20" : "size-24 sm:size-28"}`}
      >
        <ProductArt
          image={product.image}
          form={product.form}
          color={product.labelColor}
          accent={variant.flavour ? flavourColors[variant.flavour] : undefined}
          brand={brand?.name ?? ""}
          name={product.name}
          className="size-full"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link href={productPath(product.slug)} className="text-sm font-semibold leading-snug hover:text-plate-red">
          {product.name}
        </Link>
        <p className="text-xs text-steel">{brand?.name} · {variantLabel(variant)}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <QtyStepper
            value={line.qty}
            max={Math.max(1, variant.stock)}
            onChange={(n) => cart.setQty(variant.id, n)}
            label={`${product.name} ${t("product.qty")}`}
          />
          <span className="tabular text-sm font-bold">{aed(r.lineTotal)}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => cart.remove(variant.id)}
        className="-me-1 h-fit rounded-md p-1.5 text-steel hover:bg-band hover:text-iron"
        aria-label={`${t("cart.remove")} ${product.name}`}
      >
        <TrashIcon className="size-4" />
      </button>
    </li>
  );
}

export function FreeDeliveryBar({ gap, threshold }: { gap: number; threshold: number }) {
  const { t } = useLocale();
  const pct = Math.max(0, Math.min(100, ((threshold - gap) / threshold) * 100));
  return (
    <div>
      <p className="text-sm font-medium">{gap > 0 ? t("cart.freeGap", { v: aed(gap) }) : t("cart.freeReached")}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-[width] ${gap > 0 ? "bg-plate-red" : "bg-plate-green"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CouponBox({ appliedCode }: { appliedCode: string | null }) {
  const { t } = useLocale();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  if (appliedCode) {
    return (
      <div className="flex items-center justify-between rounded-md border border-plate-green/40 bg-white px-3 py-2.5 text-sm">
        <span className="font-semibold text-plate-green">{t("cart.applied", { code: appliedCode })}</span>
        <button type="button" className="text-steel underline hover:text-iron" onClick={() => cart.removeCoupon()}>
          {t("cart.remove")}
        </button>
      </div>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!code.trim()) return;
        const res = cart.applyCoupon(code);
        if (res.ok) {
          setCode("");
          setError("");
        } else setError(res.reason);
      }}
    >
      <label htmlFor="coupon" className="mb-1.5 block text-sm font-medium">
        {t("cart.coupon")}
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className={inputCls}
          autoCapitalize="characters"
          aria-invalid={!!error}
          aria-describedby="coupon-msg"
        />
        <button type="submit" className={`${btnSecondary} shrink-0`}>
          {t("cart.apply")}
        </button>
      </div>
      <p id="coupon-msg" role="alert" className="mt-1.5 text-xs text-plate-red-dark empty:hidden">
        {error}
      </p>
      <p className="mt-1.5 text-xs text-steel">{t("cart.demoCodes")}</p>
    </form>
  );
}

export function TotalsTable({ totals, couponCode, estimate = false }: { totals: Totals; couponCode?: string | null; estimate?: boolean }) {
  const { t } = useLocale();
  const row = "flex justify-between gap-4 py-1 text-sm";
  return (
    <dl>
      <div className={row}>
        <dt className="text-steel">{t("cart.subtotal")}</dt>
        <dd className="tabular">{aed(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 && (
        <div className={row}>
          <dt className="text-steel">
            {t("cart.discount")}
            {couponCode ? ` (${couponCode})` : ""}
          </dt>
          <dd className="tabular text-plate-green">-{aed(totals.discount)}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-steel">
          {t("cart.delivery")}
          {estimate ? ` (${t("cart.estimate")})` : ""}
        </dt>
        <dd className="tabular">{totals.deliveryFee === 0 ? t("cart.free") : aed(totals.deliveryFee)}</dd>
      </div>
      {totals.codFee > 0 && (
        <div className={row}>
          <dt className="text-steel">{t("cart.codFee")}</dt>
          <dd className="tabular">{aed(totals.codFee)}</dd>
        </div>
      )}
      <div className="mt-2 flex justify-between gap-4 border-t border-line pt-3 text-base font-bold">
        <dt>{t("cart.total")}</dt>
        <dd className="tabular">{aed(totals.total)}</dd>
      </div>
      <p className="mt-1 text-xs text-steel">{t("cart.vat", { v: aed(totals.vat) })}</p>
    </dl>
  );
}
