"use client";

import { Logo } from "@/components/brand/logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useDemoData } from "@/lib/store";
import {
  CloseIcon,
  CustomersIcon,
  DashboardIcon,
  DiscountsIcon,
  OrdersIcon,
  ProductsIcon,
  SettingsIcon,
  StoreIcon,
} from "./icons";

function NavSvg({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const NAV = [
  { href: "/admin", label: "Dashboard", icon: <DashboardIcon />, exact: true },
  { href: "/admin/orders", label: "Orders", icon: <OrdersIcon />, badge: true },
  { href: "/admin/products", label: "Products", icon: <ProductsIcon /> },
  { href: "/admin/members", label: "Members", icon: <NavSvg d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7" /> },
  { href: "/admin/classes", label: "Live classes", icon: <NavSvg d="M4 6h16v12H4zM10 9.5v5l4-2.5z" /> },
  { href: "/admin/coaching", label: "Coaching", icon: <NavSvg d="M3 7h12v10H3zM15 10l6-3v10l-6-3" /> },
  { href: "/admin/content", label: "Diet plans & blog", icon: <NavSvg d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h4" /> },
  { href: "/admin/customers", label: "Customers", icon: <CustomersIcon /> },
  { href: "/admin/discounts", label: "Discounts", icon: <DiscountsIcon /> },
  { href: "/admin/settings", label: "Settings", icon: <SettingsIcon /> },
];

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-plate-blue" aria-label="Insta Gym admin home">
      <Logo className="h-8 w-auto" />
      <span className="rounded-md bg-[#f1f2f4] px-1.5 py-0.5 text-[11px] font-semibold text-steel">Admin</span>
    </Link>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { orders } = useDemoData();
  const placed = orders.filter((o) => o.status === "placed").length;
  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <nav aria-label="Admin" className="flex flex-col gap-0.5 px-3 py-2">
        {NAV.map((n) => {
          const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-plate-blue ${
                active ? "bg-[#fdecec] text-plate-red-dark" : "text-[#454b52] hover:bg-[#f4f5f7] hover:text-iron"
              }`}
            >
              <span className={active ? "text-plate-red" : "text-steel"}>{n.icon}</span>
              <span className="flex-1">{n.label}</span>
              {n.badge && placed > 0 && (
                <span className="tabular min-w-5 rounded-full bg-plate-red px-1.5 text-center text-xs font-semibold text-white">{placed}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-line p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#454b52] hover:bg-[#f4f5f7] hover:text-iron focus-visible:outline-2 focus-visible:outline-plate-blue"
        >
          <span className="text-steel"><StoreIcon size={18} /></span>
          View store
        </Link>
      </div>
    </div>
  );
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white lg:flex print:hidden">
        <div className="flex h-16 items-center px-5">
          <Brand />
        </div>
        <NavList />
      </aside>

      {/* Mobile sheet */}
      <div className={`fixed inset-0 z-50 lg:hidden print:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-iron/40 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={onClose}
        />
        <aside
          inert={!open}
          role="dialog"
          aria-label="Admin menu"
          aria-modal={open}
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-16 items-center justify-between px-5">
            <Brand />
            <button
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              tabIndex={open ? 0 : -1}
              className="grid size-9 place-items-center rounded-lg text-steel hover:bg-[#f4f5f7] focus-visible:outline-2 focus-visible:outline-plate-blue"
            >
              <CloseIcon />
            </button>
          </div>
          <NavList onNavigate={onClose} />
        </aside>
      </div>
    </>
  );
}
