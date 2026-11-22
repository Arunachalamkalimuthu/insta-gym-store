"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckIcon, ClockIcon, ShieldIcon } from "@/components/shop/icons";
import { ProductGrid } from "@/components/shop/product-card";
import { Section } from "@/components/shop/section";
import { btnPrimary, btnSecondary, wrap } from "@/components/shop/ui";
import { dayTotals, planPrice, useContent, type DietPlan, type PlanTier } from "@/lib/content";
import { useDemoData } from "@/lib/store";
import { useStrings } from "./strings";
import { Avatar, Cover, Crumbs, NotFound, Pill } from "./ui";

export function MealList({ meals }: { meals: DietPlan["days"][number]["meals"] }) {
  const { s, f } = useStrings();
  return (
    <ol className="divide-y divide-line">
      {meals.map((m, i) => (
        <li key={i} className="grid grid-cols-[3.5rem_1fr] gap-x-3 py-3 sm:grid-cols-[4.5rem_1fr_auto]">
          <p className="tabular pt-0.5 text-sm font-bold text-iron" dir="ltr">
            {m.time}
          </p>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold">{m.name}</p>
            <p className="mt-0.5 text-[13.5px] leading-relaxed text-steel">{m.items.join(" · ")}</p>
          </div>
          <p className="tabular col-start-2 mt-1 text-xs text-steel sm:col-start-auto sm:mt-0 sm:text-end">
            <span className="font-semibold text-iron">{m.kcal}</span> {s.kcal}
            <span className="mx-1.5 text-line">|</span>
            <span className="font-semibold text-iron">{f(s.grams, { n: m.protein })}</span> {s.proteinShort.toLowerCase()}
          </p>
        </li>
      ))}
    </ol>
  );
}

