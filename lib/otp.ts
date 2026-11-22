"use client";

// Demo one-time codes for verifying UAE mobile numbers. The static demo has no backend, so
// codes are made in the browser and "delivered" to an on-screen phone notification instead
// of a real SMS or WhatsApp message.
//
// Real build: requestCode / verifyCode / consumeTicket move to the server and call an SMS or
// WhatsApp provider (e.g. Twilio Verify or Unifonic). The browser then only ever holds the
// challenge id and the ticket, never the code.
import { useSyncExternalStore } from "react";

export type OtpPurpose = "signup" | "login" | "checkout" | "change-phone";
export type OtpChannel = "sms" | "whatsapp";

export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 5 * 60_000;
const RESEND_COOLDOWN_MS = 30_000;
const SEND_WINDOW_MS = 10 * 60_000;
const MAX_SENDS_PER_WINDOW = 5;
const MAX_WRONG_TRIES = 5;
const TICKET_TTL_MS = 10 * 60_000;

/** Turns Arabic-Indic (٠-٩) and Persian (۰-۹) digits into 0-9. */
export function toAsciiDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Numbers are compared by their last 9 digits (the UAE national number, 5XXXXXXXX). */
export const phoneKey = (phone: string) => toAsciiDigits(phone).replace(/\D/g, "").slice(-9);

/** "+971 5X XXX XXXX" from any way of writing a UAE mobile number. */
export function formatUaeMobile(phone: string): string {
  const d = phoneKey(phone);
  return `+971 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}

interface Challenge {
  id: string;
  phone: string; // phoneKey
  purpose: OtpPurpose;
  channel: OtpChannel;
  code: string;
  expiresAt: number;
  wrongTries: number;
}

interface Ticket {
  phone: string; // phoneKey
  purpose: OtpPurpose;
  expiresAt: number;
}

const challenges = new Map<string, Challenge>();
const tickets = new Map<string, Ticket>();
const sends = new Map<string, number[]>(); // phoneKey -> send times

function randomId(prefix: string): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return `${prefix}-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

function newCode(): string {
  // Rejection sampling keeps every code equally likely.
  const buf = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / 1_000_000) * 1_000_000;
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return String(buf[0] % 1_000_000).padStart(CODE_LENGTH, "0");
}

export type RequestResult =
  | { ok: true; challengeId: string; channel: OtpChannel; expiresAt: number; resendAt: number }
  | { ok: false; reason: "cooldown" | "too-many"; retryAt: number };

/**
 * Sends a new code. A new code replaces any earlier one for the same number and purpose.
 * `switchChannel` skips the 30-second wait (switching SMS ↔ WhatsApp) but still counts
 * toward the limit of 5 codes per number in 10 minutes.
 */
export function requestCode(phone: string, purpose: OtpPurpose, channel: OtpChannel, opts: { switchChannel?: boolean } = {}): RequestResult {
  const key = phoneKey(phone);
  const now = Date.now();
  const recent = (sends.get(key) ?? []).filter((t) => now - t < SEND_WINDOW_MS);
  const last = recent[recent.length - 1];
  if (!opts.switchChannel && last !== undefined && now - last < RESEND_COOLDOWN_MS) {
    return { ok: false, reason: "cooldown", retryAt: last + RESEND_COOLDOWN_MS };
  }
  if (recent.length >= MAX_SENDS_PER_WINDOW) return { ok: false, reason: "too-many", retryAt: recent[0] + SEND_WINDOW_MS };
  recent.push(now);
  sends.set(key, recent);

  for (const [id, c] of challenges) {
    if (c.phone === key && c.purpose === purpose) {
      challenges.delete(id);
      removeMessage(id);
    }
  }
  const c: Challenge = { id: randomId("otp"), phone: key, purpose, channel, code: newCode(), expiresAt: now + CODE_TTL_MS, wrongTries: 0 };
  challenges.set(c.id, c);
  deliver({ id: c.id, phone: formatUaeMobile(key), channel, code: c.code, at: now, hidden: false });
  return { ok: true, challengeId: c.id, channel, expiresAt: c.expiresAt, resendAt: now + RESEND_COOLDOWN_MS };
}

