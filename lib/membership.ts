"use client";

// Gym membership: plans, members, free trial passes, deterministic admin seed, browser-persisted store and actions.
// Dates are Gulf calendar days ("2026-11-22", UTC+4). Everything lives in localStorage; nothing is charged.
import { useMemo } from "react";
import { dayKeyOf, GYM_ADDRESS, useNow } from "./classes";
import { createPersistentStore, usePersistentStore } from "./store";

export { GYM_ADDRESS };

// ---------------- facts ----------------
export const JOINING_FEE = 150;
export const FREE_DAYS = 7;
export const MEMBER_CODE = "MEMBER10";
export const MIN_AGE = 16;
export const GYM_NAME = "Insta Gym Al Quoz";
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(GYM_ADDRESS)}`;
/** Deterministic "today" used only to build the seed, so server and client agree. */
// Seed data is anchored to "today" (Gulf time) so the admin always shows recent members and trials.
const seedBase = () => new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 10);

// ---------------- plans ----------------
export type PlanId = "monthly" | "quarterly" | "annual" | "offpeak";
export type MemberStatus = "active" | "frozen" | "cancelled";
export type TrialStatus = "booked" | "attended" | "no-show" | "joined";
export type PayMethod = "card" | "apple-pay" | "tabby";

export interface Plan {
  id: PlanId;
  price: number; // AED, VAT inclusive, charged each billing period
  months: number; // length of one billing period
  upfront: boolean; // paid once for the whole term
  guestPasses: number; // per month
  freezeDays: number; // freeze allowance per term
  livePass: boolean; // Live Pass online classes included
  offPeak: boolean; // weekdays 6 am to 4 pm only
  popular?: boolean;
}

export const PLANS: Plan[] = [
  { id: "monthly", price: 299, months: 1, upfront: false, guestPasses: 1, freezeDays: 14, livePass: false, offPeak: false },
  { id: "quarterly", price: 799, months: 3, upfront: true, guestPasses: 2, freezeDays: 30, livePass: false, offPeak: false },
  { id: "annual", price: 2699, months: 12, upfront: true, guestPasses: 4, freezeDays: 60, livePass: true, offPeak: false, popular: true },
  { id: "offpeak", price: 199, months: 1, upfront: false, guestPasses: 0, freezeDays: 14, livePass: false, offPeak: true },
];
export const getPlan = (id: string): Plan => PLANS.find((p) => p.id === id) ?? PLANS[0];
export const isPlanId = (v: string | null | undefined): v is PlanId => PLANS.some((p) => p.id === v);


/** Monthly equivalent of a plan, rounded to whole dirhams. */
export const perMonth = (p: Plan) => Math.round(p.price / p.months);
/** Percent saved against paying the Monthly plan for the same number of months (0 when none). */
export function savingsPct(p: Plan): number {
  if (p.id === "offpeak") return 0;
  const full = 299 * p.months;
  return Math.max(0, Math.round((1 - p.price / full) * 100));
}
/** Lowest monthly equivalent across plans, for "from AED x/month". */
export const LOWEST_PRICE = Math.min(...PLANS.map(perMonth));
export const FREEZE_OPTIONS = [7, 14, 30] as const;

// ---------------- date helpers (Gulf calendar days) ----------------
const pad = (n: number) => String(n).padStart(2, "0");
const keyOfDate = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const dateOfKey = (k: string) => new Date(`${k}T12:00:00Z`);
export const todayKey = () => dayKeyOf(Date.now());
export function addDays(k: string, n: number): string {
  const d = dateOfKey(k);
  d.setUTCDate(d.getUTCDate() + n);
  return keyOfDate(d);
}
export function addMonths(k: string, n: number): string {
  const d = dateOfKey(k);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return keyOfDate(d);
}
export const daysBetween = (a: string, b: string) => Math.round((dateOfKey(b).getTime() - dateOfKey(a).getTime()) / 86_400_000);
export const fmtKey = (k: string, locale = "en", style: "long" | "short" = "short") =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-AE", {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dateOfKey(k));
/** Age in whole years on a given day; NaN for an invalid date. */
export function ageOn(dob: string, day: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return NaN;
  const [y, m, d] = dob.split("-").map(Number);
  const [ty, tm, td] = day.split("-").map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

// ---------------- model ----------------
export interface Membership {
  id: string;
  memberNo: string; // IG-M-20418
  userId?: string;
  name: string;
  email: string;
  phone: string; // +971 5X XXX XXXX
  emirate: string;
  area: string;
  dateOfBirth: string; // YYYY-MM-DD
  emergency: { name: string; phone: string };
  plan: PlanId;
  startDate: string; // YYYY-MM-DD, first day of the free week
  status: MemberStatus;
  payment: PayMethod;
  amountPaid: number; // AED taken today (demo)
  createdAt: string; // ISO
  frozenUntil?: string; // YYYY-MM-DD while frozen
  freezeDaysUsed: number;
  cancelledAt?: string; // ISO
}

export interface TrialPass {
  id: string;
  code: string; // shown as the QR-style code
  date: string; // YYYY-MM-DD
  slot: TrialSlotId;
  name: string;
  phone: string;
  email: string;
  userId?: string;
  status: TrialStatus;
  createdAt: string;
}

export type TrialSlotId = "morning" | "midday" | "afternoon" | "evening";
export const TRIAL_SLOTS: { id: TrialSlotId; from: string; to: string }[] = [
  { id: "morning", from: "07:00", to: "10:00" },
  { id: "midday", from: "11:00", to: "14:00" },
  { id: "afternoon", from: "16:00", to: "19:00" },
  { id: "evening", from: "19:00", to: "22:00" },
];
export const slotOf = (id: string) => TRIAL_SLOTS.find((s) => s.id === id) ?? TRIAL_SLOTS[0];
export const hhmmLabel = (hhmm: string) => {
  const h = Number(hhmm.slice(0, 2));
  return `${h % 12 === 0 ? 12 : h % 12}${hhmm.slice(3) === "00" ? "" : `:${hhmm.slice(3)}`} ${h < 12 ? "am" : "pm"}`;
};

interface MembershipState {
  members: Membership[];
  trials: TrialPass[];
}

// ---------------- derived ----------------
/** Status taking an expired freeze into account. */
export function statusOf(m: Membership, today: string): MemberStatus {
  if (m.status === "frozen" && m.frozenUntil && m.frozenUntil < today) return "active";
  return m.status;
}

/** First day after the free week; the term clock starts here. */
export const termStart = (m: Pick<Membership, "startDate">) => addDays(m.startDate, FREE_DAYS);

/** Next renewal (monthly plans) or end of the paid term (upfront plans), pushed back by days frozen. */
export function renewalDate(m: Membership, today: string): string {
  const p = getPlan(m.plan);
  const base = termStart(m);
  let n = p.months;
  let next = addDays(addMonths(base, n), m.freezeDaysUsed);
  // roll forward while in the past (members who stay on)
  while (next < today && n < 600) {
    n += p.months;
    next = addDays(addMonths(base, n), m.freezeDaysUsed);
  }
  return next;
}

export function monthlyRevenue(members: Membership[], today: string): number {
  return members
    .filter((m) => statusOf(m, today) === "active")
    .reduce((s, m) => s + perMonth(getPlan(m.plan)), 0);
}

// ---------------- seed ----------------
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const FIRST = ["Ahmed", "Fatima", "Mohammed", "Aisha", "Khalid", "Maryam", "Omar", "Noor", "Yousef", "Hessa", "Rashid", "Sara", "Ravi", "Priya", "James", "Elena", "Tariq", "Layan", "Hamad", "Dina", "Arjun", "Mei", "Bilal", "Reem", "Daniel", "Sofia", "Zayed", "Hana", "Karim", "Anna"];
const LAST = ["Al Mazrouei", "Hassan", "Khan", "Al Nuaimi", "Menon", "Sharma", "Al Shamsi", "Ibrahim", "Fernandes", "Petrov", "Al Ketbi", "Rahman", "Haddad", "O'Brien", "Nasser", "Mirza", "Al Suwaidi", "Thomas", "Qureshi", "Almeida"];
const AREAS: [string, string][] = [
  ["Dubai", "Al Quoz"],
  ["Dubai", "Al Barsha"],
  ["Dubai", "Business Bay"],
  ["Dubai", "Dubai Marina"],
  ["Dubai", "Jumeirah"],
  ["Dubai", "Downtown Dubai"],
  ["Dubai", "Satwa"],
  ["Sharjah", "Al Nahda"],
];
const PAY_CYCLE: PayMethod[] = ["card", "card", "apple-pay", "tabby", "card", "apple-pay"];

function seedState(): MembershipState {
  const members: Membership[] = [];
  const plans: PlanId[] = ["monthly", "monthly", "offpeak", "annual", "quarterly", "monthly", "offpeak", "annual", "monthly", "quarterly"];
  for (let i = 0; i < 40; i++) {
    const h = hash(`member-${i}`);
    const first = FIRST[h % FIRST.length];
    const last = LAST[(h >>> 5) % LAST.length];
    const plan = plans[h % plans.length];
    const p = getPlan(plan);
    // stay inside the current term where possible so renewal dates look natural
    const maxBack = p.months === 12 ? 300 : p.months === 3 ? 80 : 200;
    const back = i < 7 ? (h % 25) + 1 : (h % maxBack) + 8;
    const startDate = addDays(seedBase(), -back);
    const [emirate, area] = AREAS[(h >>> 9) % AREAS.length];
    const phone = `+971 5${[0, 4, 5, 6][h % 4]} ${100 + (h % 900)} ${1000 + ((h >>> 8) % 9000)}`;
    const year = 1968 + ((h >>> 3) % 36);
    const status: MemberStatus = i % 13 === 5 ? "cancelled" : i % 9 === 4 ? "frozen" : "active";
    members.push({
      id: `m-seed-${i + 1}`,
      memberNo: `IG-M-${20379 + i}`,
      name: `${first} ${last}`,
      email: `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, "") + "@example.com",
      phone,
      emirate,
      area,
      dateOfBirth: `${year}-${pad(1 + ((h >>> 12) % 12))}-${pad(1 + ((h >>> 16) % 27))}`,
      emergency: { name: `${FIRST[(h >>> 2) % FIRST.length]} ${last}`, phone: `+971 5${[0, 4, 5, 6][(h >>> 4) % 4]} ${100 + ((h >>> 6) % 900)} ${1000 + ((h >>> 10) % 9000)}` },
      plan,
      startDate,
      status,
      payment: PAY_CYCLE[h % PAY_CYCLE.length],
      amountPaid: p.price,
      createdAt: `${startDate}T08:00:00.000Z`,
      frozenUntil: status === "frozen" ? addDays(seedBase(), 5 + (h % 18)) : undefined,
      freezeDaysUsed: status === "frozen" ? 14 : 0,
      cancelledAt: status === "cancelled" ? `${addDays(seedBase(), -(h % 20))}T10:00:00.000Z` : undefined,
    });
  }

  const trials: TrialPass[] = [];
  const offsets = [-4, -3, -3, -2, -1, -1, 0, 0, 1, 2, 3, 5];
  const slots: TrialSlotId[] = ["morning", "evening", "afternoon", "midday"];
  offsets.forEach((off, i) => {
    const h = hash(`trial-${i}`);
    const date = addDays(seedBase(), off);
    const status: TrialStatus = off >= 0 ? "booked" : i % 4 === 0 ? "no-show" : i % 4 === 1 ? "joined" : "attended";
    trials.push({
      id: `tp-seed-${i + 1}`,
      code: `IG-T-${4000 + i * 37}`,
      date,
      slot: slots[h % slots.length],
      name: `${FIRST[(h >>> 3) % FIRST.length]} ${LAST[(h >>> 7) % LAST.length]}`,
      phone: `+971 5${[0, 4, 5, 6][h % 4]} ${100 + (h % 900)} ${1000 + ((h >>> 8) % 9000)}`,
      email: `guest${i + 1}@example.com`,
      status,
      createdAt: `${addDays(date, -2)}T09:00:00.000Z`,
    });
  });
  return { members, trials };
}

