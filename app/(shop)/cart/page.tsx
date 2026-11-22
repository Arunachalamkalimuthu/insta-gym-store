"use client";

import Link from "next/link";
import { CartLineItem, CouponBox, FreeDeliveryBar, TotalsTable } from "@/components/shop/cart-parts";
import { PaymentBadges } from "@/components/shop/payment-badges";
import { useCartView } from "@/components/shop/use-cart-view";
import { btnPrimary, Skeleton, wrap } from "@/components/shop/ui";
import { useLocale } from "@/lib/i18n";
import { useHydrated } from "@/lib/store";

export default function CartPage() {
  const { t } = useLocale();
  const hydrated = useHydrated();
  const v = useCartView();

  if (!hydrated) {
    return (
      <div className={`${wrap} py-10`}>
        <Skeleton className="h-12 w-48" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
    );
  }
  return (
    <div className={`${wrap} py-8 lg:py-12`}>
      <h1 className="display text-4xl sm:text-5xl">
        {t("cart.title")} <span className="tabular text-xl text-steel">({t("cart.items", { n: v.count })})</span>
      </h1>
      {v.lines.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-[#cfd3d8] bg-band p-10 text-center">
          <p className="text-steel">{t("cart.empty")}</p>
          <Link href="/shop" className={`${btnPrimary} mt-5`}>
            {t("cart.continue")}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-12">
          <ul className="self-start divide-y divide-line rounded-lg border border-line bg-white px-4">
            {v.lines.map((r) => (
              <CartLineItem key={r.variant.id} r={r} />
            ))}
          </ul>
          <aside className="space-y-5 self-start rounded-lg border border-line bg-white p-5 lg:sticky lg:top-40">
            <FreeDeliveryBar gap={v.totals.freeDeliveryGap} threshold={v.data.settings.freeDeliveryThreshold} />
            <CouponBox appliedCode={v.couponCode} />
            <TotalsTable totals={v.totals} couponCode={v.couponCode} estimate />
            <Link href="/checkout" className={`${btnPrimary} w-full`}>
              {t("cart.checkout")}
            </Link>
            <Link href="/shop" className="block text-center text-sm font-semibold text-plate-red hover:underline">
              {t("cart.continue")}
            </Link>
            <div className="border-t border-line pt-4">
              <p className="mb-2 text-xs text-steel">{t("cart.weAccept")}</p>
              <PaymentBadges />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
