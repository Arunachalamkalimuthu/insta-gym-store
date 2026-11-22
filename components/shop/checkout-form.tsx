"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AddressForm } from "@/components/account/address-form";
import { addressLines, emptyAddress, isEmail, normalizeNational, toSaved, validateAddress, type AddressErrors, type AddressValues } from "@/components/account/helpers";
import { OtpDialog, VerifiedBadge } from "@/components/account/otp";
import { useOtpText } from "@/components/account/otp-strings";
import { useAcc, type AccKey } from "@/components/account/strings";
import { markPhoneVerified, saveAddress, useCurrentUser } from "@/lib/auth";
import { aed, computeTotals } from "@/lib/format";
import { useLocale, type DictKey } from "@/lib/i18n";
import { consumeTicket, phoneKey, startVerification, type RequestResult } from "@/lib/otp";
import { placeOrder, useHydrated } from "@/lib/store";
import type { PaymentMethod } from "@/lib/types";
import { CheckoutSummary } from "./checkout-summary";
import { PaymentBadges } from "./payment-badges";
import { useCartView } from "./use-cart-view";
import { btnPrimary, inputCls, Skeleton, uaeMobile, wrap } from "./ui";
import { orderPath } from "@/lib/routes";

interface Contact {
  name: string;
  phone: string;
  email: string;
  notes: string;
}
type ContactErrors = Partial<Record<"name" | "phone" | "email", string>>;
const DEMO_CONTACT: Contact = { name: "Layla Hassan", phone: "050 123 4567", email: "layla.hassan@example.com", notes: "Call on arrival" };
const DEMO_ADDRESS: AddressValues = emptyAddress({
  emirate: "Dubai",
  area: "Dubai Marina",
  street: "Marina Walk",
  building: "Marina Pinnacle",
  flat: "2104",
});

function StepNo({ n }: { n: number }) {
  return <span className="tabular grid size-7 place-items-center rounded-full bg-iron text-xs text-white">{n}</span>;
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-plate-red-dark">
          {error}
        </p>
      )}
    </div>
  );
}

const card = "rounded-lg border border-line bg-white p-5";
const radioCard = "flex cursor-pointer gap-3 rounded-md border border-line bg-white p-4 has-[:checked]:border-plate-red has-[:checked]:bg-[#fff6f6] has-[:checked]:ring-1 has-[:checked]:ring-plate-red has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-plate-blue";

