"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  bookSession,
  buyLivePass,
  downloadIcs,
  fmtDay,
  fmtTime,
  getClass,
  getCoach,
  GYM_ADDRESS,
  hasEnded,
  isFull,
  LIVE_PASS_PRICE,
  passActive,
  sessionDayKey,
  useLivePasses,
  useNow,
  useSessions,
  type Booking,
  type PaymentKind,
  type Session,
} from "@/lib/classes";
import { useCurrentUser } from "@/lib/auth";
import { aed } from "@/lib/format";
import { ChevronIcon } from "@/components/shop/icons";
import { btnPrimary, btnSecondary, inputCls, uaeMobile, wrap } from "@/components/shop/ui";
import { PaymentBadges } from "@/components/shop/payment-badges";
import { Avatar, CalendarIcon, CheckCircleIcon, ClassImage, DownloadIcon, FormatBadge, NotFound, PinPointIcon, Spots, VideoIcon, className, useS, type Strings } from "./common";

type Choice = "pass" | "buy-pass" | "card" | "apple-pay" | "pay-at-gym";

export function BookFlow() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { s } = useS();
  const sessions = useSessions();
  const [done, setDone] = useState<Booking | null>(null);
  const session = sessions.find((x) => x.id === sessionId);
  if (done) return <Confirmation booking={done} />;
  if (!session || !getClass(session.classSlug)) return <NotFound title={s.sessionNotFound} body={s.sessionNotFoundBody} cta={s.seeSchedule} />;
  return <BookForm session={session} onDone={setDone} />;
}

