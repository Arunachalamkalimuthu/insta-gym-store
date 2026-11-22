"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronIcon } from "@/components/shop/icons";
import { btnPrimary, inputCls } from "@/components/shop/ui";
import { calcTargets, recommendPlan, useContent, type Activity, type CalcDiet, type CalcGoal, type Sex } from "@/lib/content";
import { type Strings, useStrings } from "./strings";
import { dietPlanPath } from "@/lib/routes";

const ACTIVITIES: { id: Activity; key: keyof Strings }[] = [
  { id: "sedentary", key: "actSedentary" },
  { id: "light", key: "actLight" },
  { id: "moderate", key: "actModerate" },
  { id: "very", key: "actVery" },
  { id: "athlete", key: "actAthlete" },
];

function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex gap-1 rounded-md bg-band p-1">
        {options.map((o) => (
          <label
            key={o.id}
            className="relative flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded px-2 text-center text-[13px] font-semibold text-steel has-[:checked]:bg-white has-[:checked]:text-iron has-[:checked]:shadow-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-plate-blue"
          >
            <input type="radio" name={label} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function NumberField({ id, label, unit, value, onChange }: { id: string; label: string; unit: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ""))}
          className={`${inputCls} tabular min-h-11 pe-11`}
        />
        <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-steel" lang="en" dir="ltr">
          {unit}
        </span>
      </div>
    </div>
  );
}

function MacroTile({ label, grams, pct, bar }: { label: string; grams: number; pct: number; bar: string }) {
  const { s, f } = useStrings();
  return (
    <div className="rounded-md border border-line bg-white p-3">
      <p className="text-xs font-medium text-steel">{label}</p>
      <p className="tabular mt-1 text-2xl font-bold leading-none">{f(s.grams, { n: grams })}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-band" aria-hidden="true">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <p className="tabular mt-1 text-xs text-steel">{pct}%</p>
    </div>
  );
}

export function Calculator() {
  const { s, f } = useStrings();
  const { plans } = useContent();
  const [sex, setSex] = useState<Sex>("male");
  const [age, setAge] = useState("30");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("78");
  const [activity, setActivity] = useState<Activity>("moderate");
  const [goal, setGoal] = useState<CalcGoal>("lose");
  const [diet, setDiet] = useState<CalcDiet>("any");
  const [fasting, setFasting] = useState(false);

  const a = Number(age);
  const h = Number(height);
  const w = Number(weight);
  const valid = a >= 14 && a <= 80 && h >= 120 && h <= 230 && w >= 35 && w <= 250;
  const r = valid ? calcTargets({ sex, age: a, heightCm: h, weightKg: w, activity, goal }) : null;
  const rec = r ? recommendPlan(plans, goal, r.kcal, diet, fasting) : undefined;
  const pct = (g: number, per: number) => (r ? Math.round(((g * per) / r.kcal) * 100) : 0);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.05fr] lg:gap-6">
      <form onSubmit={(e) => e.preventDefault()} className="rounded-lg border border-line bg-white p-4 sm:p-5" aria-label={s.calcTitle}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Segmented
              label={s.sex}
              value={sex}
              onChange={setSex}
              options={[
                { id: "male", label: s.male },
                { id: "female", label: s.female },
              ]}
            />
          </div>
          <NumberField id="calc-age" label={s.age} unit={s.years} value={age} onChange={setAge} />
          <NumberField id="calc-height" label={s.height} unit="cm" value={height} onChange={setHeight} />
          <NumberField id="calc-weight" label={s.weight} unit="kg" value={weight} onChange={setWeight} />
          <div>
            <label htmlFor="calc-activity" className="mb-1.5 block text-sm font-medium">
              {s.activity}
            </label>
            <select id="calc-activity" value={activity} onChange={(e) => setActivity(e.target.value as Activity)} className={`${inputCls} min-h-11`}>
              {ACTIVITIES.map((o) => (
                <option key={o.id} value={o.id}>
                  {s[o.key]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Segmented
              label={s.goal}
              value={goal}
              onChange={setGoal}
              options={[
                { id: "lose", label: s.goalLose },
                { id: "maintain", label: s.goalMaintain },
                { id: "gain", label: s.goalGain },
              ]}
            />
          </div>
          <div className="sm:col-span-2">
            <Segmented
              label={s.diet}
              value={diet}
              onChange={setDiet}
              options={[
                { id: "any", label: s.dietAny },
                { id: "vegetarian", label: s.dietVeg },
              ]}
            />
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium sm:col-span-2">
            <input type="checkbox" checked={fasting} onChange={(e) => setFasting(e.target.checked)} className="size-5 accent-plate-red" />
            {s.fasting}
          </label>
        </div>
      </form>

      <div className="rounded-lg border border-line bg-white p-4 sm:p-5" aria-live="polite">
        <h3 className="text-sm font-semibold text-steel">{s.calcResult}</h3>
        {!r ? (
          <p className="mt-3 rounded-md bg-[#fff6f6] p-3 text-sm text-plate-red-dark">{s.calcInvalid}</p>
        ) : (
          <>
            <p className="tabular mt-1 flex items-baseline gap-2">
              <span className="display text-6xl">{r.kcal.toLocaleString("en-US")}</span>
              <span className="text-sm font-semibold text-steel">{s.kcal}</span>
            </p>
            <p className="tabular mt-1 text-xs text-steel">
              {f(s.calcMaintenance, { n: r.tdee.toLocaleString("en-US") })} · {f(s.calcBmr, { n: r.bmr.toLocaleString("en-US") })}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <MacroTile label={s.protein} grams={r.protein} pct={pct(r.protein, 4)} bar="bg-plate-red" />
              <MacroTile label={s.carbs} grams={r.carbs} pct={pct(r.carbs, 4)} bar="bg-iron" />
              <MacroTile label={s.fat} grams={r.fat} pct={pct(r.fat, 9)} bar="bg-plate-yellow" />
            </div>
            <p className="mt-3 text-xs text-steel">{s.calcFloorNote}</p>
            {rec && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-plate-red">{s.calcRecommended}</p>
                <p className="mt-1 text-sm text-steel">{s.calcWhy}</p>
                <div className="mt-3 flex flex-col gap-3 rounded-md border border-line bg-band p-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="display text-2xl">{rec.name}</p>
                    <p className="tabular text-xs text-steel">
                      {f(s.weeks, { n: rec.durationWeeks })} · {f(s.kcalDay, { a: rec.kcalRange[0].toLocaleString("en-US"), b: rec.kcalRange[1].toLocaleString("en-US") })}
                    </p>
                  </div>
                  <Link href={dietPlanPath(rec.slug)} className={`${btnPrimary} min-h-11`}>
                    {s.calcOpen}
                    <ChevronIcon className="size-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

