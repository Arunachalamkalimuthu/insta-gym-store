import type { Coupon, OrderStatus, Settings, Variant } from "./types";

export const VAT_RATE = 0.05;

export function aed(amount: number): string {
  const hasFils = Math.round(amount * 100) % 100 !== 0;
  return `AED ${amount.toLocaleString("en-AE", {
    minimumFractionDigits: hasFils ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/** VAT already included in a VAT-inclusive total (UAE retail prices are shown VAT-inclusive). */
export function vatIncluded(total: number): number {
  return Math.round((total - total / (1 + VAT_RATE)) * 100) / 100;
}

export function variantLabel(v: Pick<Variant, "flavour" | "size">): string {
  return v.flavour ? `${v.flavour} · ${v.size}` : v.size;
}

export function discountPercent(v: Variant): number | null {
  if (!v.compareAt || v.compareAt <= v.price) return null;
  return Math.round((1 - v.price / v.compareAt) * 100);
}

export interface Totals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  codFee: number;
  total: number;
  vat: number;
  freeDeliveryGap: number; // AED still needed for free delivery, 0 if reached
}

export function computeTotals(opts: {
  subtotal: number;
  coupon?: Coupon | null;
  settings: Settings;
  emirate?: string;
  speed?: "standard" | "express";
  payment?: "cod" | "card" | "tabby";
}): Totals {
  const { subtotal, coupon, settings, emirate, speed = "standard", payment } = opts;
  let discount = 0;
  let freeDeliveryByCoupon = false;
  if (coupon && coupon.active && subtotal >= coupon.minSubtotal) {
    if (coupon.type === "percent") discount = Math.round(subtotal * coupon.value) / 100;
    if (coupon.type === "fixed") discount = Math.min(coupon.value, subtotal);
    if (coupon.type === "free-delivery") freeDeliveryByCoupon = true;
  }
  const zone = settings.zones.find((z) => z.emirate === emirate) ?? settings.zones[0];
  const afterDiscount = subtotal - discount;
  const freeStandard = afterDiscount >= settings.freeDeliveryThreshold || freeDeliveryByCoupon;
  let deliveryFee = 0;
  if (subtotal > 0) {
    if (speed === "express" && zone.expressFee != null) {
      deliveryFee = freeStandard ? zone.expressFee - zone.standardFee : zone.expressFee;
    } else {
      deliveryFee = freeStandard ? 0 : zone.standardFee;
    }
  }
  const codFee = payment === "cod" && subtotal > 0 ? settings.codFee : 0;
  const total = Math.max(0, afterDiscount + deliveryFee + codFee);
  return {
    subtotal,
    discount,
    deliveryFee,
    codFee,
    total,
    vat: vatIncluded(total),
    freeDeliveryGap: Math.max(0, settings.freeDeliveryThreshold - afterDiscount),
  };
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_FLOW: OrderStatus[] = [
  "placed",
  "confirmed",
  "packed",
  "out-for-delivery",
  "delivered",
];

export function formatDate(iso: string, withTime = false): string {
  const d = new Date(iso);
  return d.toLocaleString("en-AE", {
    day: "numeric",
    month: "short",
    year: withTime ? undefined : "numeric",
    hour: withTime ? "numeric" : undefined,
    minute: withTime ? "2-digit" : undefined,
  });
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
