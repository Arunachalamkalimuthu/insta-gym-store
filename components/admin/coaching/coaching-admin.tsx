"use client";

import { useMemo, useState } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import { CheckIcon, ClockIcon, WhatsAppIcon } from "@/components/admin/icons";
import { Kpi } from "@/components/admin/kpi";
import { showToast } from "@/components/admin/toast";
import {
  btnPrimary,
  btnSecondary,
  btnSm,
  cardCls,
  EmptyState,
  inputCls,
  Loading,
  PageHeader,
  Pagination,
  tableCls,
  tableWrap,
  td,
  tdR,
  th,
  thR,
  trStatic,
} from "@/components/admin/ui";
import { TrainerPhoto } from "@/components/services/coaching/shared";
import { aed } from "@/lib/format";
import { addDays, adminSetStatus, fmtDay, fmtTime, gstDayKey, gstParts, packageById, setTrainerPrice, trainerById, useCoaching, weekdayOf, type Booking, type BookingStatus } from "@/lib/coaching";

const PKG_LABEL = { single: "Single session", pack4: "4-session pack", monthly: "Monthly coaching" } as const;
const PAY_LABEL = { card: "Card", "apple-pay": "Apple Pay", tabby: "Tabby" } as const;
const PILL: Record<BookingStatus, { cls: string; dot: string; label: string }> = {
  upcoming: { cls: "bg-[#e8effd] text-[#1a43a1]", dot: "bg-plate-blue", label: "Upcoming" },
  completed: { cls: "bg-[#e5f6ec] text-[#13693a]", dot: "bg-plate-green", label: "Completed" },
  cancelled: { cls: "bg-[#fdebec] text-[#a31d24]", dot: "bg-plate-red", label: "Cancelled" },
};

