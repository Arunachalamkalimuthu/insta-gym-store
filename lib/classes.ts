"use client";

// Live classes: data model, deterministic schedule seed, browser-persisted stores and actions.
// All times are Gulf Standard Time (UTC+4, no daylight saving). Everything lives in localStorage.
import { useSyncExternalStore } from "react";
import { createPersistentStore, usePersistentStore } from "./store";

export type ClassFormat = "live" | "gym";
export type Level = "All levels" | "Beginner" | "Intermediate" | "Advanced";
export type PaymentKind = "pass" | "card" | "apple-pay" | "pay-at-gym";

export interface Coach {
  id: string;
  name: string;
  focus: string;
  focusAr: string;
}

export interface ClassType {
  slug: string;
  name: string;
  nameAr: string;
  coachId: string;
  description: string;
  whatToExpect: string[];
  level: Level;
  intensity: 1 | 2 | 3 | 4 | 5;
  durationMin: number;
  equipment: string[];
  image: string;
}

export interface Session {
  id: string;
  classSlug: string;
  startsAt: string; // ISO (UTC)
  format: ClassFormat;
  capacity: number;
  booked: number;
  priceAED: number;
  status: "scheduled" | "cancelled";
}

export interface Booking {
  id: string; // booking reference, e.g. IG-7K2M9Q
  sessionId: string;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  payment: PaymentKind;
  status: "booked" | "cancelled";
  createdAt: string;
  // Snapshot of the session so history survives the schedule rolling forward.
  classSlug: string;
  startsAt: string;
  format: ClassFormat;
  priceAED: number;
}

export interface LivePass {
  since: string;
  expiresAt: string;
}

export const GYM_ADDRESS = "Insta Gym, Al Quoz Industrial Area 3, Dubai";
export const LIVE_PASS_PRICE = 199;
export const LIVE_PRICE = 35;
export const GYM_PRICE = 45;
export const PASS_BASE_MEMBERS = 142;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const GST = 4 * HOUR;

// ---------------- roster ----------------
export const COACHES: Coach[] = [
  { id: "omar-haddad", name: "Omar Haddad", focus: "Strength and conditioning, powerlifting", focusAr: "القوة والتكييف البدني ورفع الأثقال" },
  { id: "sara-al-mansoori", name: "Sara Al Mansoori", focus: "Women's strength, pilates, pre and postnatal", focusAr: "قوة المرأة والبيلاتس ورياضة الحمل وما بعد الولادة" },
  { id: "ravi-menon", name: "Ravi Menon", focus: "Fat loss, nutrition coaching", focusAr: "خسارة الدهون والتغذية" },
  { id: "lena-fischer", name: "Lena Fischer", focus: "HIIT, endurance, cycling", focusAr: "التمارين المكثفة والتحمل وركوب الدراجات" },
];

