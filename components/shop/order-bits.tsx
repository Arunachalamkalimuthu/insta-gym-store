"use client";

import { aed } from "@/lib/format";
import type { Order } from "@/lib/types";

export const PAYMENT_LABEL: Record<Order["payment"], string> = {
  cod: "Cash on delivery",
  card: "Card",
  tabby: "Tabby, pay in 4",
};

export function OrderItems({ order }: { order: Order }) {
  return (
    <ul className="divide-y divide-line">
      {order.items.map((i) => (
        <li key={i.variantId} className="flex justify-between gap-4 py-3 text-sm">
          <span>
            <span className="font-semibold">{i.name}</span>
            <span className="block text-xs text-steel">
              {i.variantLabel} · <span className="tabular">× {i.qty}</span>
            </span>
          </span>
          <span className="tabular font-semibold">{aed(i.price * i.qty)}</span>
        </li>
      ))}
    </ul>
  );
}
