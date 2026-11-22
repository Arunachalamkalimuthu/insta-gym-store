"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, Suspense, useMemo, useState } from "react";
import { StatusPill } from "@/components/admin/status-pill";
import { CheckIcon, CustomersIcon, SearchIcon, ChevronDownIcon } from "@/components/admin/icons";
import { cardCls, EmptyState, inputCls, Loading, PageHeader, tableCls, tableWrap, td, tdR, th, thR, trHover } from "@/components/admin/ui";
import { aed, formatDate } from "@/lib/format";
import { customersFromOrders } from "@/lib/selectors";
import { useRegisteredUsers } from "@/lib/auth";
import { useDemoData, useHydrated } from "@/lib/store";
import { phoneKey } from "@/lib/otp";
import { adminOrderPath } from "@/lib/routes";

function CustomersInner({ initialQ }: { initialQ: string }) {
  const hydrated = useHydrated();
  const { orders } = useDemoData();
  const [q, setQ] = useState(initialQ);
  const [open, setOpen] = useState<string | null>(null);

  const registered = useRegisteredUsers();
  const registeredEmails = useMemo(() => new Set(registered.map((u) => u.email.toLowerCase())), [registered]);
  const customers = useMemo(() => customersFromOrders(orders), [orders]);
  // Numbers confirmed with a one-time code: on a registered account or on any order.
  const verifiedPhones = useMemo(
    () =>
      new Set([
        ...registered.filter((u) => u.phoneVerified).map((u) => phoneKey(u.phone)),
        ...orders.filter((o) => o.customer.phoneVerified).map((o) => phoneKey(o.customer.phone)),
      ]),
    [registered, orders],
  );
  if (!hydrated) return <Loading />;

  const isRegistered = (email: string) => registeredEmails.has(email.trim().toLowerCase());
  const registeredCount = customers.filter((c) => isRegistered(c.email)).length;
  const needle = q.trim().toLowerCase();
  const digits = needle.replace(/\D/g, "");
  const rows = customers.filter(
    (c) =>
      !needle ||
      c.name.toLowerCase().includes(needle) ||
      c.email.toLowerCase().includes(needle) ||
      (digits.length > 0 && c.phone.replace(/\D/g, "").includes(digits)),
  );

  return (
    <>
      <PageHeader title="Customers" sub={`${customers.length} customers, built from their orders · ${registeredCount} with a registered account`} />
      <div className={cardCls}>
        <div className="border-b border-line p-3">
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-steel">
              <SearchIcon />
            </span>
            <input className={`${inputCls} pl-9`} type="search" placeholder="Search name, email or phone" aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={<CustomersIcon size={20} />} title={needle ? "No customers match this search" : "No customers yet"}>
            {needle ? "Check the spelling, or search by phone number or email instead." : "Customers appear here after their first order."}
          </EmptyState>
        ) : (
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={th}>Customer</th>
                  <th className={th}>Phone</th>
                  <th className={th}>Emirate</th>
                  <th className={thR}>Orders</th>
                  <th className={thR}>Total spent</th>
                  <th className={th}>Last order</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => {
                  const isOpen = open === c.phone;
                  const theirs = orders.filter((o) => o.customer.phone === c.phone).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
                  return (
                    <Fragment key={c.phone}>
                      <tr className={trHover} onClick={() => setOpen(isOpen ? null : c.phone)}>
                        <td className={td}>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpen(isOpen ? null : c.phone);
                            }}
                            className="flex items-center gap-3 rounded text-left focus-visible:outline-2 focus-visible:outline-plate-blue"
                          >
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f1f2f4] text-xs font-semibold text-steel">
                              {c.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                            </span>
                            <span>
                              <span className="flex items-center gap-2 font-semibold">
                                {c.name}
                                {isRegistered(c.email) && <span className="rounded-full bg-[#e8f6ee] px-2 py-0.5 text-[11px] font-semibold text-plate-green">Registered</span>}
                              </span>
                              <span className="block text-xs text-steel">{c.email}</span>
                            </span>
                            <span className={`text-steel transition-transform ${isOpen ? "rotate-180" : ""}`}>
                              <ChevronDownIcon />
                            </span>
                          </button>
                        </td>
                        <td className={`${td} tabular whitespace-nowrap`}>
                          {c.phone}
                          {verifiedPhones.has(phoneKey(c.phone)) && (
                            <span className="ml-2 inline-flex items-center gap-0.5 rounded-full bg-[#e8f6ee] px-2 py-0.5 align-middle text-[11px] font-semibold text-plate-green" title="Mobile number confirmed with a one-time code">
                              <CheckIcon size={11} />
                              Verified
                            </span>
                          )}
                        </td>
                        <td className={`${td} text-steel`}>{c.emirate}</td>
                        <td className={tdR}>{c.orders}</td>
                        <td className={`${tdR} font-semibold`}>{aed(c.spent)}</td>
                        <td className={`${td} whitespace-nowrap text-steel`}>{formatDate(c.lastOrder)}</td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-[#f8f9fb]">
                          <td colSpan={6} className="border-b border-line px-4 py-3">
                            <ul className="divide-y divide-line rounded-lg border border-line bg-white">
                              {theirs.map((o) => (
                                <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                                  <Link href={adminOrderPath(o.id)} className="w-24 font-semibold text-plate-blue hover:underline">{o.id}</Link>
                                  <span className="w-28 text-steel">{formatDate(o.createdAt)}</span>
                                  <span className="tabular w-24 text-right">{aed(o.total)}</span>
                                  <StatusPill status={o.status} />
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

function CustomersWithParams() {
  const param = useSearchParams().get("q") ?? "";
  return <CustomersInner key={param} initialQ={param} />;
}

export default function CustomersPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CustomersWithParams />
    </Suspense>
  );
}
