"use client";

import { useLocale } from "@/lib/i18n";
import { fmt as fmtStr } from "@/components/services/classes/common";
import { type Plan, type PlanId } from "@/lib/membership";
import { en, ar } from "./strings";

export type Strings = typeof en;
export const fmt = fmtStr;

/** Local dictionary for this feature, picked by the site language. */
export function useS() {
  const { locale, dir } = useLocale();
  const s: Strings = locale === "ar" ? ar : en;
  return { s, locale, dir, f: fmt };
}

export const planName = (s: Strings, id: PlanId) => s.plan[id].name;

/** Plan feature lines for plan cards and the order summary. */
export function includesOf(s: Strings, p: Plan): string[] {
  const out = [p.offPeak ? s.incOffPeak : s.incGym, s.incClasses, s.incInduction];
  if (p.livePass) out.push(s.incLive);
  out.push(s.incDiscount);
  if (p.guestPasses > 0) out.push(fmt(p.guestPasses === 1 ? s.incGuests : s.incGuestsN, { n: p.guestPasses }));
  out.push(fmt(s.incFreeze, { n: p.freezeDays }));
  return out;
}

export const cardBase = "rounded-lg border border-line bg-white";
export const fieldCls =
  "min-h-11 w-full rounded-md border border-[#cfd3d8] bg-white px-3 py-2.5 text-base text-iron placeholder:text-steel/70 aria-[invalid=true]:border-plate-red sm:text-sm";
export const chipCls = (on: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plate-blue ${on ? "border-iron bg-iron text-white" : "border-[#cfd3d8] bg-white text-iron hover:border-iron"}`;

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** QR-style code drawn from the given text as an SVG grid (decorative demo, not a scannable QR). */
export function QrCode({ value, size = 128, label }: { value: string; size?: number; label?: string }) {
  const N = 25;
  const cells: [number, number][] = [];
  let seed = hash(value) || 1;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && rnd() > 0.52) cells.push([x, y]);
  const finder = (ox: number, oy: number) => (
    <g key={`${ox}-${oy}`}>
      <rect x={ox} y={oy} width="7" height="7" fill="#1a1d21" />
      <rect x={ox + 1} y={oy + 1} width="5" height="5" fill="#fff" />
      <rect x={ox + 2} y={oy + 2} width="3" height="3" fill="#1a1d21" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} width={size} height={size} role="img" aria-label={label ?? value} shapeRendering="crispEdges" className="block bg-white">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#1a1d21" />
      ))}
      {finder(0, 0)}
      {finder(N - 7, 0)}
      {finder(0, N - 7)}
    </svg>
  );
}

/** Digital membership card. */
export function MemberCard({
  name,
  memberNo,
  planLabel,
  validFrom,
  status,
  s,
  frozen = false,
}: {
  name: string;
  memberNo: string;
  planLabel: string;
  validFrom: string;
  status?: string;
  s: Strings;
  frozen?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={s.mmCardAlt}
      className={`relative w-full max-w-md overflow-hidden rounded-2xl p-5 text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] sm:p-6 ${frozen ? "grayscale" : ""}`}
      style={{ background: "radial-gradient(120% 120% at 0% 0%, #3a3f46 0%, #1a1d21 55%, #0f1113 100%)" }}
    >
      <span aria-hidden="true" className="absolute -end-10 -top-10 size-40 rounded-full border-[18px] border-plate-red/80" />
      <span aria-hidden="true" className="absolute -bottom-16 -start-8 size-40 rounded-full border-[14px] border-white/10" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="display text-2xl" lang="en" dir="ltr">
            INSTA GYM
          </p>
          <p className="mt-1 text-xs font-semibold text-white/70">{s.gymName}</p>
        </div>
        {status && <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">{status}</span>}
      </div>
      <div className="relative mt-6 flex items-end justify-between gap-4">
        <dl className="min-w-0 space-y-2.5">
          <div>
            <dt className="text-[11px] font-semibold text-white/60">{s.mmPlan}</dt>
            <dd className="font-bold">{planLabel}</dd>
          </div>
          <div>
            <dt className="sr-only">Name</dt>
            <dd className="truncate text-lg font-bold leading-tight">{name}</dd>
          </div>
          <div className="flex gap-6">
            <div>
              <dt className="text-[11px] font-semibold text-white/60">{s.mmMemberNo}</dt>
              <dd className="tabular text-sm font-bold" dir="ltr">
                {memberNo}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-white/60">{s.mmValidFrom}</dt>
              <dd className="text-sm font-bold">{validFrom}</dd>
            </div>
          </div>
        </dl>
        <figure className="shrink-0 text-center">
          <div className="rounded-lg bg-white p-1.5">
            <QrCode value={memberNo} size={92} label={`${s.wCardLabel}: ${memberNo}`} />
          </div>
          <figcaption className="mt-1.5 text-[10px] font-semibold text-white/70">{s.wCardLabel}</figcaption>
        </figure>
      </div>
    </div>
  );
}

export function CheckBullet({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <li className="flex items-start gap-2">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${dark ? "text-white" : "text-plate-green"}`}>
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
      <span>{children}</span>
    </li>
  );
}
