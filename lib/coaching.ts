"use client";

// Online coaching: trainers, packages, bookings and slot generation for the demo.
// Everything lives in the browser. Seed bookings are generated from today's date (Gulf time),
// so the next 14 days always have some taken slots and the admin always has recent history.
import { useMemo, useSyncExternalStore } from "react";
import { createPersistentStore, useHydrated, usePersistentStore } from "./store";

// ---------------- types ----------------
export type SpecialtyId =
  | "strength"
  | "powerlifting"
  | "womens"
  | "pilates"
  | "prenatal"
  | "fatloss"
  | "nutrition"
  | "diabetes"
  | "hiit"
  | "endurance"
  | "cycling";
export type LanguageId = "en" | "ar" | "hi" | "ml" | "de";
export type PackageId = "single" | "pack4" | "monthly";
export type CoachingPayment = "card" | "apple-pay" | "tabby";
export type BookingStatus = "upcoming" | "completed" | "cancelled";

export interface TrainerReview {
  id: string;
  name: string;
  rating: number;
  date: string; // YYYY-MM-DD
  text: string;
}

export interface Trainer {
  id: string;
  name: string;
  title: string;
  specialties: SpecialtyId[];
  languages: LanguageId[];
  yearsExp: number;
  rating: number;
  reviewCount: number;
  reviews: TrainerReview[];
  pricePerSession: number;
  bio: string;
  certifications: string[];
  image: string;
  /** Weekday (0 = Sunday) to session start times in Gulf Standard Time, "HH:MM". */
  availability: Record<number, string[]>;
}

export interface CoachingPackage {
  id: PackageId;
  sessions: number;
  durationMin: number;
  basePrice: number;
  popular?: boolean;
}

export interface Booking {
  id: string;
  trainerId: string;
  packageId: PackageId;
  startsAt: string; // ISO with +04:00
  durationMin: number;
  price: number;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  goal: string;
  notes: string;
  payment: CoachingPayment;
  status: BookingStatus;
  createdAt: string;
}

export interface Slot {
  startsAt: string;
  time: string; // HH:MM GST
  taken: boolean;
}
export interface DaySlots {
  dayKey: string;
  slots: Slot[];
}

// ---------------- packages ----------------
export const PACKAGES: CoachingPackage[] = [
  { id: "single", sessions: 1, durationMin: 45, basePrice: 199 },
  { id: "pack4", sessions: 4, durationMin: 45, basePrice: 699, popular: true },
  { id: "monthly", sessions: 4, durationMin: 45, basePrice: 999 },
];
export const BASE_SESSION_PRICE = 199;
export const SESSION_MIN = 45;

export function packageById(id: string): CoachingPackage {
  return PACKAGES.find((p) => p.id === id) ?? PACKAGES[0];
}

/** Package price for a trainer: the list price, scaled if the owner changed the trainer's session price. */
export function packagePrice(pkg: CoachingPackage, trainer: Pick<Trainer, "pricePerSession">): number {
  return Math.round((pkg.basePrice * trainer.pricePerSession) / BASE_SESSION_PRICE);
}

