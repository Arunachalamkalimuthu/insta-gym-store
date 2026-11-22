// Shared class strings and tiny primitives for the storefront.
export const wrap = "mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-md bg-plate-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-plate-red-dark disabled:cursor-not-allowed disabled:bg-steel/30 disabled:text-white/90";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-md border border-iron bg-white px-5 py-3 text-sm font-semibold text-iron transition-colors hover:bg-iron hover:text-white";

export const btnDark =
  "inline-flex items-center justify-center gap-2 rounded-md bg-iron px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black";

export const inputCls =
  "w-full rounded-md border border-[#cfd3d8] bg-white px-3 py-2.5 text-sm text-iron placeholder:text-steel/70 aria-[invalid=true]:border-plate-red";

/** Round icon button used in the header and on cards. */
export const iconBtn = "relative grid size-10 shrink-0 place-items-center rounded-full text-iron transition-colors hover:bg-band";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-line ${className}`} />;
}

/** Strips a UAE mobile number down to its 9 national digits (5XXXXXXXX), or null if it isn't one. */
export function uaeMobile(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  const m = digits.match(/^(?:971|00971|0)?(5\d{8})$/);
  return m ? m[1] : null;
}

export function lastNine(input: string): string {
  return input.replace(/[^\d]/g, "").slice(-9);
}
