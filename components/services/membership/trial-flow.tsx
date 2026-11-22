"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isEmail } from "@/components/account/helpers";
import { CalendarIcon, DownloadIcon } from "@/components/services/classes/common";
import { CheckIcon, PinIcon } from "@/components/shop/icons";
import { btnPrimary, btnSecondary, Skeleton, uaeMobile, wrap } from "@/components/shop/ui";
import { useCurrentUser } from "@/lib/auth";
import { addDays, bookTrial, downloadTrialIcs, fmtKey, GYM_ADDRESS, hhmmLabel, MAPS_URL, slotOf, TRIAL_SLOTS, useToday, type TrialPass, type TrialSlotId } from "@/lib/membership";
import { useHydrated } from "@/lib/store";
import { chipCls, fieldCls, fmt, QrCode, CheckBullet, useS } from "./common";

const fmtNational = (n: string) => (n.length === 9 ? `${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}` : n);

export function TrialFlow() {
  const { s, locale } = useS();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const today = useToday();
  const [draft, setDraft] = useState<{ name?: string; mobile?: string; email?: string; date?: string; slot?: TrialSlotId }>({});
  const [tried, setTried] = useState(false);
  const [dup, setDup] = useState(false);
  const [pass, setPass] = useState<TrialPass | null>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (pass) {
      headRef.current?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pass]);

  if (!hydrated || !today) {
    return (
      <div className={`${wrap} py-8`} role="status" aria-label={s.loading}>
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-6 h-96 w-full" />
      </div>
    );
  }

  const v = {
    name: draft.name ?? user?.name ?? "",
    mobile: draft.mobile ?? fmtNational(uaeMobile(user?.phone ?? "") ?? ""),
    email: draft.email ?? user?.email ?? "",
    date: draft.date ?? today,
    slot: draft.slot ?? ("evening" as TrialSlotId),
  };
  const set = (p: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...p }));
  const err = {
    name: v.name.trim().length < 2 ? s.coNameErr : undefined,
    mobile: uaeMobile(v.mobile) ? undefined : s.coMobileErr,
    email: isEmail(v.email) ? undefined : s.coEmailErr,
  };
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const loc = locale === "ar" ? "ar-AE-u-nu-latn" : "en-AE";

  if (pass) {
    const slot = slotOf(pass.slot);
    return (
      <div className={`${wrap} py-8 lg:py-14`}>
        <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-[22rem_1fr] lg:items-start">
          <div className="rounded-2xl border border-line bg-white p-6 text-center shadow-[0_18px_40px_-24px_rgba(0,0,0,0.4)]">
            <p className="display text-2xl text-plate-red" lang="en" dir="ltr">
              FREE DAY PASS
            </p>
            <div className="mx-auto mt-4 w-fit rounded-lg border border-line p-2">
              <QrCode value={pass.code} size={176} label={`${s.trCode}: ${pass.code}`} />
            </div>
            <p className="tabular mt-3 text-lg font-bold" dir="ltr">
              {pass.code}
            </p>
            <p className="text-sm font-semibold text-steel">{s.trCode}</p>
            <p className="mt-4 border-t border-line pt-4 text-sm font-semibold">{fmtKey(pass.date, locale, "long")}</p>
            <p className="tabular text-sm text-steel">
              {hhmmLabel(slot.from)} – {hhmmLabel(slot.to)}
            </p>
          </div>
          <div>
            <span className="grid size-12 place-items-center rounded-full bg-plate-green text-white">
              <CheckIcon className="size-6" />
            </span>
            <h1 ref={headRef} tabIndex={-1} className="display mt-4 text-4xl outline-none sm:text-5xl">
              {fmt(s.trDone, { name: pass.name.split(" ")[0] })}
            </h1>
            <p className="mt-3 text-steel">{fmt(s.trDoneBody, { date: fmtKey(pass.date, locale, "long"), from: hhmmLabel(slot.from), to: hhmmLabel(slot.to) })}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button type="button" className={`${btnPrimary} min-h-12`} onClick={() => downloadTrialIcs(pass)}>
                <DownloadIcon className="size-4" />
                {s.trAddCal}
              </button>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={`${btnSecondary} min-h-12`}>
                <PinIcon className="size-4" />
                {s.trDirections}
              </a>
            </div>
            <p className="mt-5 flex items-start gap-2 text-sm">
              <PinIcon className="mt-0.5 size-4 shrink-0 text-plate-red" />
              {GYM_ADDRESS}
            </p>
            <h2 className="mt-7 text-lg font-bold">{s.trBring}</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {s.trBringList.map((b) => (
                <CheckBullet key={b}>{b}</CheckBullet>
              ))}
            </ul>
            <div className="mt-7 rounded-lg border border-line bg-band p-5">
              <p className="font-semibold">{s.trJoinAfter}</p>
              <Link href="/join#plans" className={`${btnSecondary} mt-3 min-h-11`}>
                {s.seePlans}
              </Link>
            </div>
            <button type="button" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-plate-red hover:underline" onClick={() => { setPass(null); setTried(false); setDup(false); }}>
              {s.trAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const submit = () => {
    setTried(true);
    if (err.name || err.mobile || err.email) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    const nat = uaeMobile(v.mobile) ?? "";
    const r = bookTrial({ userId: user?.id, name: v.name.trim(), email: v.email.trim(), phone: `+971 ${fmtNational(nat)}`, date: v.date, slot: v.slot });
    if (r.ok) setPass(r.pass);
    else setDup(true);
  };
  const a11y = (id: string, e?: string) => ({ "aria-invalid": tried && e ? true : undefined, "aria-describedby": tried && e ? `${id}-msg` : undefined });
  const msg = (id: string, e?: string) =>
    tried && e ? (
      <p id={`${id}-msg`} role="alert" className="mt-1 text-xs font-semibold text-plate-red-dark">
        {e}
      </p>
    ) : null;
  const card = "rounded-xl border border-line bg-white p-4 sm:p-6";

  return (
    <div className={`${wrap} py-6 lg:py-10`}>
      <h1 ref={headRef} tabIndex={-1} className="display text-3xl outline-none sm:text-5xl">
        {s.trTitle}
      </h1>
      <p className="mt-2 max-w-xl text-steel">{s.trSub}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <form
          noValidate
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <fieldset className={card}>
            <legend className="text-lg font-bold">{s.trDate}</legend>
            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {dates.map((d, i) => {
                const dt = new Date(`${d}T12:00:00Z`);
                return (
                  <label key={d} className={`${chipCls(v.date === d)} flex-col !py-2`}>
                    <input type="radio" name="date" className="sr-only" checked={v.date === d} onChange={() => set({ date: d })} />
                    <span className="text-[11px] font-medium opacity-80">{i === 0 ? s.coToday : new Intl.DateTimeFormat(loc, { weekday: "short", timeZone: "UTC" }).format(dt)}</span>
                    <span className="tabular">{new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", timeZone: "UTC" }).format(dt)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={card}>
            <legend className="text-lg font-bold">{s.trSlot}</legend>
            <p className="mt-1 text-sm text-steel">{s.trSlotHint}</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TRIAL_SLOTS.map((sl) => (
                <label key={sl.id} className={`${chipCls(v.slot === sl.id)} flex-col !py-2.5`}>
                  <input type="radio" name="slot" className="sr-only" checked={v.slot === sl.id} onChange={() => set({ slot: sl.id })} />
                  <span>{s.trSlotName[sl.id]}</span>
                  <span className="tabular text-xs font-medium opacity-80" dir="ltr">
                    {hhmmLabel(sl.from)} – {hhmmLabel(sl.to)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={card}>
            <legend className="sr-only">{s.coStep[0]}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="t-name" className="mb-1.5 block text-sm font-semibold">
                  {s.coName}
                </label>
                <input id="t-name" className={fieldCls} autoComplete="name" value={v.name} onChange={(e) => set({ name: e.target.value })} {...a11y("t-name", err.name)} />
                {msg("t-name", err.name)}
              </div>
              <div>
                <label htmlFor="t-mobile" className="mb-1.5 block text-sm font-semibold">
                  {s.coMobile}
                </label>
                <div className="flex" dir="ltr">
                  <span className="grid min-h-11 place-items-center rounded-s-md border border-e-0 border-[#cfd3d8] bg-band px-3 text-sm font-semibold">+971</span>
                  <input id="t-mobile" className={`${fieldCls} !rounded-s-none`} inputMode="tel" autoComplete="tel-national" placeholder="50 123 4567" value={v.mobile} onChange={(e) => set({ mobile: e.target.value })} {...a11y("t-mobile", err.mobile)} />
                </div>
                {msg("t-mobile", err.mobile)}
              </div>
              <div>
                <label htmlFor="t-email" className="mb-1.5 block text-sm font-semibold">
                  {s.coEmail}
                </label>
                <input id="t-email" type="email" className={fieldCls} autoComplete="email" dir="ltr" value={v.email} onChange={(e) => set({ email: e.target.value })} {...a11y("t-email", err.email)} />
                {msg("t-email", err.email)}
              </div>
            </div>
          </fieldset>

          {dup && (
            <p role="alert" className="rounded-md border border-[#f0c4c6] bg-[#fff7f7] p-3 text-sm font-semibold text-plate-red-dark">
              {s.trDuplicate}
            </p>
          )}
          <button type="submit" className={`${btnPrimary} min-h-12 w-full px-8 text-base sm:w-auto`}>
            <CalendarIcon className="size-4" />
            {s.trSubmit}
          </button>
        </form>

        <aside className="rounded-xl border border-line bg-band p-5 lg:sticky lg:top-40">
          <h2 className="text-lg font-bold">{s.trWhy}</h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {s.trWhyList.map((b) => (
              <CheckBullet key={b}>{b}</CheckBullet>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-sm">
            <PinIcon className="mt-0.5 size-4 shrink-0 text-plate-red" />
            {GYM_ADDRESS}
          </p>
          <p className="mt-2 text-xs text-steel">{s.factHoursB}</p>
        </aside>
      </div>
    </div>
  );
}
