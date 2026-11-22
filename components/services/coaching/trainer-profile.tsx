"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, ChevronIcon } from "@/components/shop/icons";
import { Stars } from "@/components/shop/stars";
import { btnPrimary, Skeleton, wrap } from "@/components/shop/ui";
import { aed } from "@/lib/format";
import { PACKAGES, fmtDateKey, fmtDateTime, packagePrice, trainerById, useCoaching, type PackageId, type Trainer } from "@/lib/coaching";
import { AwardIcon, GlobeIcon, ShieldCheckIcon, TrainerPhoto, VideoIcon, card, eyebrow, languageList, packageName, trainerTitle, useC } from "./shared";
import { SlotPicker } from "./slot-picker";
import type { CKey } from "./strings";

export function TrainerProfile() {
  const { trainerId } = useParams<{ trainerId: string }>();
  const { t } = useC();
  const { trainers } = useCoaching();
  const trainer = trainerById(trainers, trainerId);

  if (!trainer) {
    return (
      <div className={`${wrap} py-20 text-center`}>
        <h1 className="display text-4xl">{t("profile.missing.title")}</h1>
        <p className="mx-auto mt-3 max-w-md text-steel">{t("profile.missing.body")}</p>
        <Link href="/coaching#trainers" className={`${btnPrimary} mt-6 h-12`}>
          {t("profile.missing.cta")}
        </Link>
      </div>
    );
  }
  return <Profile trainer={trainer} />;
}

