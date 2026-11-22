"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckIcon, ShieldIcon } from "@/components/shop/icons";
import { PaymentBadges } from "@/components/shop/payment-badges";
import { btnPrimary, btnSecondary, inputCls, uaeMobile, wrap } from "@/components/shop/ui";
import { useCurrentUser } from "@/lib/auth";
import { contentActions, planPrice, rememberGuestPurchase, useContent, type PlanPayment, type PlanPurchase, type PlanTier } from "@/lib/content";
import { vatIncluded } from "@/lib/format";
import { useStrings } from "./strings";
import { Cover, Crumbs, NotFound, Pill } from "./ui";
import { dietPlanPath } from "@/lib/routes";

type Fields = { name: string; email: string; phone: string };

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-steel">{hint}</p>}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs font-medium text-plate-red-dark">
          {error}
        </p>
      )}
    </div>
  );
}

export function PlanCheckout() {
  const params = useSearchParams();
  const { s, f } = useStrings();
  const { plans } = useContent();
  const user = useCurrentUser();
  const [edits, setEdits] = useState<Partial<Fields>>({});
  const [payment, setPayment] = useState<PlanPayment>("card");
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState<PlanPurchase | null>(null);

  const plan = plans.find((p) => p.slug === params.get("plan") && p.status === "published");
  const tierParam = params.get("tier");
  const tier: PlanTier | null = tierParam === "plan" || tierParam === "coached" ? tierParam : null;

  if (!plan || !tier) return <NotFound title={s.invalidCheckout} body={s.invalidCheckoutBody} href="/diet-plans" label={s.allPlans} />;

  const values: Fields = {
    name: edits.name ?? user?.name ?? "",
    email: edits.email ?? user?.email ?? "",
    phone: edits.phone ?? user?.phone ?? "",
  };
  const errors = {
    name: values.name.trim().length < 2 ? s.errName : "",
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()) ? "" : s.errEmail,
    phone: uaeMobile(values.phone) ? "" : s.errPhone,
  };
  const price = planPrice(plan, tier);
  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => setEdits((d) => ({ ...d, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (errors.name || errors.email || errors.phone) {
      document.getElementById(errors.name ? "pc-name" : errors.email ? "pc-email" : "pc-phone")?.focus();
      return;
    }
    const purchase = contentActions.buyPlan({
      planSlug: plan.slug,
      tier,
      userId: user?.id,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      payment,
    });
    if (!purchase) return;
    if (!user) rememberGuestPurchase(purchase.id);
    setDone(purchase);
    window.scrollTo({ top: 0 });
  };

  if (done) {
    return (
      <div className={`${wrap} py-10 sm:py-16`}>
        <div className="mx-auto max-w-xl rounded-lg border border-line bg-white p-6 text-center shadow-[0_6px_18px_rgba(26,29,33,0.06)] sm:p-8" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e5f6ec] text-plate-green">
            <CheckIcon className="size-7" />
          </span>
          <h1 className="display mt-4 text-4xl sm:text-5xl">{s.readyTitle}</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-steel">{f(s.readyBody, { plan: plan.name })}</p>
          <p className="tabular mt-2 text-xs text-steel">{f(s.readyRef, { id: done.id.toUpperCase() })}</p>
          {done.tier === "coached" && <p className="mt-4 rounded-md bg-band p-3 text-sm text-steel">{s.coachedHint}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/diet-plans/mine" className={`${btnPrimary} min-h-11`}>
              {s.openMine}
            </Link>
            <Link href="/diet-plans" className={`${btnSecondary} min-h-11`}>
              {s.keepBrowsing}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const show = (k: keyof Fields) => (submitted ? errors[k] : "");
  const methods: { id: PlanPayment; label: string }[] = [
    { id: "card", label: s.payCard },
    { id: "apple-pay", label: s.payApple },
    { id: "tabby", label: s.payTabby },
  ];

  return (
    <>
      <div className={`${wrap} pt-3`}>
        <Crumbs items={[{ label: s.home, href: "/" }, { label: s.dpEyebrow, href: "/diet-plans" }, { label: plan.name, href: dietPlanPath(plan.slug) }, { label: s.checkoutTitle }]} />
      </div>
      <div className={`${wrap} py-4 pb-12 lg:py-6`}>
        <h1 className="display text-4xl sm:text-5xl">{s.checkoutTitle}</h1>
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-10">
          <form id="pc-form" onSubmit={submit} noValidate className="space-y-5">
            <section className="rounded-lg border border-line bg-white p-4 sm:p-5" aria-labelledby="pc-contact">
              <h2 id="pc-contact" className="text-base font-bold">
                {s.contact}
              </h2>
              {user && <p className="mt-1 text-xs text-steel">{f(s.signedInAs, { name: user.name })}</p>}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field id="pc-name" label={s.fullName} error={show("name")}>
                    <input id="pc-name" autoComplete="name" value={values.name} onChange={set("name")} aria-invalid={!!show("name")} aria-describedby={show("name") ? "pc-name-err" : undefined} className={`${inputCls} min-h-11`} />
                  </Field>
                </div>
                <Field id="pc-email" label={s.email} error={show("email")}>
                  <input id="pc-email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set("email")} aria-invalid={!!show("email")} aria-describedby={show("email") ? "pc-email-err" : undefined} className={`${inputCls} min-h-11`} dir="ltr" />
                </Field>
                <Field id="pc-phone" label={s.phone} hint={s.phoneHint} error={show("phone")}>
                  <input id="pc-phone" type="tel" autoComplete="tel" inputMode="tel" value={values.phone} onChange={set("phone")} aria-invalid={!!show("phone")} aria-describedby={show("phone") ? "pc-phone-err" : undefined} className={`${inputCls} min-h-11`} dir="ltr" />
                </Field>
              </div>
            </section>

            <fieldset className="rounded-lg border border-line bg-white p-4 sm:p-5">
              <legend className="px-1 text-base font-bold">{s.payment}</legend>
              <div className="mt-2 grid gap-2.5">
                {methods.map((m) => (
                  <label
                    key={m.id}
                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-white px-4 py-3 text-sm font-medium has-[:checked]:border-plate-red has-[:checked]:bg-[#fff6f6] has-[:checked]:ring-1 has-[:checked]:ring-plate-red has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-plate-blue"
                  >
                    <input type="radio" name="payment" value={m.id} checked={payment === m.id} onChange={() => setPayment(m.id)} className="size-4 accent-plate-red" />
                    {m.label}
                  </label>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-2 rounded-md bg-[#fff8e6] p-3 text-[13px] font-medium text-[#6b4a00]">
                <ShieldIcon className="mt-0.5 size-4 shrink-0" />
                {s.demoNoPay}
              </p>
              <PaymentBadges className="mt-3" />
            </fieldset>

            <button type="submit" className={`${btnPrimary} min-h-12 w-full text-base lg:hidden`}>
              {s.placeOrder} · {s.aed} {price}
            </button>
          </form>

          <aside className="rounded-lg border border-line bg-white p-4 sm:p-5 lg:sticky lg:top-28" aria-labelledby="pc-summary">
            <h2 id="pc-summary" className="text-base font-bold">
              {s.orderSummary}
            </h2>
            <div className="mt-3 overflow-hidden rounded-md border border-line">
              <Cover src={plan.cover} sizes="380px" />
            </div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div>
                <p className="display text-2xl">{plan.name}</p>
                <p className="tabular text-xs text-steel">{f(s.weeks, { n: plan.durationWeeks })}</p>
              </div>
              <Pill tone={tier === "coached" ? "red" : "light"}>{tier === "coached" ? s.tierCoached : s.tierPlan}</Pill>
            </div>
            <dl className="tabular mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
              <div className="flex justify-between text-steel">
                <dt>{s.vatIncl}</dt>
                <dd>
                  {s.aed} {vatIncluded(price).toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>{s.total}</dt>
                <dd>
                  {s.aed} {price}
                </dd>
              </div>
            </dl>
            <button type="submit" form="pc-form" className={`${btnPrimary} mt-4 hidden min-h-12 w-full text-base lg:inline-flex`}>
              {s.placeOrder}
            </button>
          </aside>
        </div>
      </div>
    </>
  );
}