function Pill({ status }: { status: BookingStatus }) {
  const c = PILL[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${c.cls}`}>
      <span className={`size-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

const PAGE = 12;

export function CoachingAdmin() {
  const { ready, bookings, trainers, nowMs, todayKey } = useCoaching();
  const [trainerF, setTrainerF] = useState("all");
  const [statusF, setStatusF] = useState<"all" | BookingStatus>("all");
  const [page, setPage] = useState(1);

  const stats = useMemo(() => {
    if (!ready) return null;
    const weekStart = addDays(todayKey, -((weekdayOf(todayKey) + 6) % 7));
    const weekEnd = addDays(weekStart, 7);
    const month = todayKey.slice(0, 7);
    const live = bookings.filter((b) => b.status !== "cancelled");
    const dayOf = (b: Booking) => gstParts(b.startsAt).dayKey;
    const upcoming = bookings.filter((b) => b.status === "upcoming" && new Date(b.startsAt).getTime() >= nowMs);
    const recent = bookings.filter((b) => b.status !== "upcoming" && new Date(b.startsAt).getTime() >= nowMs - 30 * 86400e3 && new Date(b.startsAt).getTime() < nowMs);
    const done = recent.filter((b) => b.status === "completed").length;
    return {
      week: live.filter((b) => dayOf(b) >= weekStart && dayOf(b) < weekEnd).length,
      revenue: live.filter((b) => dayOf(b).startsWith(month)).reduce((s, b) => s + b.price, 0),
      upcoming: upcoming.length,
      next: upcoming[0],
      rate: recent.length ? Math.round((done / recent.length) * 100) : null,
      perTrainer: Object.fromEntries(trainers.map((t) => [t.id, live.filter((b) => b.trainerId === t.id && dayOf(b).startsWith(month)).length])),
    };
  }, [ready, bookings, trainers, nowMs, todayKey]);

  const rows = useMemo(() => {
    const f = bookings.filter((b) => (trainerF === "all" || b.trainerId === trainerF) && (statusF === "all" || b.status === statusF));
    const ahead = f.filter((b) => b.status === "upcoming" && new Date(b.startsAt).getTime() >= nowMs);
    const rest = f.filter((b) => !ahead.includes(b)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
    return [...ahead, ...rest];
  }, [bookings, trainerF, statusF, nowMs]);

  if (!ready || !stats) return <Loading />;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const visible = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const next = stats.next;

  return (
    <>
      <PageHeader title="Online coaching" sub="1:1 video sessions booked through the shop. Times are Gulf Standard Time (UTC+4)." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi label="Sessions this week" value={String(stats.week)} note="Monday to Sunday, not counting cancelled" />
        <Kpi label="Revenue this month" value={aed(stats.revenue)} note="Sessions and packages booked, not cancelled" />
        <Kpi
          label="Upcoming"
          value={String(stats.upcoming)}
          note={next ? `Next: ${fmtDay(next.startsAt, "en", "short")}, ${fmtTime(next.startsAt)} with ${trainerById(trainers, next.trainerId)?.name.split(" ")[0]}` : "Nothing booked yet"}
        />
        <Kpi label="Completion rate" value={stats.rate === null ? "n/a" : `${stats.rate}%`} note="Last 30 days, completed vs cancelled" />
      </div>

      <section className={`${cardCls} mt-6`} aria-labelledby="bk-h">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="bk-h" className="text-sm font-semibold">
            Bookings <span className="tabular ms-1 font-normal text-steel">{rows.length}</span>
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select className={`${inputCls} sm:w-48`} aria-label="Filter by trainer" value={trainerF} onChange={(e) => { setTrainerF(e.target.value); setPage(1); }}>
              <option value="all">All trainers</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select className={`${inputCls} sm:w-44`} aria-label="Filter by status" value={statusF} onChange={(e) => { setStatusF(e.target.value as typeof statusF); setPage(1); }}>
              <option value="all">All statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        {visible.length === 0 ? (
          <EmptyState icon={<ClockIcon size={20} />} title="No bookings match these filters">
            Try another trainer or status.
          </EmptyState>
        ) : (
          <div className={`${tableWrap} !max-h-none`}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={th}>Date and time</th>
                  <th className={th}>Client</th>
                  <th className={th}>Phone</th>
                  <th className={th}>Trainer</th>
                  <th className={th}>Package</th>
                  <th className={th}>Payment</th>
                  <th className={th}>Status</th>
                  <th className={th}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((b) => {
                  const tr = trainerById(trainers, b.trainerId);
                  const digits = b.phone.replace(/\D/g, "");
                  return (
                    <tr key={b.id} className={trStatic}>
                      <td className={`${td} whitespace-nowrap`}>
                        <span className="font-medium">{fmtDay(b.startsAt, "en", "short")}</span>
                        <span className="tabular block text-xs text-steel">{fmtTime(b.startsAt)} GST</span>
                      </td>
                      <td className={td}>
                        <span className="block font-medium">{b.name}</span>
                        <span className="block text-xs text-steel">{b.goal}</span>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        <a
                          href={`https://wa.me/${digits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${b.name}`}
                          className="tabular inline-flex items-center gap-1.5 rounded-sm font-medium text-[#13693a] hover:underline"
                        >
                          <WhatsAppIcon />
                          {b.phone}
                        </a>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{tr?.name}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        {PKG_LABEL[packageById(b.packageId).id]}
                        <span className="tabular block text-xs text-steel">{aed(b.price)}</span>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{PAY_LABEL[b.payment]}</td>
                      <td className={td}>
                        <Pill status={b.status} />
                      </td>
                      <td className={`${td} min-w-56`}>
                        {b.status === "upcoming" ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              className={`${btnSecondary} ${btnSm}`}
                              onClick={() => {
                                adminSetStatus(b.id, "completed");
                                showToast(`Marked ${b.name}'s session as completed`);
                              }}
                            >
                              <CheckIcon />
                              Mark completed
                            </button>
                            <ConfirmInline
                              label="Cancel"
                              message={`Cancel ${b.name}'s session?`}
                              confirmLabel="Cancel session"
                              keepLabel="Keep"
                              onConfirm={() => {
                                adminSetStatus(b.id, "cancelled");
                                showToast("Session cancelled. The slot is open again.");
                              }}
                            />
                          </div>
                        ) : (
                          <span className="text-xs text-steel">{b.id.startsWith("seed-") ? "" : b.id}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={cur} pageSize={PAGE} total={rows.length} onPage={setPage} />
      </section>

      <section className={`${cardCls} mt-6`} aria-labelledby="tr-h">
        <div className="border-b border-line p-4">
          <h2 id="tr-h" className="text-sm font-semibold">
            Trainers
          </h2>
          <p className="mt-0.5 text-xs text-steel">A new session price applies to bookings made from now on. Packages scale with it.</p>
        </div>
        <div className="overflow-x-auto">
          <table className={tableCls}>
            <thead>
              <tr>
                <th className={th}>Trainer</th>
                <th className={thR}>Sessions this month</th>
                <th className={thR}>Rating</th>
                <th className={th}>Price per session (AED)</th>
              </tr>
            </thead>
            <tbody>
              {trainers.map((t) => (
                <tr key={t.id} className={trStatic}>
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <TrainerPhoto trainer={t} sizes="44px" className="size-11 shrink-0 rounded-lg" />
                      <div>
                        <p className="font-medium">{t.name}</p>
                        <p className="text-xs text-steel">{t.yearsExp} years experience</p>
                      </div>
                    </div>
                  </td>
                  <td className={tdR}>{stats.perTrainer[t.id]}</td>
                  <td className={tdR}>
                    {t.rating.toFixed(1)} <span className="text-xs text-steel">({t.reviewCount})</span>
                  </td>
                  <td className={td}>
                    <PriceEditor trainerId={t.id} name={t.name} price={t.pricePerSession} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="mt-4 text-xs text-steel">Today is {todayKey || gstDayKey(nowMs)} (Gulf time).</p>
    </>
  );
}

function PriceEditor({ trainerId, name, price }: { trainerId: string; name: string; price: number }) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(price);
  const n = Number(value);
  const valid = Number.isFinite(n) && n >= 1 && n <= 5000;
  const dirty = draft !== null && n !== price;
  return (
    <form
      className="flex items-start gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid || !dirty) return;
        setTrainerPrice(trainerId, n);
        setDraft(null);
        showToast(`${name}'s price is now ${aed(Math.round(n))}`);
      }}
    >
      <div>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={5000}
          className={`${inputCls} tabular w-28`}
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={`Price per session for ${name}`}
          aria-invalid={!valid}
        />
        {!valid && (
          <span role="alert" className="mt-1 block text-xs font-medium text-plate-red">
            Enter 1 to 5000
          </span>
        )}
      </div>
      <button type="submit" className={`${btnPrimary} ${btnSm}`} disabled={!valid || !dirty}>
        Save price
      </button>
    </form>
  );
}