function Profile({ trainer }: { trainer: Trainer }) {
  const { t, locale } = useC();
  return (
    <div className="bg-white">
      <div className={`${wrap} pb-24 pt-4 lg:pb-14 lg:pt-6`}>
        <nav aria-label={t("profile.crumbs")} className="mb-4 flex items-center gap-1.5 text-[13px] text-steel">
          <Link href="/coaching" className="hover:text-iron hover:underline">
            {t("nav.coaching")}
          </Link>
          <ChevronIcon className="size-3.5 rtl:rotate-180" />
          <span className="text-iron">{trainer.name}</span>
        </nav>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_430px]">
          {/* intro */}
          <header className="flex flex-col gap-5 sm:flex-row sm:gap-6 lg:col-start-1">
            <TrainerPhoto trainer={trainer} sizes="(min-width: 640px) 240px, 92vw" priority className="aspect-[4/3.4] w-full shrink-0 rounded-lg sm:aspect-[4/5] sm:w-56 lg:w-60" position="object-top" />
            <div className="min-w-0 flex-1">
              <p className={eyebrow}>{t("profile.eyebrow")}</p>
              <h1 className="display mt-1.5 text-[2.4rem] sm:text-5xl">{trainer.name}</h1>
              <p className="mt-2 text-base text-steel sm:text-lg">{trainerTitle(t, trainer.id)}</p>
              <Stars rating={trainer.rating} count={trainer.reviewCount} className="mt-3 !text-sm" size="size-4" />
              <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line text-center">
                {[
                  { v: String(trainer.yearsExp), l: t("profile.years") },
                  { v: trainer.rating.toFixed(1), l: t("profile.rating") },
                  { v: aed(trainer.pricePerSession), l: t("profile.perSession") },
                ].map((s) => (
                  <div key={s.l} className="bg-white px-2 py-3">
                    <dd className="tabular text-lg font-bold sm:text-xl">{s.v}</dd>
                    <dt className="mt-0.5 text-[11px] text-steel sm:text-xs">{s.l}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex items-start gap-2 text-sm text-steel">
                <GlobeIcon className="mt-0.5 size-4 shrink-0" />
                <span>
                  {t("profile.speaks")} <span className="font-medium text-iron">{languageList(t, trainer.languages)}</span>
                </span>
              </p>
            </div>
          </header>

          {/* booking panel: second in the DOM so it sits right under the intro on phones */}
          <aside id="book" className="scroll-mt-20 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-24">
              <BookingPanel trainer={trainer} />
            </div>
          </aside>

          <div className="space-y-9 lg:col-start-1">
            <section aria-labelledby="about-h">
              <h2 id="about-h" className="display text-2xl sm:text-3xl">
                {t("profile.about", { name: trainer.name.split(" ")[0] })}
              </h2>
              <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-iron/90">{trainer.bio}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={t("profile.specialties")}>
                {trainer.specialties.map((s) => (
                  <li key={s} className="rounded-full bg-band px-3.5 py-1.5 text-sm font-medium">
                    {t(`spec.${s}` as CKey)}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="certs-h">
              <h2 id="certs-h" className="display text-2xl sm:text-3xl">
                {t("profile.certs")}
              </h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {trainer.certifications.map((c) => (
                  <li key={c} className={`${card} flex items-center gap-3 px-4 py-3 text-sm font-medium`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-band text-iron">
                      <AwardIcon className="size-[18px]" />
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="rev-h">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 id="rev-h" className="display text-2xl sm:text-3xl">
                  {t("profile.reviews")}
                </h2>
                <Stars rating={trainer.rating} count={trainer.reviewCount} className="!text-sm" size="size-4" />
              </div>
              <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
                {trainer.reviews.map((r) => (
                  <li key={r.id} className="px-4 py-4 sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <p className="flex items-center gap-2 text-sm font-bold">
                        <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-band text-xs">
                          {r.name[0]}
                        </span>
                        {r.name}
                        <span className="rounded bg-[#e5f6ec] px-1.5 py-0.5 text-[10px] font-bold text-[#13693a]">{t("profile.verified")}</span>
                      </p>
                      <p className="text-xs text-steel">{fmtDateKey(r.date, locale, "short")}</p>
                    </div>
                    <Stars rating={r.rating} className="mt-2" />
                    <p className="mt-1.5 text-sm leading-relaxed text-iron/90">{r.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      {/* phone: sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <p className="text-xs text-steel">
            {t("common.from")}
            <span className="tabular block text-lg font-bold leading-5 text-iron">{aed(trainer.pricePerSession)}</span>
          </p>
          <a href="#book" className={`${btnPrimary} h-12 flex-1 sm:flex-none sm:px-8`}>
            {t("profile.bookCta")}
          </a>
        </div>
      </div>
    </div>
  );
}

function BookingPanel({ trainer }: { trainer: Trainer }) {
  const { t, locale } = useC();
  const router = useRouter();
  const { bookings, nowMs, ready } = useCoaching();
  const [pkg, setPkg] = useState<PackageId>("single");
  const [slot, setSlot] = useState<string | null>(null);
  const chosen = PACKAGES.find((p) => p.id === pkg) ?? PACKAGES[0];

  const next = () => {
    if (!slot) return;
    const q = new URLSearchParams({ trainer: trainer.id, package: pkg, at: slot });
    router.push(`/coaching/book?${q.toString()}`);
  };

  return (
    <section aria-labelledby="book-h" className="rounded-lg border border-line bg-white p-4 shadow-[0_8px_28px_rgba(26,29,33,0.08)] sm:p-5">
      <h2 id="book-h" className="display text-2xl">
        {t("panel.title")}
      </h2>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-steel">
        <VideoIcon className="size-4" />
        {t("panel.sub")}
      </p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold">{t("panel.package")}</legend>
        <div className="grid gap-2">
          {PACKAGES.map((p) => (
            <label
              key={p.id}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-line px-3.5 py-2.5 transition-colors hover:border-iron has-[:checked]:border-iron has-[:checked]:bg-band has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plate-blue"
            >
              <input type="radio" name="package" value={p.id} checked={pkg === p.id} onChange={() => setPkg(p.id)} className="size-4 shrink-0 accent-plate-red" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                  {packageName(t, p.id)}
                  {p.popular && <span className="rounded bg-plate-red px-1.5 py-0.5 text-[10px] font-bold text-white">{t("packages.popular")}</span>}
                </span>
                <span className="block text-xs text-steel">{t(`pkg.${p.id}.tag` as CKey)}</span>
              </span>
              <span className="tabular text-sm font-bold">{aed(packagePrice(p, trainer))}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <h3 className="mb-2 text-sm font-bold">{t("panel.when")}</h3>
        {!ready ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-[4.5rem]" />
            <Skeleton className="h-28" />
          </div>
        ) : (
          <SlotPicker trainer={trainer} bookings={bookings} nowMs={nowMs} value={slot} onChange={setSlot} />
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        {slot ? (
          <p className="mb-3 flex items-start gap-2 text-sm">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-plate-green" />
            <span>
              <span className="font-semibold">{fmtDateTime(slot, locale)}</span>
              <span className="text-steel"> · {t("panel.mins", { n: chosen.durationMin })}</span>
            </span>
          </p>
        ) : (
          <p className="mb-3 text-sm text-steel">{t("panel.hint")}</p>
        )}
        <button type="button" onClick={next} disabled={!slot} className={`${btnPrimary} h-12 w-full text-[15px]`}>
          {t("panel.continue", { price: aed(packagePrice(chosen, trainer)) })}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-steel">
          <ShieldCheckIcon className="size-4 shrink-0" />
          {t("panel.free")}
        </p>
      </div>
    </section>
  );
}
