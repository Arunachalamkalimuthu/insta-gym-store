import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plate-blue";

export const inputCls = `h-9 w-full rounded-lg border border-[#d5d9de] bg-white px-3 text-sm text-iron shadow-[0_1px_1px_rgba(16,24,40,0.03)] placeholder:text-steel/70 hover:border-[#b9bfc7] focus:border-plate-blue focus:outline-none focus:ring-2 focus:ring-plate-blue/20 disabled:bg-[#f3f4f6] disabled:text-steel`;
export const textareaCls = `w-full rounded-lg border border-[#d5d9de] bg-white px-3 py-2 text-sm text-iron placeholder:text-steel/70 hover:border-[#b9bfc7] focus:border-plate-blue focus:outline-none focus:ring-2 focus:ring-plate-blue/20`;
const btnBase = `inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${ring}`;
export const btnPrimary = `${btnBase} bg-plate-red text-white shadow-sm hover:bg-plate-red-dark`;
export const btnSecondary = `${btnBase} border border-[#d5d9de] bg-white text-iron shadow-[0_1px_1px_rgba(16,24,40,0.04)] hover:bg-[#f6f7f9]`;
export const btnDark = `${btnBase} bg-iron text-white hover:bg-rubber`;
export const btnDangerOutline = `${btnBase} border border-[#f0c4c6] bg-white text-plate-red hover:bg-[#fdf0f0]`;
export const btnGhost = `text-sm font-medium text-steel underline-offset-2 hover:text-iron hover:underline ${ring}`;
export const btnSm = "!h-8 !px-2.5 !text-[13px]";

export const cardCls = "rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]";
export const linkCls = `font-medium text-plate-blue hover:underline ${ring} rounded-sm`;
export const checkCls = "size-4 cursor-pointer rounded border-[#c3c8cf] accent-plate-red";

/** Scroll container for a table: both axes scroll inside it, so the sticky header works. */
export const tableWrap = "max-h-[calc(100vh-15rem)] min-h-40 overflow-auto";
export const tableCls = "w-full border-separate border-spacing-0 text-sm";
export const th =
  "sticky top-0 z-[1] bg-[#f8f9fb] px-4 py-2.5 text-left text-xs font-semibold text-steel whitespace-nowrap shadow-[inset_0_-1px_0_#e6e8eb] first:rounded-tl-xl last:rounded-tr-xl";
export const thR = `${th} !text-right`;
// nowrap: on phones tables scroll sideways inside tableWrap instead of squashing cells
export const td = "border-b border-line px-4 py-3 align-middle whitespace-nowrap group-last/row:border-b-0";
export const tdR = `${td} text-right tabular whitespace-nowrap`;
export const trHover = "group/row cursor-pointer transition-colors hover:bg-[#f8f9fb]";
export const trStatic = "group/row transition-colors hover:bg-[#fafbfc]";

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-iron">{title}</h1>
        {sub && <p className="mt-1 text-sm text-steel">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-sm text-steel">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRightIcon size={12} />}
          {it.href ? (
            <Link href={it.href} className="hover:text-iron hover:underline">
              {it.label}
            </Link>
          ) : (
            <span className="text-iron">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Panel({
  title,
  actions,
  children,
  className = "",
  flush = false,
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={`${cardCls} ${className}`}>
      {(title || actions) && (
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-5 py-3">
          {title && <h2 className="text-sm font-semibold text-iron">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-medium text-iron">{label}</span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-steel">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1.5 block text-xs font-medium text-plate-red">
          {error}
        </span>
      )}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${ring} ${
        checked ? "bg-plate-green" : "bg-[#cfd4da]"
      }`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-all ${
          checked ? "left-[18px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export function EmptyState({
  children,
  title,
  action,
  icon,
}: {
  children: ReactNode;
  title?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      {icon && <div className="mb-3 grid size-11 place-items-center rounded-full bg-[#f3f4f6] text-steel">{icon}</div>}
      {title && <p className="text-sm font-semibold text-iron">{title}</p>}
      <p className="mt-1 max-w-sm text-sm text-steel">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-[#e9ebee]" />
      <div className="h-64 animate-pulse rounded-xl bg-[#eef0f2]" />
    </div>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = `grid size-8 place-items-center rounded-lg border border-[#d5d9de] bg-white text-iron hover:bg-[#f6f7f9] disabled:cursor-not-allowed disabled:opacity-40 ${ring}`;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-steel">
      <p className="tabular">
        {from} to {to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeftIcon size={14} />
        </button>
        <span className="tabular px-1">
          Page {page} of {pages}
        </span>
        <button type="button" className={btn} aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          <ChevronRightIcon size={14} />
        </button>
      </div>
    </div>
  );
}

/** Square product photo frame used in lists. */
export function Thumb({ children, size = "size-11" }: { children: ReactNode; size?: string }) {
  return <div className={`${size} shrink-0 overflow-hidden rounded-lg border border-line bg-[#f6f7f9]`}>{children}</div>;
}
