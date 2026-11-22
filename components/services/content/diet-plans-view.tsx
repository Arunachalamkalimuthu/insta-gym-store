"use client";

import Link from "next/link";
import { Section } from "@/components/shop/section";
import { btnPrimary, btnSecondary, wrap } from "@/components/shop/ui";
import { publishedPlans, useContent, type DietPlan } from "@/lib/content";
import { Calculator } from "./calculator";
import { type Strings, useStrings } from "./strings";
import { Cover, PageHero, PlanCard } from "./ui";
import { dietPlanPath } from "@/lib/routes";

const BEST: Record<string, keyof Strings> = {
  "lean-cut": "bestLean",
  "muscle-gain": "bestMuscle",
  "ramadan-fit": "bestRamadan",
  "plant-power": "bestPlant",
};
const FAQ = [
  ["faq1q", "faq1a"],
  ["faq2q", "faq2a"],
  ["faq3q", "faq3a"],
  ["faq4q", "faq4a"],
  ["faq5q", "faq5a"],
] as const;

function Compare({ plans }: { plans: DietPlan[] }) {
  const { s, f } = useStrings();
  const n = (x: number) => x.toLocaleString("en-US");
  const rows: { label: string; cell: (p: DietPlan) => string }[] = [
    { label: s.cmpGoal, cell: (p) => p.goalLabel },
    { label: s.cmpBestFor, cell: (p) => (BEST[p.slug] ? s[BEST[p.slug]] : "") },
    { label: s.cmpDuration, cell: (p) => f(s.weeks, { n: p.durationWeeks }) },
    { label: s.cmpCalories, cell: (p) => `${n(p.kcalRange[0])} to ${n(p.kcalRange[1])} ${s.kcal}` },
    { label: s.cmpMacros, cell: (p) => `${p.macros.protein} / ${p.macros.carbs} / ${p.macros.fat} %` },
    { label: s.cmpPlan, cell: (p) => `${s.aed} ${p.price}` },
    { label: s.cmpCoached, cell: (p) => `${s.aed} ${p.priceCoached}` },
  ];
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-white" tabIndex={0} role="region" aria-label={s.compareTitle}>
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-band">
            <th scope="col" className="sticky start-0 z-[1] w-36 bg-band p-3 text-start text-xs font-semibold text-steel">
              <span className="sr-only">{s.compareTitle}</span>
            </th>
            {plans.map((p) => (
              <th key={p.slug} scope="col" className="p-3 text-start">
                <Link href={dietPlanPath(p.slug)} className="display text-xl hover:text-plate-red">
                  {p.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-line last:border-b-0">
              <th scope="row" className="sticky start-0 z-[1] bg-white p-3 text-start text-[13px] font-semibold text-steel">
                {r.label}
              </th>
              {plans.map((p) => (
                <td key={p.slug} className="tabular p-3 align-top">
                  {r.cell(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DietPlansView() {
  const { s } = useStrings();
  const { plans } = useContent();
  const live = publishedPlans(plans);
  const lead = live[0];
  const stats = [
    { n: String(live.length), t: s.dpStat1 },
    { n: "5", t: s.dpStat2 },
    { n: "1:1", t: s.dpStat3 },
  ];
  return (
    <>
      <PageHero
        eyebrow={s.dpEyebrow}
        title={s.dpTitle}
        lead={s.dpLead}
        aside={
          lead && (
            <div className="relative">
              <div className="overflow-hidden rounded-lg border border-line shadow-[0_12px_32px_rgba(26,29,33,0.12)]">
                <Cover src={lead.cover} sizes="(min-width: 1024px) 45vw, 100vw" priority />
              </div>
            </div>
          )
        }
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#calculator" className={`${btnPrimary} min-h-11`}>
            {s.dpCtaCalc}
          </a>
          <a href="#plans" className={`${btnSecondary} min-h-11`}>
            {s.dpCtaPlans}
          </a>
        </div>
        <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-line pt-5">
          {stats.map((x) => (
            <div key={x.n}>
              <dt className="display text-3xl text-plate-red">{x.n}</dt>
              <dd className="mt-1 text-xs leading-snug text-steel">{x.t}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <Section id="calculator" title={s.calcTitle}>
        <p className="-mt-2 mb-5 max-w-2xl text-sm text-steel">{s.calcLead}</p>
        <Calculator />
      </Section>

      <Section id="plans" band title={s.plansTitle}>
        <p className="-mt-2 mb-5 max-w-2xl text-sm text-steel">{s.plansLead}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {live.map((p) => (
            <PlanCard key={p.slug} plan={p} />
          ))}
        </div>
      </Section>

      <Section title={s.compareTitle}>
        <Compare plans={live} />
      </Section>

      <section className="border-t border-line bg-band">
        <div className={`${wrap} py-8 lg:py-10`}>
          <h2 className="display text-[1.65rem] sm:text-4xl">{s.faqTitle}</h2>
          <div className="mt-5 grid gap-3 lg:max-w-3xl">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-lg border border-line bg-white open:shadow-sm">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 text-[15px] font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                  {s[q]}
                  <span aria-hidden="true" className="text-xl leading-none text-plate-red group-open:hidden">
                    +
                  </span>
                  <span aria-hidden="true" className="hidden text-xl leading-none text-plate-red group-open:inline">
                    −
                  </span>
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-steel">{s[a]}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