// ---------------- store ----------------
const store = createPersistentStore<MembershipState>(
  "insta-gym-demo-membership",
  seedState,
  (v): v is MembershipState => !!v && typeof v === "object" && Array.isArray((v as MembershipState).members) && Array.isArray((v as MembershipState).trials),
);

export const useMembershipState = (): MembershipState => usePersistentStore(store);

/** Today's Gulf day key; "" until the browser clock is read (first paint matches the server). */
export function useToday(): string {
  const now = useNow();
  return useMemo(() => (now ? dayKeyOf(now) : ""), [now]);
}

const norm = (s: string) => s.trim().toLowerCase();
const lastNine = (s: string) => s.replace(/[^\d]/g, "").slice(-9);

/** The most recent membership that belongs to the signed-in customer (matched by account or e-mail). */
export function useMyMembership(user: { id: string; email: string } | null): Membership | null {
  const { members } = useMembershipState();
  return useMemo(() => {
    if (!user) return null;
    const mine = members.filter((m) => m.userId === user.id || norm(m.email) === norm(user.email));
    if (!mine.length) return null;
    return [...mine].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).find((m) => m.status !== "cancelled") ?? null;
  }, [members, user]);
}

// ---------------- actions ----------------
export interface JoinInput {
  userId?: string;
  name: string;
  email: string;
  phone: string;
  emirate: string;
  area: string;
  dateOfBirth: string;
  emergency: { name: string; phone: string };
  plan: PlanId;
  startDate: string;
  payment: PayMethod;
}

