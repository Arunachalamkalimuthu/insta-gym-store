"use client";

import Link from "next/link";
import { aed } from "@/lib/format";
import { fmtDay, fmtTime, getClass, getCoach, isFull, sessionDayKey, type Session } from "@/lib/classes";
import { Avatar, FormatBadge, Spots, className, levelLabel, useS } from "./common";
import { classBookPath, classPath } from "@/lib/routes";

export function SessionRow({ session, showDate = false, booked = false }: { session: Session; showDate?: boolean; booked?: boolean }) {
  const { s, locale } = useS();
  const c = getClass(session.classSlug);
  const coach = c ? getCoach(c.coachId) : undefined;
  if (!c) return null;
  const full = isFull(session);
  const name = className(c, locale);
  return (
    <li className="grid grid-cols-[4.75rem_1fr] items-start gap-x-3 gap-y-3 px-4 py-4 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center sm:gap-x-5 sm:px-5">
      <div>
        {showDate && <p className="text-xs font-semibold text-steel">{fmtDay(sessionDayKey(session.startsAt), locale, "short")}</p>}
        <p className="tabular text-base font-bold leading-tight">{fmtTime(session.startsAt, locale)}</p>
        <p className="tabular mt-0.5 text-xs text-steel">{s.minutes.replace("{n}", String(c.durationMin))}</p>
      </div>
      <div className="min-w-0">
        <Link href={classPath(c.slug)} className="text-base font-bold leading-snug hover:text-plate-red hover:underline">
          {name}
        </Link>
        <div className="mt-1.5 flex items-center gap-2 text-sm text-steel">
          <Avatar coachId={c.coachId} size={24} />
          <span className="truncate">{coach?.name}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <FormatBadge format={session.format} />
          <span className="rounded bg-band px-2 py-1 text-xs font-semibold leading-none text-iron">{levelLabel(s, c.level)}</span>
          <span className="tabular text-xs text-steel">{aed(session.priceAED)}</span>
        </div>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end sm:gap-2">
        <Spots session={session} />
        {booked ? (
          <Link href="/classes/bookings" className="inline-flex min-h-11 min-w-28 items-center justify-center rounded-md border border-line bg-band px-4 text-sm font-semibold text-iron hover:border-iron">
            {s.booked}
          </Link>
        ) : full ? (
          <button type="button" disabled className="inline-flex min-h-11 min-w-28 cursor-not-allowed items-center justify-center rounded-md bg-steel/30 px-4 text-sm font-semibold text-white/90">
            {s.full}
          </button>
        ) : (
          <Link
            href={classBookPath(session.id)}
            aria-label={`${s.book}: ${name}, ${fmtTime(session.startsAt, locale)}`}
            className="inline-flex min-h-11 min-w-28 items-center justify-center rounded-md bg-plate-red px-5 text-sm font-semibold text-white transition-colors hover:bg-plate-red-dark"
          >
            {s.book}
          </Link>
        )}
      </div>
    </li>
  );
}
