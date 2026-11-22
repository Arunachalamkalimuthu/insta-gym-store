"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { StatusPill } from "@/components/account/ui";
import { StatusTracker } from "@/components/shop/status-tracker";
import { btnPrimary, btnSecondary, inputCls, Skeleton, wrap } from "@/components/shop/ui";
import { useCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import { orderPath, trackPath } from "@/lib/routes";
import { useDemoData, useHydrated, usePlacedHere } from "@/lib/store";
import { findOrder, isMine, myOrders, normalizeOrderId, phoneKey } from "@/lib/track";

type Errors = { id?: string; phone?: string };

function TrackSkeleton() {
  return (
    <div className={`${wrap} py-10`}>
      <Skeleton className="h-14 w-72" />
      <Skeleton className="mt-6 h-40 w-full max-w-3xl" />
    </div>
  );
}

function TrackForm() {
  const { t } = useLocale();
  const router = useRouter();
  const sp = useSearchParams();
  const hydrated = useHydrated();
  const orders = useDemoData().orders;
  const user = useCurrentUser();
  const placedHere = usePlacedHere();

  const paramId = normalizeOrderId(sp.get("id") ?? "");
  const [id, setId] = useState(paramId);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [notFound, setNotFound] = useState(false);
  const [lookupId, setLookupId] = useState<string | null>(null);

  if (!hydrated) return <TrackSkeleton />;

  const viewer = { userId: user?.id ?? null, placedHere };
  const mine = myOrders(orders, viewer).slice(0, 5);
  // The customer's own order (signed in, or placed in this browser) opens straight away.
  const paramOrder = paramId ? orders.find((o) => o.id === paramId) : undefined;
  const autoId = paramOrder && isMine(paramOrder, viewer) ? paramOrder.id : null;
  const shownId = lookupId ?? autoId;
  const shown = shownId ? orders.find((o) => o.id === shownId) : undefined; // live: follows admin status changes

  const showOrder = (orderId: string) => {
    setLookupId(null);
    setNotFound(false);
    router.replace(trackPath(orderId), { scroll: false });
  };
  const trackAnother = () => {
    setLookupId(null);
    setNotFound(false);
    setId("");
    setPhone("");
    router.replace(trackPath(), { scroll: false });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (!normalizeOrderId(id)) errs.id = t("track.idRequired");
    if (phoneKey(phone).length !== 9) errs.phone = t("track.phoneRequired");
    setErrors(errs);
    if (errs.id || errs.phone) {
      setNotFound(false);
      document.getElementById(errs.id ? "order-id" : "order-phone")?.focus();
      return;
    }
    const match = findOrder(orders, id, phone);
    setLookupId(match?.id ?? null);
    setNotFound(!match);
  };

  const field = (key: keyof Errors) => ({
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `order-${key}-err` : undefined,
  });

  return (
    <div className={`${wrap} py-8 lg:py-12`}>
      <div className="mx-auto max-w-3xl">
        <h1 className="display text-4xl sm:text-5xl">{t("track.title")}</h1>

        {shown ? (
          <section className="mt-6 rounded-lg border border-line bg-white p-5" aria-live="polite">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="tabular text-2xl font-bold">{shown.id}</h2>
              <Link href={orderPath(shown.id)} className="inline-flex min-h-11 items-center text-sm font-semibold text-plate-red hover:underline">
                {t("track.details")}
              </Link>
            </div>
            <StatusTracker order={shown} />
            <button type="button" onClick={trackAnother} className={`${btnSecondary} mt-6 min-h-11`}>
              {t("track.other")}
            </button>
          </section>
        ) : (
          <>
            <p className="mt-3 text-steel">{t("track.body")}</p>
            <form noValidate onSubmit={submit} className="mt-6 grid gap-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-2">
              <div>
                <label htmlFor="order-id" className="mb-1.5 block text-sm font-medium">
                  {t("confirm.number")}
                </label>
                <input
                  id="order-id"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className={`${inputCls} min-h-11`}
                  placeholder="IG-10234"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  dir="ltr"
                  {...field("id")}
                />
                {errors.id && (
                  <p id="order-id-err" className="mt-1 text-xs font-medium text-plate-red-dark">
                    {errors.id}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="order-phone" className="mb-1.5 block text-sm font-medium">
                  {t("checkout.phone")}
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`${inputCls} min-h-11`}
                  placeholder="050 123 4567"
                  dir="ltr"
                  {...field("phone")}
                />
                {errors.phone && (
                  <p id="order-phone-err" className="mt-1 text-xs font-medium text-plate-red-dark">
                    {errors.phone}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className={`${btnPrimary} min-h-11`}>
                  {t("track.find")}
                </button>
              </div>
            </form>
            {notFound && (
              <div role="alert" className="mt-5 rounded-md border-s-4 border-plate-red bg-band px-4 py-3 text-sm">
                <p>{t("track.notFound")}</p>
                <p className="mt-1 text-steel">{t("track.demoNote")}</p>
              </div>
            )}
          </>
        )}

        {mine.length > 0 && (
          <section aria-labelledby="track-yours" className="mt-8">
            <h2 id="track-yours" className="text-lg font-bold">
              {t("track.yours")}
            </h2>
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-white">
              {mine.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="tabular font-bold">{o.id}</span>
                      <StatusPill status={o.status} />
                    </span>
                    <span className="mt-0.5 block text-xs text-steel">{formatDate(o.createdAt)}</span>
                  </span>
                  {o.id === shown?.id ? null : (
                    <button type="button" onClick={() => showOrder(o.id)} className={`${btnSecondary} min-h-11`} aria-label={`${t("track.track")} ${o.id}`}>
                      {t("track.track")}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<TrackSkeleton />}>
      <TrackForm />
    </Suspense>
  );
}
