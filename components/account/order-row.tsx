"use client";

import Link from "next/link";
import { ChevronIcon } from "@/components/shop/icons";
import { aed, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useAcc } from "./strings";
import { StatusPill } from "./ui";
import { orderPath } from "@/lib/routes";

export function OrderRow({ order }: { order: Order }) {
  const { a } = useAcc();
  const n = order.items.reduce((s, i) => s + i.qty, 0);
  return (
    <li>
      <Link
        href={orderPath(order.id)}
        className="flex items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-iron"
        aria-label={`${a("orders.view")} ${order.id}`}
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tabular font-bold">{order.id}</span>
            <StatusPill status={order.status} />
          </span>
          <span className="mt-1 block truncate text-sm text-steel">{order.items.map((i) => i.name).join(", ")}</span>
          <span className="mt-0.5 block text-xs text-steel">
            {a("orders.placed", { date: formatDate(order.createdAt) })} · {n === 1 ? a("orders.item") : a("orders.items", { n })}
          </span>
        </span>
        <span className="tabular shrink-0 text-end font-bold">{aed(order.total)}</span>
        <ChevronIcon className="size-5 shrink-0 text-steel rtl:rotate-180" />
      </Link>
    </li>
  );
}