export function joinMembership(input: JoinInput): Membership {
  const state = store.get();
  const maxNo = state.members.reduce((mx, m) => Math.max(mx, Number(m.memberNo.replace("IG-M-", "")) || 0), 20000);
  const plan = getPlan(input.plan);
  const m: Membership = {
    ...input,
    email: input.email.trim(),
    id: `m-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    memberNo: `IG-M-${maxNo + 1}`,
    status: "active",
    amountPaid: plan.price,
    createdAt: new Date().toISOString(),
    freezeDaysUsed: 0,
  };
  store.update((s) => ({
    members: [m, ...s.members],
    // a booked free pass for the same person counts as converted
    trials: s.trials.map((t) =>
      (t.status === "booked" || t.status === "attended") && (lastNine(t.phone) === lastNine(m.phone) || norm(t.email) === norm(m.email)) ? { ...t, status: "joined" as const } : t,
    ),
  }));
  return m;
}

export interface TrialInput {
  userId?: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  slot: TrialSlotId;
}
export type TrialResult = { ok: true; pass: TrialPass } | { ok: false; reason: "duplicate" };

export function bookTrial(input: TrialInput): TrialResult {
  const s = store.get();
  const today = todayKey();
  if (s.trials.some((t) => t.status === "booked" && t.date >= today && lastNine(t.phone) === lastNine(input.phone))) return { ok: false, reason: "duplicate" };
  const maxCode = s.trials.reduce((mx, t) => Math.max(mx, Number(t.code.replace("IG-T-", "")) || 0), 4000);
  const pass: TrialPass = {
    ...input,
    email: input.email.trim(),
    id: `tp-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    code: `IG-T-${maxCode + 1}`,
    status: "booked",
    createdAt: new Date().toISOString(),
  };
  store.update((st) => ({ ...st, trials: [pass, ...st.trials] }));
  return { ok: true, pass };
}

