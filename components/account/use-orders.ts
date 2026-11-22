"use client";

import { useMemo } from "react";
import type { PublicUser } from "@/lib/auth";
import { useDemoData } from "@/lib/store";
import type { Order } from "@/lib/types";

/** Orders that belong to this customer: same userId, or same email (case-insensitive). Newest first. */
export function useMyOrders(user: PublicUser | null): Order[] {
  const { orders } = useDemoData();
  return useMemo(() => {
    if (!user) return [];
    const email = user.email.toLowerCase();
    return orders
      .filter((o) => o.userId === user.id || o.customer.email.trim().toLowerCase() === email)
      .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  }, [orders, user]);
}
