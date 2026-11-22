"use client";

import { useMemo, useState } from "react";
import { firstDayWithSlots, fmtDateKey, fmtDay, fmtTime, gstParts, slotIso, slotsFor, type Booking, type Trainer } from "@/lib/coaching";
import { useC } from "./shared";

/** 14-day date strip plus the day's time slots. Taken slots are shown but disabled. */
export function SlotPicker({
  trainer,
  bookings,
  nowMs,
  value,
  onChange,
  ignoreBookingId,
}: {
  trainer: Trainer;
  bookings: Booking[];
  nowMs: number;
  value: string | null;
  onChange: (startsAt: string) => void;
  ignoreBookingId?: string;
}) {
  const { t, locale } = useC();
  const days = useMemo(() => slotsFor(trainer, bookings, nowMs, ignoreBookingId), [trainer, bookings, nowMs, ignoreBookingId]);
  const [picked, setPicked] = useState<string | null>(null);
  const active = picked ?? (value ? gstParts(value).dayKey : firstDayWithSlots(days));
  const day = days.find((d) => d.dayKey === active) ?? days[0];
  const free = day.slots.filter((s) => !s.taken).length;

  return (
    <div>
      <div role="group" aria-label={t("picker.dates")} className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {days.map((d) => {
          const open = d.slots.filter((s) => !s.taken).length;
          const iso = slotIso(d.dayKey, "12:00");
          const on = d.dayKey === day.dayKey;
          return (
            <button
              key={d.dayKey}
              type="button"
              aria-pressed={on}
              disabled={open === 0}
              onClick={() => setPicked(d.dayKey)}
              className={`flex h-[4.5rem] w-14 shrink-0 flex-col items-center justify-center rounded-lg border text-center transition-colors sm:w-16 ${
                on ? "border-iron bg-iron text-white" : open === 0 ? "border-line bg-band text-steel/60" : "border-line bg-white text-iron hover:border-iron"
              }`}
            >
              <span className="text-[11px] font-medium uppercase tracking-wide opacity-80">{fmtDay(iso, locale, "weekday")}</span>
              <span className="tabular text-lg font-bold leading-6">{fmtDay(iso, locale, "day")}</span>
              <span className={`text-[10px] font-semibold ${on ? "text-white/80" : open === 0 ? "text-steel/60" : "text-[#13693a]"}`}>
                {open === 0 ? t("picker.full") : t("picker.open", { n: open })}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold">{fmtDateKey(day.dayKey, locale)}</p>
        <p className="text-xs text-steel">{t("picker.gst")}</p>
      </div>
      {day.slots.length === 0 ? (
        <p className="mt-3 rounded-md bg-band px-3 py-3 text-sm text-steel">{t("picker.none")}</p>
      ) : (
        <>
          <ul className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
            {day.slots.map((s) => {
              const on = value === s.startsAt;
              return (
                <li key={s.startsAt}>
                  <button
                    type="button"
                    disabled={s.taken}
                    aria-pressed={on}
                    onClick={() => onChange(s.startsAt)}
                    className={`tabular h-11 w-full rounded-md border text-sm font-semibold transition-colors ${
                      on
                        ? "border-plate-red bg-plate-red text-white"
                        : s.taken
                          ? "cursor-not-allowed border-line bg-band text-steel/60 line-through"
                          : "border-[#cfd3d8] bg-white text-iron hover:border-iron"
                    }`}
                  >
                    <span dir="ltr">{fmtTime(s.startsAt, locale)}</span>
                    {s.taken && <span className="sr-only"> {t("picker.booked")}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-steel">{free > 0 ? t("picker.free", { n: free }) : t("picker.allTaken")}</p>
        </>
      )}
    </div>
  );
}
