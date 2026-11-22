// Order lookup for the tracking page. Pure functions (no React, no aliases) so they can be
// tested on their own.
import type { Order } from "./types";

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits to ASCII, so Arabic keyboards work. */
export function asciiDigits(s: string): string {
  return s.replace(/[٠-٩۰-۹]/g, (d) => {
    const c = d.charCodeAt(0);
    return String(c >= 0x06f0 ? c - 0x06f0 : c - 0x0660);
  });
}

/** "IG-10234", "ig10234", "#IG 10234" and "10234" all become "IG-10234"; "" when there are no digits. */
export function normalizeOrderId(raw: string): string {
  const digits = asciiDigits(raw).replace(/\D/g, "");
  return digits ? `IG-${digits}` : "";
}

/** UAE mobiles compared by their last nine digits (5X XXX XXXX), whatever prefix was typed. */
export function phoneKey(raw: string): string {
  return asciiDigits(raw).replace(/\D/g, "").slice(-9);
}

/** Finds an order by its number and the mobile used at checkout. Both must match fully. */
export function findOrder(orders: readonly Order[], rawId: string, rawPhone: string): Order | undefined {
  const id = normalizeOrderId(rawId);
  const phone = phoneKey(rawPhone);
  if (!id || phone.length !== 9) return undefined;
  return orders.find((o) => o.id === id && phoneKey(o.customer.phone) === phone);
}

export interface Viewer {
  userId?: string | null; // signed-in customer
  placedHere: readonly string[]; // orders placed from this browser
}

/** The customer's own orders open without asking for the mobile again. */
export function isMine(order: Order, viewer: Viewer): boolean {
  return (!!viewer.userId && order.userId === viewer.userId) || viewer.placedHere.includes(order.id);
}

/** The viewer's orders, newest first. */
export function myOrders(orders: readonly Order[], viewer: Viewer): Order[] {
  return orders.filter((o) => isMine(o, viewer)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
