"use client";

import { computeTotals } from "@/lib/format";
import { cart, resolveCart, useCart, useDemoData } from "@/lib/store";

/** Cart lines resolved against the catalog, plus totals (Dubai / standard estimate unless told otherwise). */
export function useCartView(opts?: { emirate?: string; speed?: "standard" | "express"; payment?: "cod" | "card" | "tabby" }) {
  const data = useDemoData();
  const c = useCart();
  const lines = resolveCart(c.lines, data.products);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const coupon = c.couponCode ? (data.coupons.find((x) => x.code === c.couponCode) ?? null) : null;
  const totals = computeTotals({
    subtotal,
    coupon,
    settings: data.settings,
    emirate: opts?.emirate ?? "Dubai",
    speed: opts?.speed ?? "standard",
    payment: opts?.payment,
  });
  const count = lines.reduce((s, l) => s + l.line.qty, 0);
  return { data, lines, subtotal, coupon, couponCode: c.couponCode, totals, count, open: c.open, cart };
}