// ---------------- time (Gulf Standard Time, UTC+4, no daylight saving) ----------------
const GST_MS = 4 * 3600e3;
export const gstDayKey = (ms: number) => new Date(ms + GST_MS).toISOString().slice(0, 10);
export function addDays(key: string, n: number): string {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const weekdayOf = (key: string) => new Date(`${key}T00:00:00Z`).getUTCDay();
export const slotIso = (key: string, hhmm: string) => `${key}T${hhmm}:00+04:00`;
/** Day and time parts of a booking in GST. */
export function gstParts(iso: string): { dayKey: string; time: string } {
  const ms = new Date(iso).getTime() + GST_MS;
  const s = new Date(ms).toISOString();
  return { dayKey: s.slice(0, 10), time: s.slice(11, 16) };
}

const intlLocale = (l: string) => (l === "ar" ? "ar-AE-u-nu-latn" : "en-GB");
export function fmtTime(iso: string, locale = "en"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dubai" }).format(new Date(iso));
}
export function fmtDay(iso: string, locale = "en", style: "long" | "short" | "weekday" | "day" | "month" = "long"): string {
  const opts: Intl.DateTimeFormatOptions =
    style === "long"
      ? { weekday: "long", day: "numeric", month: "long" }
      : style === "short"
        ? { weekday: "short", day: "numeric", month: "short" }
        : style === "weekday"
          ? { weekday: "short" }
          : style === "day"
            ? { day: "numeric" }
            : { month: "short" };
  return new Intl.DateTimeFormat(intlLocale(locale), { ...opts, timeZone: "Asia/Dubai" }).format(new Date(iso));
}
export function fmtDateKey(key: string, locale = "en", style: "long" | "short" = "long"): string {
  return fmtDay(slotIso(key, "12:00"), locale, style);
}
export function fmtDateTime(iso: string, locale = "en"): string {
  return `${fmtDay(iso, locale, "short")}, ${fmtTime(iso, locale)}`;
}

// ---------------- trainers ----------------
const tpl = (days: number[], hours: string[]): Record<number, string[]> =>
  Object.fromEntries(days.map((d) => [d, hours])) as Record<number, string[]>;

export const TRAINERS: Trainer[] = [
  {
    id: "omar-haddad",
    name: "Omar Haddad",
    title: "Strength & conditioning coach",
    specialties: ["strength", "powerlifting"],
    languages: ["ar", "en"],
    yearsExp: 9,
    rating: 4.9,
    reviewCount: 142,
    pricePerSession: 199,
    image: "/trainers/omar-haddad.jpg",
    bio: "Omar coached competitive powerlifters in Amman before moving to Dubai, and now helps people build strength they can feel in daily life. He teaches the squat, bench and deadlift with a calm, technical eye, and writes programmes around your equipment, whether that is a full gym or a pair of adjustable dumbbells at home. Expect clear cues, video form checks and a plan that gets heavier only when your technique is ready.",
    certifications: ["NASM-CPT", "USA Powerlifting Coach L1", "REPs UAE registered"],
    availability: {
      ...tpl([0, 1, 2, 3, 4], ["06:00", "07:00", "08:00", "17:00", "18:00", "19:00", "20:00"]),
      6: ["07:00", "08:00", "09:00", "10:00"],
    },
    reviews: [
      { id: "r1", name: "Khalid A.", rating: 5, date: "2026-10-28", text: "My squat form was the problem for two years. Omar fixed it in three sessions by watching my camera angle and giving one cue at a time." },
      { id: "r2", name: "Priya N.", rating: 5, date: "2026-10-11", text: "I train in a small home gym and he built a programme around my dumbbells. Hit my first bodyweight deadlift last month." },
      { id: "r3", name: "Dan R.", rating: 5, date: "2026-09-30", text: "Patient, precise and never rushes. The weekly video review is worth it on its own." },
      { id: "r4", name: "Fahad M.", rating: 4, date: "2026-09-14", text: "Great coaching. I would like a few more evening slots, but the ones he has fill up for a reason." },
    ],
  },
  {
    id: "sara-al-mansoori",
    name: "Sara Al Mansoori",
    title: "Women's strength & pilates coach",
    specialties: ["womens", "pilates", "prenatal"],
    languages: ["ar", "en"],
    yearsExp: 7,
    rating: 4.9,
    reviewCount: 118,
    pricePerSession: 199,
    image: "/trainers/sara-al-mansoori.jpg",
    bio: "Sara specialises in strength training and mat pilates for women, including pre and postnatal clients. Her sessions are private and relaxed: you choose the room, she brings the structure. She is especially good at rebuilding core and pelvic floor strength after pregnancy and at helping first-time lifters feel confident with weights.",
    certifications: ["NASM-CPT", "Pre/Postnatal Fitness Specialist", "Mat Pilates Instructor (Balanced Body)", "REPs UAE registered"],
    availability: {
      ...tpl([1, 2, 3, 4, 6], ["09:00", "10:00", "11:00", "16:00", "17:00", "18:00"]),
      0: ["10:00", "11:00", "16:00"],
    },
    reviews: [
      { id: "r1", name: "Mariam S.", rating: 5, date: "2026-11-02", text: "Twelve weeks postpartum and I finally feel strong again. Sara adjusts every session to how I slept and how I feel." },
      { id: "r2", name: "Noura K.", rating: 5, date: "2026-10-19", text: "Doing this from my living room means I actually show up. Great pilates sessions, no judgement." },
      { id: "r3", name: "Elena V.", rating: 5, date: "2026-10-03", text: "Clear, kind and organised. I went from never lifting to a goblet squat I am proud of." },
      { id: "r4", name: "Hessa T.", rating: 5, date: "2026-09-20", text: "She explained the why behind each exercise. My back pain has eased a lot." },
      { id: "r5", name: "Aisha B.", rating: 4, date: "2026-09-02", text: "Lovely coach. Sessions run exactly on time, which I appreciate with a toddler." },
    ],
  },
  {
    id: "ravi-menon",
    name: "Ravi Menon",
    title: "Fat loss & nutrition coach",
    specialties: ["fatloss", "nutrition", "diabetes"],
    languages: ["en", "hi", "ml"],
    yearsExp: 11,
    rating: 4.8,
    reviewCount: 203,
    pricePerSession: 199,
    image: "/trainers/ravi-menon.jpg",
    bio: "Ravi has spent 11 years helping busy professionals lose fat without crash diets. He pairs simple training blocks with practical nutrition coaching built around Indian, Arab and Western home cooking, and he has a special interest in diabetes-friendly training. Clients leave sessions with one or two clear actions for the week, not a 30-page plan.",
    certifications: ["Precision Nutrition L1", "ACE Certified Personal Trainer", "Diabetes Exercise Specialist (ACSM)", "REPs UAE registered"],
    availability: {
      ...tpl([0, 1, 2, 3, 4, 5], ["07:00", "08:00", "13:00", "19:00", "20:00", "21:00"]),
    },
    reviews: [
      { id: "r1", name: "Suresh P.", rating: 5, date: "2026-11-05", text: "Lost 11 kg in five months and my HbA1c came down. Ravi never made me give up rice, he just fixed the portions." },
      { id: "r2", name: "Anita J.", rating: 5, date: "2026-10-22", text: "Sessions in Malayalam made it easy to ask silly questions. Very practical meal advice." },
      { id: "r3", name: "Tom H.", rating: 5, date: "2026-10-08", text: "No shouting, no gimmicks. A realistic plan for a guy who travels every other week." },
      { id: "r4", name: "Rania D.", rating: 4, date: "2026-09-25", text: "Good accountability. The Friday check-in message keeps me honest." },
    ],
  },
  {
    id: "lena-fischer",
    name: "Lena Fischer",
    title: "HIIT, endurance & triathlon coach",
    specialties: ["hiit", "endurance", "cycling"],
    languages: ["en", "de"],
    yearsExp: 6,
    rating: 4.9,
    reviewCount: 97,
    pricePerSession: 199,
    image: "/trainers/lena-fischer.jpg",
    bio: "Lena is a former age-group triathlete who now coaches runners, cyclists and anyone who wants a fitter engine. Her sessions mix interval work with mobility and clear pacing targets, and she builds Gulf-aware plans that move the hard efforts to early mornings in summer. Training for a 10K, a gran fondo or an Ironman 70.3? She will get you to the start line healthy.",
    certifications: ["NASM-CPT", "USA Triathlon Coach L1", "RRCA Running Coach", "REPs UAE registered"],
    availability: {
      ...tpl([0, 1, 2, 4, 5, 6], ["06:00", "07:00", "17:00", "18:00", "19:00"]),
    },
    reviews: [
      { id: "r1", name: "Jonas W.", rating: 5, date: "2026-10-30", text: "Took 6 minutes off my half marathon. Lena's heat-adjusted pacing plan was the difference." },
      { id: "r2", name: "Maya L.", rating: 5, date: "2026-10-15", text: "Tough but fun. Each session ends with exactly what to do before the next one." },
      { id: "r3", name: "Carlos G.", rating: 5, date: "2026-09-27", text: "Great for cyclists who ignore strength work, like me. My climbing is noticeably better." },
    ],
  },
];

export const SPECIALTY_ORDER: SpecialtyId[] = ["strength", "powerlifting", "womens", "pilates", "prenatal", "fatloss", "nutrition", "diabetes", "hiit", "endurance", "cycling"];
export const LANGUAGE_ORDER: LanguageId[] = ["en", "ar", "hi", "ml", "de"];

// ---------------- store ----------------
type Override = { status?: BookingStatus; startsAt?: string };
interface CoachingState {
  version: 1;
  bookings: Booking[]; // made in this browser
  overrides: Record<string, Override>; // status / time changes (applies to seed and own bookings)
  prices: Record<string, number>; // trainer id to session price edited by the owner
}

const initial = (): CoachingState => ({ version: 1, bookings: [], overrides: {}, prices: {} });
const isState = (v: unknown): v is CoachingState =>
  !!v && typeof v === "object" && (v as CoachingState).version === 1 && Array.isArray((v as CoachingState).bookings);
const store = createPersistentStore<CoachingState>("insta-gym-demo-coaching", initial, isState);

// ---------------- deterministic seed ----------------
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}