export function freezeMembership(id: string, days: number) {
  store.update((s) => ({
    ...s,
    members: s.members.map((m) => (m.id === id && m.status === "active" ? { ...m, status: "frozen" as const, frozenUntil: addDays(todayKey(), days), freezeDaysUsed: m.freezeDaysUsed + days } : m)),
  }));
}

export function unfreezeMembership(id: string) {
  store.update((s) => ({
    ...s,
    members: s.members.map((m) => {
      if (m.id !== id || m.status !== "frozen") return m;
      // give back the frozen days that were not used
      const left = m.frozenUntil ? Math.max(0, daysBetween(todayKey(), m.frozenUntil)) : 0;
      return { ...m, status: "active" as const, frozenUntil: undefined, freezeDaysUsed: Math.max(0, m.freezeDaysUsed - left) };
    }),
  }));
}

export function cancelMembership(id: string) {
  store.update((s) => ({
    ...s,
    members: s.members.map((m) => (m.id === id && m.status !== "cancelled" ? { ...m, status: "cancelled" as const, frozenUntil: undefined, cancelledAt: new Date().toISOString() } : m)),
  }));
}

export function setTrialStatus(id: string, status: TrialStatus) {
  store.update((s) => ({ ...s, trials: s.trials.map((t) => (t.id === id ? { ...t, status } : t)) }));
}

/** Days of freeze allowance a member still has on their plan. */
export const freezeLeft = (m: Membership) => Math.max(0, getPlan(m.plan).freezeDays - m.freezeDaysUsed);

// ---------------- calendar file ----------------
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const icsStamp = (day: string, hhmm: string) => `${day.replaceAll("-", "")}T${hhmm.replace(":", "")}00`;

export function buildTrialIcs(t: Pick<TrialPass, "id" | "code" | "date" | "slot">): string {
  const slot = slotOf(t.slot);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Insta Gym//Day pass//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${t.id}@instagym.demo`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART;TZID=Asia/Dubai:${icsStamp(t.date, slot.from)}`,
    `DTEND;TZID=Asia/Dubai:${icsStamp(t.date, slot.to)}`,
    `SUMMARY:${icsText("Free day pass at Insta Gym")}`,
    `DESCRIPTION:${icsText(`Show pass ${t.code} at reception. Bring a towel, water and training shoes.`)}`,
    `LOCATION:${icsText(GYM_ADDRESS)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT60M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Your free day pass starts in an hour",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadTrialIcs(t: TrialPass) {
  const url = URL.createObjectURL(new Blob([buildTrialIcs(t)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `insta-gym-day-pass-${t.code}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
