"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { bookingIsUpcoming, cancelBooking, downloadIcs, fmtDay, fmtTime, getClass, getCoach, GYM_ADDRESS, sessionDayKey, useBookings, useNow, type Booking } from "@/lib/classes";
import { useCurrentUser } from "@/lib/auth";
import { aed } from "@/lib/format";
import { btnPrimary, btnSecondary, wrap } from "@/components/shop/ui";
import { payLabel } from "./book-flow";
import { Avatar, ClassImage, DownloadIcon, FormatBadge, VideoIcon, className, useS } from "./common";
import { classLivePath } from "@/lib/routes";

export function BookingsView() {
  const { s, f } = useS();
  const user = useCurrentUser();
  const all = useBookings();
  const now = useNow();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const mine = useMemo(() => all.filter((b) => (user ? b.userId === user.id : !b.userId)), [all, user]);
  const upcoming = useMemo(() => mine.filter((b) => b.status === "booked" && bookingIsUpcoming(b, now)).sort((a, b) => a.startsAt.localeCompare(b.startsAt)), [mine, now]);
  const past = useMemo(() => mine.filter((b) => !(b.status === "booked" && bookingIsUpcoming(b, now))).sort((a, b) => b.startsAt.localeCompare(a.startsAt)), [mine, now]);
  const list = tab === "upcoming" ? upcoming : past;

  const tabCls = (on: boolean) =>
    `min-h-11 flex-1 rounded-md px-4 text-sm font-semibold transition-colors sm:flex-none sm:min-w-36 ${on ? "bg-white text-iron shadow-sm" : "text-steel hover:text-iron"}`;

  return (
    <div className={`${wrap} py-6 lg:py-10`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-[2.2rem] sm:text-5xl">{s.bookingsTitle}</h1>
          <p className="mt-2 text-sm text-steel">{user ? f(s.bookingsFor, { name: user.name }) : s.bookingsGuest}</p>
        </div>
        <Link href="/classes#schedule" className={`${btnPrimary} min-h-11`}>
          {s.bookAnother}
        </Link>
      </div>

      <div role="tablist" aria-label={s.bookingsTitle} className="mt-6 flex rounded-lg bg-band p-1 sm:inline-flex">
        {(["upcoming", "past"] as const).map((t) => (
          <button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls="bookings-panel" onClick={() => setTab(t)} className={tabCls(tab === t)}>
            {t === "upcoming" ? s.tabUpcoming : s.tabPast}
            <span className="tabular ms-1.5 text-xs text-steel">{t === "upcoming" ? upcoming.length : past.length}</span>
          </button>
        ))}
      </div>

      <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-5">
        {list.length ? (
          <ul className="grid gap-4 lg:grid-cols-2">
            {list.map((b) => (
              <BookingCard key={b.id} booking={b} upcoming={tab === "upcoming"} />
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-[#cfd3d8] bg-band px-4 py-12 text-center">
            <p className="font-bold">{tab === "upcoming" ? s.noUpcomingBookings : s.noPastBookings}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-steel">{tab === "upcoming" ? s.noUpcomingBookingsBody : s.noPastBookingsBody}</p>
            {tab === "upcoming" && (
              <Link href="/classes#schedule" className={`${btnPrimary} mt-5 min-h-11`}>
                {s.seeSchedule}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingCard({ booking: b, upcoming }: { booking: Booking; upcoming: boolean }) {
  const { s, locale } = useS();
  const c = getClass(b.classSlug);
  const [asking, setAsking] = useState(false);
  if (!c) return null;
  const live = b.format === "live";
  return (
    <li className="overflow-hidden rounded-lg border border-line bg-white">
      <div className="flex gap-4 p-4">
        <div className="relative hidden aspect-square w-24 shrink-0 overflow-hidden rounded-md bg-iron min-[420px]:block">
          <ClassImage src={c.image} alt="" sizes="96px" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <FormatBadge format={b.format} />
            {b.status === "cancelled" && <span className="rounded bg-[#fdebec] px-2 py-1 text-xs font-bold leading-none text-[#a31d24]">{s.cancelled}</span>}
          </div>
          <h2 className="mt-2 text-lg font-bold leading-tight">{className(c, locale)}</h2>
          <p className="mt-1 text-sm">
            {fmtDay(sessionDayKey(b.startsAt), locale)}, <span className="tabular">{fmtTime(b.startsAt, locale)}</span>
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-steel">
            <Avatar coachId={c.coachId} size={20} />
            {getCoach(c.coachId)?.name}
          </p>
          <p className="mt-1 text-sm text-steel">{live ? s.liveWhere : GYM_ADDRESS}</p>
          <p className="mt-2 text-xs text-steel">
            <span className="tabular font-semibold" dir="ltr">
              {b.id}
            </span>
            {" · "}
            {payLabel(s, b.payment)}
            {b.payment !== "pass" && ` · ${aed(b.priceAED)}`}
          </p>
        </div>
      </div>
      {upcoming && b.status === "booked" && (
        <div className="border-t border-line bg-band/60 p-3">
          {asking ? (
            <div role="alertdialog" aria-label={s.cancelAsk} className="flex flex-wrap items-center gap-2">
              <span className="w-full text-sm font-semibold sm:w-auto">{s.cancelAsk}</span>
              <button
                type="button"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-plate-red px-4 text-sm font-semibold text-white hover:bg-plate-red-dark sm:flex-none"
                onClick={() => {
                  cancelBooking(b.id);
                  setAsking(false);
                }}
              >
                {s.cancelYes}
              </button>
              <button type="button" className={`${btnSecondary} min-h-11 flex-1 sm:flex-none`} onClick={() => setAsking(false)}>
                {s.cancelKeep}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {live && (
                <Link href={classLivePath(b.sessionId)} className={`${btnPrimary} min-h-11 flex-1 sm:flex-none`}>
                  <VideoIcon className="size-5" />
                  {s.joinLive}
                </Link>
              )}
              <button type="button" onClick={() => downloadIcs(b)} className={`${btnSecondary} min-h-11 flex-1 sm:flex-none`}>
                <DownloadIcon className="size-5" />
                {s.addToCalendar}
              </button>
              <button type="button" onClick={() => setAsking(true)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md px-4 text-sm font-semibold text-plate-red hover:bg-[#fdebec] sm:flex-none">
                {s.cancelBooking}
              </button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
