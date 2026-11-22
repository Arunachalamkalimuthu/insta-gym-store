"use client";

import { useMemo, useState } from "react";
import { Kpi } from "@/components/admin/kpi";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { FulfilQueue, LowStock, PaymentMix, RecentOrders, TopProducts } from "@/components/admin/dashboard-panels";
import { Loading, PageHeader, Panel } from "@/components/admin/ui";
import { aed } from "@/lib/format";
import { salesByDay } from "@/lib/selectors";
import { useDemoData, useHydrated } from "@/lib/store";
import type { Order } from "@/lib/types";

const DAY = 86400000;

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function stats(orders: Order[], from: number, to: number) {
  const counted = orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return o.status !== "cancelled" && t >= from && t < to;
  });
  const revenue = counted.reduce((s, o) => s + o.total, 0);
  return { counted, revenue, count: counted.length, aov: counted.length ? revenue / counted.length : 0 };
}

const change = (now: number, before: number): number | null => (before > 0 ? ((now - before) / before) * 100 : null);

export default function DashboardPage() {
  const hydrated = useHydrated();
  const { orders, products, settings } = useDemoData();
  const [days, setDays] = useState<7 | 30>(30);

  const series = useMemo(() => salesByDay(orders, days), [orders, days]);

  if (!hydrated) return <Loading />;

  const start = new Date(series[0].date).getTime();
  const end = new Date(series[series.length - 1].date).getTime() + DAY;
  const cur = stats(orders, start, end);
  const prev = stats(orders, start - days * DAY, start);
  const inRange = orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= start && t < end;
  });
  const waiting = orders.filter((o) => o.status === "placed").length;
  const sorted = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const vs = `vs previous ${days} days`;
  const today = new Date().toLocaleDateString("en-AE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <PageHeader
        title={greeting()}
        sub={`${today}. Here is how the store is doing.`}
        actions={
          <div role="group" aria-label="Date range" className="flex rounded-lg border border-[#d5d9de] bg-white p-0.5 shadow-[0_1px_1px_rgba(16,24,40,0.04)]">
            {([7, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days === d}
                onClick={() => setDays(d)}
                className={`h-8 rounded-md px-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-plate-blue ${
                  days === d ? "bg-iron text-white" : "text-iron hover:bg-[#f4f5f7]"
                }`}
              >
                Last {d} days
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Revenue" value={aed(Math.round(cur.revenue))} delta={change(cur.revenue, prev.revenue)} deltaLabel={vs} />
        <Kpi label="Orders" value={String(cur.count)} delta={change(cur.count, prev.count)} deltaLabel={vs} />
        <Kpi label="Average order value" value={aed(Math.round(cur.aov))} delta={change(cur.aov, prev.aov)} deltaLabel={vs} />
        <Kpi
          label="Waiting to confirm"
          value={String(waiting)}
          urgent={waiting > 0}
          note={waiting > 0 ? "Confirm these today so customers hear back fast." : "All caught up."}
        />
      </div>
      <p className="mt-2 text-xs text-steel">Revenue is VAT inclusive and leaves out cancelled orders.</p>

      <Panel title={`Revenue by day in AED, last ${days} days`} className="mt-5">
        <RevenueChart data={series} />
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <FulfilQueue orders={orders} />
        </div>
        <TopProducts orders={inRange} products={products} />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <LowStock products={products} settings={settings} />
        </div>
        <PaymentMix orders={cur.counted} />
      </div>
      <div className="mt-5">
        <RecentOrders orders={sorted} />
      </div>
    </>
  );
}
