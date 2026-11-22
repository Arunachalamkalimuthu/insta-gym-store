"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { StatusTracker } from "@/components/shop/status-tracker";
import { btnPrimary, inputCls, lastNine, Skeleton, wrap } from "@/components/shop/ui";
import { useLocale } from "@/lib/i18n";
import { useDemoData } from "@/lib/store";
import type { Order } from "@/lib/types";
import { orderPath } from "@/lib/routes";

function TrackForm() {
  const { t } = useLocale();
  const orders = useDemoData().orders;
  const sp = useSearchParams();
  const [id, setId] = useState(sp.get("id") ?? "");
  const [phone, setPhone] = useState("");
  const [found, setFound] = useState<Order | null>(null);
  const [error, setError] = useState(false);

  return (
    <div className={`${wrap} max-w-3xl py-8 lg:py-12`} style={{ maxWidth: "48rem" }}>
      <h1 className="display text-4xl sm:text-5xl">{t("track.title")}</h1>
      <p className="mt-3 text-steel">{t("track.body")}</p>
      <form
        className="mt-6 grid gap-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const key = id.trim().toUpperCase().replace(/^#/, "");
          const wanted = key.startsWith("IG-") ? key : `IG-${key}`;
          const match = orders.find((o) => o.id.toUpperCase() === wanted && lastNine(o.customer.phone) === lastNine(phone) && lastNine(phone).length === 9);
          setFound(match ?? null);
          setError(!match);
        }}
      >
        <div>
          <label htmlFor="order-id" className="mb-1.5 block text-sm font-medium">
            {t("confirm.number")}
          </label>
          <input id="order-id" value={id} onChange={(e) => setId(e.target.value)} className={inputCls} placeholder="IG-10234" required dir="ltr" />
        </div>
        <div>
          <label htmlFor="order-phone" className="mb-1.5 block text-sm font-medium">
            {t("checkout.phone")}
          </label>
          <input id="order-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} placeholder="050 123 4567" required dir="ltr" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className={btnPrimary}>
            {t("track.find")}
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="mt-5 rounded-md border-s-4 border-plate-red bg-band px-4 py-3 text-sm">
          {t("track.notFound")}
        </p>
      )}
      {found && (
        <section className="mt-8 rounded-lg border border-line bg-white p-5" aria-live="polite">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="tabular text-2xl font-bold">{found.id}</h2>
            <Link href={orderPath(found.id)} className="text-sm font-semibold text-plate-red hover:underline">
              {t("checkout.summary")}
            </Link>
          </div>
          <StatusTracker order={found} />
        </section>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className={`${wrap} py-10`}>
          <Skeleton className="h-14 w-72" />
        </div>
      }
    >
      <TrackForm />
    </Suspense>
  );
}
