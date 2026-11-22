"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  dayKeyOf,
  dayKeysFrom,
  fmtDay,
  fmtDayNum,
  fmtWeekday,
  hasEnded,
  timeOfDay,
  sessionDayKey,
  CLASS_TYPES,
  useBookings,
  useNow,
  useSessions,
  type ClassFormat,
  type TimeOfDay,
} from "@/lib/classes";
import { useCurrentUser } from "@/lib/auth";
import { chipCls, className, useHeaderHeight, useS } from "./common";
import { SessionRow } from "./session-row";

const TODS: ("all" | TimeOfDay)[] = ["all", "morning", "afternoon", "evening"];
const FORMATS: ("all" | ClassFormat)[] = ["all", "live", "gym"];

export function Schedule() {
  const { s, f, locale } = useS();
  const sessions = useSessions();
  const bookings = useBookings();
  const user = useCurrentUser();
  const now = useNow();
  const headerH = useHeaderHeight();

  // Day keys come from the sessions themselves so server and client agree.
  const days = useMemo(() => {
    const first = sessions.length ? new Date(sessions[0].startsAt).getTime() : 0;
    return first ? dayKeysFrom(first, 14) : [];
  }, [sessions]);
  const today = days[0] ?? dayKeyOf(0);

  const [day, setDay] = useState<string | null>(null);
  const [type, setType] = useState<string>("all");
  const [format, setFormat] = useState<"all" | ClassFormat>("all");
  const [tod, setTod] = useState<"all" | TimeOfDay>("all");
  const stripRef = useRef<HTMLDivElement>(null);
  const activeDay = day ?? today;

  const bookedIds = useMemo(
    () => new Set(bookings.filter((b) => b.status === "booked" && (user ? b.userId === user.id : !b.userId)).map((b) => b.sessionId)),
    [bookings, user],
  );

  const visible = useMemo(
    () =>
      sessions.filter(
        (x) =>
          x.status === "scheduled" &&
          !hasEnded(x, now) &&
          (type === "all" || x.classSlug === type) &&
          (format === "all" || x.format === format) &&
          (tod === "all" || timeOfDay(x.startsAt) === tod),
      ),
    [sessions, now, type, format, tod],
  );

  const countByDay = useMemo(() => {
    const m = new Map<string, number>();
    for (const x of visible) m.set(sessionDayKey(x.startsAt), (m.get(sessionDayKey(x.startsAt)) ?? 0) + 1);
    return m;
  }, [visible]);

  const daySessions = visible.filter((x) => sessionDayKey(x.startsAt) === activeDay);

  // Keep the selected date visible inside the strip.
  useEffect(() => {
    const el = stripRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    el?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [activeDay]);

  const clear = () => {
    setType("all");
    setFormat("all");
    setTod("all");
  };
  const filtered = type !== "all" || format !== "all" || tod !== "all";
  const todLabel = { all: s.anyTime, morning: s.morning, afternoon: s.afternoon, evening: s.evening };
  const fmtLabel = { all: s.allFormats, live: s.fmtLive, gym: s.fmtGym };

  return (
    <div id="schedule" className="scroll-mt-24">
      <div className="sticky z-30 -mx-4 border-b border-line bg-white/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none" style={{ top: headerH }}>
        <div ref={stripRef} role="group" aria-label={s.pickDay} className="no-scrollbar flex gap-2 overflow-x-auto">
          {days.map((d, i) => {
            const on = d === activeDay;
            const n = countByDay.get(d) ?? 0;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => setDay(d)}
                className={`flex min-h-[4.25rem] w-[4.25rem] shrink-0 flex-col items-center justify-center rounded-lg border px-2 py-1.5 transition-colors lg:w-auto lg:min-w-[4.75rem] lg:flex-1 ${
                  on ? "border-plate-red bg-plate-red text-white" : "border-line bg-white hover:border-iron"
                }`}
              >
                <span className={`text-xs font-semibold ${on ? "text-white/90" : "text-steel"}`}>{i === 0 ? s.today : fmtWeekday(d, locale)}</span>
                <span className="tabular text-xl font-bold leading-tight">{fmtDayNum(d)}</span>
                <span className={`tabular text-[11px] ${on ? "text-white/90" : "text-steel"}`}>{f(s.nClasses, { n })}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <FilterRow label={s.fClass}>
          <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")} className={chipCls(type === "all")}>
            {s.allClasses}
          </button>
          {CLASS_TYPES.map((c) => (
            <button key={c.slug} type="button" aria-pressed={type === c.slug} onClick={() => setType(c.slug)} className={chipCls(type === c.slug)}>
              {className(c, locale)}
            </button>
          ))}
        </FilterRow>
        <div className="grid gap-3 sm:grid-cols-2">
          <FilterRow label={s.fFormat}>
            {FORMATS.map((x) => (
              <button key={x} type="button" aria-pressed={format === x} onClick={() => setFormat(x)} className={chipCls(format === x)}>
                {fmtLabel[x]}
              </button>
            ))}
          </FilterRow>
          <FilterRow label={s.fTime}>
            {TODS.map((x) => (
              <button key={x} type="button" aria-pressed={tod === x} onClick={() => setTod(x)} className={chipCls(tod === x)}>
                {todLabel[x]}
              </button>
            ))}
          </FilterRow>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-bold">{fmtDay(activeDay, locale)}</h3>
          <p aria-live="polite" className="tabular text-sm text-steel">
            {f(s.nSessions, { n: daySessions.length })}
          </p>
        </div>
        {daySessions.length ? (
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
            {daySessions.map((x) => (
              <SessionRow key={x.id} session={x} booked={bookedIds.has(x.id)} />
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-[#cfd3d8] bg-band px-4 py-10 text-center">
            <p className="font-bold">{filtered ? s.noMatch : s.noClassesDay}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-steel">{filtered ? s.noMatchBody : s.noClassesDayBody}</p>
            {filtered && (
              <button type="button" onClick={clear} className="mt-4 inline-flex min-h-11 items-center rounded-md border border-iron bg-white px-5 text-sm font-semibold hover:bg-iron hover:text-white">
                {s.clearFilters}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs font-semibold text-steel">{label}</p>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">{children}</div>
    </div>
  );
}