function MacroBars({ plan }: { plan: DietPlan }) {
  const { s, f } = useStrings();
  const mid = (plan.kcalRange[0] + plan.kcalRange[1]) / 2;
  const rows = [
    { label: s.protein, pct: plan.macros.protein, per: 4, bar: "bg-plate-red" },
    { label: s.carbs, pct: plan.macros.carbs, per: 4, bar: "bg-iron" },
    { label: s.fat, pct: plan.macros.fat, per: 9, bar: "bg-plate-yellow" },
  ];
  return (
    <div>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">{r.label}</span>
              <span className="tabular text-steel">
                <span className="font-semibold text-iron">{r.pct}%</span> · {f(s.grams, { n: Math.round((mid * r.pct) / 100 / r.per) })}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-band" role="img" aria-label={`${r.label} ${r.pct}%`}>
              <div className={`h-full rounded-full ${r.bar}`} style={{ width: `${r.pct * 1.6}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="tabular mt-3 text-xs text-steel">{f(s.macroNote, { n: mid.toLocaleString("en-US") })}</p>
    </div>
  );
}

function Tier({ plan, tier, highlight }: { plan: DietPlan; tier: PlanTier; highlight?: boolean }) {
  const { s, f } = useStrings();
  const coached = tier === "coached";
  const rows = coached
    ? [s.tierPlanLine, f(s.coachedCheckins, { n: plan.durationWeeks }), s.rightNow]
    : [s.tierPlanLine, s.rightNow];
  return (
    <div className={`relative flex flex-col rounded-lg border bg-white p-5 ${highlight ? "border-plate-red ring-1 ring-plate-red" : "border-line"}`}>
      {highlight && (
        <span className="absolute -top-2.5 start-4">
          <Pill tone="red">{s.tierCoached}</Pill>
        </span>
      )}
      <h3 className="text-sm font-semibold text-steel">{coached ? s.tierCoached : s.tierPlan}</h3>
      <p className="tabular mt-1 flex items-baseline gap-1.5">
        <span className="text-xs font-semibold text-steel">{s.aed}</span>
        <span className="display text-5xl">{planPrice(plan, tier)}</span>
        <span className="text-xs text-steel">{s.oneTime}</span>
      </p>
      <p className="mt-2 text-sm text-steel">{coached ? s.tierCoachedLine : s.tierPlanLine}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {rows.map((r) => (
          <li key={r} className="flex gap-2">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-plate-green" />
            {r}
          </li>
        ))}
      </ul>
      <Link
        href={`/diet-plans/checkout?plan=${plan.slug}&tier=${tier}`}
        className={`${highlight ? btnPrimary : btnSecondary} mt-5 min-h-11 w-full`}
      >
        {coached ? s.buyCoached : s.buyPlan}
      </Link>
    </div>
  );
}

export function PlanDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { s, f } = useStrings();
  const { plans } = useContent();
  const { products } = useDemoData();
  const plan = plans.find((p) => p.slug === slug && p.status === "published");
  if (!plan) return <NotFound title={s.planNotFound} body={s.planNotFoundBody} href="/diet-plans" label={s.allPlans} />;

  const day1 = plan.days[0];
  const totals = dayTotals(day1);
  const recommended = plan.recommendedProductIds.map((id) => products.find((p) => p.id === id && p.status === "active")).filter((p) => !!p);
  const facts = [
    { k: s.cmpDuration, v: f(s.weeks, { n: plan.durationWeeks }) },
    { k: s.cmpCalories, v: `${plan.kcalRange[0].toLocaleString("en-US")} to ${plan.kcalRange[1].toLocaleString("en-US")}` },
    { k: s.cmpMacros, v: `${plan.macros.protein} / ${plan.macros.carbs} / ${plan.macros.fat} %` },
  ];

  return (
    <>
      <div className={`${wrap} pt-3`}>
        <Crumbs items={[{ label: s.home, href: "/" }, { label: s.dpEyebrow, href: "/diet-plans" }, { label: plan.name }]} />
      </div>

      <div className={`${wrap} grid gap-8 py-4 lg:grid-cols-[1fr_340px] lg:gap-10 lg:py-6`}>
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="plan-title">
            <div className="overflow-hidden rounded-lg border border-line">
              <Cover src={plan.cover} sizes="(min-width: 1024px) 60vw, 100vw" priority />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Pill tone="dark">{plan.goalLabel}</Pill>
              <span className="tabular inline-flex items-center gap-1 text-sm text-steel">
                <ClockIcon className="size-4" />
                {f(s.weeks, { n: plan.durationWeeks })}
              </span>
            </div>
            <h1 id="plan-title" className="display mt-2 text-5xl sm:text-6xl">
              {plan.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-steel sm:text-base">{plan.summary}</p>
            <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
              {facts.map((x) => (
                <div key={x.k} className="bg-white p-3.5">
                  <dt className="text-xs text-steel">{x.k}</dt>
                  <dd className="tabular mt-0.5 font-bold">{x.v}</dd>
                </div>
              ))}
            </dl>
            <a href="#pricing" className={`${btnPrimary} mt-5 min-h-11 lg:hidden`}>
              {s.jumpToPricing}
            </a>
          </section>

          <section aria-labelledby="who">
            <h2 id="who" className="display text-3xl">
              {s.whoFor}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {plan.audience.map((a) => (
                <li key={a} className="flex gap-2.5 text-[15px] leading-relaxed">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-plate-red" />
                  {a}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="macros" className="rounded-lg border border-line p-4 sm:p-5">
            <h2 id="macros" className="display mb-4 text-3xl">
              {s.macroSplit}
            </h2>
            <MacroBars plan={plan} />
          </section>

          <section aria-labelledby="sample">
            <h2 id="sample" className="display text-3xl">
              {s.sampleDay}
            </h2>
            <p className="mt-1 text-sm text-steel">{s.sampleLead}</p>
            <div className="mt-3 rounded-lg border border-line px-4">
              <MealList meals={day1.meals} />
              <p className="tabular flex justify-between border-t border-iron py-3 text-sm font-bold">
                <span>{s.totalDay}</span>
                <span>
                  {totals.kcal.toLocaleString("en-US")} {s.kcal} · {f(s.grams, { n: totals.protein })} {s.proteinShort.toLowerCase()}
                </span>
              </p>
            </div>
          </section>

          <section aria-labelledby="included">
            <h2 id="included" className="display text-3xl">
              {s.included}
            </h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {plan.includes.map((x) => (
                <li key={x} className="flex gap-2.5 rounded-md bg-band p-3 text-sm">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-plate-green" />
                  {x}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="pricing-h" id="pricing" className="scroll-mt-32">
            <h2 id="pricing-h" className="display text-3xl">
              {s.pricing}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Tier plan={plan} tier="plan" />
              <Tier plan={plan} tier="coached" highlight />
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-md bg-band p-3">
              <Avatar id="ravi-menon" name="Ravi Menon" size={40} />
              <p className="text-sm">
                <span className="font-semibold">{s.coach}: </span>
                <Link href="/coaching/ravi-menon" className="font-semibold text-plate-red hover:underline">
                  Ravi Menon
                </Link>
                <span className="text-steel"> · Fat loss and nutrition</span>
              </p>
            </div>
            <p className="mt-4 flex gap-2.5 rounded-md border border-line p-3 text-[13px] leading-relaxed text-steel">
              <ShieldIcon className="mt-0.5 size-4 shrink-0" />
              {plan.note}
            </p>
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-4 rounded-lg border border-line bg-white p-5 shadow-[0_6px_18px_rgba(26,29,33,0.06)]">
            <p className="text-xs text-steel">{s.from}</p>
            <p className="tabular flex items-baseline gap-1.5">
              <span className="text-xs font-semibold text-steel">{s.aed}</span>
              <span className="display text-5xl">{plan.price}</span>
            </p>
            <Link href={`/diet-plans/checkout?plan=${plan.slug}&tier=plan`} className={`${btnPrimary} min-h-11 w-full`}>
              {s.buyPlan}
            </Link>
            <Link href={`/diet-plans/checkout?plan=${plan.slug}&tier=coached`} className={`${btnSecondary} min-h-11 w-full`}>
              {s.buyCoached} · {s.aed} {plan.priceCoached}
            </Link>
            <p className="text-center text-xs text-steel">{s.rightNow}</p>
          </div>
        </aside>
      </div>

      {recommended.length > 0 && (
        <Section band title={s.supplements}>
          <p className="-mt-2 mb-4 text-sm text-steel">{s.supplementsLead}</p>
          <ProductGrid products={recommended} />
        </Section>
      )}
    </>
  );
}