const SEED_NAMES = [
  "Ahmed Al Nuaimi", "Fatima Khan", "John Mathew", "Layan Saleh", "Rohan Gupta", "Emma Collins", "Yousef Darwish", "Meera Nair",
  "Tariq Hussain", "Olga Petrova", "Hamad Al Suwaidi", "Nadia Farouk", "Arjun Pillai", "Sophie Martin", "Zayed Al Ketbi", "Shreya Iyer",
  "Mohammed Rafiq", "Clara Weber", "Salma Youssef", "Vikram Shah", "Lina Haddad", "Daniel Brooks", "Reem Al Falasi", "Joseph Thomas",
];
const SEED_GOALS = ["Lose weight", "Build muscle", "Get stronger", "Improve fitness", "Train for a 10K", "Recover after injury", "Move more at home"];
const PAYMENTS: CoachingPayment[] = ["card", "apple-pay", "tabby"];

function seedFor(trainer: Trainer, dayKey: string, hhmm: string, nowMs: number): Booking | null {
  const h = hash(`${trainer.id}|${dayKey}|${hhmm}`);
  const startsAt = slotIso(dayKey, hhmm);
  const startMs = new Date(startsAt).getTime();
  const past = startMs < nowMs;
  if (h % 100 >= (past ? 45 : 30)) return null;
  const name = SEED_NAMES[(h >>> 3) % SEED_NAMES.length];
  const pk = h % 20 < 12 ? "single" : h % 20 < 17 ? "pack4" : "monthly";
  const pkg = packageById(pk);
  const status: BookingStatus = past ? (h % 11 === 0 ? "cancelled" : "completed") : "upcoming";
  return {
    id: `seed-${trainer.id}-${dayKey.replaceAll("-", "")}-${hhmm.replace(":", "")}`,
    trainerId: trainer.id,
    packageId: pkg.id,
    startsAt,
    durationMin: SESSION_MIN,
    price: pkg.basePrice,
    name,
    phone: `+971 5${[0, 2, 4, 5, 6][h % 5]} ${String(100 + (h % 900))} ${String(1000 + ((h * 7) % 9000))}`,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    goal: SEED_GOALS[(h >>> 5) % SEED_GOALS.length],
    notes: "",
    payment: PAYMENTS[(h >>> 2) % 3],
    status,
    createdAt: new Date(startMs - (2 + (h % 6)) * 86400e3).toISOString(),
  };
}

