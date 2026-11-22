"use client";

import Link from "next/link";
import { OrderRow } from "@/components/account/order-row";
import { useAcc, type AccKey } from "@/components/account/strings";
import { AccountShell, AccountSkeleton, EmptyPanel } from "@/components/account/ui";
import { useMyOrders } from "@/components/account/use-orders";
import { ChevronIcon, UserIcon } from "@/components/shop/icons";
import { btnPrimary, btnSecondary, wrap } from "@/components/shop/ui";
import { DEMO_CUSTOMER, logIn, logOut, useCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { useHydrated } from "@/lib/store";
import { useS as useMembershipS } from "@/components/services/membership/common";

export default function AccountPage() {
  const { a } = useAcc();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const orders = useMyOrders(user);
  const { s: ms } = useMembershipS();

  if (!hydrated) return <AccountSkeleton />;

  if (!user) {
    return (
      <div className={`${wrap} py-10 lg:py-16`}>
        <div className="mx-auto max-w-xl rounded-xl border border-line bg-white p-6 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-band text-iron">
            <UserIcon className="size-7" />
          </span>
          <h1 className="display mt-4 text-3xl sm:text-4xl">{a("out.title")}</h1>
          <p className="mx-auto mt-2 max-w-md text-steel">{a("out.body")}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/account/login" className={`${btnPrimary} min-h-12`}>
              {a("out.signIn")}
            </Link>
            <Link href="/account/signup" className={`${btnSecondary} min-h-12`}>
              {a("out.create")}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => void logIn(DEMO_CUSTOMER.email, DEMO_CUSTOMER.password)}
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-plate-red underline-offset-2 hover:underline"
          >
            {a("out.demo")}
          </button>
        </div>
      </div>
    );
  }

  const tiles: { href: string; title: AccKey; sub: AccKey; n?: number }[] = [
    { href: "/account/orders", title: "home.tile.orders", sub: "home.tile.ordersSub", n: orders.length },
    { href: "/account/addresses", title: "home.tile.addresses", sub: "home.tile.addressesSub", n: user.addresses.length },
    { href: "/account/profile", title: "home.tile.profile", sub: "home.tile.profileSub" },
    { href: "/classes/bookings", title: "home.tile.classes", sub: "home.tile.classesSub" },
    { href: "/coaching/sessions", title: "home.tile.coaching", sub: "home.tile.coachingSub" },
    { href: "/diet-plans/mine", title: "home.tile.diet", sub: "home.tile.dietSub" },
  ];

  return (
    <AccountShell
      title={a("home.hi", { name: user.name.split(" ")[0] })}
      sub={`${a("home.sub")} ${a("home.since", { date: formatDate(user.createdAt) })}`}
      actions={
        <button type="button" onClick={logOut} className={`${btnSecondary} min-h-11 !py-2`}>
          {a("common.signOut")}
        </button>
      }
    >
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <li>
          <Link href="/account/membership" className="group flex min-h-20 items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-iron">
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{ms.mmTitle}</span>
              <span className="block text-sm text-steel">{ms.mmSub}</span>
            </span>
            <ChevronIcon className="size-5 shrink-0 text-steel group-hover:text-plate-red rtl:rotate-180" />
          </Link>
        </li>
        {tiles.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="group flex min-h-20 items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-iron">
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{a(t.title)}</span>
                <span className="block text-sm text-steel">{a(t.sub, { n: t.n ?? 0 })}</span>
              </span>
              <ChevronIcon className="size-5 shrink-0 text-steel group-hover:text-plate-red rtl:rotate-180" />
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-10" aria-labelledby="recent-h">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="recent-h" className="text-xl font-bold">
            {a("home.recent")}
          </h2>
          {orders.length > 0 && (
            <Link href="/account/orders" className="inline-flex min-h-11 items-center text-sm font-semibold text-plate-red hover:underline">
              {a("home.viewAll")}
            </Link>
          )}
        </div>
        {orders.length === 0 ? (
          <EmptyPanel title={a("home.noOrders")} body={a("home.noOrdersBody")}>
            <Link href="/shop" className={btnPrimary}>
              {a("common.shopNow")}
            </Link>
          </EmptyPanel>
        ) : (
          <ul className="space-y-3">
            {orders.slice(0, 3).map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </ul>
        )}
      </section>
    </AccountShell>
  );
}
