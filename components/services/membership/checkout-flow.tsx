"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { isEmail } from "@/components/account/helpers";
import { CheckIcon } from "@/components/shop/icons";
import { PaymentBadges } from "@/components/shop/payment-badges";
import { btnPrimary, btnSecondary, Skeleton, uaeMobile, wrap } from "@/components/shop/ui";
import { useCurrentUser } from "@/lib/auth";
import { aed, vatIncluded } from "@/lib/format";
import {
  addDays,
  ageOn,
  fmtKey,
  getPlan,
  isPlanId,
  JOINING_FEE,
  joinMembership,
  MEMBER_CODE,
  MIN_AGE,
  PLANS,
  renewalDate,
  useMyMembership,
  useToday,
  type Membership,
  type PayMethod,
  type PlanId,
} from "@/lib/membership";
import { useHydrated } from "@/lib/store";
import { AREAS, EMIRATES } from "@/lib/uae-areas";
import type { Emirate } from "@/lib/types";
import { chipCls, fieldCls, fmt, MemberCard, useS, type Strings } from "./common";

const nationalOf = (phone: string) => uaeMobile(phone) ?? "";
const fmtNational = (n: string) => (n.length === 9 ? `${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}` : n);
const full = (n: string) => `+971 ${fmtNational(n)}`;

