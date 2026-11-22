"use client";

import { useState } from "react";
import { Kpi } from "@/components/admin/kpi";
import { EmptyState, Panel, tableCls, tableWrap, td, tdR, th, thR, trStatic } from "@/components/admin/ui";
import { useContent } from "@/lib/content";
import { aed, formatDate } from "@/lib/format";

const PAY = { card: "Card", "apple-pay": "Apple Pay", tabby: "Tabby" } as const;

export function SalesTab() {
  const { purchases, plans } = useContent();
  const [now] = useState(() => new Date());
  const month = purchases.filter((p) => {
    const d = new Date(p.createdAt);
    return d.getUTCFullYear() === now.getUTCFullYear() && d.getUTCMonth() === now.getUTCMonth();
  });
  const revenueMonth = month.reduce((s, p) => s + p.amount, 0);
  const revenueAll = purchases.reduce((s, p) => s + p.amount, 0);
  const coachedShare = purchases.length ? Math.round((purchases.filter((p) => p.tier === "coached").length / purchases.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Sales this month" value={String(month.length)} />
        <Kpi label="Revenue this month" value={aed(revenueMonth)} />
        <Kpi label="Revenue all time" value={aed(revenueAll)} />
        <Kpi label="Coached share" value={`${coachedShare}%`} note="Of all plan sales" />
      </div>
      <Panel title={`${purchases.length} sales`} flush>
        {purchases.length === 0 ? (
          <EmptyState title="No plan sales yet">Sales appear here when someone buys a diet plan in the shop. Demo payments are not charged.</EmptyState>
        ) : (
          <div className={tableWrap}>
            <table className={`${tableCls} min-w-[760px]`}>
              <thead>
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Plan</th>
                  <th className={th}>Tier</th>
                  <th className={th}>Payment</th>
                  <th className={thR}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p.id} className={trStatic}>
                    <td className={`${td} tabular whitespace-nowrap text-steel`}>{formatDate(p.createdAt, true)}</td>
                    <td className={td}>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-steel">{p.email}</p>
                    </td>
                    <td className={td}>{plans.find((x) => x.slug === p.planSlug)?.name ?? p.planSlug}</td>
                    <td className={td}>{p.tier === "coached" ? "With coaching" : "Plan"}</td>
                    <td className={td}>{PAY[p.payment]}</td>
                    <td className={tdR}>{aed(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
