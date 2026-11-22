"use client";

import { Fragment, useMemo, useState } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import { ChevronDownIcon } from "@/components/admin/icons";
import { Kpi } from "@/components/admin/kpi";
import { showToast } from "@/components/admin/toast";
import { btnPrimary, btnSecondary, cardCls, EmptyState, Field, inputCls, Loading, PageHeader, Panel, tableCls, tableWrap, td, th, trHover } from "@/components/admin/ui";
import {
  adminAddSession,
  adminCancelSession,
  CLASS_TYPES,
  dayKeysFrom,
  fmtDay,
  fmtTime,
  getClass,
  getCoach,
  GYM_PRICE,
  hasEnded,
  LIVE_PRICE,
  PASS_BASE_MEMBERS,
  passActive,
  seedAttendees,
  sessionDayKey,
  useBookings,
  useLivePasses,
  useNow,
  useSessions,
  type ClassFormat,
  type PaymentKind,
  type Session,
} from "@/lib/classes";
import { aed } from "@/lib/format";
import { useHydrated } from "@/lib/store";

const PAY: Record<PaymentKind, string> = { pass: "Live Pass", card: "Card", "apple-pay": "Apple Pay", "pay-at-gym": "Pay at gym" };

export function ClassesAdmin() {
  const hydrated = useHydrated();
  const sessions = useSessions();
  const bookings = useBookings();
  const passes = useLivePasses();
  const now = useNow();
  const [dayF, setDayF] = useState("all");
  const [classF, setClassF] = useState("all");
  const [formatF, setFormatF] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const days = useMemo(() => (sessions.length ? dayKeysFrom(new Date(sessions[0].startsAt).getTime(), 14) : []), [sessions]);

  const kpis = useMemo(() => {
    const week = new Set(days.slice(0, 7));
    const inWeek = sessions.filter((x) => x.status === "scheduled" && week.has(sessionDayKey(x.startsAt)));
    const booked = inWeek.reduce((n, x) => n + x.booked, 0);
    const cap = inWeek.reduce((n, x) => n + x.capacity, 0);
    const mine = Object.keys(passes).filter((k) => passActive(passes, k === "guest" ? null : k, now)).length;
    return { count: inWeek.length, booked, fill: cap ? Math.round((booked / cap) * 100) : 0, members: PASS_BASE_MEMBERS + mine };
  }, [sessions, days, passes, now]);

  if (!hydrated) return <Loading />;

  const rows = sessions.filter((x) => (dayF === "all" || sessionDayKey(x.startsAt) === dayF) && (classF === "all" || x.classSlug === classF) && (formatF === "all" || x.format === formatF));

  return (
    <>
      <PageHeader
        title="Live classes"
        sub="Schedule, bookings and Live Pass members. Times are Gulf Standard Time."
        actions={
          <button type="button" className={btnPrimary} onClick={() => setAdding((a) => !a)} aria-expanded={adding}>
            {adding ? "Close form" : "Add session"}
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi label="Sessions this week" value={String(kpis.count)} note="Next 7 days, not cancelled" />
        <Kpi label="Bookings" value={String(kpis.booked)} note="Spots booked this week" />
        <Kpi label="Average fill rate" value={`${kpis.fill}%`} note="Booked spots over capacity" />
        <Kpi label="Live Pass members" value={String(kpis.members)} note={`AED 199 a month each`} />
      </div>

      {adding && <AddSession days={days} onDone={() => setAdding(false)} />}

      <Panel
        flush
        title="Schedule"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Filter by day" className={`${inputCls} !w-auto`} value={dayF} onChange={(e) => setDayF(e.target.value)}>
              <option value="all">All days</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {fmtDay(d, "en", "short")}
                </option>
              ))}
            </select>
            <select aria-label="Filter by class" className={`${inputCls} !w-auto`} value={classF} onChange={(e) => setClassF(e.target.value)}>
              <option value="all">All classes</option>
              {CLASS_TYPES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select aria-label="Filter by format" className={`${inputCls} !w-auto`} value={formatF} onChange={(e) => setFormatF(e.target.value)}>
              <option value="all">All formats</option>
              <option value="live">Live online</option>
              <option value="gym">At the gym</option>
            </select>
          </div>
        }
      >
        {rows.length ? (
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Time</th>
                  <th className={th}>Class</th>
                  <th className={th}>Coach</th>
                  <th className={th}>Format</th>
                  <th className={`${th} min-w-40`}>Booked</th>
                  <th className={th}>Status</th>
                  <th className={th}>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <SessionRowAdmin key={x.id} session={x} open={open === x.id} onToggle={() => setOpen(open === x.id ? null : x.id)} done={hasEnded(x, now)} bookingsOf={bookings.filter((b) => b.sessionId === x.id && b.status === "booked")} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No sessions match" action={<button type="button" className={btnSecondary} onClick={() => { setDayF("all"); setClassF("all"); setFormatF("all"); }}>Clear filters</button>}>
            Change the day, class or format filter, or add a session.
          </EmptyState>
        )}
      </Panel>
    </>
  );
}