function BookForm({ session, onDone }: { session: Session; onDone: (b: Booking) => void }) {
  const { s, f, locale } = useS();
  const c = getClass(session.classSlug)!;
  const coach = getCoach(c.coachId);
  const user = useCurrentUser();
  const passes = useLivePasses();
  const now = useNow();
  const pass = now ? passActive(passes, user?.id, now) : null;
  const live = session.format === "live";

  const [vals, setVals] = useState<{ name?: string; phone?: string; email?: string }>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [choiceRaw, setChoice] = useState<Choice | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const name = vals.name ?? user?.name ?? "";
  const phone = vals.phone ?? user?.phone ?? "";
  const email = vals.email ?? user?.email ?? "";
  const choice: Choice = choiceRaw ?? (live && pass ? "pass" : "card");

  const errors = {
    name: name.trim().length < 2 ? s.errName : "",
    phone: uaeMobile(phone) ? "" : s.errPhone,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "" : s.errEmail,
  };
  const show = (k: keyof typeof errors) => (touched[k] || touched.all) && errors[k];

  const ended = hasEnded(session, now);
  const unavailable = session.status === "cancelled" ? s.sessCancelled : ended ? s.sessEnded : isFull(session) ? s.sessFull : null;
  const price = session.priceAED;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ all: true });
    setFormError(null);
    if (errors.name || errors.phone || errors.email || unavailable) return;
    const payment: PaymentKind = choice === "buy-pass" ? "pass" : choice;
    if (choice === "buy-pass") buyLivePass(user?.id);
    const res = bookSession({ sessionId: session.id, userId: user?.id, name, phone, email, payment });
    if (res.ok) {
      onDone(res.booking);
      window.scrollTo({ top: 0 });
    } else {
      setFormError(
        ({ missing: s.sessionNotFound, cancelled: s.sessCancelled, full: s.sessFull, duplicate: s.errDuplicate, "no-pass": s.errNoPass, "not-gym": s.errNotGym } as const)[res.reason],
      );
    }
  };

  const total = choice === "pass" ? 0 : choice === "buy-pass" ? LIVE_PASS_PRICE : price;
  const cta =
    choice === "pass"
      ? s.confirmBooking
      : choice === "pay-at-gym"
        ? s.confirmBooking
        : choice === "buy-pass"
          ? f(s.confirmBuyPass, { price: aed(LIVE_PASS_PRICE) })
          : f(s.confirmPay, { price: aed(price) });

  const options: { id: Choice; title: string; sub: string; amount: string }[] = [];
  if (live && pass) options.push({ id: "pass", title: s.optPass, sub: s.optPassSub, amount: aed(0) });
  options.push({ id: "card", title: s.optCard, sub: s.optCardSub, amount: aed(price) });
  options.push({ id: "apple-pay", title: s.optApple, sub: s.optAppleSub, amount: aed(price) });
  if (!live) options.push({ id: "pay-at-gym", title: s.optGym, sub: s.optGymSub, amount: aed(price) });
  if (live && !pass) options.push({ id: "buy-pass", title: s.optBuyPass, sub: s.optBuyPassSub, amount: aed(LIVE_PASS_PRICE) });

  return (
    <div className={`${wrap} py-5 lg:py-8`}>
      <Link href="/classes" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-steel hover:text-iron">
        <ChevronIcon className="size-4 ltr:rotate-180" />
        {s.backToSchedule}
      </Link>
      <h1 className="display text-[2.2rem] sm:text-5xl">{s.bookTitle}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-10">
        <form onSubmit={submit} noValidate className="order-2 space-y-8 lg:order-1">
          {unavailable && (
            <p role="alert" className="rounded-md border border-[#f0c4c6] bg-[#fff7f7] p-4 text-sm font-semibold text-[#a31d24]">
              {unavailable}
            </p>
          )}

          <fieldset className="space-y-4">
            <legend className="text-lg font-bold">{s.yourDetails}</legend>
            {user && <p className="text-sm text-steel">{f(s.signedInAs, { email: user.email })}</p>}
            <Field label={s.fName} error={show("name")}>
              <input
                className={`${inputCls} min-h-11`}
                autoComplete="name"
                value={name}
                aria-invalid={!!show("name")}
                onChange={(e) => setVals((v) => ({ ...v, name: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={s.fPhone} error={show("phone")} hint={s.fPhoneHint}>
                <input
                  className={`${inputCls} min-h-11`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  placeholder="+971 50 123 4567"
                  value={phone}
                  aria-invalid={!!show("phone")}
                  onChange={(e) => setVals((v) => ({ ...v, phone: e.target.value }))}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                />
              </Field>
              <Field label={s.fEmail} error={show("email")}>
                <input
                  className={`${inputCls} min-h-11`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  aria-invalid={!!show("email")}
                  onChange={(e) => setVals((v) => ({ ...v, email: e.target.value }))}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-lg font-bold">{s.payment}</legend>
            <p className="mt-1 inline-flex rounded bg-[#fff4e0] px-2 py-1 text-xs font-bold text-[#8a5200]">{s.demoNoPayment}</p>
            <div className="mt-3 space-y-2.5">
              {options.map((o) => (
                <label
                  key={o.id}
                  className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plate-blue ${
                    choice === o.id ? "border-iron bg-band" : "border-line bg-white hover:border-iron"
                  }`}
                >
                  <input type="radio" name="payment" className="size-5 shrink-0 accent-plate-red" checked={choice === o.id} onChange={() => setChoice(o.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{o.title}</span>
                    <span className="block text-sm text-steel">{o.sub}</span>
                  </span>
                  <span className="tabular shrink-0 font-bold">{o.amount}</span>
                </label>
              ))}
            </div>
            <PaymentBadges className="mt-3" />
          </fieldset>

          {formError && (
            <p role="alert" className="rounded-md border border-[#f0c4c6] bg-[#fff7f7] p-3 text-sm font-semibold text-[#a31d24]">
              {formError}
            </p>
          )}

          <div>
            <button type="submit" className={`${btnPrimary} min-h-12 w-full sm:w-auto sm:min-w-72`} disabled={!!unavailable}>
              {cta}
            </button>
            <p className="mt-2 text-xs text-steel">{s.demoNoPayment}</p>
          </div>
        </form>

        <aside className="order-1 overflow-hidden rounded-lg border border-line bg-white lg:sticky lg:top-28 lg:order-2">
          <div className="relative aspect-[16/7] bg-iron">
            <ClassImage src={c.image} alt="" sizes="(min-width: 1024px) 400px, 100vw" />
          </div>
          <div className="space-y-4 p-5">
            <div>
              <FormatBadge format={session.format} />
              <h2 className="mt-2 text-xl font-bold">{className(c, locale)}</h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-steel">
                <Avatar coachId={c.coachId} size={24} />
                {coach?.name}
              </p>
            </div>
            <dl className="space-y-2.5 text-sm">
              <Row icon={<CalendarIcon className="size-4" />}>
                {fmtDay(sessionDayKey(session.startsAt), locale)}, <span className="tabular">{fmtTime(session.startsAt, locale)}</span> ({f(s.minutes, { n: c.durationMin })})
              </Row>
              <Row icon={live ? <VideoIcon className="size-4" /> : <PinPointIcon className="size-4" />}>{live ? s.liveWhere : GYM_ADDRESS}</Row>
              <Row icon={<span className="size-4" />}>
                <Spots session={session} />
              </Row>
            </dl>
            <div className="flex items-baseline justify-between border-t border-line pt-4">
              <span className="font-semibold">{s.total}</span>
              <span className="tabular text-2xl font-bold">{aed(total)}</span>
            </div>
            {choice === "buy-pass" && <p className="text-xs text-steel">{s.buyPassNote}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-steel">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="text-iron">{children}</span>
    </div>
  );
}

function Field({ label, error, hint, children }: { label: string; error?: string | false; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-xs font-semibold text-plate-red">
          {error}
        </span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-steel">{hint}</span>
      )}
    </label>
  );
}

// ---------------- confirmation ----------------
export function payLabel(s: Strings, p: PaymentKind) {
  return { pass: s.payPass, card: s.payCard, "apple-pay": s.payApple, "pay-at-gym": s.payGym }[p];
}

function Confirmation({ booking }: { booking: Booking }) {
  const { s, f, locale } = useS();
  const c = getClass(booking.classSlug)!;
  const live = booking.format === "live";
  return (
    <div className={`${wrap} py-8 lg:py-14`}>
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e5f6ec] text-plate-green">
            <CheckCircleIcon className="size-9" />
          </span>
          <h1 className="display mt-4 text-[2.2rem] sm:text-5xl" role="status">
            {s.confirmedTitle}
          </h1>
          <p className="mt-2 text-steel">{f(s.confirmedBody, { email: booking.email })}</p>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg border border-line bg-white">
          <div className="flex items-center justify-between gap-3 bg-band px-5 py-4">
            <div>
              <p className="text-xs font-semibold text-steel">{s.reference}</p>
              <p className="tabular text-xl font-bold tracking-wide" dir="ltr">
                {booking.id}
              </p>
            </div>
            <FormatBadge format={booking.format} />
          </div>
          <dl className="divide-y divide-line px-5 text-sm">
            {[
              [s.cls, className(c, locale)],
              [s.coach, getCoach(c.coachId)?.name ?? ""],
              [s.when, `${fmtDay(sessionDayKey(booking.startsAt), locale)}, ${fmtTime(booking.startsAt, locale)}`],
              [s.where, live ? s.liveWhere : GYM_ADDRESS],
              [s.paidWith, `${payLabel(s, booking.payment)}${booking.payment === "pass" ? "" : ` · ${aed(booking.priceAED)}`}`],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between sm:gap-6">
                <dt className="text-steel">{k}</dt>
                <dd className="font-semibold sm:text-end">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {live && (
            <Link href={`/classes/live/${booking.sessionId}`} className={`${btnPrimary} min-h-12`}>
              <VideoIcon className="size-5" />
              {s.joinLive}
            </Link>
          )}
          <button type="button" onClick={() => downloadIcs(booking)} className={`${btnSecondary} min-h-12`}>
            <DownloadIcon className="size-5" />
            {s.addToCalendar}
          </button>
          <Link href="/classes/bookings" className={`${btnSecondary} min-h-12`}>
            {s.myBookings}
          </Link>
          <Link href="/classes" className={`${btnSecondary} min-h-12`}>
            {s.bookAnother}
          </Link>
        </div>
        <p className="mt-4 text-center text-xs text-steel">{s.demoNoPayment}</p>
      </div>
    </div>
  );
}
