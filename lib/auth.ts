"use client";

// Demo customer accounts, kept in this browser only. Passwords are stored as SHA-256 hashes
// (still a demo: a real build moves all of this to a server with proper auth).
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
  passwordHash: string;
  createdAt: string; // ISO
  addresses: SavedAddress[];
}

export type PublicUser = Omit<User, "passwordHash">;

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
  const { passwordHash: _omit, ...rest } = u;
  void _omit;
  return rest;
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

export type AuthResult = { ok: true; user: PublicUser } | { ok: false; reason: string };

export async function signUp(input: { name: string; email: string; phone: string; password: string }): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  if (authStore.get().users.some((u) => u.email === email))
    return { ok: false, reason: "An account with this email already exists. Sign in instead." };
  if (input.password.length < 8) return { ok: false, reason: "Use at least 8 characters for your password." };
  const user: User = {
    id: newId("u"),
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
    addresses: [],
  };
  authStore.update((s) => ({ users: [...s.users, user], sessionUserId: user.id }));
  return { ok: true, user: strip(user) };
}

export async function logIn(emailRaw: string, password: string): Promise<AuthResult> {
  const email = emailRaw.trim().toLowerCase();
  const user = authStore.get().users.find((u) => u.email === email);
  const hash = await hashPassword(password);
  if (!user || user.passwordHash !== hash) return { ok: false, reason: "That email and password don't match. Check both and try again." };
  authStore.update((s) => ({ ...s, sessionUserId: user.id }));
  return { ok: true, user: strip(user) };
}

export function logOut() {
  authStore.update((s) => ({ ...s, sessionUserId: null }));
}

export function updateProfile(userId: string, patch: Partial<Pick<User, "name" | "phone">>) {
  authStore.update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)) }));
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
