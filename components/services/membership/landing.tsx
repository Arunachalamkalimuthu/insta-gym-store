"use client";

import Image from "next/image";
import Link from "next/link";
import { COACHES } from "@/lib/classes";
import { aed } from "@/lib/format";
import { LOWEST_PRICE, MAPS_URL, perMonth, PLANS, savingsPct, type Plan } from "@/lib/membership";
import { ClassImage } from "@/components/services/classes/common";
import { ArrowIcon, CheckIcon, ChevronDownIcon, ClockIcon, PinIcon, StarIcon } from "@/components/shop/icons";
import { Section } from "@/components/shop/section";
import { btnPrimary, btnSecondary, wrap } from "@/components/shop/ui";
import { CheckBullet, fmt, includesOf, useS, type Strings } from "./common";
import { trainerPath } from "@/lib/routes";

function PromoBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 self-start rounded-full bg-plate-red px-3.5 py-1.5 text-sm font-bold text-white">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-white" />
      {text}
    </span>
  );
}

function Hero({ s }: { s: Strings }) {
  return (
    <section className="relative isolate overflow-hidden bg-iron text-white">
      <Image src="/banners/hero-3.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/55 to-black/30 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/55 sm:to-black/10" />
      <div className={`${wrap} flex min-h-[30rem] flex-col justify-end py-10 sm:min-h-[34rem] sm:justify-center lg:min-h-[38rem] lg:py-20`}>
        <PromoBadge text={s.promo} />
        <h1 className="display mt-4 max-w-3xl text-[2.9rem] sm:text-7xl lg:text-8xl">{s.heroTitle}</h1>
        <p className="mt-4 max-w-xl text-base text-white/90 sm:text-lg">{s.heroBody}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a href="#plans" className={`${btnPrimary} min-h-12 px-7 text-base`}>
            {s.seePlans}
            <ArrowIcon className="size-4 rtl:rotate-180" />
          </a>
          <Link href="/join/trial" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/70 px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-iron">
            {s.bookTrial}
          </Link>
        </div>
        <p className="mt-4 max-w-md text-xs text-white/75">{s.promoFine}</p>
      </div>
    </section>
  );
}