/**
 * Starts verification for a number: reuses a code that is still waiting to be entered (for
 * example after the customer closed and reopened the dialog), otherwise sends a new one.
 */
export function startVerification(phone: string, purpose: OtpPurpose, channel: OtpChannel = "sms"): RequestResult {
  const key = phoneKey(phone);
  const now = Date.now();
  for (const c of challenges.values()) {
    if (c.phone === key && c.purpose === purpose && now < c.expiresAt && c.wrongTries < MAX_WRONG_TRIES) {
      showMessage(c.id);
      const last = (sends.get(key) ?? []).at(-1) ?? now;
      return { ok: true, challengeId: c.id, channel: c.channel, expiresAt: c.expiresAt, resendAt: last + RESEND_COOLDOWN_MS };
    }
  }
  return requestCode(phone, purpose, channel);
}

export type VerifyResult = { ok: true; ticket: string } | { ok: false; reason: "wrong" | "expired" | "locked"; attemptsLeft?: number };

/** Checks a code. Success returns a single-use ticket that proves the number was verified. */
export function verifyCode(challengeId: string, input: string): VerifyResult {
  const c = challenges.get(challengeId);
  const now = Date.now();
  if (!c || now > c.expiresAt) return { ok: false, reason: "expired" };
  if (c.wrongTries >= MAX_WRONG_TRIES) return { ok: false, reason: "locked" };
  if (toAsciiDigits(input).replace(/\D/g, "") !== c.code) {
    c.wrongTries += 1;
    const left = MAX_WRONG_TRIES - c.wrongTries;
    return left > 0 ? { ok: false, reason: "wrong", attemptsLeft: left } : { ok: false, reason: "locked" };
  }
  challenges.delete(c.id);
  removeMessage(c.id);
  const ticket = randomId("tkt");
  tickets.set(ticket, { phone: c.phone, purpose: c.purpose, expiresAt: now + TICKET_TTL_MS });
  return { ok: true, ticket };
}

/** True when `ticket` proves `phone` was verified for one of `purposes`. A ticket works once. */
export function consumeTicket(ticket: string | null | undefined, phone: string, purposes: OtpPurpose | OtpPurpose[]): boolean {
  if (!ticket) return false;
  const t = tickets.get(ticket);
  if (!t) return false;
  tickets.delete(ticket);
  const allowed = Array.isArray(purposes) ? purposes : [purposes];
  return allowed.includes(t.purpose) && t.phone === phoneKey(phone) && Date.now() <= t.expiresAt;
}

// ---------------- demo inbox: the simulated phone notification ----------------

export interface DemoMessage {
  id: string; // challenge id
  phone: string;
  channel: OtpChannel;
  code: string;
  at: number;
  hidden: boolean; // dismissed by the customer; can be shown again
}

let inbox: DemoMessage[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function deliver(m: DemoMessage) {
  inbox = [...inbox.filter((x) => phoneKey(x.phone) !== phoneKey(m.phone)), m];
  emit();
}

function removeMessage(id: string) {
  if (!inbox.some((m) => m.id === id)) return;
  inbox = inbox.filter((m) => m.id !== id);
  emit();
}

export function hideMessage(id: string) {
  if (!inbox.some((m) => m.id === id && !m.hidden)) return;
  inbox = inbox.map((m) => (m.id === id ? { ...m, hidden: true } : m));
  emit();
}

export function showMessage(id: string) {
  if (!inbox.some((m) => m.id === id && m.hidden)) return;
  inbox = inbox.map((m) => (m.id === id ? { ...m, hidden: false } : m));
  emit();
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const NONE: DemoMessage[] = [];

/** Simulated messages waiting on the customer's "phone" (newest last). */
export function useDemoInbox(): DemoMessage[] {
  return useSyncExternalStore(subscribe, () => inbox, () => NONE);
}