interface Draft {
  name?: string;
  mobile?: string;
  email?: string;
  dob?: string;
  emirate?: Emirate;
  area?: string;
  emName?: string;
  emMobile?: string;
  plan?: PlanId;
  start?: string;
  health?: (boolean | null)[];
  doctorOk?: boolean;
  terms?: boolean;
  pay?: PayMethod;
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-msg`} className="mt-1 text-xs text-steel">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-msg`} role="alert" className="mt-1 text-xs font-semibold text-plate-red-dark">
          {error}
        </p>
      )}
    </div>
  );
}
const aria = (id: string, error?: string, hint?: string) => ({ "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-msg` : undefined });

function Summary({ s, planId, start, today }: { s: Strings; planId: PlanId; start: string; today: string }) {
  const p = getPlan(planId);
  const ghost = { id: "x", memberNo: "", name: "", email: "", phone: "", emirate: "", area: "", dateOfBirth: "", emergency: { name: "", phone: "" }, plan: planId, startDate: start, status: "active" as const, payment: "card" as const, amountPaid: 0, createdAt: "", freezeDaysUsed: 0 };
  const renews = start && today ? renewalDate(ghost, today) : "";
  const row = "flex items-baseline justify-between gap-3";
  return (
    <div className="space-y-2.5 text-sm">
      <p className="flex items-center gap-2 rounded-md bg-[#e8f6ee] px-3 py-2 text-xs font-bold text-plate-green">
        <CheckIcon className="size-4 shrink-0" />
        {s.coPromoApplied}: {s.promo}
      </p>
      <p className={row}>
        <span>{fmt(s.coPlanLine, { plan: s.plan[p.id].name })}</span>
        <span className="tabular font-semibold">{aed(p.price)}</span>
      </p>
      <p className={row}>
        <span>{s.coJoiningFee}</span>
        <span className="tabular">
          <s className="me-1.5 text-steel">{aed(JOINING_FEE)}</s>
          <span className="font-semibold text-plate-green">{s.coJoiningFree}</span>
        </span>
      </p>
      <p className={row}>
        <span>{s.coFirstWeek}</span>
        <span className="font-semibold text-plate-green">{s.coFirstWeekV}</span>
      </p>
      <p className={`${row} border-t border-line pt-3 text-base font-bold`}>
        <span>{s.coTotal}</span>
        <span className="tabular">{aed(p.price)}</span>
      </p>
      <p className="tabular text-xs text-steel">{fmt(s.coVat, { vat: aed(vatIncluded(p.price)) })}</p>
      {renews && <p className="text-xs text-steel">{fmt(p.upfront ? s.coRenewsUpfront : s.coRenews, { date: fmtKey(renews) })}</p>}
    </div>
  );
}

function StepBar({ s, step }: { s: Strings; step: number }) {
  return (
    <ol className="mb-6 flex items-center gap-2" aria-label={fmt(s.coStepOf, { n: step })}>
      {s.coStep.map((label, i) => {
        const n = i + 1;
        const on = n === step;
        const done = n < step;
        return (
          <li key={label} aria-current={on ? "step" : undefined} className="flex min-w-0 flex-1 items-center gap-2">
            <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-plate-green text-white" : on ? "bg-iron text-white" : "bg-band text-steel"}`}>{done ? <CheckIcon className="size-4" /> : n}</span>
            <span className={`truncate text-sm font-semibold ${on ? "text-iron" : "text-steel"} max-sm:hidden`}>{label}</span>
            {n < 3 && <span aria-hidden="true" className={`h-0.5 flex-1 rounded ${done ? "bg-plate-green" : "bg-line"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

export function CheckoutFlow() {
  const { s, locale } = useS();
  const params = useSearchParams();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const existing = useMyMembership(user);
  const today = useToday();
  const [draft, setDraft] = useState<Draft>({});
  const [step, setStep] = useState(1);
  const [tried, setTried] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState<Membership | null>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  const planParam = params.get("plan");
  const planId: PlanId = draft.plan ?? (isPlanId(planParam) ? planParam : "annual");
  const plan = getPlan(planId);

  const v = {
    name: draft.name ?? user?.name ?? "",
    mobile: draft.mobile ?? fmtNational(nationalOf(user?.phone ?? "")),
    email: draft.email ?? user?.email ?? "",
    dob: draft.dob ?? "",
    emirate: draft.emirate ?? ((user?.addresses.find((a) => a.isDefault)?.emirate ?? "Dubai") as Emirate),
    area: draft.area ?? (user?.addresses.find((a) => a.isDefault)?.area ?? ""),
    emName: draft.emName ?? "",
    emMobile: draft.emMobile ?? "",
    start: draft.start ?? today,
    health: draft.health ?? [null, null, null],
    doctorOk: draft.doctorOk ?? false,
    terms: draft.terms ?? false,
    pay: draft.pay ?? ("card" as PayMethod),
  };
  const set = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }));
  const payMethod: PayMethod = v.pay === "tabby" && !plan.upfront ? "card" : v.pay;

  // move focus to the step heading when the step changes
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, done]);

  const e1: Partial<Record<"name" | "mobile" | "email" | "dob" | "area" | "emName" | "emMobile", string>> = {};
  if (v.name.trim().length < 2) e1.name = s.coNameErr;
  if (!uaeMobile(v.mobile)) e1.mobile = s.coMobileErr;
  if (!isEmail(v.email)) e1.email = s.coEmailErr;
  const age = ageOn(v.dob, today || "2026-01-01");
  if (!v.dob || Number.isNaN(age)) e1.dob = s.coDobErr;
  else if (age < MIN_AGE) e1.dob = s.coDobAge;
  if (!v.area) e1.area = s.coAreaErr;
  if (v.emName.trim().length < 2) e1.emName = s.coNameErr;
  if (!uaeMobile(v.emMobile)) e1.emMobile = s.coMobileErr;

  const anyYes = v.health.some((h) => h === true);
  const e2: { health?: string; doctor?: string; terms?: string } = {};
  if (v.health.some((h) => h === null)) e2.health = s.coAnswerErr;
  if (anyYes && !v.doctorOk) e2.doctor = s.coDoctorErr;
  if (!v.terms) e2.terms = s.coTermsErr;

  const next = () => {
    const errs = step === 1 ? Object.keys(e1).length : Object.keys(e2).length;
    setTried((t) => ({ ...t, [step]: true }));
    if (errs === 0) setStep(step + 1);
    else requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
  };

  const submit = () => {
    const m = joinMembership({
      userId: user?.id,
      name: v.name.trim(),
      email: v.email.trim(),
      phone: full(nationalOf(v.mobile)),
      emirate: v.emirate,
      area: v.area,
      dateOfBirth: v.dob,
      emergency: { name: v.emName.trim(), phone: full(nationalOf(v.emMobile)) },
      plan: planId,
      startDate: v.start || today,
      payment: payMethod,
    });
    setDone(m);
  };

  if (!hydrated) {
    return (
      <div className={`${wrap} py-8`} role="status" aria-label={s.loading}>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-6 h-96 w-full" />
      </div>
    );
  }

  if (done) return <Welcome s={s} locale={locale} m={done} signedIn={!!user} headRef={headRef} />;

  if (existing && existing.status !== "cancelled") {
    return (
      <div className={`${wrap} py-12`}>
        <div className="mx-auto max-w-xl rounded-xl border border-line bg-white p-6 text-center sm:p-10">
          <h1 className="display text-3xl sm:text-4xl">{s.coAlready}</h1>
          <Link href="/account/membership" className={`${btnPrimary} mt-6 min-h-12`}>
            {s.coViewMine}
          </Link>
        </div>
      </div>
    );
  }

  const card = "rounded-xl border border-line bg-white p-4 sm:p-6";
  const dates = today ? Array.from({ length: 15 }, (_, i) => addDays(today, i)) : [];
  const maxDob = today ? addDays(today, -MIN_AGE * 365 - 4) : undefined;

  return (
    <div className={`${wrap} py-6 lg:py-10`}>
      <h1 ref={headRef} tabIndex={-1} className="display text-3xl outline-none sm:text-5xl">
        {s.coTitle}
      </h1>
      <p className="mt-2 inline-flex items-center gap-2 rounded-md bg-band px-3 py-2 text-sm font-semibold">
        <span className="size-2 rounded-full bg-plate-red" aria-hidden="true" />
        {s.coPlan}: {s.plan[planId].name} · <span className="tabular">{aed(plan.price)}</span>
      </p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step < 3) next();
            else submit();
          }}
        >
          <StepBar s={s} step={step} />
          <p className="sr-only" aria-live="polite">
            {fmt(s.coStepOf, { n: step })}: {s.coStep[step - 1]}
          </p>

          {step === 1 && (
            <div className="space-y-5">
              <fieldset className={card}>
                <legend className="sr-only">{s.coPlan}</legend>
                <h2 className="text-lg font-bold">{s.coPlan}</h2>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={s.coChange}>
                  {PLANS.map((p) => (
                    <label key={p.id} className={`${chipCls(planId === p.id)} flex-col !items-start !justify-center py-2 text-start`}>
                      <input type="radio" name="plan" className="sr-only" checked={planId === p.id} onChange={() => set({ plan: p.id })} />
                      <span>{s.plan[p.id].name}</span>
                      <span className="tabular text-xs font-medium opacity-80">{aed(p.price)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className={card}>
                <legend className="sr-only">{s.coStep[0]}</legend>
                <h2 className="text-lg font-bold">{s.coStep[0]}</h2>
                <p className="mt-1 text-sm text-steel">
                  {user ? (
                    fmt(s.coSignedIn, { email: user.email })
                  ) : (
                    <>
                      {s.coHaveAccount}{" "}
                      <Link href={`/account/login?next=${encodeURIComponent(`/join/checkout?plan=${planId}`)}`} className="font-semibold text-plate-red underline-offset-2 hover:underline">
                        {s.coSignIn}
                      </Link>
                    </>
                  )}
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field id="m-name" label={s.coName} error={tried[1] ? e1.name : undefined}>
                      <input id="m-name" className={fieldCls} autoComplete="name" value={v.name} onChange={(e) => set({ name: e.target.value })} {...aria("m-name", tried[1] ? e1.name : undefined)} />
                    </Field>
                  </div>
                  <Field id="m-mobile" label={s.coMobile} hint={s.coMobileHint} error={tried[1] ? e1.mobile : undefined}>
                    <div className="flex" dir="ltr">
                      <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-semibold">+971</span>
                      <input id="m-mobile" className={`${fieldCls} !rounded-s-none`} inputMode="tel" autoComplete="tel-national" placeholder="50 123 4567" value={v.mobile} onChange={(e) => set({ mobile: e.target.value })} {...aria("m-mobile", tried[1] ? e1.mobile : undefined, s.coMobileHint)} />
                    </div>
                  </Field>
                  <Field id="m-email" label={s.coEmail} error={tried[1] ? e1.email : undefined}>
                    <input id="m-email" type="email" className={fieldCls} autoComplete="email" dir="ltr" value={v.email} onChange={(e) => set({ email: e.target.value })} {...aria("m-email", tried[1] ? e1.email : undefined)} />
                  </Field>
                  <Field id="m-dob" label={s.coDob} hint={s.coDobAge} error={tried[1] ? e1.dob : undefined}>
                    <input id="m-dob" type="date" className={fieldCls} autoComplete="bday" max={maxDob} value={v.dob} onChange={(e) => set({ dob: e.target.value })} {...aria("m-dob", tried[1] ? e1.dob : undefined, s.coDobAge)} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field id="m-emirate" label={s.coEmirate}>
                      <select id="m-emirate" className={fieldCls} value={v.emirate} onChange={(e) => set({ emirate: e.target.value as Emirate, area: "" })}>
                        {EMIRATES.map((em) => (
                          <option key={em}>{em}</option>
                        ))}
                      </select>
                    </Field>
                    <Field id="m-area" label={s.coArea} error={tried[1] ? e1.area : undefined}>
                      <select id="m-area" className={fieldCls} value={v.area} onChange={(e) => set({ area: e.target.value })} {...aria("m-area", tried[1] ? e1.area : undefined)}>
                        <option value="" />
                        {AREAS[v.emirate].map((a) => (
                          <option key={a.name}>{a.name}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </div>
              </fieldset>

              <fieldset className={card}>
                <legend className="sr-only">{s.coEmergency}</legend>
                <h2 className="text-lg font-bold">{s.coEmergency}</h2>
                <p className="mt-1 text-sm text-steel">{s.coEmergencyHint}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id="m-em-name" label={s.coEmName} error={tried[1] ? e1.emName : undefined}>
                    <input id="m-em-name" className={fieldCls} autoComplete="off" value={v.emName} onChange={(e) => set({ emName: e.target.value })} {...aria("m-em-name", tried[1] ? e1.emName : undefined)} />
                  </Field>
                  <Field id="m-em-mobile" label={s.coEmPhone} error={tried[1] ? e1.emMobile : undefined}>
                    <div className="flex" dir="ltr">
                      <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-semibold">+971</span>
                      <input id="m-em-mobile" className={`${fieldCls} !rounded-s-none`} inputMode="tel" autoComplete="off" placeholder="50 123 4567" value={v.emMobile} onChange={(e) => set({ emMobile: e.target.value })} {...aria("m-em-mobile", tried[1] ? e1.emMobile : undefined)} />
                    </div>
                  </Field>
                </div>
              </fieldset>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <fieldset className={card}>
                <legend className="text-lg font-bold">{s.coStart}</legend>
                <p className="mt-1 text-sm text-steel">{s.coStartHint}</p>
                {dates.length === 0 ? (
                  <Skeleton className="mt-4 h-20" />
                ) : (
                  <div className="mt-4 grid grid-cols-3 gap-2 min-[480px]:grid-cols-5 sm:grid-cols-5">
                    {dates.map((d, i) => {
                      const dt = new Date(`${d}T12:00:00Z`);
                      const wd = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-AE", { weekday: "short", timeZone: "UTC" }).format(dt);
                      const md = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-AE", { day: "numeric", month: "short", timeZone: "UTC" }).format(dt);
                      return (
                        <label key={d} className={`${chipCls(v.start === d)} flex-col !py-2`}>
                          <input type="radio" name="start" className="sr-only" checked={v.start === d} onChange={() => set({ start: d })} />
                          <span className="text-[11px] font-medium opacity-80">{i === 0 ? s.coToday : i === 1 ? s.coTomorrow : wd}</span>
                          <span className="tabular">{md}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>

              <fieldset className={card}>
                <legend className="text-lg font-bold">{s.coHealth}</legend>
                <p className="mt-1 text-sm text-steel">{s.coHealthIntro}</p>
                <div className="mt-4 space-y-4">
                  {s.coHealthQ.map((q, i) => (
                    <fieldset key={q} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                      <legend className="float-none mb-2 w-full text-sm font-medium sm:mb-0 sm:w-auto sm:max-w-md sm:flex-1">{q}</legend>
                      <div className="flex gap-2">
                        {[true, false].map((val) => (
                          <label key={String(val)} className={`${chipCls(v.health[i] === val)} min-w-20`}>
                            <input
                              type="radio"
                              name={`health-${i}`}
                              className="sr-only"
                              checked={v.health[i] === val}
                              onChange={() => set({ health: v.health.map((h, j) => (j === i ? val : h)) })}
                            />
                            {val ? s.coYes : s.coNo}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
                {tried[2] && e2.health && (
                  <p role="alert" className="mt-3 text-xs font-semibold text-plate-red-dark">
                    {e2.health}
                  </p>
                )}
                {anyYes && (
                  <div className="mt-4 rounded-md border border-[#f2c230] bg-[#fdf4d9] p-4 text-sm">
                    <p className="font-semibold text-[#7a5b00]">{s.coDoctor}</p>
                    <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-plate-red" checked={v.doctorOk} onChange={(e) => set({ doctorOk: e.target.checked })} aria-invalid={tried[2] && e2.doctor ? true : undefined} data-invalid={tried[2] && e2.doctor ? "true" : undefined} />
                      <span>{s.coDoctorOk}</span>
                    </label>
                    {tried[2] && e2.doctor && (
                      <p role="alert" className="text-xs font-semibold text-plate-red-dark">
                        {e2.doctor}
                      </p>
                    )}
                  </div>
                )}
              </fieldset>

              <div className={card}>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-plate-red" checked={v.terms} onChange={(e) => set({ terms: e.target.checked })} aria-invalid={tried[2] && e2.terms ? true : undefined} />
                  <span>{s.coTerms}</span>
                </label>
                {tried[2] && e2.terms && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-plate-red-dark">
                    {e2.terms}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <fieldset className={card}>
                <legend className="text-lg font-bold">{s.coPay}</legend>
                <p className="mt-2 inline-flex items-center gap-2 rounded-md bg-[#fbeaea] px-3 py-2 text-sm font-bold text-plate-red-dark">{s.demoNote}</p>
                <div className="mt-4 space-y-3">
                  {(
                    [
                      ["card", s.coPayCard, s.coPayCardBody, true],
                      ["apple-pay", s.coPayApple, s.coPayAppleBody, true],
                      ["tabby", s.coPayTabby, plan.upfront ? s.coPayTabbyBody : s.coPayTabbyNo, plan.upfront],
                    ] as [PayMethod, string, string, boolean][]
                  ).map(([id, title, body, ok]) => (
                    <label key={id} className={`flex min-h-14 items-start gap-3 rounded-md border p-3.5 ${ok ? "cursor-pointer" : "cursor-not-allowed opacity-60"} ${payMethod === id ? "border-iron bg-band" : "border-line"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plate-blue`}>
                      <input type="radio" name="pay" className="mt-1 size-4 accent-plate-red" disabled={!ok} checked={payMethod === id} onChange={() => set({ pay: id })} />
                      <span className="text-sm">
                        <span className="block font-semibold">{title}</span>
                        <span className="block text-steel">{id === "tabby" && ok ? `${body} · 4 × ${aed(Math.round((plan.price / 4) * 100) / 100)}` : body}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {payMethod === "card" && (
                  <div className="mt-4 rounded-md border border-dashed border-steel p-4">
                    <PaymentBadges className="mb-3" />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label htmlFor="cc-num" className="mb-1 block text-sm font-semibold">
                          {s.coCardNo}
                        </label>
                        <input id="cc-num" className={fieldCls} inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" dir="ltr" />
                      </div>
                      <div>
                        <label htmlFor="cc-exp" className="mb-1 block text-sm font-semibold">
                          {s.coExpiry}
                        </label>
                        <input id="cc-exp" className={fieldCls} autoComplete="off" placeholder="MM/YY" dir="ltr" />
                      </div>
                      <div>
                        <label htmlFor="cc-cvc" className="mb-1 block text-sm font-semibold">
                          CVC
                        </label>
                        <input id="cc-cvc" className={fieldCls} autoComplete="off" placeholder="123" dir="ltr" />
                      </div>
                    </div>
                  </div>
                )}
              </fieldset>
              <div className={`${card} lg:hidden`}>
                <h2 className="mb-3 text-lg font-bold">{s.coSummary}</h2>
                <Summary s={s} planId={planId} start={v.start} today={today} />
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 1 ? (
              <button type="button" className={`${btnSecondary} min-h-12`} onClick={() => setStep(step - 1)}>
                {s.back}
              </button>
            ) : (
              <Link href="/join#plans" className={`${btnSecondary} min-h-12`}>
                {s.coChange}
              </Link>
            )}
            <button type="submit" className={`${btnPrimary} min-h-12 px-8 text-base`}>
              {step < 3 ? s.continue : fmt(s.coJoinTotal, { price: aed(plan.price) })}
            </button>
          </div>
          {step === 3 && <p className="mt-3 text-center text-xs text-steel">{s.coSecure}</p>}
        </form>

        <aside className="hidden self-start rounded-xl border border-line bg-white p-5 lg:sticky lg:top-40 lg:block" aria-label={s.coSummary}>
          <h2 className="mb-3 text-lg font-bold">{s.coSummary}</h2>
          <Summary s={s} planId={planId} start={v.start} today={today} />
        </aside>
      </div>
    </div>
  );
}

function Welcome({ s, locale, m, signedIn, headRef }: { s: Strings; locale: string; m: Membership; signedIn: boolean; headRef: React.RefObject<HTMLHeadingElement | null> }) {
  const p = getPlan(m.plan);
  const steps = [
    { href: "/coaching", t: s.wInduction, b: s.wInductionB },
    { href: "/classes", t: s.wTimetable, b: s.wTimetableB },
    { href: "/shop", t: s.wShop, b: fmt(s.wShopB, { code: MEMBER_CODE }) },
  ];
  return (
    <div className={`${wrap} py-8 lg:py-14`}>
      <div className="grid gap-8 lg:grid-cols-[28rem_1fr] lg:items-start lg:gap-14">
        <div>
          <MemberCard name={m.name} memberNo={m.memberNo} planLabel={s.plan[p.id].name} validFrom={fmtKey(m.startDate, locale)} s={s} />
        </div>
        <div>
          <span className="grid size-12 place-items-center rounded-full bg-plate-green text-white">
            <CheckIcon className="size-6" />
          </span>
          <h1 ref={headRef} tabIndex={-1} className="display mt-4 text-4xl outline-none sm:text-5xl">
            {fmt(s.wTitle, { name: m.name.split(" ")[0] })}
          </h1>
          <p className="mt-3 max-w-xl text-steel">{fmt(s.wBody, { date: fmtKey(m.startDate, locale, "long") })}</p>
          <h2 className="mt-8 text-lg font-bold">{s.wNext}</h2>
          <ul className="mt-3 grid gap-3">
            {steps.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="group flex min-h-16 items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-iron">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold group-hover:text-plate-red">{x.t}</span>
                    <span className="block text-sm text-steel">{x.b}</span>
                  </span>
                  <span aria-hidden="true" className="text-steel rtl:rotate-180">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {signedIn ? (
            <Link href="/account/membership" className={`${btnPrimary} mt-6 min-h-12`}>
              {s.wManage}
            </Link>
          ) : (
            <div className="mt-6 rounded-lg border border-line bg-band p-5">
              <h2 className="text-lg font-bold">{s.wGuestTitle}</h2>
              <p className="mt-1 text-sm text-steel">{s.wGuestBody}</p>
              <Link href={`/account/signup?email=${encodeURIComponent(m.email)}&next=${encodeURIComponent("/account/membership")}`} className={`${btnPrimary} mt-4 min-h-12`}>
                {s.wGuestCta}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
