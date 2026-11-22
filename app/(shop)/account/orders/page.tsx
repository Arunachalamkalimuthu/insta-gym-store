"use client";

import Link from "next/link";
import { OrderRow } from "@/components/account/order-row";
import { useAcc } from "@/components/account/strings";
import { AccountShell, AccountSkeleton, EmptyPanel, useRequireUser } from "@/components/account/ui";
import { useMyOrders } from "@/components/account/use-orders";
import { btnPrimary } from "@/components/shop/ui";

export default function OrdersPage() {
  const { a } = useAcc();
  const user = useRequireUser();
  const orders = useMyOrders(user);
  if (!user) return <AccountSkeleton />;
  return (
    <AccountShell title={a("orders.title")} sub={a("orders.sub")}>
      {orders.length === 0 ? (
        <EmptyPanel title={a("orders.empty")} body={a("orders.emptyBody")}>
          <Link href="/shop" className={btnPrimary}>
            {a("common.shopNow")}
          </Link>
        </EmptyPanel>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} />
          ))}
        </ul>
      )}
    </AccountShell>
  );
}
