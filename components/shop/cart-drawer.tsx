"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useLocale } from "@/lib/i18n";
import { CartLineItem, CouponBox, FreeDeliveryBar, TotalsTable } from "./cart-parts";
import { CloseIcon } from "./icons";
import { Sheet } from "./sheet";
import { useCartView } from "./use-cart-view";
import { btnPrimary, btnSecondary } from "./ui";

export function CartDrawer() {
  const { t } = useLocale();
  const v = useCartView();
  const close = useCallback(() => v.cart.setOpen(false), [v.cart]);
  return (
    <Sheet open={v.open} onClose={close} label={t("cart.title")} side="end">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-lg font-bold">
          {t("cart.title")} <span className="tabular text-base text-steel">({v.count})</span>
        </h2>
        <button type="button" onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-band" aria-label={t("common.close")}>
          <CloseIcon />
        </button>
      </div>
      {v.lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-start gap-4 p-4">
          <p className="text-sm text-steel">{t("cart.empty")}</p>
          <Link href="/shop" onClick={close} className={btnPrimary}>
            {t("cart.continue")}
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-4">
            <ul className="divide-y divide-line">
              {v.lines.map((r) => (
                <CartLineItem key={r.variant.id} r={r} compact />
              ))}
            </ul>
          </div>
          <div className="space-y-4 border-t border-line bg-white p-4">
            <FreeDeliveryBar gap={v.totals.freeDeliveryGap} threshold={v.data.settings.freeDeliveryThreshold} />
            <CouponBox appliedCode={v.couponCode} />
            <TotalsTable totals={v.totals} couponCode={v.couponCode} estimate />
            <div className="grid gap-2">
              <Link href="/checkout" onClick={close} className={btnPrimary}>
                {t("cart.checkout")}
              </Link>
              <Link href="/cart" onClick={close} className={btnSecondary}>
                {t("cart.title")}
              </Link>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}