export function CheckoutForm() {
  const { t } = useLocale();
  const router = useRouter();
  const hydrated = useHydrated();
  const { a } = useAcc();
  const { o } = useOtpText();
  const user = useCurrentUser();
  const [edits, setEdits] = useState<Partial<Contact>>({});
  // Number (last 9 digits) confirmed with a code during this checkout, and the open code dialog.
  const [verifiedKey, setVerifiedKey] = useState<string | null>(null);
  const [otp, setOtp] = useState<{ phone: string; start: RequestResult; thenPlace: boolean } | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  const [newAddr, setNewAddr] = useState<AddressValues>(emptyAddress());
  const [saveIt, setSaveIt] = useState(true);
  const [speed, setSpeed] = useState<"standard" | "express">("standard");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [addrErrors, setAddrErrors] = useState<AddressErrors>({});
  const [placed, setPlaced] = useState(false);

  const saved = user?.addresses ?? [];
  const defaultSaved = saved.find((x) => x.isDefault) ?? saved[0];
  const selId = choice === "new" || (choice && saved.some((x) => x.id === choice)) ? choice : (defaultSaved?.id ?? "new");
  const selected = selId === "new" ? null : (saved.find((x) => x.id === selId) ?? null);
  const f: Contact = {
    name: edits.name ?? user?.name ?? "",
    phone: edits.phone ?? user?.phone ?? "",
    email: edits.email ?? user?.email ?? "",
    notes: edits.notes ?? "",
  };
  const emirate = selected ? selected.emirate : newAddr.emirate;

  // The order's mobile must be verified: the signed-in customer's own verified number counts;
  // any other number needs a code. Editing the number after verifying it asks again.
  const phoneNine = uaeMobile(f.phone);
  const accountVerified = !!user?.phoneVerified && !!phoneNine && phoneKey(user.phone) === phoneNine;
  const phoneVerified = !!phoneNine && (accountVerified || verifiedKey === phoneNine);

  const zones = useCartView().data.settings.zones;
  const zone = zones.find((z) => z.emirate === emirate) ?? zones[0];
  const effSpeed = speed === "express" && zone.expressFee != null ? "express" : "standard";
  const v = useCartView({ emirate, speed: effSpeed, payment });

  const set = (k: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEdits((p) => ({ ...p, [k]: e.target.value }));
    if (k !== "notes" && errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const props = (k: keyof Contact) => {
    const err = k === "notes" ? undefined : errors[k];
    return {
      id: k,
      value: f[k],
      onChange: set(k),
      className: `${inputCls} min-h-11`,
      "aria-invalid": !!err,
      "aria-describedby": err ? `${k}-err` : undefined,
    };
  };

  if (!hydrated || placed) {
    return (
      <div className={`${wrap} py-10`}>
        <Skeleton className="h-12 w-56" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    );
  }
  if (v.lines.length === 0) {
    return (
      <div className={`${wrap} py-16`}>
        <h1 className="display text-4xl">{t("checkout.title")}</h1>
        <p className="mt-3 text-steel">{t("cart.empty")}</p>
        <Link href="/shop" className={`${btnPrimary} mt-5`}>
          {t("cart.continue")}
        </Link>
      </div>
    );
  }

  /** Checks the form and focuses the first problem. True when it can be submitted. */
  const validate = (): boolean => {
    const req = t("checkout.required");
    const errs: ContactErrors = {};
    if (!f.name.trim()) errs.name = req;
    if (!f.phone.trim()) errs.phone = req;
    else if (!uaeMobile(f.phone)) errs.phone = t("checkout.phoneInvalid");
    if (!f.email.trim()) errs.email = req;
    else if (!isEmail(f.email)) errs.email = t("checkout.emailInvalid");
    const aErrs = selected ? {} : validateAddress(newAddr, a, { contact: false });
    setErrors(errs);
    setAddrErrors(aErrs);
    const firstContact = (["name", "phone", "email"] as const).find((k) => errs[k]);
    const firstAddr = (["area", "street", "building"] as const).find((k) => aErrs[k]);
    if (firstContact || firstAddr) {
      const target = firstContact ?? `co-${firstAddr}`;
      requestAnimationFrame(() => document.getElementById(target)?.focus());
      return false;
    }
    return true;
  };

  const fullContactPhone = `+971 ${normalizeNational(f.phone)}`;

  /** Sends a code to the contact number. With `thenPlace`, the order is placed right after it is verified. */
  const openOtp = (thenPlace: boolean) => {
    setOtp({ phone: fullContactPhone, start: startVerification(fullContactPhone, "checkout"), thenPlace });
  };

  const onPhoneVerified = (ticket: string) => {
    if (!otp) return;
    const nine = phoneKey(otp.phone);
    // The signed-in customer's own number is now verified on their account too.
    if (user && phoneKey(user.phone) === nine) markPhoneVerified(user.id, ticket);
    else consumeTicket(ticket, otp.phone, "checkout");
    setVerifiedKey(nine);
    setOtp(null);
    if (otp.thenPlace) place();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!phoneVerified) {
      openOtp(true);
      return;
    }
    place();
  };

  const place = () => {
    const phone = fullContactPhone;
    const src = selected ?? newAddr;
    const flat = selected ? selected.flat : newAddr.flat.trim();
    const landmark = selected ? selected.landmark : newAddr.landmark.trim();
    const notes = [landmark, f.notes.trim()].filter(Boolean).join(". ");
    setPlaced(true);
    if (user && !selected && saveIt) {
      saveAddress(user.id, toSaved({ ...newAddr, name: f.name, phone: normalizeNational(f.phone) }));
    }
    const order = placeOrder({
      customer: { name: f.name.trim(), phone, email: f.email.trim(), phoneVerified: true },
      address: {
        emirate: src.emirate,
        area: src.area.trim(),
        street: src.street.trim(),
        building: [flat, src.building.trim()].filter(Boolean).join(", "),
        notes: notes || undefined,
        location: src.location,
      },
      deliverySpeed: effSpeed,
      payment,
      userId: user?.id,
    });
    router.push(orderPath(order.id));
  };

  const feeLabel = (fee: number) => (fee === 0 ? t("cart.free") : aed(fee));
  const feeFor = (speed: "standard" | "express") =>
    computeTotals({ subtotal: v.subtotal, coupon: v.coupon, settings: v.data.settings, emirate, speed }).deliveryFee;
  const standardFee = feeFor("standard");

  return (
    <>
      <form onSubmit={submit} noValidate className={`${wrap} py-8 lg:py-12`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="display text-4xl sm:text-5xl">{t("checkout.title")}</h1>
        {!user && (
          <button
            type="button"
            onClick={() => {
              setEdits(DEMO_CONTACT);
              setNewAddr(DEMO_ADDRESS);
              setErrors({});
              setAddrErrors({});
            }}
            className="min-h-11 rounded-md border border-line px-3 py-2 text-sm font-medium hover:border-iron"
          >
            {t("checkout.fillDemo")}
          </button>
        )}
      </div>

      {!user && (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 rounded-md border border-line bg-band px-4 py-2 text-sm">
          <span className="text-steel">{a("co.signinBar")}</span>
          <Link href="/account/login?next=/checkout" className="inline-flex min-h-11 items-center font-semibold text-plate-red underline-offset-2 hover:underline">
            {a("co.signinLink")}
          </Link>
        </p>
      )}

      <ol aria-label={t("checkout.steps")} className="mt-5 flex items-center gap-2 text-sm font-semibold sm:gap-3">
        {([["details", "checkout.step.details"], ["delivery", "checkout.step.delivery"], ["payment", "checkout.step.payment"]] as [string, DictKey][]).map(([id, key], i) => (
          <li key={id} className="flex items-center gap-2 sm:gap-3">
            {i > 0 && <span aria-hidden="true" className="h-px w-5 bg-[#cfd3d8] sm:w-12" />}
            <a href={`#step-${id}`} className="flex items-center gap-2 rounded hover:text-plate-red">
              <span className="tabular grid size-7 place-items-center rounded-full bg-iron text-xs text-white">{i + 1}</span>
              {t(key)}
            </a>
          </li>
        ))}
      </ol>

      <details className="mt-4 rounded-lg border border-line bg-white lg:hidden">
        <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-semibold">
          <span>{t("checkout.summary")}</span>
          <span className="tabular">{aed(v.totals.total)}</span>
        </summary>
        <div className="border-t border-line px-4 pb-4">
          <CheckoutSummary lines={v.lines} totals={v.totals} couponCode={v.couponCode} />
        </div>
      </details>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-12">
        <div className="space-y-6">
          <section id="step-details" className={`${card} scroll-mt-40`}>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <StepNo n={1} />
              {t("checkout.step.details")}
            </h2>
            <h3 className="mb-3 text-sm font-bold text-steel">{t("checkout.contact")}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="name" label={t("checkout.name")} error={errors.name}>
                  <input {...props("name")} autoComplete="name" />
                </Field>
              </div>
              <Field id="phone" label={t("checkout.phone")} error={errors.phone}>
                <div className="flex gap-2">
                  <input
                    {...props("phone")}
                    className={`${inputCls} min-h-11 min-w-0 flex-1`}
                    aria-describedby={errors.phone ? "phone-err" : "phone-hint"}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="050 123 4567"
                    dir="ltr"
                  />
                  {phoneNine && !phoneVerified && (
                    <button
                      type="button"
                      onClick={() => openOtp(false)}
                      className="min-h-11 shrink-0 rounded-md border border-iron bg-white px-4 text-sm font-semibold text-iron transition-colors hover:bg-iron hover:text-white"
                    >
                      {o("co.verify")}
                    </button>
                  )}
                </div>
                <p id="phone-hint" className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-steel">
                  {phoneVerified ? (
                    <>
                      <VerifiedBadge />
                      {o("co.verifiedHint")}
                    </>
                  ) : (
                    o("co.verifyHint")
                  )}
                </p>
              </Field>
              <Field id="email" label={t("checkout.email")} error={errors.email}>
                <input {...props("email")} type="email" autoComplete="email" dir="ltr" />
              </Field>
            </div>
            <h3 className="mb-3 mt-6 border-t border-line pt-5 text-sm font-bold text-steel">{t("checkout.address")}</h3>
            {saved.length > 0 && (
              <div role="radiogroup" aria-label={a("co.useSaved")} className="mb-4 grid gap-3 sm:grid-cols-2">
                {saved.map((s) => (
                  <label key={s.id} className={`${radioCard} min-h-11`}>
                    <input type="radio" name="saved-address" className="mt-1 accent-plate-red" checked={selId === s.id} onChange={() => setChoice(s.id)} />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="flex flex-wrap items-center gap-2 font-semibold">
                        {a(`af.${s.label}` as AccKey)}
                        {s.isDefault && <span className="rounded-full bg-iron px-2 py-0.5 text-xs font-semibold text-white">{a("addr.default")}</span>}
                      </span>
                      <span className="mt-1 block text-steel">
                        {addressLines(s).map((l) => (
                          <span key={l} className="block">
                            {l}
                          </span>
                        ))}
                      </span>
                    </span>
                  </label>
                ))}
                <label className={`${radioCard} min-h-11 items-center`}>
                  <input type="radio" name="saved-address" className="accent-plate-red" checked={selId === "new"} onChange={() => setChoice("new")} />
                  <span className="text-sm font-semibold">{a("co.newAddress")}</span>
                </label>
              </div>
            )}
            {!selected && (
              <div className="space-y-4">
                <AddressForm
                  value={newAddr}
                  onChange={(nv) => {
                    setNewAddr(nv);
                    setAddrErrors({});
                  }}
                  errors={addrErrors}
                  idPrefix="co-"
                  showContact={false}
                  showLabel={!!user && saveIt}
                  showDefault={!!user && saveIt}
                />
                {user && (
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
                    <input type="checkbox" className="size-5 accent-plate-red" checked={saveIt} onChange={(e) => setSaveIt(e.target.checked)} />
                    {a("co.saveThis")}
                  </label>
                )}
              </div>
            )}
            <div className="mt-4">
              <Field id="notes" label={t("checkout.notes")}>
                <textarea {...props("notes")} rows={2} />
              </Field>
            </div>
          </section>

          <fieldset id="step-delivery" className={`${card} scroll-mt-40`}>
            <legend className="sr-only">{t("checkout.step.delivery")}</legend>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold" aria-hidden="true">
              <StepNo n={2} />
              {t("checkout.step.delivery")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={radioCard}>
                <input type="radio" name="speed" className="mt-1 accent-plate-red" checked={effSpeed === "standard"} onChange={() => setSpeed("standard")} />
                <span className="flex-1 text-sm">
                  <span className="flex justify-between font-semibold">
                    {t("checkout.standard")}
                    <span className="tabular">{feeLabel(standardFee)}</span>
                  </span>
                  <span className="text-steel">{zone.standardEta}</span>
                </span>
              </label>
              {zone.expressFee != null && (
                <label className={radioCard}>
                  <input type="radio" name="speed" className="mt-1 accent-plate-red" checked={effSpeed === "express"} onChange={() => setSpeed("express")} />
                  <span className="flex-1 text-sm">
                    <span className="flex justify-between font-semibold">
                      {t("checkout.express")}
                      <span className="tabular">{feeLabel(feeFor("express"))}</span>
                    </span>
                    <span className="text-steel">{zone.expressEta}</span>
                  </span>
                </label>
              )}
            </div>
          </fieldset>

          <fieldset id="step-payment" className={`${card} scroll-mt-40`}>
            <legend className="sr-only">{t("checkout.step.payment")}</legend>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold" aria-hidden="true">
              <StepNo n={3} />
              {t("checkout.step.payment")}
            </h2>
            <div className="space-y-3">
              {(
                [
                  ["cod", "checkout.cod", "checkout.cod.body"],
                  ["card", "checkout.card", "checkout.card.body"],
                  ["tabby", "checkout.tabby", "checkout.tabby.body"],
                ] as [PaymentMethod, DictKey, DictKey][]
              ).map(([id, title, body]) => (
                <label key={id} className={radioCard}>
                  <input type="radio" name="payment" className="mt-1 accent-plate-red" checked={payment === id} onChange={() => setPayment(id)} />
                  <span className="flex-1 text-sm">
                    <span className="flex justify-between font-semibold">
                      {t(title)}
                      {id === "cod" && v.data.settings.codFee > 0 && <span className="tabular text-xs font-normal text-steel">+{aed(v.data.settings.codFee)}</span>}
                    </span>
                    <span className="text-steel">{t(body, { v: aed(v.totals.total / 4) })}</span>
                  </span>
                </label>
              ))}
            </div>
            {payment === "card" && (
              <div className="mt-4 rounded-md border border-dashed border-steel p-4">
                <PaymentBadges className="mb-3" />
                <p className="mb-3 text-xs font-semibold text-plate-red-dark">{t("checkout.demoCard")}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="cc-num" className="mb-1 block text-sm">{t("checkout.cardNumber")}</label>
                    <input id="cc-num" className={inputCls} inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" dir="ltr" />
                  </div>
                  <div>
                    <label htmlFor="cc-exp" className="mb-1 block text-sm">{t("checkout.expiry")}</label>
                    <input id="cc-exp" className={inputCls} autoComplete="off" placeholder="MM/YY" dir="ltr" />
                  </div>
                  <div>
                    <label htmlFor="cc-cvc" className="mb-1 block text-sm">CVC</label>
                    <input id="cc-cvc" className={inputCls} autoComplete="off" placeholder="123" dir="ltr" />
                  </div>
                </div>
              </div>
            )}
            {payment === "tabby" && (
              <p className="tabular mt-4 rounded-md bg-band px-4 py-3 text-sm font-semibold">
                4 × {aed(Math.round((v.totals.total / 4) * 100) / 100)}
              </p>
            )}
          </fieldset>

          <button type="submit" className={`${btnPrimary} w-full !py-4 text-base`}>
            {t("checkout.place")} · {aed(v.totals.total)}
          </button>
          <p className="text-center text-xs text-steel">{t("cart.secure")}</p>
        </div>

        <aside className="hidden self-start rounded-lg border border-line bg-white p-5 lg:sticky lg:top-40 lg:block">
          <h2 className="mb-2 text-lg font-bold">{t("checkout.summary")}</h2>
          <CheckoutSummary lines={v.lines} totals={v.totals} couponCode={v.couponCode} />
          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-xs text-steel">{t("cart.weAccept")}</p>
            <PaymentBadges />
          </div>
        </aside>
      </div>
      </form>
      {/* Outside the form so Enter in the code field can't submit the order. */}
      <OtpDialog open={!!otp} phone={otp?.phone ?? ""} purpose="checkout" start={otp?.start ?? null} onVerified={onPhoneVerified} onClose={() => setOtp(null)} />
    </>
  );
}
