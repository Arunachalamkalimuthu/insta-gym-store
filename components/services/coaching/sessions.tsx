"use client";

import Link from "next/link";
import { useState } from "react";
import { btnPrimary, btnSecondary, Skeleton, wrap } from "@/components/shop/ui";
import { useCurrentUser } from "@/lib/auth";
import { aed } from "@/lib/format";
import { cancelBooking, downloadIcs, fmtDay, fmtTime, rescheduleBooking, trainerById, useCoaching, type Booking, type Trainer } from "@/lib/coaching";
import { CalendarIcon, TrainerPhoto, VideoIcon, card, chip, chipOff, chipOn, eyebrow, packageName, trainerTitle, useC } from "./shared";
import { SlotPicker } from "./slot-picker";
import type { CKey } from "./strings";
import { coachingCallPath, trainerPath } from "@/lib/routes";

export function Sessions() {
  const { t } = useC();
  const user = useCurrentUser();
  const { ready, bookings, trainers, nowMs } = useCoaching();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const mine = bookings.filter((b) =>
    user ? b.userId === user.id || (!b.userId && !b.id.startsWith("seed-") && b.email.toLowerCase() === user.email.toLowerCase()) : !b.userId && !b.id.startsWith("seed-"),
  );
  const upcoming = mine.filter((b) => b.status === "upcoming").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = mine.filter((b) => b.status !== "upcoming").sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const list = tab === "upcoming" ? upcoming : past;

  return (
    <div className="bg-white">
      <div className={`${wrap} pb-14 pt-6 lg:pt-10`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={eyebrow}>{t("nav.coaching")}</p>
            <h1 className="display mt-1.5 text-[2.3rem] sm:text-5xl">{t("sessions.title")}</h1>
            <p className="mt-2 text-sm text-steel">{user ? t("sessions.signedIn", { name: user.name.split(" ")[0] }) : t("sessions.guest")}</p>
          </div>
          <Link href="/coaching#trainers" className={`${btnPrimary} h-12 w-full sm:w-auto`}>
            {t("sessions.book")}
          </Link>
        </div>

        <div role="group" aria-label={t("sessions.title")} className="mt-6 flex gap-2">
          <button type="button" aria-pressed={tab === "upcoming"} onClick={() => setTab("upcoming")} className={`${chip} ${tab === "upcoming" ? chipOn : chipOff}`}>
            {t("sessions.upcoming")} {ready && <span className="tabular opacity-70">({upcoming.length})</span>}
          </button>
          <button type="button" aria-pressed={tab === "past"} onClick={() => setTab("past")} className={`${chip} ${tab === "past" ? chipOn : chipOff}`}>
            {t("sessions.past")} {ready && <span className="tabular opacity-70">({past.length})</span>}
          </button>
        </div>

        <div className="mt-5 space-y-3" aria-busy={!ready}>
          {!ready ? (
            <>
              <Skeleton className="h-40" />
              <Skeleton className="h-40" />
            </>
          ) : list.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#cfd3d8] bg-band px-6 py-14 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-white text-steel">
                <VideoIcon />
              </span>
              <p className="mt-3 font-bold">{tab === "upcoming" ? t("sessions.empty.upcoming") : t("sessions.empty.past")}</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-steel">{t("sessions.empty.body")}</p>
              <Link href="/coaching#trainers" className={`${btnPrimary} mt-5 h-12`}>
                {t("sessions.find")}
              </Link>
            </div>
          ) : (
            list.map((b) => {
              const tr = trainerById(trainers, b.trainerId);
              return tr ? <SessionCard key={b.id} booking={b} trainer={tr} nowMs={nowMs} /> : null;
            })
          )}
        </div>
      </div>
    </div>
  );
}

const STATUS: Record<Booking["status"], { cls: string; key: CKey }> = {
  upcoming: { cls: "bg-[#e8effd] text-[#1a43a1]", key: "status.upcoming" },
  completed: { cls: "bg-[#e5f6ec] text-[#13693a]", key: "status.completed" },
  cancelled: { cls: "bg-[#fdebec] text-[#a31d24]", key: "status.cancelled" },
};

