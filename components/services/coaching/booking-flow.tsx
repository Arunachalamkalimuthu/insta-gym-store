"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon } from "@/components/shop/icons";
import { btnPrimary, btnSecondary, inputCls, Skeleton, uaeMobile, wrap } from "@/components/shop/ui";
import { PaymentBadges } from "@/components/shop/payment-badges";
import { useCurrentUser } from "@/lib/auth";
import { aed } from "@/lib/format";
import {
  bookSession,
  downloadIcs,
  fmtDateTime,
  fmtDay,
  fmtTime,
  packageById,
  packagePrice,
  trainerById,
  useCoaching,
  type Booking,
  type CoachingPayment,
  type Trainer,
} from "@/lib/coaching";
import { CalendarIcon, CheckCircleIcon, LockIcon, TrainerPhoto, VideoIcon, card, goalLabelEn, packageName, trainerTitle, useC } from "./shared";
import type { CKey } from "./strings";
import { coachingCallPath, trainerPath } from "@/lib/routes";

const GOALS = ["lose", "muscle", "strong", "fit", "event", "mobility", "other"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function BookingFlow() {
  const sp = useSearchParams();
  const { ready, trainers, bookings, nowMs } = useCoaching();
  const { t } = useC();
  const done = sp.get("done");

  if (!ready) return <PageSkeleton />;

  if (done) {
    const b = bookings.find((x) => x.id === done);
    const tr = b ? trainerById(trainers, b.trainerId) : undefined;
    if (!b || !tr) return <Problem title={t("book.missing.title")} body={t("book.missing.body")} href="/coaching/sessions" cta={t("common.mySessions")} />;
    return <Confirmation booking={b} trainer={tr} />;
  }

  const trainer = trainerById(trainers, sp.get("trainer") ?? "");
  const pkgId = sp.get("package") ?? "single";
  const at = sp.get("at") ?? "";
  const atMs = new Date(at).getTime();
  if (!trainer || Number.isNaN(atMs)) return <Problem title={t("book.invalid.title")} body={t("book.invalid.body")} href="/coaching#trainers" cta={t("book.invalid.cta")} />;
  const taken = atMs < nowMs || bookings.some((b) => b.trainerId === trainer.id && b.status !== "cancelled" && new Date(b.startsAt).getTime() === atMs);
  if (taken) return <Problem title={t("book.taken.title")} body={t("book.taken.body")} href={trainerPath(trainer.id)} cta={t("book.taken.cta")} />;
  return <Checkout trainer={trainer} packageId={packageById(pkgId).id} startsAt={at} />;
}

function PageSkeleton() {
  return (
    <div className={`${wrap} py-8`} aria-busy="true">
      <Skeleton className="h-10 w-64" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

function Problem({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className={`${wrap} py-20 text-center`}>
      <h1 className="display text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-steel">{body}</p>
      <Link href={href} className={`${btnPrimary} mt-6 h-12`}>
        {cta}
      </Link>
    </div>
  );
}

function Stepper({ step }: { step: 1 | 2 | 3 }) {
  const { t } = useC();
  const items: CKey[] = ["step.time", "step.details", "step.done"];
  return (
    <ol className="flex items-center gap-2 text-[13px] font-medium sm:gap-3" aria-label={t("step.label")}>
      {items.map((k, i) => {
        const n = i + 1;
        const state = n < step ? "done" : n === step ? "now" : "todo";
        return (
          <li key={k} className="flex items-center gap-2 sm:gap-3" aria-current={state === "now" ? "step" : undefined}>
            <span
              className={`grid size-6 place-items-center rounded-full text-xs font-bold ${state === "done" ? "bg-plate-green text-white" : state === "now" ? "bg-iron text-white" : "bg-band text-steel"}`}
            >
              {state === "done" ? <CheckIcon className="size-3.5" /> : n}
            </span>
            <span className={state === "todo" ? "text-steel" : "text-iron"}>{t(k)}</span>
            {n < 3 && <span aria-hidden="true" className="h-px w-4 bg-line sm:w-8" />}
          </li>
        );
      })}
    </ol>
  );
}

// ---------------- checkout ----------------
interface Fields {
  name: string;
  phone: string;
  email: string;
  goal: string;
  notes: string;
  payment: CoachingPayment;
}

function Checkout({ trainer, packageId, startsAt }: { trainer: Trainer; packageId: Booking["packageId"]; startsAt: string }) {
  const { t } = useC();
  const router = useRouter();
  const user = useCurrentUser();
  const [edits, setEdits] = useState<Partial<Fields>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [clash, setClash] = useState(false);
  const pkg = packageById(packageId);
  const price = packagePrice(pkg, trainer);

  const v: Fields = {
    name: edits.name ?? user?.name ?? "",
    phone: edits.phone ?? user?.phone ?? "",
    email: edits.email ?? user?.email ?? "",
    goal: edits.goal ?? "",
    notes: edits.notes ?? "",
    payment: edits.payment ?? "card",
  };
  const set = <K extends keyof Fields>(k: K, val: Fields[K]) => setEdits((e) => ({ ...e, [k]: val }));
  const errors: Partial<Record<keyof Fields, string>> = {};
  if (v.name.trim().length < 2) errors.name = t("err.name");
  if (!uaeMobile(v.phone)) errors.phone = t("err.phone");
  if (!EMAIL_RE.test(v.email.trim())) errors.email = t("err.email");
  if (!v.goal) errors.goal = t("err.goal");
  const show = (k: keyof Fields) => ((attempted || touched[k]) && errors[k]) || undefined;
  const blur = (k: keyof Fields) => () => setTouched((x) => ({ ...x, [k]: true }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (Object.keys(errors).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid='true']")?.focus());
      return;
    }
    const n = uaeMobile(v.phone) as string;
    const b = bookSession({
      trainerId: trainer.id,
      packageId,
      startsAt,
      userId: user?.id,
      name: v.name.trim(),
      phone: `+971 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`,
      email: v.email.trim(),
      goal: goalLabelEn(v.goal),
      notes: v.notes.trim(),
      payment: v.payment,
    });
    if (!b) {
      setClash(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.replace(`/coaching/book?done=${b.id}`);
  };

  return (
    <div className={`${wrap} pb-12 pt-5 lg:pt-8`}>
      <Stepper step={2} />
      <h1 className="display mt-5 text-[2.2rem] sm:text-5xl">{t("book.title")}</h1>

      {clash && (
        <p role="alert" className="mt-4 rounded-md border border-[#f0c4c6] bg-[#fff7f7] px-4 py-3 text-sm font-medium text-[#a31d24]">
          {t("book.clash")}{" "}
          <Link href={trainerPath(trainer.id)} className="underline">
            {t("book.taken.cta")}
          </Link>
        </p>
      )}

      <form onSubmit={submit} noValidate className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-10">
        {/* summary first on phones */}
        <aside className="lg:order-2">
          <div className="lg:sticky lg:top-24">
            <Summary trainer={trainer} packageId={packageId} startsAt={startsAt} price={price} />
          </div>
        </aside>

        <div className="space-y-8 lg:order-1">
          <fieldset className="space-y-4">
            <legend className="display mb-1 text-2xl">{t("form.contact")}</legend>
            {user && <p className="text-sm text-steel">{t("form.signedIn", { name: user.name.split(" ")[0] })}</p>}
            <Field label={t("form.name")} error={show("name")}>
              <input className={`${inputCls} h-12`} value={v.name} onChange={(e) => set("name", e.target.value)} onBlur={blur("name")} autoComplete="name" aria-invalid={!!show("name")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("form.phone")} error={show("phone")} hint={t("form.phoneHint")}>
                <input
                  className={`${inputCls} h-12`}
                  dir="ltr"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+971 50 123 4567"
                  value={v.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  onBlur={blur("phone")}
                  aria-invalid={!!show("phone")}
                />
              </Field>
              <Field label={t("form.email")} error={show("email")} hint={t("form.emailHint")}>
                <input
                  className={`${inputCls} h-12`}
                  dir="ltr"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={v.email}
                  onChange={(e) => set("email", e.target.value)}
                  onBlur={blur("email")}
                  aria-invalid={!!show("email")}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="display mb-3 text-2xl">{t("form.goalTitle")}</legend>
            <div role="radiogroup" aria-label={t("form.goalTitle")} data-invalid={!!show("goal")} tabIndex={-1} className="flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <label
                  key={g}
                  className="inline-flex h-11 cursor-pointer items-center rounded-full border border-[#cfd3d8] px-4 text-sm font-medium transition-colors hover:border-iron has-[:checked]:border-iron has-[:checked]:bg-iron has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plate-blue"
                >
                  <input type="radio" name="goal" value={g} checked={v.goal === g} onChange={() => set("goal", g)} className="sr-only" />
                  {t(`goal.${g}` as CKey)}
                </label>
              ))}
            </div>
            {show("goal") && (
              <p role="alert" className="mt-2 text-xs font-medium text-plate-red">
                {errors.goal}
              </p>
            )}
            <Field label={t("form.notes")} hint={t("form.notesHint")} className="mt-4">
              <textarea className={`${inputCls} min-h-24 resize-y`} rows={3} maxLength={500} value={v.notes} onChange={(e) => set("notes", e.target.value)} />
            </Field>
          </fieldset>

          <PaymentSection value={v.payment} onChange={(p) => set("payment", p)} price={price} />

          <div className="space-y-3">
            <button type="submit" className={`${btnPrimary} h-14 w-full text-base`}>
              <LockIcon className="size-4" />
              {t("form.confirm", { price: aed(price) })}
            </button>
            <p className="text-center text-xs text-steel">{t("form.terms")}</p>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, hint, className = "", children }: { label: string; error?: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-xs font-medium text-plate-red">
          {error}
        </span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-steel">{hint}</span>
      )}
    </label>
  );
}

function PaymentSection({ value, onChange, price }: { value: CoachingPayment; onChange: (p: CoachingPayment) => void; price: number }) {
  const { t } = useC();
  const opts: { id: CoachingPayment; label: CKey; sub: string }[] = [
    { id: "card", label: "pay.card", sub: t("pay.card.sub") },
    { id: "apple-pay", label: "pay.apple", sub: t("pay.apple.sub") },
    { id: "tabby", label: "pay.tabby", sub: t("pay.tabby.sub", { price: aed(Math.round((price / 4) * 100) / 100) }) },
  ];
  return (
    <fieldset>
      <legend className="display mb-3 text-2xl">{t("form.payment")}</legend>
      <p className="mb-3 flex items-start gap-2.5 rounded-md border border-[#f3d9a4] bg-[#fffaf0] px-3.5 py-3 text-sm text-[#7a4d00]">
        <span className="mt-0.5 shrink-0 rounded bg-amber px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-iron">Demo</span>
        <span>
          <strong className="font-bold">{t("pay.demo")}</strong> {t("pay.demo.body")}
        </span>
      </p>
      <div className="grid gap-2">
        {opts.map((o) => (
          <label
            key={o.id}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-line px-4 py-2.5 transition-colors hover:border-iron has-[:checked]:border-iron has-[:checked]:bg-band has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plate-blue"
          >
            <input type="radio" name="payment" value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="size-4 accent-plate-red" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{t(o.label)}</span>
              <span className="block text-xs text-steel">{o.sub}</span>
            </span>
          </label>
        ))}
      </div>
      {value === "card" && (
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-md bg-band p-3.5" dir="ltr">
          <label className="col-span-2 block text-[13px] font-semibold">
            {t("pay.cardNumber")}
            <input readOnly className={`${inputCls} mt-1.5 h-11 bg-white/70 text-steel`} value="4242 4242 4242 4242" />
          </label>
          <label className="block text-[13px] font-semibold">
            {t("pay.expiry")}
            <input readOnly className={`${inputCls} mt-1.5 h-11 bg-white/70 text-steel`} value="12 / 29" />
          </label>
          <label className="block text-[13px] font-semibold">
            CVC
            <input readOnly className={`${inputCls} mt-1.5 h-11 bg-white/70 text-steel`} value="123" />
          </label>
        </div>
      )}
      <PaymentBadges className="mt-3" />
    </fieldset>
  );
}

function Summary({ trainer, packageId, startsAt, price }: { trainer: Trainer; packageId: Booking["packageId"]; startsAt: string; price: number }) {
  const { t, locale } = useC();
  const pkg = packageById(packageId);
  const rows: [string, string][] = [
    [t("sum.date"), fmtDay(startsAt, locale, "long")],
    [t("sum.time"), `${fmtTime(startsAt, locale)} (${t("common.gst")})`],
    [t("sum.length"), t("panel.mins", { n: pkg.durationMin })],
    [t("sum.package"), packageName(t, pkg.id)],
  ];
  return (
    <section aria-labelledby="sum-h" className={`${card} overflow-hidden`}>
      <h2 id="sum-h" className="sr-only">
        {t("sum.title")}
      </h2>
      <div className="flex items-center gap-3 border-b border-line p-4">
        <TrainerPhoto trainer={trainer} sizes="64px" className="size-16 shrink-0 rounded-md" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-steel">{t("sum.with")}</p>
          <p className="truncate text-base font-bold">{trainer.name}</p>
          <p className="truncate text-xs text-steel">{trainerTitle(t, trainer.id)}</p>
        </div>
      </div>
      <dl className="space-y-2.5 p-4 text-sm">
        {rows.map(([k, val]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-steel">{k}</dt>
            <dd className="text-end font-semibold">{val}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <dt className="font-bold">{t("sum.total")}</dt>
          <dd className="tabular text-2xl font-extrabold">{aed(price)}</dd>
        </div>
      </dl>
      {pkg.sessions > 1 && <p className="mx-4 mb-3 rounded-md bg-band px-3 py-2.5 text-xs leading-relaxed text-steel">{t("sum.packNote", { n: pkg.sessions - 1 })}</p>}
      <div className="flex items-center justify-between gap-3 border-t border-line bg-band px-4 py-3 text-xs">
        <span className="text-steel">{t("sum.vat")}</span>
        <Link href={trainerPath(trainer.id)} className="font-semibold text-plate-red hover:underline">
          {t("sum.change")}
        </Link>
      </div>
    </section>
  );
}

// ---------------- confirmation ----------------
function Confirmation({ booking, trainer }: { booking: Booking; trainer: Trainer }) {
  const { t, locale } = useC();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  const pkg = packageById(booking.packageId);
  const rows: [string, string][] = [
    [t("sum.date"), fmtDay(booking.startsAt, locale, "long")],
    [t("sum.time"), `${fmtTime(booking.startsAt, locale)} (${t("common.gst")})`],
    [t("sum.length"), t("panel.mins", { n: booking.durationMin })],
    [t("sum.package"), packageName(t, pkg.id)],
    [t("conf.total"), aed(booking.price)],
  ];
  const steps: CKey[] = ["conf.next1", "conf.next2", "conf.next3"];
  return (
    <div className={`${wrap} pb-14 pt-5 lg:pt-8`}>
      <Stepper step={3} />
      <div className="mx-auto mt-6 max-w-3xl">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e5f6ec] text-plate-green">
            <CheckCircleIcon className="size-9" />
          </span>
          <h1 role="status" className="display mt-4 text-[2.3rem] sm:text-5xl">
            {t("conf.title")}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-steel">{t("conf.body", { email: booking.email })}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-band px-4 py-2 text-sm">
            <span className="text-steel">{t("conf.ref")}</span>
            <span dir="ltr" className="tabular font-bold tracking-wide">
              {booking.id}
            </span>
          </p>
        </div>

        <section className={`${card} mt-7 overflow-hidden`} aria-label={t("conf.details")}>
          <div className="flex items-center gap-4 border-b border-line p-4 sm:p-5">
            <TrainerPhoto trainer={trainer} sizes="80px" className="size-16 shrink-0 rounded-md sm:size-20" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-steel">{t("sum.with")}</p>
              <p className="text-lg font-bold">{trainer.name}</p>
              <p className="text-sm text-steel">{trainerTitle(t, trainer.id)}</p>
            </div>
          </div>
          <dl className="grid gap-x-8 gap-y-3 p-4 text-sm sm:grid-cols-2 sm:p-5">
            {rows.map(([k, val]) => (
              <div key={k} className="flex justify-between gap-4 sm:block">
                <dt className="text-xs text-steel">{k}</dt>
                <dd className="font-semibold sm:mt-0.5">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line bg-band px-4 py-2.5 text-xs text-steel sm:px-5">{t("conf.demoPay")}</p>
        </section>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Link href={coachingCallPath(booking.id)} className={`${btnPrimary} h-12`}>
            <VideoIcon className="size-5" />
            {t("conf.join")}
          </Link>
          <button type="button" onClick={() => downloadIcs(booking, trainer.name)} className={`${btnSecondary} h-12`}>
            <CalendarIcon className="size-5" />
            {t("conf.calendar")}
          </button>
          <Link href="/coaching/sessions" className={`${btnSecondary} h-12`}>
            {t("common.mySessions")}
          </Link>
        </div>

        <section className="mt-8">
          <h2 className="display text-2xl">{t("conf.nextTitle")}</h2>
          <ol className="mt-3 space-y-3">
            {steps.map((k, i) => (
              <li key={k} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-iron text-xs font-bold text-white">{i + 1}</span>
                <span className="leading-relaxed">{t(k)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-xs text-steel">{fmtDateTime(booking.startsAt, locale)}</p>
        </section>
      </div>
    </div>
  );
}