function Facts({ s }: { s: Strings }) {
  const items = [
    { t: s.factHoursT, b: s.factHoursB, icon: <ClockIcon className="size-6" /> },
    { t: s.factLocT, b: s.factLocB, icon: <PinIcon className="size-6" /> },
    {
      t: s.factParkT,
      b: s.factParkB,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-6">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
        </svg>
      ),
    },
    {
      t: s.factLadiesT,
      b: s.factLadiesB,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-6">
          <circle cx="12" cy="8" r="4.5" />
          <path d="M12 12.5V21M8.5 17.5h7" />
        </svg>
      ),
    },
  ];
  return (
    <section aria-label={s.gymName} className="border-b border-line bg-white">
      <ul className={`${wrap} grid gap-px py-2 sm:grid-cols-2 lg:grid-cols-4 lg:py-0`}>
        {items.map((i) => (
          <li key={i.t} className="flex items-start gap-3 py-3.5 lg:py-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-band text-plate-red">{i.icon}</span>
            <span className="min-w-0">
              <span className="block font-bold">{i.t}</span>
              <span className="block text-sm text-steel">{i.b}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Facilities({ s }: { s: Strings }) {
  return (
    <Section id="facilities" title={s.facTitle} aside={<p className="basis-full text-steel sm:basis-auto">{s.facSub}</p>} band>
      <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {s.fac.map((f) => (
          <li key={f.t} className="overflow-hidden rounded-lg border border-line bg-white">
            <div className="relative aspect-[4/3] overflow-hidden bg-iron">
              <ClassImage src={f.img} alt="" sizes="(min-width: 1024px) 23vw, (min-width: 480px) 46vw, 92vw" />
            </div>
            <div className="p-4">
              <h3 className="font-bold">{f.t}</h3>
              <p className="mt-1 text-sm text-steel">{f.b}</p>
            </div>
          </li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-2">
        {s.amenities.map((a) => (
          <li key={a} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold">
            <CheckIcon className="size-4 text-plate-green" />
            {a}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function PlanCard({ plan, s, cta }: { plan: Plan; s: Strings; cta?: boolean }) {
  const text = s.plan[plan.id];
  const save = savingsPct(plan);
  return (
    <article className={`relative flex h-full flex-col rounded-xl bg-white p-5 sm:p-6 ${plan.popular ? "border-2 border-plate-red shadow-[0_14px_34px_-18px_rgba(215,38,46,0.55)]" : "border border-line"}`}>
      {plan.popular && <span className="absolute -top-3 start-5 rounded-full bg-plate-red px-3 py-1 text-xs font-bold text-white">{s.popular}</span>}
      <h3 className="text-lg font-bold">{text.name}</h3>
      <p className="text-sm text-steel">{text.tag}</p>
      <p className="mt-4 flex items-baseline gap-1">
        <span className="display tabular text-5xl">{aed(perMonth(plan))}</span>
        <span className="text-sm font-semibold text-steel">{s.perMonth}</span>
      </p>
      <p className="mt-1 min-h-10 text-sm text-steel">
        {plan.upfront ? (
          <>
            <span className="tabular font-semibold text-iron">{fmt(s.totalToday, { price: aed(plan.price) })}</span> · {fmt(s.paidUpfront, { n: plan.months })}
          </>
        ) : (
          s.noContract
        )}
      </p>
      {save > 0 ? <p className="mt-2"><span className="inline-block rounded bg-[#e8f6ee] px-2 py-1 text-xs font-bold text-plate-green">{fmt(s.savePct, { n: save })}</span></p> : <p className="mt-2 h-[26px]" aria-hidden="true" />}
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-line pt-5 text-sm">
        {includesOf(s, plan).map((l) => (
          <CheckBullet key={l}>{l}</CheckBullet>
        ))}
      </ul>
      {cta !== false && (
        <Link href={`/join/checkout?plan=${plan.id}`} aria-label={fmt(s.choosePlan, { name: text.name })} className={`${plan.popular ? btnPrimary : btnSecondary} mt-6 min-h-12 w-full`}>
          {s.joinNow}
        </Link>
      )}
    </article>
  );
}

function Plans({ s }: { s: Strings }) {
  return (
    <Section id="plans" title={s.plansTitle} aside={<PromoBadge text={s.promo} />}>
      <p className="-mt-2 mb-6 max-w-2xl text-steel">{s.plansSub}</p>
      <ul className="grid gap-5 pt-3 sm:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => (
          <li key={p.id}>
            <PlanCard plan={p} s={s} />
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-steel">{s.promoFine}</p>
    </Section>
  );
}

function Compare({ s }: { s: Strings }) {
  const yes = (
    <>
      <CheckIcon className="mx-auto size-5 text-plate-green" />
      <span className="sr-only">{s.yes}</span>
    </>
  );
  const no = (
    <>
      <span aria-hidden="true" className="text-steel/50">
        —
      </span>
      <span className="sr-only">{s.no}</span>
    </>
  );
  const rows: { label: string; cell: (p: Plan) => React.ReactNode }[] = [
    { label: s.cmpPrice, cell: (p) => <span className="tabular font-bold">{aed(p.price)}</span> },
    { label: s.cmpTerm, cell: (p) => (p.upfront ? s.cmpUpfront : s.cmpMonthly) },
    { label: s.cmpHours, cell: (p) => (p.offPeak ? s.cmpHoursOff : s.cmpHoursAll) },
    { label: s.cmpClasses, cell: () => yes },
    { label: s.cmpLadies, cell: () => yes },
    { label: s.cmpSauna, cell: () => yes },
    { label: s.cmpInduction, cell: () => yes },
    { label: s.cmpLive, cell: (p) => (p.livePass ? yes : no) },
    { label: s.cmpDiscount, cell: () => yes },
    { label: s.cmpGuests, cell: (p) => <span className="tabular">{p.guestPasses || no}</span> },
    { label: s.cmpFreeze, cell: (p) => <span className="tabular">{p.freezeDays}</span> },
    { label: s.cmpFee, cell: () => <span className="font-semibold text-plate-green">{s.cmpFeeValue}</span> },
  ];
  return (
    <Section id="compare" title={s.cmpTitle} band>
      <p className="mb-2 text-xs text-steel sm:hidden">{s.scrollHint}</p>
      <div className="relative overflow-x-auto rounded-lg border border-line bg-white" tabIndex={0} role="region" aria-label={s.cmpTitle}>
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <caption className="sr-only">{s.cmpTitle}</caption>
          <thead>
            <tr className="bg-band">
              <th scope="col" className="sticky start-0 z-[1] w-44 bg-band p-3 text-start font-bold">
                {s.cmpFeature}
              </th>
              {PLANS.map((p) => (
                <th key={p.id} scope="col" className="p-3 text-center font-bold">
                  {s.plan[p.id].name}
                  {p.popular && <span className="mt-0.5 block text-[11px] font-bold text-plate-red">{s.popular}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <th scope="row" className="sticky start-0 z-[1] bg-white p-3 text-start font-medium">
                  {r.label}
                </th>
                {PLANS.map((p) => (
                  <td key={p.id} className="p-3 text-center">
                    {r.cell(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function Coaches({ s, locale }: { s: Strings; locale: string }) {
  return (
    <Section title={s.coachTitle} aside={<p className="basis-full text-steel sm:basis-auto">{s.coachSub}</p>}>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {COACHES.map((c) => (
          <li key={c.id}>
            <Link href={trainerPath(c.id)} className="group block overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-md">
              <div className="relative aspect-[4/5] overflow-hidden bg-iron">
                <ClassImage src={`/trainers/${c.id}.jpg`} alt={c.name} sizes="(min-width: 1024px) 23vw, 46vw" className="object-top transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="font-bold group-hover:text-plate-red">{c.name}</h3>
                <p className="mt-0.5 line-clamp-2 text-xs text-steel sm:text-sm">{locale === "ar" ? c.focusAr : c.focus}</p>
                <p className="mt-2 inline-flex min-h-6 items-center gap-1 text-xs font-semibold text-plate-red">
                  {s.viewProfile}
                  <ArrowIcon className="size-3.5 rtl:rotate-180" />
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Reviews({ s }: { s: Strings }) {
  return (
    <Section title={s.revTitle} band>
      <ul className="grid gap-3 md:grid-cols-3 lg:gap-4">
        {s.rev.map((r) => (
          <li key={r.n} className="flex flex-col rounded-lg border border-line bg-white p-5">
            <p aria-hidden="true" className="flex gap-0.5 text-amber">
              {Array.from({ length: 5 }, (_, i) => (
                <StarIcon key={i} className="size-4 fill-current" />
              ))}
            </p>
            <span className="sr-only">5 / 5</span>
            <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed">“{r.q}”</blockquote>
            <p className="mt-4 text-sm font-bold">{r.n}</p>
            <p className="text-xs text-steel">{r.m}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Location({ s }: { s: Strings }) {
  const row = "grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm";
  return (
    <Section id="location" title={s.locTitle}>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative min-h-56 overflow-hidden rounded-lg bg-iron lg:min-h-full">
          <ClassImage src="/banners/hero-1.jpg" alt="" sizes="(min-width: 1024px) 50vw, 92vw" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <p className="absolute inset-x-4 bottom-4 flex items-center gap-2 font-bold text-white">
            <PinIcon className="size-5 shrink-0" />
            {s.locAddressV}
          </p>
        </div>
        <div className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6">
          <div>
            <h3 className="text-sm font-bold text-steel">{s.locAddress}</h3>
            <p className="mt-1 font-semibold">{s.locAddressV}</p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-steel">{s.locHours}</h3>
            <dl className={`${row} mt-1`}>
              <dt className="font-semibold">{s.locHoursSat}</dt>
              <dd className="tabular">{s.locHoursSatV}</dd>
              <dt className="font-semibold">{s.locHoursFri}</dt>
              <dd className="tabular">{s.locHoursFriV}</dd>
            </dl>
          </div>
          <div>
            <h3 className="text-sm font-bold text-steel">{s.locGetting}</h3>
            <p className="mt-1">{s.locGettingV}</p>
          </div>
          <div>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={`${btnDarkLink} min-h-12 w-full sm:w-auto`}>
              <PinIcon className="size-4" />
              {s.directions}
              <span className="sr-only"> ({s.directionsHint})</span>
            </a>
            <p className="mt-2 text-xs text-steel" aria-hidden="true">
              {s.directionsHint}
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
const btnDarkLink = "inline-flex items-center justify-center gap-2 rounded-md bg-iron px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black";

function Faq({ s }: { s: Strings }) {
  return (
    <Section id="faq" title={s.faqTitle} band>
      <div className="max-w-3xl divide-y divide-line rounded-lg border border-line bg-white">
        {s.faq.map((f) => (
          <details key={f.q} className="group px-4 sm:px-5">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-bold marker:hidden [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDownIcon className="size-5 shrink-0 text-steel transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-4 text-steel">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

function FinalCta({ s }: { s: Strings }) {
  return (
    <section className="bg-iron text-white">
      <div className={`${wrap} flex flex-col items-start gap-6 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-16`}>
        <div className="max-w-2xl">
          <PromoBadge text={s.promo} />
          <h2 className="display mt-4 text-4xl sm:text-6xl">{s.ctaTitle}</h2>
          <p className="mt-3 text-white/80">{s.ctaBody}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a href="#plans" className={`${btnPrimary} min-h-12 px-7 text-base`}>
            {s.joinNow}
          </a>
          <Link href="/join/trial" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/70 px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-iron">
            {s.bookTrial}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function JoinLanding() {
  const { s, locale } = useS();
  return (
    <>
      <Hero s={s} />
      <Facts s={s} />
      <Facilities s={s} />
      <Plans s={s} />
      <Compare s={s} />
      <Coaches s={s} locale={locale} />
      <Reviews s={s} />
      <Location s={s} />
      <Faq s={s} />
      <FinalCta s={s} />
      {/* room for the sticky bar on phones */}
      <div aria-hidden="true" className="h-20 lg:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <Link href="#plans" className={`${btnPrimary} min-h-12 w-full text-base`}>
          {fmt(s.stickyJoin, { price: aed(LOWEST_PRICE) })}
        </Link>
      </div>
    </>
  );
}