export const CLASS_TYPES: ClassType[] = [
  {
    slug: "hiit-burn",
    name: "HIIT Burn",
    nameAr: "حرق مكثف HIIT",
    coachId: "lena-fischer",
    description:
      "Forty-five minutes of work and rest intervals that keep your heart rate high and your calorie burn up long after you finish. Every move has a lighter option, so you set the pace.",
    whatToExpect: ["Five-minute warm-up", "Six rounds of 40 seconds on, 20 seconds off", "Finisher circuit", "Guided cool-down and stretch"],
    level: "All levels",
    intensity: 5,
    durationMin: 45,
    equipment: ["Yoga mat", "Water bottle", "Towel", "Optional light dumbbells"],
    image: "/classes/hiit-burn.jpg",
  },
  {
    slug: "strength-lab",
    name: "Strength Lab",
    nameAr: "مختبر القوة",
    coachId: "omar-haddad",
    description:
      "Learn the big lifts with a coach who watches your form. Each session builds on one pattern, such as squat, hinge or press, with clear loading guidance for beginners and lifters alike.",
    whatToExpect: ["Mobility primer", "Main lift with coaching cues", "Accessory work in supersets", "Short conditioning finisher"],
    level: "Intermediate",
    intensity: 4,
    durationMin: 60,
    equipment: ["Dumbbells or kettlebell", "Resistance band", "Sturdy chair or bench", "Yoga mat"],
    image: "/classes/strength-lab.jpg",
  },
  {
    slug: "yoga-flow",
    name: "Yoga Flow",
    nameAr: "تدفق اليوغا",
    coachId: "sara-al-mansoori",
    description:
      "A steady vinyasa flow that links breath to movement. Build strength and flexibility, and finish with a calm floor sequence that helps you wind down.",
    whatToExpect: ["Breathing and centring", "Sun salutations", "Standing and balance sequence", "Long final relaxation"],
    level: "All levels",
    intensity: 2,
    durationMin: 60,
    equipment: ["Yoga mat", "Two yoga blocks or books", "Strap or towel"],
    image: "/classes/yoga-flow.jpg",
  },
  {
    slug: "boxing-conditioning",
    name: "Boxing Conditioning",
    nameAr: "لياقة الملاكمة",
    coachId: "omar-haddad",
    description:
      "Shadow boxing, footwork and bag-style combinations that build stamina and coordination. No contact and no experience needed.",
    whatToExpect: ["Skipping warm-up", "Stance, jab, cross and hook drills", "Three-minute rounds with short rests", "Core finisher"],
    level: "Beginner",
    intensity: 4,
    durationMin: 50,
    equipment: ["Trainers with grip", "Skipping rope (optional)", "Hand wraps (optional)", "Towel"],
    image: "/classes/boxing-conditioning.jpg",
  },
  {
    slug: "indoor-cycling",
    name: "Indoor Cycling",
    nameAr: "ركوب الدراجات الداخلي",
    coachId: "lena-fischer",
    description:
      "Rhythm-led rides with climbs, sprints and recovery spins. Follow along on a spin bike or a home trainer, with effort cues based on how you feel.",
    whatToExpect: ["Easy spin warm-up", "Rolling hills and seated climbs", "Sprint intervals", "Cool-down spin"],
    level: "All levels",
    intensity: 4,
    durationMin: 45,
    equipment: ["Spin bike or bike on a trainer", "Cycling shoes (optional)", "Towel", "Large water bottle"],
    image: "/classes/indoor-cycling.jpg",
  },
  {
    slug: "core-mobility",
    name: "Core and Mobility",
    nameAr: "الجذع والمرونة",
    coachId: "sara-al-mansoori",
    description:
      "A short, focused session for deep core strength, hips and spine. Ideal before work, after a heavy lifting day, or as a gentle way back to training.",
    whatToExpect: ["Gentle joint circles", "Pilates-style core work", "Hip and spine mobility", "Slow stretch finish"],
    level: "Beginner",
    intensity: 2,
    durationMin: 30,
    equipment: ["Yoga mat", "Small towel"],
    image: "/classes/core-mobility.jpg",
  },
];

export const getClass = (slug: string) => CLASS_TYPES.find((c) => c.slug === slug);
export const getCoach = (id: string) => COACHES.find((c) => c.id === id);

// ---------------- time helpers (Gulf time) ----------------
const pad = (n: number) => String(n).padStart(2, "0");
const shifted = (ms: number) => new Date(ms + GST);

