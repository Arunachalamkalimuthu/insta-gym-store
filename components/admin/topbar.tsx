"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { aed, formatDate } from "@/lib/format";
import { customersFromOrders } from "@/lib/selectors";
import { useDemoData } from "@/lib/store";
import { signOut } from "./auth";
import { BellIcon, ChevronDownIcon, LogoutIcon, MenuIcon, SearchIcon, StoreIcon } from "./icons";
import { adminOrderPath, adminProductPath } from "@/lib/routes";

/** Closes a popover on outside click or Escape. */
function useDismiss<T extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

const popover =
  "absolute z-40 mt-2 overflow-hidden rounded-xl border border-line bg-white shadow-[0_12px_32px_rgba(16,24,40,0.14)]";
const iconBtn =
  "relative grid size-9 place-items-center rounded-lg text-[#454b52] hover:bg-[#f1f2f4] focus-visible:outline-2 focus-visible:outline-plate-blue";

interface Result {
  key: string;
  group: "Orders" | "Products" | "Customers";
  title: string;
  sub: string;
  href: string;
}

function GlobalSearch() {
  const router = useRouter();
  const { orders, products } = useDemoData();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const close = useMemo(() => () => setOpen(false), []);
  const ref = useDismiss<HTMLDivElement>(open, close);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo<Result[]>(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    const digits = needle.replace(/\D/g, "");
    const out: Result[] = [];
    orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(needle) ||
          o.customer.name.toLowerCase().includes(needle) ||
          (digits.length > 1 && o.customer.phone.replace(/\D/g, "").includes(digits)),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5)
      .forEach((o) =>
        out.push({ key: `o-${o.id}`, group: "Orders", title: o.id, sub: `${o.customer.name} · ${aed(o.total)}`, href: adminOrderPath(o.id) }),
      );
    products
      .filter((p) => p.name.toLowerCase().includes(needle))
      .slice(0, 5)
      .forEach((p) =>
        out.push({ key: `p-${p.id}`, group: "Products", title: p.name, sub: p.status === "active" ? "Active" : "Draft", href: adminProductPath(p.id) }),
      );
    customersFromOrders(orders)
      .filter((c) => c.name.toLowerCase().includes(needle))
      .slice(0, 4)
      .forEach((c) =>
        out.push({
          key: `c-${c.phone}`,
          group: "Customers",
          title: c.name,
          sub: `${c.orders} ${c.orders === 1 ? "order" : "orders"} · last ${formatDate(c.lastOrder)}`,
          href: `/admin/customers?q=${encodeURIComponent(c.name)}`,
        }),
      );
    return out;
  }, [q, orders, products]);

  const go = (r: Result) => {
    setOpen(false);
    setQ("");
    router.push(r.href);
  };

  const showList = open && q.trim().length > 0;
  const listId = "admin-search-results";

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-steel">
        <SearchIcon size={16} />
      </div>
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[active] ? `sr-${results[active].key}` : undefined}
        aria-label="Search orders, products and customers"
        placeholder="Search orders, products, customers"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(results.length - 1, a + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          } else if (e.key === "Enter" && results[active]) {
            e.preventDefault();
            go(results[active]);
          }
        }}
        className="h-9 w-full rounded-lg border border-transparent bg-[#f1f2f4] pr-3 pl-9 text-sm text-iron placeholder:text-steel focus:border-plate-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-plate-blue/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {showList && (
        <div className={`${popover} left-0 w-full min-w-[min(22rem,calc(100vw-2rem))]`}>
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-steel">No matches for &ldquo;{q.trim()}&rdquo;.</p>
          ) : (
            <ul id={listId} role="listbox" className="max-h-96 overflow-y-auto py-1">
              {results.map((r, i) => (
                <li key={r.key} role="presentation">
                  {(i === 0 || results[i - 1].group !== r.group) && (
                    <p className="px-4 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-steel uppercase">{r.group}</p>
                  )}
                  <button
                    id={`sr-${r.key}`}
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r)}
                    className={`flex w-full flex-col px-4 py-2 text-left ${i === active ? "bg-[#f4f5f7]" : ""}`}
                  >
                    <span className="truncate text-sm font-medium text-iron">{r.title}</span>
                    <span className="truncate text-xs text-steel">{r.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const { orders } = useDemoData();
  const [open, setOpen] = useState(false);
  const close = useMemo(() => () => setOpen(false), []);
  const ref = useDismiss<HTMLDivElement>(open, close);
  const placed = useMemo(
    () => orders.filter((o) => o.status === "placed").sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [orders],
  );
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={placed.length ? `Notifications, ${placed.length} orders waiting` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={iconBtn}
      >
        <BellIcon />
        {placed.length > 0 && (
          <span className="tabular absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-plate-red px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-white">
            {placed.length > 99 ? "99+" : placed.length}
          </span>
        )}
      </button>
      {open && (
        <div className={`${popover} right-0 w-[min(22rem,calc(100vw-2rem))]`}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold">Orders waiting to be confirmed</p>
            <span className="tabular text-xs text-steel">{placed.length}</span>
          </div>
          {placed.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-steel">You are all caught up. New orders will show here.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-line overflow-y-auto">
              {placed.map((o) => (
                <li key={o.id}>
                  <Link href={adminOrderPath(o.id)} onClick={close} className="flex items-center gap-3 px-4 py-3 hover:bg-[#f8f9fb]">
                    <span className="size-2 shrink-0 rounded-full bg-[#f5a524]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {o.id} <span className="font-normal text-steel">from {o.customer.name}</span>
                      </span>
                      <span className="block text-xs text-steel">{formatDate(o.createdAt, true)}</span>
                    </span>
                    <span className="tabular shrink-0 text-sm font-semibold">{aed(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/orders" onClick={close} className="block border-t border-line px-4 py-2.5 text-center text-sm font-medium text-plate-blue hover:bg-[#f8f9fb]">
            View all orders
          </Link>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const [open, setOpen] = useState(false);
  const close = useMemo(() => () => setOpen(false), []);
  const ref = useDismiss<HTMLDivElement>(open, close);
  const item = "flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-iron hover:bg-[#f4f5f7]";
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-[#f1f2f4] focus-visible:outline-2 focus-visible:outline-plate-blue"
      >
        <span className="grid size-8 place-items-center rounded-full bg-iron text-xs font-semibold text-white">IG</span>
        <span className="text-steel">
          <ChevronDownIcon />
        </span>
      </button>
      {open && (
        <div className={`${popover} right-0 w-60 py-1`}>
          <div className="border-b border-line px-4 py-3">
            <p className="text-sm font-semibold">Insta Gym owner</p>
            <p className="text-xs text-steel">owner@instagym.ae</p>
          </div>
          <Link href="/" onClick={close} className={`${item} mt-1`}>
            <span className="text-steel">
              <StoreIcon />
            </span>{" "}
            View store
          </Link>
          <button type="button" className={item} onClick={signOut}>
            <span className="text-steel">
              <LogoutIcon />
            </span>{" "}
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8 print:hidden">
      <button type="button" aria-label="Open menu" onClick={onMenu} className={`${iconBtn} lg:hidden`}>
        <MenuIcon />
      </button>
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-1">
        <Notifications />
        <UserMenu />
      </div>
    </header>
  );
}
