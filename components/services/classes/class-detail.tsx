"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { getClass, getCoach, hasEnded, useBookings, useNow, useSessions, LIVE_PASS_PRICE } from "@/lib/classes";
import { useCurrentUser } from "@/lib/auth";
import { aed } from "@/lib/format";
import { CheckIcon, ChevronIcon, ClockIcon, DumbbellIcon } from "@/components/shop/icons";
import { btnSecondary, wrap } from "@/components/shop/ui";
import { Avatar, ClassImage, FormatBadge, IntensityMeter, NotFound, className, levelLabel, useS } from "./common";
import { SessionRow } from "./session-row";

export function ClassDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { s, f, locale } = useS();
  const c = getClass(slug);
  const sessions = useSessions();
  const bookings = useBookings();
  const user = useCurrentUser();
  const now = useNow();

  const upcoming = useMemo(
    () => sessions.filter((x) => x.classSlug === slug && x.status === "scheduled" && !hasEnded(x, now)),
    [sessions, slug, now],
  );
  const bookedIds = useMemo(
    () => new Set(bookings.filter((b) => b.status === "booked" && (user ? b.userId === user.id : !b.userId)).map((b) => b.sessionId)),
    [bookings, user],
  );

  if (!c) return <NotFound title={s.classNotFound} body={s.classNotFoundBody} cta={s.seeSchedule} />;
  const coach = getCoach(c.coachId);
  const name = className(c, locale);

  return (
    <div className={`${wrap} py-5 lg:py-8`}>
      <nav aria-label={s.breadcrumb} className="mb-4 flex items-center gap-1.5 text-sm text-steel">
        <Link href="/classes" className="hover:text-iron hover:underline">
          {s.crumbClasses}
        </Link>
        <ChevronIcon className="size-3.5 rtl:rotate-180" />
        <span className="text-iron">{name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">
        <div className="min-w-0">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-iron">
            <ClassImage src={c.image} alt={name} sizes="(min-width: 1024px) 60vw, 100vw" priority />
          </div>
          <h1 className="display mt-5 text-[2.2rem] sm:text-5xl">{name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-steel">
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="size-4" />
              <span className="tabular">{f(s.minutes, { n: c.durationMin })}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <DumbbellIcon className="size-4" />
              {levelLabel(s, c.level)}
            </span>
            <span className="inline-flex items-center gap-2">
              {s.intensity}
              <IntensityMeter value={c.intensity} />
            </span>
          </div>
          <p className="mt-5 max-w-2xl text-base leading-relaxed">{c.description}</p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <section>
              <h2 className="text-lg font-bold">{s.whatToExpect}</h2>
              <ol className="mt-3 space-y-2.5">
                {c.whatToExpect.map((w, i) => (
                  <li key={w} className="flex items-start gap-3 text-[15px]">
                    <span className="tabular mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-band text-xs font-bold">{i + 1}</span>
                    {w}
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <h2 className="text-lg font-bold">{s.equipment}</h2>
              <ul className="mt-3 space-y-2.5">
                {c.equipment.map((e) => (
                  <li key={e} className="flex items-start gap-2.5 text-[15px]">
                    <CheckIcon className="mt-0.5 size-5 shrink-0 text-plate-red" />
                    {e}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-steel">{s.equipmentGym}</p>
            </section>
          </div>
        </div>

        <aside className="space-y-5 lg:pt-0">
          <div className="rounded-lg border border-line bg-white p-5">
            <p className="text-xs font-semibold text-steel">{s.yourCoach}</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar coachId={c.coachId} size={56} />
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight">{coach?.name}</p>
                <p className="text-sm text-steel">{locale === "ar" ? coach?.focusAr : coach?.focus}</p>
              </div>
            </div>
            <Link href={`/coaching/${c.coachId}`} className={`${btnSecondary} mt-4 min-h-11 w-full`}>
              {f(s.viewCoach, { name: coach?.name.split(" ")[0] ?? "" })}
            </Link>
          </div>
          <div className="rounded-lg bg-band p-5">
            <p className="font-bold">{s.passCardTitle}</p>
            <p className="mt-1 text-sm text-steel">{f(s.passCardBody, { price: aed(LIVE_PASS_PRICE) })}</p>
            <Link href="/classes#pass" className="mt-3 inline-block text-sm font-semibold text-plate-red hover:text-plate-red-dark hover:underline">
              {s.passCardLink}
            </Link>
          </div>
        </aside>
      </div>

      <section className="mt-10 lg:mt-12" aria-labelledby="upcoming">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 id="upcoming" className="display text-[1.65rem] sm:text-4xl">
            {s.upcomingTitle}
          </h2>
          <span className="flex gap-1.5">
            <FormatBadge format="live" />
            <FormatBadge format="gym" />
          </span>
        </div>
        {upcoming.length ? (
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
            {upcoming.map((x) => (
              <SessionRow key={x.id} session={x} showDate booked={bookedIds.has(x.id)} />
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-[#cfd3d8] bg-band px-4 py-10 text-center text-steel">{s.noUpcoming}</p>
        )}
      </section>
    </div>
  );
}