/** "2026-11-22" for the Gulf calendar day containing ms. */
export function dayKeyOf(ms: number): string {
  const d = shifted(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
export const sessionDayKey = (iso: string) => dayKeyOf(new Date(iso).getTime());
export const gulfHour = (iso: string) => shifted(new Date(iso).getTime()).getUTCHours();
export type TimeOfDay = "morning" | "afternoon" | "evening";
export const timeOfDay = (iso: string): TimeOfDay => {
  const h = gulfHour(iso);
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
};
function dayStartMs(ms: number): number {
  const d = shifted(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - GST;
}
/** Epoch ms for a Gulf calendar date + "HH:MM". */
export function gulfToMs(dayKey: string, hhmm: string): number {
  const [y, m, d] = dayKey.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  return Date.UTC(y, m - 1, d, h, min) - GST;
}
export function dayKeysFrom(ms: number, count: number): string[] {
  const start = dayStartMs(ms);
  return Array.from({ length: count }, (_, i) => dayKeyOf(start + i * DAY + 12 * HOUR));
}

const tag = (l: string) => (l === "ar" ? "ar-AE-u-nu-latn" : "en-AE");
export const fmtTime = (iso: string, locale = "en") =>
  new Intl.DateTimeFormat(tag(locale), { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dubai" }).format(new Date(iso));
export const fmtDay = (dayKey: string, locale = "en", style: "long" | "short" = "long") =>
  new Intl.DateTimeFormat(tag(locale), style === "long" ? { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" } : { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${dayKey}T12:00:00Z`),
  );
export const fmtWeekday = (dayKey: string, locale = "en") =>
  new Intl.DateTimeFormat(tag(locale), { weekday: "short", timeZone: "UTC" }).format(new Date(`${dayKey}T12:00:00Z`));
export const fmtDayNum = (dayKey: string) => String(Number(dayKey.slice(8)));
export const fmtDateTime = (iso: string, locale = "en") => `${fmtDay(sessionDayKey(iso), locale, "short")}, ${fmtTime(iso, locale)}`;
export const endsAtMs = (s: { startsAt: string }, durationMin: number) => new Date(s.startsAt).getTime() + durationMin * 60_000;

// ---------------- seed ----------------
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Slot = [string, string, ClassFormat];
// Index = Gulf weekday, 0 = Sunday.
const WEEK: Slot[][] = [
  [["07:00", "yoga-flow", "live"], ["12:30", "core-mobility", "live"], ["18:00", "strength-lab", "gym"], ["19:30", "indoor-cycling", "live"]],
  [["06:30", "hiit-burn", "live"], ["12:30", "core-mobility", "live"], ["17:30", "boxing-conditioning", "gym"], ["19:00", "strength-lab", "live"], ["20:15", "yoga-flow", "live"]],
  [["07:00", "indoor-cycling", "live"], ["13:00", "hiit-burn", "gym"], ["18:00", "yoga-flow", "live"], ["19:30", "boxing-conditioning", "live"]],
  [["06:30", "strength-lab", "gym"], ["12:30", "core-mobility", "live"], ["17:30", "hiit-burn", "live"], ["19:00", "indoor-cycling", "gym"], ["20:15", "core-mobility", "live"]],
  [["07:00", "boxing-conditioning", "live"], ["13:00", "yoga-flow", "live"], ["18:00", "hiit-burn", "gym"], ["19:30", "strength-lab", "live"]],
  [["06:30", "yoga-flow", "live"], ["12:30", "indoor-cycling", "live"], ["17:30", "strength-lab", "gym"], ["19:00", "hiit-burn", "live"], ["20:15", "core-mobility", "live"]],
  [["08:00", "hiit-burn", "gym"], ["10:00", "yoga-flow", "live"], ["17:00", "boxing-conditioning", "live"], ["18:30", "indoor-cycling", "live"]],
];

function seedBooked(id: string, capacity: number): number {
  const r = hash(id) % 100;
  if (r < 8) return capacity;
  if (r < 22) return capacity - (1 + (r % 3));
  return Math.floor(capacity * (0.25 + (0.6 * r) / 100));
}

export function buildSessions(nowMs: number, days = 14): Session[] {
  const out: Session[] = [];
  const keys = dayKeysFrom(nowMs, days);
  for (const key of keys) {
    const dow = new Date(`${key}T12:00:00Z`).getUTCDay();
    WEEK[dow].forEach(([hhmm, slug, format], i) => {
      const id = `s-${key.replaceAll("-", "")}-${i + 1}`;
      const capacity = format === "live" ? 40 : 16;
      out.push({
        id,
        classSlug: slug,
        startsAt: new Date(gulfToMs(key, hhmm)).toISOString(),
        format,
        capacity,
        booked: seedBooked(id, capacity),
        priceAED: format === "live" ? LIVE_PRICE : GYM_PRICE,
        status: "scheduled",
      });
    });
  }
  return out;
}

// ---------------- stores ----------------
interface SessionsState {
  day: string;
  sessions: Session[];
}
const sessionsStore = createPersistentStore<SessionsState>(
  "insta-gym-demo-classes",
  () => ({ day: dayKeyOf(Date.now()), sessions: buildSessions(Date.now()) }),
  (v): v is SessionsState =>
    !!v && typeof v === "object" && (v as SessionsState).day === dayKeyOf(Date.now()) && Array.isArray((v as SessionsState).sessions),
);
const bookingsStore = createPersistentStore<Booking[]>("insta-gym-demo-class-bookings", () => [], (v): v is Booking[] => Array.isArray(v));
const passStore = createPersistentStore<Record<string, LivePass>>(
  "insta-gym-demo-class-pass",
  () => ({}),
  (v): v is Record<string, LivePass> => !!v && typeof v === "object" && !Array.isArray(v),
);

export const useSessions = (): Session[] => usePersistentStore(sessionsStore).sessions;
export const useBookings = (): Booking[] => usePersistentStore(bookingsStore);
export const useLivePasses = (): Record<string, LivePass> => usePersistentStore(passStore);

// Minute-resolution clock. Server snapshot is 0 ("unknown") so first paint matches the server.
const tickSubs = new Set<() => void>();
let tickTimer: ReturnType<typeof setInterval> | undefined;
const readTick = () => Math.floor(Date.now() / 30_000) * 30_000;
function subscribeTick(cb: () => void) {
  tickSubs.add(cb);
  if (!tickTimer) tickTimer = setInterval(() => tickSubs.forEach((f) => f()), 30_000);
  return () => {
    tickSubs.delete(cb);
    if (!tickSubs.size && tickTimer) {
      clearInterval(tickTimer);
      tickTimer = undefined;
    }
  };
}
/** Current time in ms (rounded to 30s), or 0 before hydration. */
export function useNow(): number {
  return useSyncExternalStore(subscribeTick, readTick, () => 0);
}

export const passKey = (userId?: string | null) => userId ?? "guest";
export function passActive(passes: Record<string, LivePass>, userId: string | null | undefined, now: number): LivePass | null {
  const p = passes[passKey(userId)];
  return p && new Date(p.expiresAt).getTime() > now ? p : null;
}

// ---------------- derived helpers ----------------
export const spotsLeft = (s: Session) => Math.max(0, s.capacity - s.booked);
export const isFull = (s: Session) => spotsLeft(s) === 0;
export const hasEnded = (s: Session, now: number) => {
  const c = getClass(s.classSlug);
  return now > 0 && endsAtMs(s, c?.durationMin ?? 45) < now;
};
export const hasStarted = (s: Session, now: number) => now > 0 && new Date(s.startsAt).getTime() <= now;

export function bookingIsUpcoming(b: Booking, now: number): boolean {
  const c = getClass(b.classSlug);
  return endsAtMs(b, c?.durationMin ?? 45) >= now;
}

// ---------------- actions ----------------
const newRef = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "IG-";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
};

export interface BookInput {
  sessionId: string;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  payment: PaymentKind;
}
export type BookResult = { ok: true; booking: Booking } | { ok: false; reason: "missing" | "cancelled" | "full" | "duplicate" | "no-pass" | "not-gym" };

export function bookSession(input: BookInput): BookResult {
  const state = sessionsStore.get();
  const s = state.sessions.find((x) => x.id === input.sessionId);
  if (!s) return { ok: false, reason: "missing" };
  if (s.status === "cancelled") return { ok: false, reason: "cancelled" };
  if (isFull(s)) return { ok: false, reason: "full" };
  if (input.payment === "pass" && (s.format !== "live" || !passActive(passStore.get(), input.userId, Date.now()))) return { ok: false, reason: "no-pass" };
  if (input.payment === "pay-at-gym" && s.format !== "gym") return { ok: false, reason: "not-gym" };
  const digits = input.phone.replace(/\D/g, "").slice(-9);
  const dup = bookingsStore
    .get()
    .some((b) => b.sessionId === s.id && b.status === "booked" && (input.userId ? b.userId === input.userId : b.phone.replace(/\D/g, "").slice(-9) === digits));
  if (dup) return { ok: false, reason: "duplicate" };
  const booking: Booking = {
    id: newRef(),
    sessionId: s.id,
    userId: input.userId,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    payment: input.payment,
    status: "booked",
    createdAt: new Date().toISOString(),
    classSlug: s.classSlug,
    startsAt: s.startsAt,
    format: s.format,
    priceAED: s.priceAED,
  };
  bookingsStore.update((l) => [booking, ...l]);
  sessionsStore.update((st) => ({ ...st, sessions: st.sessions.map((x) => (x.id === s.id ? { ...x, booked: x.booked + 1 } : x)) }));
  return { ok: true, booking };
}

export function cancelBooking(id: string) {
  const b = bookingsStore.get().find((x) => x.id === id);
  if (!b || b.status === "cancelled") return;
  bookingsStore.update((l) => l.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)));
  sessionsStore.update((st) => ({ ...st, sessions: st.sessions.map((x) => (x.id === b.sessionId ? { ...x, booked: Math.max(0, x.booked - 1) } : x)) }));
}

export function buyLivePass(userId?: string | null): LivePass {
  const now = Date.now();
  const current = passActive(passStore.get(), userId, now);
  const base = current ? new Date(current.expiresAt).getTime() : now;
  const pass: LivePass = { since: current?.since ?? new Date(now).toISOString(), expiresAt: new Date(base + 30 * DAY).toISOString() };
  passStore.update((p) => ({ ...p, [passKey(userId)]: pass }));
  return pass;
}

export interface NewSessionInput {
  classSlug: string;
  dayKey: string;
  time: string;
  format: ClassFormat;
  capacity: number;
  priceAED: number;
}
export function adminAddSession(input: NewSessionInput): Session {
  const session: Session = {
    id: `s-x${Date.now().toString(36)}`,
    classSlug: input.classSlug,
    startsAt: new Date(gulfToMs(input.dayKey, input.time)).toISOString(),
    format: input.format,
    capacity: input.capacity,
    booked: 0,
    priceAED: input.priceAED,
    status: "scheduled",
  };
  sessionsStore.update((st) => ({ ...st, sessions: [...st.sessions, session].sort((a, b) => a.startsAt.localeCompare(b.startsAt)) }));
  return session;
}

export function adminCancelSession(id: string) {
  sessionsStore.update((st) => ({ ...st, sessions: st.sessions.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)) }));
  bookingsStore.update((l) => l.map((b) => (b.sessionId === id && b.status === "booked" ? { ...b, status: "cancelled" } : b)));
}

// ---------------- seed attendees (admin view) ----------------
const FIRST = ["Aisha", "Khalid", "Noor", "Yusuf", "Priya", "Marco", "Hessa", "Tariq", "Fatima", "Daniel", "Mariam", "Rashid", "Anya", "Saeed", "Layla", "Omar"];
const LAST = ["Al Falasi", "Rahman", "Nair", "Haddad", "Petrov", "Khan", "Al Suwaidi", "Romano", "Hassan", "Joseph", "Siddiqui", "Bakr"];
const PAY: PaymentKind[] = ["card", "apple-pay", "pass", "card", "pay-at-gym"];

/** Deterministic named attendees for the seeded part of a session's bookings. */
export function seedAttendees(s: Session, realCount: number): Pick<Booking, "id" | "name" | "phone" | "payment">[] {
  const n = Math.max(0, s.booked - realCount);
  return Array.from({ length: n }, (_, i) => {
    const h = hash(`${s.id}-${i}`);
    let payment = PAY[h % PAY.length];
    if (s.format === "live" && payment === "pay-at-gym") payment = "card";
    if (s.format === "gym" && payment === "pass") payment = "apple-pay";
    return {
      id: `SEED-${s.id}-${i}`,
      name: `${FIRST[h % FIRST.length]} ${LAST[(h >>> 4) % LAST.length]}`,
      phone: `+971 5${[0, 4, 5, 6][h % 4]} ${String(100 + (h % 900))} ${String(1000 + ((h >>> 8) % 9000))}`,
      payment,
    };
  });
}

// ---------------- calendar file ----------------
const icsDate = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function buildIcs(b: Pick<Booking, "id" | "sessionId" | "classSlug" | "startsAt" | "format">): string {
  const c = getClass(b.classSlug);
  const coach = c ? getCoach(c.coachId) : undefined;
  const start = new Date(b.startsAt).getTime();
  const end = start + (c?.durationMin ?? 45) * 60_000;
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const where = b.format === "gym" ? GYM_ADDRESS : `Live online: ${origin}/classes/live/${b.sessionId}`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Insta Gym//Classes//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@instagym.demo`,
    `DTSTAMP:${icsDate(Date.now())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText(`${c?.name ?? "Class"} at Insta Gym`)}`,
    `DESCRIPTION:${icsText(`${b.format === "live" ? "Live online class" : "In-person class"} with ${coach?.name ?? "your coach"}. Booking ${b.id}.`)}`,
    `LOCATION:${icsText(where)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Class starts in 30 minutes",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(b: Booking) {
  const text = buildIcs(b);
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `insta-gym-${b.classSlug}-${b.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
