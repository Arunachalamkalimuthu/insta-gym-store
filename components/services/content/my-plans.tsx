"use client";

import Link from "next/link";
import { useState } from "react";
import { wrap, btnPrimary, btnSecondary } from "@/components/shop/ui";
import { useCurrentUser } from "@/lib/auth";
import { dayTotals, formatPostDate, useContent, useGuestPurchaseIds, type DietPlan, type PlanPurchase } from "@/lib/content";
import { useStrings } from "./strings";
import { MealList } from "./plan-detail";
import { Crumbs, Pill } from "./ui";

// Print: hide everything except the plan area (ancestors stay), and show all seven days instead of the tabs.
const PRINT_CSS = `
@media print {
  body :not(.plan-print):not(.plan-print *):not(:has(.plan-print)) { display: none !important; }
  .plan-print .day-block { break-inside: avoid; page-break-inside: avoid; }
  @page { margin: 12mm; }
}`;

function Viewer({ plan, purchase }: { plan: DietPlan; purchase: PlanPurchase }) {
  const { s, f } = useStrings();
  const [day, setDay] = useState(1);
  const current = plan.days.find((d) => d.day === day) ?? plan.days[0];
  const totals = dayTotals(current);
  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    const next = ((day - 1 + dir + plan.days.length) % plan.days.length) + 1;
    setDay(next);
    document.getElementById(`day-tab-${next}`)?.focus();
  };
  return (
    <section className="plan-print" aria-labelledby="viewer-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={purchase.tier === "coached" ? "red" : "dark"}>{purchase.tier === "coached" ? s.coachedBadge : s.planBadge}</Pill>
            <span className="tabular text-xs text-steel">{f(s.boughtOn, { date: formatPostDate(purchase.createdAt) })}</span>
          </div>
          <h2 id="viewer-title" className="display mt-1.5 text-4xl sm:text-5xl">
            {plan.name}
          </h2>
          <p className="tabular mt-1 text-sm text-steel">
            {f(s.weeks, { n: plan.durationWeeks })} · {f(s.kcalDay, { a: plan.kcalRange[0].toLocaleString("en-US"), b: plan.kcalRange[1].toLocaleString("en-US") })}
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={`${btnSecondary} min-h-11 print:hidden`}>
          {s.printPlan}
        </button>
      </div>

      {purchase.tier === "coached" && <p className="mt-4 rounded-md bg-band p-3 text-sm text-steel print:hidden">{s.coachedHint}</p>}

      {/* interactive viewer */}
      <div className="mt-5 print:hidden">
        <div role="tablist" aria-label={s.dayTabs} onKeyDown={onKey} className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {plan.days.map((d) => (
            <button
              key={d.day}
              id={`day-tab-${d.day}`}
              role="tab"
              type="button"
              aria-selected={day === d.day}
              aria-controls="day-panel"
              tabIndex={day === d.day ? 0 : -1}
              onClick={() => setDay(d.day)}
              className={`min-h-11 shrink-0 rounded-md border px-4 text-sm font-semibold transition-colors ${day === d.day ? "border-iron bg-iron text-white" : "border-line bg-white hover:bg-band"}`}
            >
              <span className="block leading-tight">{d.label.slice(0, 3)}</span>
              <span className="tabular block text-[10px] font-medium opacity-70">{f(s.dayN, { n: d.day })}</span>
            </button>
          ))}
        </div>
        <div id="day-panel" role="tabpanel" aria-labelledby={`day-tab-${current.day}`} className="mt-3 rounded-lg border border-line bg-white px-4">
          <p className="pt-3 text-sm font-bold text-steel">{current.label}</p>
          <MealList meals={current.meals} />
          <p className="tabular flex flex-wrap justify-between gap-x-4 border-t border-iron py-3 text-sm font-bold">
            <span>{s.dayTotalsLabel}</span>
            <span>
              {totals.kcal.toLocaleString("en-US")} {s.kcal} · {f(s.grams, { n: totals.protein })} {s.proteinShort.toLowerCase()}
            </span>
          </p>
        </div>
      </div>

      {/* print version: every day */}
      <div className="hidden print:block">
        {plan.days.map((d) => {
          const t = dayTotals(d);
          return (
            <div key={d.day} className="day-block mt-4">
              <p className="border-b border-iron pb-1 text-sm font-bold">
                {d.label} · {t.kcal.toLocaleString("en-US")} {s.kcal} · {f(s.grams, { n: t.protein })} {s.proteinShort.toLowerCase()}
              </p>
              <MealList meals={d.meals} />
            </div>
          );
        })}
        <p className="mt-6 text-xs">{plan.note}</p>
        <p className="mt-1 text-xs">{s.printFooter}</p>
      </div>
    </section>
  );
}

export function MyPlans() {
  const { s } = useStrings();
  const { purchases, plans } = useContent();
  const user = useCurrentUser();
  const guestIds = useGuestPurchaseIds();
  const [picked, setPicked] = useState<string | null>(null);

  const mine = purchases.filter((p) => (user && p.userId === user.id) || guestIds.includes(p.id));
  const active = mine.find((p) => p.id === picked) ?? mine[0];
  const plan = active ? plans.find((p) => p.slug === active.planSlug) : undefined;

  return (
    <>
      <style>{PRINT_CSS}</style>
      <div className={`${wrap} pt-3 print:hidden`}>
        <Crumbs items={[{ label: s.home, href: "/" }, { label: s.dpEyebrow, href: "/diet-plans" }, { label: s.mineTitle }]} />
      </div>
      <div className={`${wrap} py-4 pb-12 lg:py-6`}>
        <div className="print:hidden">
          <h1 className="display text-4xl sm:text-5xl">{s.mineTitle}</h1>
          <p className="mt-2 text-steel">{s.mineLead}</p>
          {!user && mine.length > 0 && <p className="mt-3 rounded-md bg-[#fff8e6] p-3 text-[13px] font-medium text-[#6b4a00]">{s.guestNote}</p>}
        </div>

        {!active || !plan ? (
          <div className="mt-8 rounded-lg border border-dashed border-line bg-band px-4 py-14 text-center print:hidden">
            <p className="display text-3xl">{s.mineEmpty}</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-steel">{s.mineEmptyBody}</p>
            <Link href="/diet-plans" className={`${btnPrimary} mt-5 min-h-11`}>
              {s.mineBrowse}
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-10">
            {mine.length > 1 && (
              <nav aria-label={s.yourPlans} className="print:hidden">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-steel">{s.yourPlans}</p>
                <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible">
                  {mine.map((p) => {
                    const pl = plans.find((x) => x.slug === p.planSlug);
                    return (
                      <li key={p.id} className="shrink-0 lg:shrink">
                        <button
                          type="button"
                          aria-current={p.id === active.id}
                          onClick={() => setPicked(p.id)}
                          className={`min-h-11 w-full rounded-md border px-3 py-2 text-start text-sm ${p.id === active.id ? "border-plate-red bg-[#fff6f6] ring-1 ring-plate-red" : "border-line bg-white hover:bg-band"}`}
                        >
                          <span className="block font-semibold">{pl?.name ?? p.planSlug}</span>
                          <span className="tabular block text-xs text-steel">{formatPostDate(p.createdAt)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
            <div className={`min-w-0 ${mine.length > 1 ? "" : "lg:col-span-2"}`}>
              <Viewer key={active.id} plan={plan} purchase={active} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