function Pill({ tone, children }: { tone: "green" | "red" | "grey" | "blue"; children: React.ReactNode }) {
  const cls = { green: "bg-[#e5f6ec] text-[#13693a]", red: "bg-[#fdebec] text-[#a31d24]", grey: "bg-[#f1f2f4] text-[#4a5057]", blue: "bg-[#e8effd] text-[#1a43a1]" }[tone];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

function SessionRowAdmin({ session: x, open, onToggle, done, bookingsOf }: { session: Session; open: boolean; onToggle: () => void; done: boolean; bookingsOf: ReturnType<typeof useBookings> }) {
  const c = getClass(x.classSlug);
  const pct = Math.round((x.booked / x.capacity) * 100);
  const attendees = [...bookingsOf.map((b) => ({ id: b.id, name: b.name, phone: b.phone, payment: b.payment })), ...seedAttendees(x, bookingsOf.length)];
  const cancelled = x.status === "cancelled";
  return (
    <Fragment>
      <tr className={`${trHover} ${cancelled ? "opacity-60" : ""}`} onClick={onToggle}>
        <td className={`${td} whitespace-nowrap`}>{fmtDay(sessionDayKey(x.startsAt), "en", "short")}</td>
        <td className={`${td} tabular whitespace-nowrap`}>{fmtTime(x.startsAt)}</td>
        <td className={`${td} whitespace-nowrap font-medium`}>{c?.name ?? x.classSlug}</td>
        <td className={`${td} whitespace-nowrap text-steel`}>{c ? getCoach(c.coachId)?.name : ""}</td>
        <td className={td}>
          <Pill tone={x.format === "live" ? "red" : "grey"}>{x.format === "live" ? "Live online" : "At the gym"}</Pill>
        </td>
        <td className={td}>
          <div className="flex items-center gap-2.5">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#e9ebee]" role="img" aria-label={`${pct}% full`}>
              <div className={`h-full rounded-full ${pct >= 100 ? "bg-plate-red" : pct >= 80 ? "bg-[#f5a524]" : "bg-plate-green"}`} style={{ width: `${Math.min(100, pct)}%` }} />
            </div>
            <span className="tabular text-xs text-steel">
              {x.booked}/{x.capacity}
            </span>
          </div>
        </td>
        <td className={td}>{cancelled ? <Pill tone="red">Cancelled</Pill> : done ? <Pill tone="grey">Completed</Pill> : <Pill tone="green">Scheduled</Pill>}</td>
        <td className={td}>
          <button type="button" onClick={(e) => { e.stopPropagation(); onToggle(); }} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} bookings for ${c?.name} at ${fmtTime(x.startsAt)}`} className="grid size-8 place-items-center rounded-lg text-steel hover:bg-[#f0f1f3]">
            <span className={`grid transition-transform ${open ? "rotate-180" : ""}`}>
              <ChevronDownIcon />
            </span>
          </button>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={8} className="border-b border-line bg-[#fafbfc] px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="text-sm text-steel">
                <span className="font-semibold text-iron">{attendees.length}</span> booked, price {aed(x.priceAED)}
              </p>
              {!cancelled && !done && (
                <ConfirmInline
                  label="Cancel session"
                  message={`Cancel this session? ${attendees.length} booked customers lose their spot.`}
                  confirmLabel="Yes, cancel session"
                  onConfirm={() => {
                    adminCancelSession(x.id);
                    showToast("Session cancelled");
                  }}
                />
              )}
            </div>
            {attendees.length ? (
              <div className={`${cardCls} mt-3 overflow-x-auto`}>
                <table className={tableCls}>
                  <thead>
                    <tr>
                      <th className={th}>Name</th>
                      <th className={th}>Phone</th>
                      <th className={th}>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendees.map((a) => (
                      <tr key={a.id}>
                        <td className={`${td} font-medium`}>{a.name}</td>
                        <td className={`${td} tabular whitespace-nowrap`}>{a.phone}</td>
                        <td className={td}>{PAY[a.payment]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-steel">No bookings yet.</p>
            )}
          </td>
        </tr>
      )}
    </Fragment>
  );
}

function AddSession({ days, onDone }: { days: string[]; onDone: () => void }) {
  const [form, setForm] = useState({ classSlug: CLASS_TYPES[0].slug, dayKey: days[0] ?? "", time: "18:00", format: "live" as ClassFormat, capacity: "40", price: String(LIVE_PRICE) });
  const [tried, setTried] = useState(false);
  const cap = Number(form.capacity);
  const price = Number(form.price);
  const errors = {
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(form.time) ? "" : "Enter a time, for example 18:00",
    capacity: Number.isInteger(cap) && cap >= 1 && cap <= 200 ? "" : "Capacity must be a whole number from 1 to 200",
    price: form.price !== "" && Number.isFinite(price) && price >= 0 && price <= 999 ? "" : "Price must be from 0 to 999",
  };
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const err = (k: keyof typeof errors) => (tried ? errors[k] : "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (errors.time || errors.capacity || errors.price) return;
    adminAddSession({ classSlug: form.classSlug, dayKey: form.dayKey, time: form.time, format: form.format, capacity: cap, priceAED: price });
    showToast("Session added to the schedule");
    onDone();
  };

  return (
    <Panel title="Add session" className="mb-6">
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Class type">
          <select className={inputCls} value={form.classSlug} onChange={(e) => set("classSlug", e.target.value)}>
            {CLASS_TYPES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <select className={inputCls} value={form.dayKey} onChange={(e) => set("dayKey", e.target.value)}>
            {days.map((d) => (
              <option key={d} value={d}>
                {fmtDay(d, "en")}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Start time (GST)" error={err("time")}>
          <input className={inputCls} type="time" value={form.time} aria-invalid={!!err("time")} onChange={(e) => set("time", e.target.value)} />
        </Field>
        <Field label="Format">
          <select
            className={inputCls}
            value={form.format}
            onChange={(e) => {
              const f = e.target.value as ClassFormat;
              setForm((v) => ({ ...v, format: f, capacity: f === "live" ? "40" : "16", price: String(f === "live" ? LIVE_PRICE : GYM_PRICE) }));
            }}
          >
            <option value="live">Live online</option>
            <option value="gym">At the gym</option>
          </select>
        </Field>
        <Field label="Capacity" error={err("capacity")}>
          <input className={`${inputCls} tabular`} inputMode="numeric" value={form.capacity} aria-invalid={!!err("capacity")} onChange={(e) => set("capacity", e.target.value)} />
        </Field>
        <Field label="Price (AED)" error={err("price")}>
          <input className={`${inputCls} tabular`} inputMode="decimal" value={form.price} aria-invalid={!!err("price")} onChange={(e) => set("price", e.target.value)} />
        </Field>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
          <button type="submit" className={btnPrimary}>
            Add to schedule
          </button>
          <button type="button" className={btnSecondary} onClick={onDone}>
            Discard
          </button>
        </div>
      </form>
    </Panel>
  );
}