function firstOpenSlot(trainer: Trainer, fromDay: string, taken: Set<string>): string {
  for (let i = 0; i < 14; i++) {
    const day = addDays(fromDay, i);
    const hh = trainer.availability[weekdayOf(day)]?.find((x) => !taken.has(`${trainer.id}|${slotIso(day, x)}`));
    if (hh) return slotIso(day, hh);
  }
  return slotIso(fromDay, "10:00");
}

/** Demo customer (Layla) always has one session coming up and one finished. */
function demoUserBookings(todayKey: string, taken: Set<string>): Booking[] {
  const sara = TRAINERS[1];
  const omar = TRAINERS[0];
  const up = firstOpenSlot(sara, addDays(todayKey, 3), taken);
  const past = firstOpenSlot(omar, addDays(todayKey, -9), new Set());
  const base = { durationMin: SESSION_MIN, userId: "u-demo", name: "Layla Hassan", phone: "+971 50 123 4567", email: "layla@example.com", notes: "", payment: "card" as const };
  return [
    { ...base, id: "seed-layla-upcoming", trainerId: sara.id, packageId: "pack4", price: 699, startsAt: up, goal: "Get stronger", status: "upcoming", createdAt: new Date(new Date(up).getTime() - 4 * 86400e3).toISOString() },
    { ...base, id: "seed-layla-past", trainerId: omar.id, packageId: "single", price: 199, startsAt: past, goal: "Improve fitness", status: "completed", createdAt: new Date(new Date(past).getTime() - 3 * 86400e3).toISOString() },
  ];
}

