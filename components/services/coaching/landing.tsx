"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowIcon, CheckIcon, ChevronDownIcon, ClockIcon } from "@/components/shop/icons";
import { wrap, btnPrimary, btnSecondary } from "@/components/shop/ui";
import { aed } from "@/lib/format";
import { LANGUAGE_ORDER, PACKAGES, SPECIALTY_ORDER, fmtDateTime, packagePrice, slotsFor, useCoaching, type LanguageId, type SpecialtyId, type Trainer } from "@/lib/coaching";
import { CalendarIcon, ChatIcon, MicIcon, PhoneOffIcon, ShieldCheckIcon, TrainerCard, TrainerPhoto, VideoIcon, chip, chipOff, chipOn, eyebrow, useC, packageName } from "./shared";
import type { CKey } from "./strings";

export function CoachingLanding() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <TrainerGrid />
      <Packages />
      <Faq />
      <FinalCta />
    </>
  );
}

// ---------------- hero ----------------
function Hero() {
  const { t } = useC();
  const { trainers } = useCoaching();
  const sara = trainers[1];
  const omar = trainers[0];
  return (
    <section className="overflow-hidden bg-iron text-white">
      <div className={`${wrap} grid items-center gap-8 py-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
            <VideoIcon className="size-4" />
            {t("hero.eyebrow")}
          </p>
          <h1 className="display mt-4 text-[2.6rem] sm:text-6xl lg:text-7xl">{t("hero.title")}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{t("hero.body")}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
            <span className="tabular text-xl font-bold text-white">{t("hero.from", { price: aed(199) })}</span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="size-4" />
              {t("hero.length")}
            </span>
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="#trainers" className={`${btnPrimary} h-12 px-6 text-[15px]`}>
              {t("hero.cta")}
              <ArrowIcon className="size-4 rtl:rotate-180" />
            </a>
            <a href="#packages" className="inline-flex h-12 items-center justify-center rounded-md border border-white/40 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-iron">
              {t("hero.cta2")}
            </a>
          </div>
          <ul className="mt-7 grid gap-2.5 text-sm text-white/85 sm:grid-cols-2">
            {(["hero.trust1", "hero.trust2", "hero.trust3", "hero.trust4"] as CKey[]).map((k) => (
              <li key={k} className="flex items-center gap-2">
                <CheckIcon className="size-4 shrink-0 text-[#6ee7a0]" />
                {t(k)}
              </li>
            ))}
          </ul>
        </div>

        {/* a mock of the call room */}
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none" aria-hidden="true">
          <div className="relative aspect-[4/3.3] overflow-hidden rounded-xl border border-white/15 bg-black shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:aspect-[4/3]">
            <TrainerPhoto trainer={sara} sizes="(min-width: 1024px) 45vw, 92vw" priority className="absolute inset-0" position="object-[50%_20%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35" />
            <div className="absolute start-3 top-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold backdrop-blur">
              <span className="size-2 rounded-full bg-plate-red" />
              <span className="tabular">24:18</span>
            </div>
            <div className="absolute bottom-16 start-3 rounded-md bg-black/55 px-2.5 py-1 text-xs font-semibold backdrop-blur sm:bottom-[4.5rem]">{sara.name}</div>
            <div className="absolute end-3 top-3 w-[28%] overflow-hidden rounded-lg border-2 border-white/80 shadow-lg sm:w-[24%]">
              <TrainerPhoto trainer={omar} sizes="25vw" className="aspect-[3/4] w-full" />
            </div>
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2.5">
              {[MicIcon, VideoIcon, ChatIcon].map((I, i) => (
                <span key={i} className="grid size-10 place-items-center rounded-full bg-white/20 backdrop-blur sm:size-11">
                  <I className="size-5" />
                </span>
              ))}
              <span className="grid size-10 place-items-center rounded-full bg-plate-red sm:size-11">
                <PhoneOffIcon className="size-5" />
              </span>
            </div>
          </div>
          <div className="absolute -bottom-4 start-3 hidden items-center gap-3 rounded-lg bg-white px-4 py-3 text-iron shadow-xl sm:flex">
            <span className="grid size-9 place-items-center rounded-full bg-[#e5f6ec] text-[#13693a]">
              <CalendarIcon className="size-5" />
            </span>
            <span className="text-sm">
              <span className="block font-bold">{t("hero.badge1")}</span>
              <span className="block text-xs text-steel">{t("hero.badge2")}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------- how it works ----------------
function HowItWorks() {
  const { t } = useC();
  const steps: { n: number; icon: typeof VideoIcon; title: CKey; body: CKey }[] = [
    { n: 1, icon: ShieldCheckIcon, title: "how.1.title", body: "how.1.body" },
    { n: 2, icon: CalendarIcon, title: "how.2.title", body: "how.2.body" },
    { n: 3, icon: VideoIcon, title: "how.3.title", body: "how.3.body" },
  ];
  return (
    <section className="bg-band">
      <div className={`${wrap} py-10 lg:py-14`}>
        <p className={eyebrow}>{t("how.eyebrow")}</p>
        <h2 className="display mt-2 text-[1.9rem] sm:text-4xl">{t("how.title")}</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-3 lg:gap-5">
          {steps.map((s) => (
            <li key={s.n} className="relative rounded-lg border border-line bg-white p-5 lg:p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-full bg-iron text-white">
                  <s.icon className="size-5" />
                </span>
                <span className="display tabular text-5xl text-[#e6e8eb]" aria-hidden="true">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{t(s.title)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-steel">{t(s.body)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------------- trainers ----------------
function TrainerGrid() {
  const { t, locale } = useC();
  const { trainers, bookings, nowMs, ready } = useCoaching();
  const [spec, setSpec] = useState<SpecialtyId | null>(null);
  const [lang, setLang] = useState<LanguageId | null>(null);

  const shown = useMemo(
    () => trainers.filter((tr) => (!spec || tr.specialties.includes(spec)) && (!lang || tr.languages.includes(lang))),
    [trainers, spec, lang],
  );
  const nextFor = (tr: Trainer): string | null | undefined => {
    if (!ready) return undefined;
    for (const d of slotsFor(tr, bookings, nowMs)) {
      const s = d.slots.find((x) => !x.taken);
      if (s) return fmtDateTime(s.startsAt, locale);
    }
    return null;
  };
  const specs = SPECIALTY_ORDER.filter((s) => trainers.some((tr) => tr.specialties.includes(s)));
  const langs = LANGUAGE_ORDER.filter((l) => trainers.some((tr) => tr.languages.includes(l)));

  return (
    <section id="trainers" className="scroll-mt-20">
      <div className={`${wrap} py-10 lg:py-14`}>
        <p className={eyebrow}>{t("trainers.eyebrow")}</p>
        <h2 className="display mt-2 text-[1.9rem] sm:text-4xl">{t("trainers.title")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-steel sm:text-base">{t("trainers.body")}</p>

        <div className="mt-6 space-y-2.5">
          <FilterRow label={t("filter.specialty")}>
            <button type="button" aria-pressed={!spec} onClick={() => setSpec(null)} className={`${chip} ${!spec ? chipOn : chipOff}`}>
              {t("filter.all")}
            </button>
            {specs.map((s) => (
              <button key={s} type="button" aria-pressed={spec === s} onClick={() => setSpec(spec === s ? null : s)} className={`${chip} ${spec === s ? chipOn : chipOff}`}>
                {t(`spec.${s}` as CKey)}
              </button>
            ))}
          </FilterRow>
          <FilterRow label={t("filter.language")}>
            <button type="button" aria-pressed={!lang} onClick={() => setLang(null)} className={`${chip} ${!lang ? chipOn : chipOff}`}>
              {t("filter.any")}
            </button>
            {langs.map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(lang === l ? null : l)} className={`${chip} ${lang === l ? chipOn : chipOff}`}>
                {t(`lang.${l}` as CKey)}
              </button>
            ))}
          </FilterRow>
        </div>

        <p className="mt-5 text-sm text-steel" role="status">
          {t("trainers.count", { n: shown.length })}
          {(spec || lang) && (
            <button type="button" onClick={() => { setSpec(null); setLang(null); }} className="ms-3 font-semibold text-plate-red hover:underline">
              {t("filter.clear")}
            </button>
          )}
        </p>

        {shown.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-[#cfd3d8] bg-band px-6 py-12 text-center">
            <p className="font-bold">{t("trainers.empty.title")}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-steel">{t("trainers.empty.body")}</p>
            <button type="button" onClick={() => { setSpec(null); setLang(null); }} className={`${btnSecondary} mt-4 h-11`}>
              {t("filter.clear")}
            </button>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4">
            {shown.map((tr) => (
              <li key={tr.id}>
                <TrainerCard trainer={tr} nextSlot={nextFor(tr)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden w-20 shrink-0 text-xs font-bold uppercase tracking-wide text-steel sm:block">{label}</span>
      <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {children}
      </div>
    </div>
  );
}

// ---------------- packages ----------------
function Packages() {
  const { t } = useC();
  const features: Record<string, CKey[]> = {
    single: ["pkg.single.f1", "pkg.single.f2", "pkg.single.f3"],
    pack4: ["pkg.pack4.f1", "pkg.pack4.f2", "pkg.pack4.f3", "pkg.pack4.f4"],
    monthly: ["pkg.monthly.f1", "pkg.monthly.f2", "pkg.monthly.f3", "pkg.monthly.f4"],
  };
  return (
    <section id="packages" className="scroll-mt-20 bg-band">
      <div className={`${wrap} py-10 lg:py-14`}>
        <p className={eyebrow}>{t("packages.eyebrow")}</p>
        <h2 className="display mt-2 text-[1.9rem] sm:text-4xl">{t("packages.title")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-steel sm:text-base">{t("packages.body")}</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3 md:items-stretch">
          {PACKAGES.map((p) => {
            const perSession = Math.round(packagePrice(p, { pricePerSession: 199 }) / p.sessions);
            return (
              <li key={p.id} className={`relative flex flex-col rounded-lg border bg-white p-5 lg:p-6 ${p.popular ? "border-2 border-iron shadow-[0_10px_28px_rgba(26,29,33,0.1)]" : "border-line"}`}>
                {p.popular && <span className="absolute -top-3 start-5 rounded-full bg-plate-red px-3 py-1 text-xs font-bold text-white">{t("packages.popular")}</span>}
                <h3 className="text-lg font-bold">{packageName(t, p.id)}</h3>
                <p className="mt-1 text-sm text-steel">{t(`pkg.${p.id}.tag` as CKey)}</p>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="display tabular text-5xl">{aed(p.basePrice)}</span>
                </p>
                <p className="tabular mt-1 text-xs text-steel">{p.sessions > 1 ? t("packages.per", { price: aed(perSession) }) : t("packages.once", { min: p.durationMin })}</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {features[p.id].map((k) => (
                    <li key={k} className="flex items-start gap-2.5">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-plate-green" />
                      <span>{t(k)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <a href="#trainers" className={`${p.popular ? btnPrimary : btnSecondary} h-12 w-full`}>
                    {t("packages.cta")}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ---------------- faq ----------------
function Faq() {
  const { t } = useC();
  const items = [1, 2, 3, 4, 5, 6];
  return (
    <section>
      <div className={`${wrap} grid gap-8 py-10 lg:grid-cols-[1fr_1.6fr] lg:py-14`}>
        <div>
          <p className={eyebrow}>{t("faq.eyebrow")}</p>
          <h2 className="display mt-2 text-[1.9rem] sm:text-4xl">{t("faq.title")}</h2>
          <p className="mt-2 text-sm text-steel">{t("faq.body")}</p>
        </div>
        <div className="divide-y divide-line rounded-lg border border-line">
          {items.map((n) => (
            <details key={n} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-[15px] font-semibold marker:hidden hover:bg-band sm:px-5 [&::-webkit-details-marker]:hidden">
                {t(`faq.${n}.q` as CKey)}
                <ChevronDownIcon className="size-5 shrink-0 text-steel transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-steel sm:px-5">{t(`faq.${n}.a` as CKey)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------- final cta ----------------
function FinalCta() {
  const { t } = useC();
  return (
    <section className="bg-iron text-white">
      <div className={`${wrap} flex flex-col items-start gap-5 py-10 sm:flex-row sm:items-center sm:justify-between lg:py-14`}>
        <div>
          <h2 className="display text-[2rem] sm:text-5xl">{t("cta.title")}</h2>
          <p className="mt-2 max-w-xl text-white/75">{t("cta.body")}</p>
        </div>
        <Link href="/coaching#trainers" className={`${btnPrimary} h-12 w-full shrink-0 px-7 text-[15px] sm:w-auto`}>
          {t("cta.button")}
          <ArrowIcon className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}
