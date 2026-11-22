"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, OrdersIcon, SearchIcon } from "@/components/admin/icons";
import { PaymentCell, StatusPill } from "@/components/admin/status-pill";
import { showToast } from "@/components/admin/toast";
import {
  btnDark,
  btnSecondary,
  cardCls,
  checkCls,
  EmptyState,
  inputCls,
  Loading,
  PageHeader,
  Pagination,
  tableCls,
  tableWrap,
  td,
  tdR,
  th,
  thR,
  trHover,
} from "@/components/admin/ui";
import { aed, formatDate, ORDER_STATUS_LABEL } from "@/lib/format";
import { catalog, useDemoData, useHydrated } from "@/lib/store";
import type { OrderStatus, PaymentMethod } from "@/lib/types";
import { adminOrderPath } from "@/lib/routes";

const TABS: (OrderStatus | "all")[] = ["all", "placed", "confirmed", "packed", "out-for-delivery", "delivered", "cancelled"];
const PAGE_SIZE = 20;

export default function OrdersPage() {
  const hydrated = useHydrated();
  const { orders } = useDemoData();
  const router = useRouter();
  const [tab, setTab] = useState<OrderStatus | "all">("all");
  const [q, setQ] = useState("");
  const [pay, setPay] = useState<PaymentMethod | "all">("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const headCheck = useRef<HTMLInputElement>(null);

  const sorted = useMemo(() => [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [orders]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const needle = q.trim().toLowerCase();
  const digits = needle.replace(/\D/g, "");
  const rows = sorted.filter((o) => {
    if (tab !== "all" && o.status !== tab) return false;
    if (pay !== "all" && o.payment !== pay) return false;
    if (!needle) return true;
    return (
      o.id.toLowerCase().includes(needle) ||
      o.customer.name.toLowerCase().includes(needle) ||
      (digits.length > 0 && o.customer.phone.replace(/\D/g, "").includes(digits))
    );
  });
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const pageRows = rows.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const pageIds = pageRows.map((o) => o.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someOnPage = pageIds.some((id) => selected.has(id));
  const toConfirm = orders.filter((o) => selected.has(o.id) && o.status === "placed");

  useEffect(() => {
    if (headCheck.current) headCheck.current.indeterminate = someOnPage && !allOnPage;
  }, [someOnPage, allOnPage]);

  if (!hydrated) return <Loading />;

  const filtered = tab !== "all" || pay !== "all" || needle !== "";
  const reset = () => {
    setPage(1);
    setSelected(new Set());
  };
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };
  const togglePage = () => {
    const next = new Set(selected);
    if (allOnPage) pageIds.forEach((id) => next.delete(id));
    else pageIds.forEach((id) => next.add(id));
    setSelected(next);
  };
  const confirmSelected = () => {
    toConfirm.forEach((o) => catalog.updateOrderStatus(o.id, "confirmed"));
    showToast(`${toConfirm.length} ${toConfirm.length === 1 ? "order" : "orders"} marked as confirmed`);
    setSelected(new Set());
  };

  return (
    <>
      <PageHeader title="Orders" sub={`${orders.length} orders in total`} />

      <div className={cardCls}>
        <div role="tablist" aria-label="Order status" className="flex gap-x-1 overflow-x-auto border-b border-line px-3">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                reset();
              }}
              className={`-mb-px shrink-0 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-plate-blue ${
                tab === t ? "border-plate-red text-iron" : "border-transparent text-steel hover:text-iron"
              }`}
            >
              {t === "all" ? "All" : ORDER_STATUS_LABEL[t]}{" "}
              <span className={`tabular ml-0.5 rounded-full px-1.5 py-px text-xs ${tab === t ? "bg-[#fdecec] text-plate-red-dark" : "bg-[#f1f2f4] text-steel"}`}>
                {counts[t] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-steel">
              <SearchIcon />
            </span>
            <input
              className={`${inputCls} pl-9`}
              type="search"
              placeholder="Search order number, name or phone"
              aria-label="Search orders"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                reset();
              }}
            />
          </div>
          <select
            className={`${inputCls} sm:w-52`}
            aria-label="Payment method"
            value={pay}
            onChange={(e) => {
              setPay(e.target.value as PaymentMethod | "all");
              reset();
            }}
          >
            <option value="all">All payment methods</option>
            <option value="cod">Cash on delivery</option>
            <option value="card">Card</option>
            <option value="tabby">Tabby</option>
          </select>
          {selected.size > 0 && (
            <div className="flex w-full flex-wrap items-center gap-3 rounded-lg bg-[#f4f5f7] px-3 py-1.5 sm:ml-auto sm:w-auto">
              <span className="tabular text-sm font-medium">{selected.size} selected</span>
              <button type="button" className={`${btnDark} !h-8 !px-3`} disabled={toConfirm.length === 0} onClick={confirmSelected}>
                <CheckIcon size={13} /> Mark as confirmed
                {toConfirm.length > 0 && toConfirm.length !== selected.size ? ` (${toConfirm.length})` : ""}
              </button>
              <button type="button" className={`${btnSecondary} !h-8 !px-3`} onClick={() => setSelected(new Set())}>
                Clear selection
              </button>
              {toConfirm.length === 0 && <span className="text-xs text-steel">Only orders in Placed can be confirmed.</span>}
            </div>
          )}
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={<OrdersIcon size={20} />}
            title={filtered ? "No orders match these filters" : "No orders yet"}
            action={
              filtered ? (
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() => {
                    setTab("all");
                    setPay("all");
                    setQ("");
                    reset();
                  }}
                >
                  Clear filters
                </button>
              ) : undefined
            }
          >
            {filtered ? "Try another status or search, or clear the filters to see every order." : "Orders placed in the store will show up here."}
          </EmptyState>
        ) : (
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={`${th} w-10 !pr-0`}>
                    <input ref={headCheck} type="checkbox" className={checkCls} aria-label="Select all orders on this page" checked={allOnPage} onChange={togglePage} />
                  </th>
                  <th className={th}>Order</th>
                  <th className={th}>Date</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Emirate</th>
                  <th className={thR}>Items</th>
                  <th className={thR}>Total</th>
                  <th className={th}>Payment</th>
                  <th className={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => router.push(adminOrderPath(o.id))}
                    className={`${trHover} ${selected.has(o.id) ? "bg-[#fffafa]" : ""}`}
                  >
                    <td className={`${td} !pr-0`} onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className={checkCls} aria-label={`Select order ${o.id}`} checked={selected.has(o.id)} onChange={() => toggle(o.id)} />
                    </td>
                    <td className={td}>
                      <Link href={adminOrderPath(o.id)} onClick={(e) => e.stopPropagation()} className="font-semibold hover:underline">
                        {o.id}
                      </Link>
                    </td>
                    <td className={`${td} whitespace-nowrap text-steel`}>{formatDate(o.createdAt, true)}</td>
                    <td className={td}>{o.customer.name}</td>
                    <td className={`${td} text-steel`}>{o.address.emirate}</td>
                    <td className={tdR}>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className={`${tdR} font-semibold`}>{aed(o.total)}</td>
                    <td className={td}>
                      <PaymentCell method={o.payment} status={o.paymentStatus} />
                    </td>
                    <td className={td}>
                      <StatusPill status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={cur} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </div>
    </>
  );
}
