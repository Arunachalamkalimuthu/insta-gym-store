"use client";

import { useState } from "react";
import { showToast } from "@/components/admin/toast";
import { btnPrimary, btnSecondary, Field, inputCls, Panel, tableCls, tableWrap, td, textareaCls, th, tdR, thR, trHover } from "@/components/admin/ui";
import { contentActions, useContent, type DietPlan, type PublishStatus } from "@/lib/content";
import { PublishPill } from "./pills";

function PlanEditor({ plan, onClose }: { plan: DietPlan; onClose: () => void }) {
  const [price, setPrice] = useState(String(plan.price));
  const [coached, setCoached] = useState(String(plan.priceCoached));
  const [status, setStatus] = useState<PublishStatus>(plan.status);
  const [includes, setIncludes] = useState(plan.includes.join("\n"));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    const p = Number(price);
    const c = Number(coached);
    if (!Number.isFinite(p) || p <= 0) err.price = "Enter a price above 0";
    if (!Number.isFinite(c) || c <= 0) err.coached = "Enter a price above 0";
    else if (!err.price && c < p) err.coached = "Coached price should not be lower than the plan price";
    const list = includes.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!list.length) err.includes = "List at least one item";
    setErrors(err);
    if (Object.keys(err).length) return;
    contentActions.savePlan({ ...plan, price: Math.round(p), priceCoached: Math.round(c), status, includes: list });
    showToast(`${plan.name} saved`);
    onClose();
  };

  return (
    <form onSubmit={save} noValidate>
      <Panel title={`Edit ${plan.name}`}>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Plan price (AED)" error={errors.price}>
            <input className={`${inputCls} tabular`} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} aria-invalid={!!errors.price} />
          </Field>
          <Field label="Coached price (AED)" error={errors.coached}>
            <input className={`${inputCls} tabular`} inputMode="numeric" value={coached} onChange={(e) => setCoached(e.target.value.replace(/\D/g, ""))} aria-invalid={!!errors.coached} />
          </Field>
          <Field label="Status">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as PublishStatus)}>
              <option value="published">Published</option>
              <option value="draft">Draft (hidden from the shop)</option>
            </select>
          </Field>
          <Field label="What is included" hint="One item per line." error={errors.includes} className="md:col-span-3">
            <textarea className={textareaCls} rows={6} value={includes} onChange={(e) => setIncludes(e.target.value)} aria-invalid={!!errors.includes} />
          </Field>
        </div>
        <p className="mt-3 text-xs text-steel">The meal plan itself is fixed in this demo. Price, status and inclusions can be changed.</p>
      </Panel>
      <div className="mt-4 flex gap-3">
        <button type="submit" className={btnPrimary}>
          Save plan
        </button>
        <button type="button" className={btnSecondary} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function PlansTab() {
  const { plans } = useContent();
  const [slug, setSlug] = useState<string | null>(null);
  const plan = plans.find((p) => p.slug === slug);
  if (plan) return <PlanEditor key={plan.slug} plan={plan} onClose={() => setSlug(null)} />;
  return (
    <Panel title={`${plans.length} plans`} flush>
      <div className={tableWrap}>
        <table className={`${tableCls} min-w-[680px]`}>
          <thead>
            <tr>
              <th className={th}>Plan</th>
              <th className={th}>Goal</th>
              <th className={th}>Weeks</th>
              <th className={thR}>Price</th>
              <th className={thR}>Coached</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.slug} className={trHover} onClick={() => setSlug(p.slug)}>
                <td className={td}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlug(p.slug);
                    }}
                    className="font-semibold hover:text-plate-red focus-visible:outline-2 focus-visible:outline-plate-blue"
                  >
                    {p.name}
                  </button>
                </td>
                <td className={td}>{p.goalLabel}</td>
                <td className={`${td} tabular`}>{p.durationWeeks}</td>
                <td className={tdR}>AED {p.price}</td>
                <td className={tdR}>AED {p.priceCoached}</td>
                <td className={td}>
                  <PublishPill status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
