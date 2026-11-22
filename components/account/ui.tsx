"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon } from "@/components/shop/icons";
import { Skeleton, wrap } from "@/components/shop/ui";
import { logOut, useCurrentUser, type PublicUser } from "@/lib/auth";
import { useHydrated } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";
import { fieldInput } from "./address-form";
import { useAcc, type AccKey } from "./strings";

/** Returns the signed-in user once hydrated; sends signed-out visitors to the login page. */
export function useRequireUser(): PublicUser | null {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (hydrated && !user) router.replace(`/account/login?next=${encodeURIComponent(pathname)}`);
  }, [hydrated, user, router, pathname]);
  return hydrated ? user : null;
}

export function AccountSkeleton() {
  const { a } = useAcc();
  return (
    <div className={`${wrap} py-10`} role="status" aria-label={a("common.loading")}>
      <Skeleton className="h-12 w-64" />
      <Skeleton className="mt-6 h-40 w-full" />
    </div>
  );
}

const NAV: { href: string; key: AccKey }[] = [
  { href: "/account", key: "nav.overview" },
  { href: "/account/orders", key: "nav.orders" },
  { href: "/account/addresses", key: "nav.addresses" },
  { href: "/account/profile", key: "nav.profile" },
];

/** Page frame for signed-in account pages: heading, section nav (tabs on mobile, sidebar on desktop). */
export function AccountShell({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) {
  const { a } = useAcc();
  const path = usePathname();
  const extra: { href: string; key: AccKey }[] = [
    { href: "/account/membership", key: "nav.membership" },
    { href: "/classes/bookings", key: "nav.classes" },
    { href: "/coaching/sessions", key: "nav.coaching" },
    { href: "/diet-plans/mine", key: "nav.diet" },
  ];
  const link = (n: { href: string; key: AccKey }, tab: boolean) => {
    const on = path === n.href;
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={on ? "page" : undefined}
        className={
          tab
            ? `flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold ${on ? "bg-iron text-white" : "bg-band text-iron"}`
            : `flex min-h-11 items-center rounded-md px-3 text-sm font-semibold ${on ? "bg-band text-plate-red" : "text-iron hover:bg-band"}`
        }
      >
        {a(n.key)}
      </Link>
    );
  };
  return (
    <div className={`${wrap} py-6 lg:py-10`}>
      <nav aria-label={a("common.nav")} className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 lg:hidden">
        {NAV.map((n) => link(n, true))}
      </nav>
      <div className="lg:grid lg:grid-cols-[14rem_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          <nav aria-label={a("common.nav")} className="sticky top-40 space-y-1">
            {NAV.map((n) => link(n, false))}
            <div className="my-2 border-t border-line" />
            {extra.map((n) => link(n, false))}
            <div className="my-2 border-t border-line" />
            <button type="button" onClick={logOut} className="flex min-h-11 w-full items-center rounded-md px-3 text-sm font-semibold text-steel hover:bg-band hover:text-iron">
              {a("common.signOut")}
            </button>
          </nav>
        </aside>
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="display text-3xl sm:text-4xl">{title}</h1>
              {sub && <p className="mt-1 text-steel">{sub}</p>}
            </div>
            {actions}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

const PILL: Record<OrderStatus, string> = {
  placed: "bg-[#eaf0fc] text-plate-blue",
  confirmed: "bg-[#eaf0fc] text-plate-blue",
  packed: "bg-[#fdf4d9] text-[#7a5b00]",
  "out-for-delivery": "bg-[#fdf4d9] text-[#7a5b00]",
  delivered: "bg-[#e8f6ee] text-plate-green",
  cancelled: "bg-[#fbeaea] text-plate-red-dark",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const { a } = useAcc();
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${PILL[status]}`}>{a(`status.${status}` as AccKey)}</span>;
}

export function EmptyPanel({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-[#cfd3d8] bg-band px-6 py-12 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-steel">{body}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function PasswordField({
  id,
  value,
  onChange,
  autoComplete,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: "current-password" | "new-password";
  invalid?: boolean;
  describedBy?: string;
}) {
  const { a } = useAcc();
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        dir="ltr"
        className={`${fieldInput} pe-16 text-start`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-pressed={show}
        className="absolute inset-y-0 end-0 flex min-w-14 items-center justify-center rounded-e-md px-3 text-xs font-semibold text-steel hover:text-iron"
      >
        {show ? a("f.hide") : a("f.show")}
        <span className="sr-only"> {a("f.password").toLowerCase()}</span>
      </button>
    </div>
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-md border border-[#f0c4c6] bg-[#fdf0f0] px-3 py-2.5 text-sm font-medium text-plate-red-dark">
      {children}
    </p>
  );
}

export function SuccessNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="inline-flex items-center gap-2 rounded-md bg-[#e8f6ee] px-3 py-2 text-sm font-semibold text-plate-green">
      <CheckIcon className="size-4" />
      {children}
    </p>
  );
}

/** Two-panel frame for sign in / sign up: form on the left, benefits panel on desktop. */
export function AuthFrame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const { a } = useAcc();
  return (
    <div className={`${wrap} py-8 lg:py-14`}>
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:grid-cols-[1fr_22rem]">
        <div className="p-5 sm:p-8 lg:p-10">
          <h1 className="display text-3xl sm:text-4xl">{title}</h1>
          <p className="mt-2 text-steel">{sub}</p>
          <div className="mt-6">{children}</div>
        </div>
        <aside className="hidden flex-col justify-center bg-iron p-8 text-white lg:flex">
          <p className="display text-3xl leading-tight">{a("login.side.title")}</p>
          <ul className="mt-6 space-y-4 text-sm text-white/85">
            {(["login.side.1", "login.side.2", "login.side.3"] as const).map((k) => (
              <li key={k} className="flex gap-3">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-plate-yellow" />
                {a(k)}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