function buildAll(state: CoachingState, nowMs: number): Booking[] {
  const todayKey = gstDayKey(nowMs);
  const seeds: Booking[] = [];
  for (let d = -21; d <= 14; d++) {
    const day = addDays(todayKey, d);
    const wd = weekdayOf(day);
    for (const t of TRAINERS) for (const hh of t.availability[wd] ?? []) {
      const b = seedFor(t, day, hh, nowMs);
      if (b) seeds.push(b);
    }
  }
  const taken = new Set(seeds.map((b) => `${b.trainerId}|${b.startsAt}`));
  const demo = demoUserBookings(todayKey, taken);
  const demoKeys = new Set(demo.map((b) => `${b.trainerId}|${b.startsAt}`));
  const merged = [...seeds.filter((b) => !demoKeys.has(`${b.trainerId}|${b.startsAt}`)), ...demo, ...state.bookings];
  return merged
    .map((b) => {
      const o = state.overrides[b.id];
      return o ? { ...b, ...(o.status ? { status: o.status } : {}), ...(o.startsAt ? { startsAt: o.startsAt } : {}) } : b;
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

// ---------------- hooks ----------------
const minuteSub = (cb: () => void) => {
  const id = setInterval(cb, 30000);
  return () => clearInterval(id);
};
/** Current time rounded to the minute; 0 on the server and during hydration. */
function useNowMs(): number {
  const minute = useSyncExternalStore(minuteSub, () => Math.floor(Date.now() / 60000), () => 0);
  return minute * 60000;
}

export interface CoachingData {
  ready: boolean;
  nowMs: number;
  todayKey: string;
  trainers: Trainer[];
  bookings: Booking[];
}

const NO_BOOKINGS: Booking[] = [];

export function useCoaching(): CoachingData {
  const state = usePersistentStore(store);
  const hydrated = useHydrated();
  const nowMs = useNowMs();
  return useMemo(() => {
    const trainers = TRAINERS.map((t) => (state.prices[t.id] ? { ...t, pricePerSession: state.prices[t.id] } : t));
    if (!hydrated || !nowMs) return { ready: false, nowMs: 0, todayKey: "", trainers, bookings: NO_BOOKINGS };
    return { ready: true, nowMs, todayKey: gstDayKey(nowMs), trainers, bookings: buildAll(state, nowMs) };
  }, [state, hydrated, nowMs]);
}

export function trainerById(trainers: Trainer[], id: string): Trainer | undefined {
  return trainers.find((t) => t.id === id);
}

export const MIN_NOTICE_MIN = 60;

/** The next 14 days of slots for a trainer, with taken ones marked. Pass ignoreBookingId when rescheduling. */
export function slotsFor(trainer: Trainer, bookings: Booking[], nowMs: number, ignoreBookingId?: string): DaySlots[] {
  const today = gstDayKey(nowMs);
  const taken = new Set(
    bookings.filter((b) => b.trainerId === trainer.id && b.status !== "cancelled" && b.id !== ignoreBookingId).map((b) => new Date(b.startsAt).getTime()),
  );
  const out: DaySlots[] = [];
  for (let i = 0; i < 14; i++) {
    const dayKey = addDays(today, i);
    const slots = (trainer.availability[weekdayOf(dayKey)] ?? [])
      .map((time) => ({ startsAt: slotIso(dayKey, time), time }))
      .filter((s) => new Date(s.startsAt).getTime() >= nowMs + MIN_NOTICE_MIN * 60000)
      .map((s) => ({ ...s, taken: taken.has(new Date(s.startsAt).getTime()) }));
    out.push({ dayKey, slots });
  }
  return out;
}

export function firstDayWithSlots(days: DaySlots[]): string {
  return (days.find((d) => d.slots.some((s) => !s.taken)) ?? days[0]).dayKey;
}

// ---------------- actions ----------------
const current = () => {
  const now = Date.now();
  return { now, all: buildAll(store.get(), now) };
};

export interface BookInput {
  trainerId: string;
  packageId: PackageId;
  startsAt: string;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  goal: string;
  notes: string;
  payment: CoachingPayment;
}

/** Creates a booking. Returns null if the slot was taken in the meantime. */
export function bookSession(input: BookInput): Booking | null {
  const state = store.get();
  const { all } = current();
  const base = TRAINERS.find((t) => t.id === input.trainerId);
  if (!base) return null;
  const trainer = state.prices[base.id] ? { ...base, pricePerSession: state.prices[base.id] } : base;
  const clash = all.some((b) => b.trainerId === trainer.id && b.status !== "cancelled" && new Date(b.startsAt).getTime() === new Date(input.startsAt).getTime());
  if (clash) return null;
  const id = `CS-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(Math.random() * 36).toString(36).toUpperCase()}`;
  const booking: Booking = {
    ...input,
    id,
    durationMin: SESSION_MIN,
    price: packagePrice(packageById(input.packageId), trainer),
    status: "upcoming",
    createdAt: new Date().toISOString(),
  };
  store.update((s) => ({ ...s, bookings: [...s.bookings, booking] }));
  return booking;
}

function setOverride(id: string, patch: Override) {
  store.update((s) => ({ ...s, overrides: { ...s.overrides, [id]: { ...s.overrides[id], ...patch } } }));
}

export const cancelBooking = (id: string) => setOverride(id, { status: "cancelled" });
export const adminSetStatus = (id: string, status: BookingStatus) => setOverride(id, { status });

/** Moves a booking to a new slot. Returns false if that slot is no longer free. */
export function rescheduleBooking(id: string, startsAt: string): boolean {
  const { all } = current();
  const b = all.find((x) => x.id === id);
  if (!b) return false;
  const clash = all.some((x) => x.id !== id && x.trainerId === b.trainerId && x.status !== "cancelled" && new Date(x.startsAt).getTime() === new Date(startsAt).getTime());
  if (clash) return false;
  setOverride(id, { startsAt, status: "upcoming" });
  return true;
}

export function setTrainerPrice(trainerId: string, price: number) {
  store.update((s) => ({ ...s, prices: { ...s.prices, [trainerId]: Math.max(1, Math.round(price)) } }));
}

// ---------------- calendar file ----------------
const icsStamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEscape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Builds an .ics calendar event for a booking (times in UTC, so it lands right in any calendar). */
export function buildIcs(b: Booking, trainerName: string, joinUrl: string): string {
  const start = new Date(b.startsAt).getTime();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Insta Gym//Online coaching//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@instagym.demo`,
    `DTSTAMP:${icsStamp(Date.now())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(start + b.durationMin * 60000)}`,
    `SUMMARY:${icsEscape(`Insta Gym coaching with ${trainerName}`)}`,
    `DESCRIPTION:${icsEscape(`1:1 video coaching session. Booking ${b.id}. Join: ${joinUrl}`)}`,
    `URL:${joinUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Your coaching session starts in 15 minutes",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function downloadIcs(b: Booking, trainerName: string) {
  const url = `${window.location.origin}/coaching/call/${b.id}`;
  const blob = new Blob([buildIcs(b, trainerName, url)], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = `insta-gym-coaching-${b.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
