"use client";

import Link from "next/link";
import { aed } from "@/lib/format";
import { LOWEST_PRICE } from "@/lib/membership";
import { ClassImage } from "@/components/services/classes/common";
import { ArrowIcon } from "@/components/shop/icons";
import { btnPrimary, wrap } from "@/components/shop/ui";
import { fmt, useS } from "./common";

/** Wide, bold home-page section that sells joining the physical gym. */
export function JoinGymBand({ className = "" }: { className?: string }) {
  const { s } = useS();
  return (
    <section aria-labelledby="join-band-h" className={`bg-iron text-white ${className}`}>
      <div className={`${wrap} grid items-center gap-6 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-14`}>
        <div className="relative isolate aspect-[16/10] overflow-hidden rounded-xl bg-rubber lg:order-2 lg:aspect-[4/3]">
          <ClassImage src="/classes/strength-lab.jpg" alt="" sizes="(min-width: 1024px) 45vw, 92vw" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-3 start-3 rounded-lg bg-white px-3.5 py-2 text-iron shadow-lg sm:bottom-5 sm:start-5">
            <p className="text-[11px] font-bold text-steel">{s.bandFrom}</p>
            <p className="tabular text-2xl font-extrabold leading-none">
              {aed(LOWEST_PRICE)}
              <span className="text-sm font-semibold text-steel">{s.perMonth}</span>
            </p>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-white/70">{s.bandKicker}</p>
          <h2 id="join-band-h" className="display mt-2 text-[2.6rem] sm:text-6xl">
            {s.bandTitle}
          </h2>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-plate-red px-3.5 py-1.5 text-sm font-bold">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-white" />
            {s.promo}
          </p>
          <p className="mt-4 max-w-xl text-white/80">{s.bandBody}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/join" className={`${btnPrimary} min-h-12 px-7 text-base`}>
              {s.joinNow}
              <ArrowIcon className="size-4 rtl:rotate-180" />
            </Link>
            <Link href="/join/trial" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/70 px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-iron">
              {s.bookTrial}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Compact card for sidebars and the end of other pages. */
export function JoinGymCard({ className = "" }: { className?: string }) {
  const { s } = useS();
  return (
    <aside aria-labelledby="join-card-h" className={`overflow-hidden rounded-xl border border-line bg-white ${className}`}>
      <div className="relative aspect-[16/7] bg-iron">
        <ClassImage src="/banners/hero-3.jpg" alt="" sizes="(min-width: 1024px) 24rem, 92vw" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <p className="absolute bottom-2.5 start-3 rounded-full bg-plate-red px-2.5 py-1 text-xs font-bold text-white">{s.promoShort}</p>
      </div>
      <div className="p-4">
        <h2 id="join-card-h" className="display text-3xl">
          {s.cardTitle}
        </h2>
        <p className="mt-1.5 text-sm text-steel">{s.cardBody}</p>
        <p className="tabular mt-2 text-sm font-bold">{fmt(s.fromPrice, { price: aed(LOWEST_PRICE) })}</p>
        <div className="mt-3 grid gap-2">
          <Link href="/join" className={`${btnPrimary} min-h-11`}>
            {s.joinNow}
          </Link>
          <Link href="/join/trial" className="inline-flex min-h-11 items-center justify-center rounded-md text-sm font-semibold text-plate-red hover:underline">
            {s.bookTrial}
          </Link>
        </div>
      </div>
    </aside>
  );
}
