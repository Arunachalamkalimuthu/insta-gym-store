"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { OrderItems, PAYMENT_LABEL } from "@/components/shop/order-bits";
import { StatusTracker } from "@/components/shop/status-tracker";
import { TotalsTable } from "@/components/shop/cart-parts";
import { CheckIcon } from "@/components/shop/icons";
import { btnPrimary, btnSecondary, Skeleton, wrap } from "@/components/shop/ui";
import { vatIncluded } from "@/lib/format";
import { useAcc } from "@/components/account/strings";
import { useCurrentUser } from "@/lib/auth";
import { useLocale } from "@/lib/i18n";
import { useDemoData, useHydrated } from "@/lib/store";

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLocale();
  const { a: ax } = useAcc();
  const user = useCurrentUser();
  const hydrated = useHydrated();
  const order = useDemoData().orders.find((o) => o.id === id);

  if (!hydrated) {
    return (
      <div className={`${wrap} py-10`}>
        <Skeleton className="h-16 w-72" />
        <Skeleton className="mt-6 h-48 w-full" />
      </div>
    );
  }
  if (!order) {
    return (
      <div className={`${wrap} py-20`}>
        <h1 className="display text-4xl">{t("order.notFound")}</h1>
        <p className="mt-3 text-steel">{t("track.notFound")}</p>
        <Link href="/track" className={`${btnPrimary} mt-6`}>
          {t("track.title")}
        </Link>
      </div>
    );
  }
  const a = order.address;
  const totals = {
    subtotal: order.subtotal,
    discount: order.discount,
    deliveryFee: order.deliveryFee,
    codFee: order.codFee,
    total: order.total,
    vat: vatIncluded(order.total),
    freeDeliveryGap: 0,
  };
  return (
    <div className={`${wrap} py-8 lg:py-12`}>
      <p className="inline-flex items-center gap-2 rounded-full bg-[#e8f6ee] px-3 py-1 text-sm font-semibold text-plate-green">
        <CheckIcon className="size-4" />
        {t("confirm.title")}
      </p>
      <h1 className="tabular mt-3 text-3xl font-bold sm:text-4xl">
        <span className="sr-only">{t("confirm.number")} </span>
        {order.id}
      </h1>
      <p className="mt-4 max-w-xl text-steel">
        {t("confirm.body", { name: order.customer.name, email: order.customer.email, phone: order.customer.phone })}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-12">
        <div className="space-y-6">
          <div className="rounded-lg border border-line bg-white px-4">
            <OrderItems order={order} />
          </div>
          <div className="max-w-sm rounded-lg border border-line bg-white p-4">
            <TotalsTable totals={totals} couponCode={order.couponCode} />
          </div>
          <div className="grid gap-6 rounded-lg border border-line bg-white p-5 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-bold">{t("checkout.address")}</h2>
              <address className="mt-2 text-sm not-italic leading-relaxed text-steel">
                {order.customer.name}
                <br />
                {a.building}, {a.street}
                <br />
                {a.area}, {a.emirate}
                {a.notes && (
                  <>
                    <br />
                    {a.notes}
                  </>
                )}
              </address>
            </div>
            <div>
              <h2 className="text-sm font-bold">{t("checkout.payment")}</h2>
              <p className="mt-2 text-sm text-steel">{PAYMENT_LABEL[order.payment]}</p>
              <h2 className="mt-4 text-sm font-bold">{t("checkout.delivery")}</h2>
              <p className="mt-2 text-sm text-steel">{order.deliverySpeed === "express" ? t("checkout.express") : t("checkout.standard")}</p>
            </div>
          </div>
        </div>
        <div className="space-y-6 self-start">
          <aside className="rounded-lg border border-line bg-white p-5">
            <h2 className="mb-4 text-lg font-bold">{t("track.title")}</h2>
            <StatusTracker order={order} />
          </aside>
          {!user && (
            <aside className="rounded-lg border border-line bg-band p-5">
              <h2 className="text-lg font-bold">{ax("oc.title")}</h2>
              <p className="mt-1 text-sm text-steel">{ax("oc.body")}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4">
                <Link href={`/account/signup?email=${encodeURIComponent(order.customer.email)}`} className={`${btnPrimary} min-h-11`}>
                  {ax("oc.cta")}
                </Link>
                <Link href="/account/login" className="inline-flex min-h-11 items-center text-sm font-semibold text-plate-red hover:underline">
                  {ax("oc.have")}
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop" className={btnPrimary}>
          {t("cart.continue")}
        </Link>
        <Link href={`/track?id=${order.id}`} className={btnSecondary}>
          {t("confirm.track")}
        </Link>
      </div>
    </div>
  );
}
