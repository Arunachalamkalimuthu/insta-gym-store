"use client";

// Demo customer accounts, kept in this browser only. Passwords are stored as SHA-256 hashes
// (still a demo: a real build moves all of this to a server with proper auth).
// Mobile numbers are confirmed with one-time codes from ./otp: functions that need a verified
// number take the single-use ticket returned by verifyCode.
import { consumeTicket, formatUaeMobile, phoneKey } from "./otp";
import { createPersistentStore, usePersistentStore } from "./store";
import type { Emirate, GeoPoint } from "./types";

export interface SavedAddress {
  id: string;
  label: "Home" | "Work" | "Other";
  name: string; // recipient
  phone: string; // +971 5X XXX XXXX
  emirate: Emirate;
  area: string;
  street: string;
  building: string; // building / villa name or number
  flat?: string; // flat / apartment / office number
  landmark?: string;
  location?: GeoPoint; // map pin
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string; // stored lower-case
  phone: string;
  phoneVerified?: boolean; // confirmed with a one-time code
  passwordHash: string; // "" for accounts that only sign in with a code sent to their mobile
  createdAt: string; // ISO
  addresses: SavedAddress[];
}

export type PublicUser = Omit<User, "passwordHash"> & { hasPassword: boolean };

interface AuthState {
  users: User[];
  sessionUserId: string | null;
}

/** Demo customer for presentations: sign in with the "Use demo account" button. */
export const DEMO_CUSTOMER = { email: "layla@example.com", password: "demo1234" };

// SHA-256 of "demo1234"
const DEMO_HASH = "0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d";

function seed(): AuthState {
  return {
    sessionUserId: null,
    users: [
      {
        id: "u-demo",
        name: "Layla Hassan",
        email: DEMO_CUSTOMER.email,
        phone: "+971 50 123 4567",
        phoneVerified: true,
        passwordHash: DEMO_HASH,
        createdAt: "2026-06-01T08:00:00.000Z",
        addresses: [
          {
            id: "a-home",
            label: "Home",
            name: "Layla Hassan",
            phone: "+971 50 123 4567",
            emirate: "Dubai",
            area: "Dubai Marina",
            street: "Marina Walk",
            building: "Marina Pinnacle",
            flat: "2104",
            landmark: "Next to Marina Mall",
            location: { lat: 25.0763, lng: 55.1403 },
            isDefault: true,
          },
          {
            id: "a-work",
            label: "Work",
            name: "Layla Hassan",
            phone: "+971 50 123 4567",
            emirate: "Dubai",
            area: "Business Bay",
            street: "Al Abraj Street",
            building: "Bay Square Building 5",
            flat: "Office 310",
            location: { lat: 25.1866, lng: 55.2793 },
            isDefault: false,
          },
        ],
      },
    ],
  };
}

const isAuthState = (v: unknown): v is AuthState =>
  !!v && typeof v === "object" && Array.isArray((v as AuthState).users);

const authStore = createPersistentStore<AuthState>("insta-gym-demo-auth", seed, isAuthState);

// Browsers that saved the demo account before phone verification and map pins existed get
// those fields from the seed, so the demo customer still counts as verified.
if (typeof window !== "undefined") {
  const fresh = seed().users[0];
  const saved = authStore.get().users.find((u) => u.id === fresh.id);
  if (saved && saved.phoneVerified === undefined) {
    authStore.update((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id !== fresh.id
          ? u
          : {
              ...u,
              phoneVerified: u.phone === fresh.phone,
              addresses: u.addresses.map((a) => a.location ? a : { ...a, location: fresh.addresses.find((f) => f.id === a.id)?.location }),
            },
      ),
    }));
  }
}

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const strip = (u: User): PublicUser => {
  const { passwordHash, ...rest } = u;
  return { ...rest, hasPassword: passwordHash !== "" };
};

const newId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** The signed-in customer, or null. Returns null during server render / hydration. */
export function useCurrentUser(): PublicUser | null {
  const s = usePersistentStore(authStore);
  const u = s.sessionUserId ? s.users.find((x) => x.id === s.sessionUserId) : undefined;
  return u ? strip(u) : null;
}

export function getCurrentUser(): PublicUser | null {
  const s = authStore.get();
  const u = s.sessionUserId ? s.users.find((x) => x.id === s.sessionUserId) : undefined;
  return u ? strip(u) : null;
}