function SessionCard({ booking: b, trainer, nowMs }: { booking: Booking; trainer: Trainer; nowMs: number }) {
  const { t, locale } = useC();
  const { bookings } = useCoaching();
  const [mode, setMode] = useState<"view" | "cancel" | "reschedule">("view");
  const [slot, setSlot] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const soon = new Date(b.startsAt).getTime() - nowMs < 15 * 60000 && b.status === "upcoming";
  const st = STATUS[b.status];

  const saveTime = () => {
    if (!slot) return;
    if (rescheduleBooking(b.id, slot)) {
      setMode("view");
      setSlot(null);
      setFailed(false);
    } else setFailed(true);
  };

  return (
    <article className={`${card} overflow-hidden`}>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <div className="flex items-center gap-4 sm:w-72 sm:shrink-0">
          <TrainerPhoto trainer={trainer} sizes="64px" className="size-16 shrink-0 rounded-md" />
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold">{trainer.name}</h2>
            <p className="truncate text-xs text-steel">{trainerTitle(t, trainer.id)}</p>
            <span className={`mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{soon ? t("status.soon") : t(st.key)}</span>
          </div>
        </div>
        <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <dt className="text-xs text-steel">{t("sum.date")}</dt>
            <dd className="font-semibold">{fmtDay(b.startsAt, locale, "short")}</dd>
          </div>
          <div>
            <dt className="text-xs text-steel">{t("sum.time")}</dt>
            <dd className="font-semibold" dir="ltr">
              <span className="inline-block">{fmtTime(b.startsAt, locale)}</span> <span className="text-xs font-normal text-steel">{t("common.gst")}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-steel">{t("sum.package")}</dt>
            <dd className="font-semibold">{packageName(t, b.packageId)}</dd>
          </div>
          <div>
            <dt className="text-xs text-steel">{t("conf.ref")}</dt>
            <dd className="tabular font-semibold" dir="ltr">
              {b.id.startsWith("seed-") ? "CS-" + b.id.slice(-5).toUpperCase() : b.id}
            </dd>
          </div>
        </dl>
      </div>

      {b.status === "upcoming" && mode === "view" && (
        <div className="flex flex-col gap-2 border-t border-line bg-band/60 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
          <Link href={coachingCallPath(b.id)} className={`${btnPrimary} h-11`}>
            <VideoIcon className="size-5" />
            {t("sessions.join")}
          </Link>
          <button type="button" onClick={() => downloadIcs(b, trainer.name)} className={`${btnSecondary} h-11`}>
            <CalendarIcon className="size-5" />
            {t("conf.calendar")}
          </button>
          <button type="button" onClick={() => setMode("reschedule")} className={`${btnSecondary} h-11`}>
            {t("sessions.reschedule")}
          </button>
          <button type="button" onClick={() => setMode("cancel")} className="h-11 rounded-md px-3 text-sm font-semibold text-plate-red hover:bg-[#fdebec] sm:ms-auto">
            {t("sessions.cancel")}
          </button>
        </div>
      )}

      {mode === "cancel" && (
        <div role="alertdialog" aria-label={t("sessions.cancel.ask")} className="flex flex-col gap-3 border-t border-[#f0c4c6] bg-[#fff7f7] p-4 sm:flex-row sm:items-center sm:px-5">
          <p className="flex-1 text-sm font-medium">{t("sessions.cancel.ask")}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => cancelBooking(b.id)} className={`${btnPrimary} h-11 flex-1 sm:flex-none`}>
              {t("sessions.cancel.yes")}
            </button>
            <button type="button" onClick={() => setMode("view")} className={`${btnSecondary} h-11 flex-1 sm:flex-none`}>
              {t("sessions.cancel.keep")}
            </button>
          </div>
        </div>
      )}

      {mode === "reschedule" && (
        <div className="border-t border-line bg-band/60 p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-bold">{t("sessions.pick")}</h3>
          <div className="max-w-xl">
            <SlotPicker trainer={trainer} bookings={bookings} nowMs={nowMs} value={slot} onChange={setSlot} ignoreBookingId={b.id} />
          </div>
          {failed && (
            <p role="alert" className="mt-3 text-sm font-medium text-plate-red">
              {t("book.clash")}
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={saveTime} disabled={!slot} className={`${btnPrimary} h-11`}>
              {t("sessions.pick.confirm")}
            </button>
            <button type="button" onClick={() => { setMode("view"); setSlot(null); setFailed(false); }} className={`${btnSecondary} h-11`}>
              {t("sessions.pick.keep")}
            </button>
          </div>
        </div>
      )}

      {b.status !== "upcoming" && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-band/60 p-3 sm:px-5">
          <Link href={trainerPath(trainer.id)} className={`${btnSecondary} h-11`}>
            {b.status === "completed" ? t("sessions.again") : t("sessions.rebook")}
          </Link>
          <span className="tabular text-xs text-steel">{aed(b.price)}</span>
        </div>
      )}
    </article>
  );
}