/** Why an auth call failed, so the interface can show its own (translated) message. */
export type AuthError =
  | "email-taken"
  | "phone-taken"
  | "no-account"
  | "bad-credentials"
  | "password-short"
  | "no-password"
  | "verification-expired"
  | "signed-out";

export type AuthResult = { ok: true; user: PublicUser } | { ok: false; code: AuthError; reason: string };

const fail = (code: AuthError, reason: string): { ok: false; code: AuthError; reason: string } => ({ ok: false, code, reason });

const MSG = {
  emailTaken: "An account with this email already exists. Sign in instead.",
  phoneTaken: "An account already uses this mobile number. Sign in with it instead.",
  expired: "Your verification code has expired. Send a new code and try again.",
} as const;

const userByEmail = (email: string) => authStore.get().users.find((u) => u.email === email.trim().toLowerCase());
const userByPhone = (phone: string) => {
  const key = phoneKey(phone);
  return key.length === 9 ? authStore.get().users.find((u) => phoneKey(u.phone) === key) : undefined;
};

/** True when a registered account uses this email. */
export const isEmailTaken = (email: string) => !!userByEmail(email);

/** The account that uses this mobile number (compared by its last 9 digits), if any. */
export function findUserByPhone(phone: string): PublicUser | null {
  const u = userByPhone(phone);
  return u ? strip(u) : null;
}

/** Email + password sign-up. `phoneTicket` proves the mobile number was verified (purpose "signup"). */
export async function signUp(input: { name: string; email: string; phone: string; password: string; phoneTicket: string }): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  if (userByEmail(email)) return fail("email-taken", MSG.emailTaken);
  if (userByPhone(input.phone)) return fail("phone-taken", MSG.phoneTaken);
  if (input.password.length < 8) return fail("password-short", "Use at least 8 characters for your password.");
  const passwordHash = await hashPassword(input.password);
  if (!consumeTicket(input.phoneTicket, input.phone, "signup")) return fail("verification-expired", MSG.expired);
  const user: User = {
    id: newId("u"),
    name: input.name.trim(),
    email,
    phone: formatUaeMobile(input.phone),
    phoneVerified: true,
    passwordHash,
    createdAt: new Date().toISOString(),
    addresses: [],
  };
  authStore.update((s) => ({ users: [...s.users, user], sessionUserId: user.id }));
  return { ok: true, user: strip(user) };
}

/**
 * Passwordless sign-up after the customer verified their number on the sign-in page.
 * Accepts the "login" ticket that logInWithPhone left unused because no account had the number.
 */
export function signUpWithPhone(input: { name: string; email: string; phone: string; ticket: string }): AuthResult {
  const email = input.email.trim().toLowerCase();
  if (userByEmail(email)) return fail("email-taken", MSG.emailTaken);
  if (userByPhone(input.phone)) return fail("phone-taken", MSG.phoneTaken);
  if (!consumeTicket(input.ticket, input.phone, ["login", "signup"])) return fail("verification-expired", MSG.expired);
  const user: User = {
    id: newId("u"),
    name: input.name.trim(),
    email,
    phone: formatUaeMobile(input.phone),
    phoneVerified: true,
    passwordHash: "",
    createdAt: new Date().toISOString(),
    addresses: [],
  };
  authStore.update((s) => ({ users: [...s.users, user], sessionUserId: user.id }));
  return { ok: true, user: strip(user) };
}

export async function logIn(emailRaw: string, password: string): Promise<AuthResult> {
  const user = userByEmail(emailRaw);
  if (user && user.passwordHash === "") return fail("no-password", "This account signs in with a mobile number. Use the Mobile number tab.");
  const hash = await hashPassword(password);
  if (!user || user.passwordHash !== hash) return fail("bad-credentials", "That email and password don't match. Check both and try again.");
  authStore.update((s) => ({ ...s, sessionUserId: user.id }));
  return { ok: true, user: strip(user) };
}

/**
 * Signs in with a verified mobile number (ticket purpose "login"). When no account has the
 * number, returns code "no-account" and leaves the ticket unused for signUpWithPhone.
 */
export function logInWithPhone(phone: string, ticket: string): AuthResult {
  const user = userByPhone(phone);
  if (!user) return fail("no-account", "No account uses this mobile number yet.");
  if (!consumeTicket(ticket, phone, "login")) return fail("verification-expired", MSG.expired);
  authStore.update((s) => ({
    ...s,
    sessionUserId: user.id,
    users: s.users.map((u) => (u.id === user.id ? { ...u, phoneVerified: true } : u)),
  }));
  return { ok: true, user: strip({ ...user, phoneVerified: true }) };
}

export function logOut() {
  authStore.update((s) => ({ ...s, sessionUserId: null }));
}

/** Profile details that need no verification. The mobile number changes through changePhone. */
export function updateProfile(userId: string, patch: Partial<Pick<User, "name">>) {
  authStore.update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)) }));
}

/** Sets a new (or re-confirms the current) mobile number after verification (ticket purpose "change-phone"). */
export function changePhone(userId: string, newPhone: string, ticket: string): AuthResult {
  const user = authStore.get().users.find((u) => u.id === userId);
  if (!user) return fail("signed-out", "Sign in again to change your mobile number.");
  const other = userByPhone(newPhone);
  if (other && other.id !== userId) return fail("phone-taken", "Another account already uses this mobile number.");
  if (!consumeTicket(ticket, newPhone, "change-phone")) return fail("verification-expired", MSG.expired);
  const phone = formatUaeMobile(newPhone);
  authStore.update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, phone, phoneVerified: true } : u)) }));
  return { ok: true, user: strip({ ...user, phone, phoneVerified: true }) };
}

/** Marks the account's own number as verified after the customer confirmed it at checkout. */
export function markPhoneVerified(userId: string, ticket: string): boolean {
  const user = authStore.get().users.find((u) => u.id === userId);
  if (!user || !consumeTicket(ticket, user.phone, "checkout")) return false;
  authStore.update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, phoneVerified: true } : u)) }));
  return true;
}

/** Adds or replaces an address. The first address, or one saved with isDefault, becomes the default. */
export function saveAddress(userId: string, address: Omit<SavedAddress, "id"> & { id?: string }): SavedAddress {
  const saved: SavedAddress = { ...address, id: address.id ?? newId("a") };
  authStore.update((s) => ({
    ...s,
    users: s.users.map((u) => {
      if (u.id !== userId) return u;
      const exists = u.addresses.some((a) => a.id === saved.id);
      let list = exists ? u.addresses.map((a) => (a.id === saved.id ? saved : a)) : [...u.addresses, saved];
      const makeDefault = saved.isDefault || list.length === 1;
      if (makeDefault) list = list.map((a) => ({ ...a, isDefault: a.id === saved.id }));
      return { ...u, addresses: list };
    }),
  }));
  return saved;
}

export function deleteAddress(userId: string, addressId: string) {
  authStore.update((s) => ({
    ...s,
    users: s.users.map((u) => {
      if (u.id !== userId) return u;
      const list = u.addresses.filter((a) => a.id !== addressId);
      if (list.length && !list.some((a) => a.isDefault)) list[0] = { ...list[0], isDefault: true };
      return { ...u, addresses: list };
    }),
  }));
}

export function setDefaultAddress(userId: string, addressId: string) {
  authStore.update((s) => ({
    ...s,
    users: s.users.map((u) => (u.id !== userId ? u : { ...u, addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === addressId })) })),
  }));
}

/** For the admin customers page: registered accounts without password hashes. */
export function useRegisteredUsers(): PublicUser[] {
  return usePersistentStore(authStore).users.map(strip);
}

/** Adds a password to an account that so far signed in only with mobile codes. */
export async function setPassword(userId: string, newPassword: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const user = authStore.get().users.find((u) => u.id === userId);
  if (!user) return { ok: false, reason: "Sign in again to add a password." };
  if (user.passwordHash !== "") return { ok: false, reason: "This account already has a password. Change it instead." };
  if (newPassword.length < 8) return { ok: false, reason: "Use at least 8 characters for your new password." };
  const passwordHash = await hashPassword(newPassword);
  authStore.update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, passwordHash } : u)) }));
  return { ok: true };
}

/** Changes the password after checking the current one. */
export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const user = authStore.get().users.find((u) => u.id === userId);
  if (!user) return { ok: false, reason: "Sign in again to change your password." };
  if ((await hashPassword(currentPassword)) !== user.passwordHash) return { ok: false, reason: "Your current password is wrong. Check it and try again." };
  if (newPassword.length < 8) return { ok: false, reason: "Use at least 8 characters for your new password." };
  const passwordHash = await hashPassword(newPassword);
  authStore.update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, passwordHash } : u)) }));
  return { ok: true };
}
