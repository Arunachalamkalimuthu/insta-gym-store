"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useLocale } from "@/lib/i18n";
import { getClass, getCoach, spotsLeft, type ClassFormat, type Session } from "@/lib/classes";
import { en, ar } from "./strings";

export type Strings = typeof en;

export function fmt(str: string, vars?: Record<string, string | number>): string {
  if (!vars) return str;
  let out = str;
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

/** Local dictionary for this feature, picked by the site language. */
export function useS() {
  const { locale, dir } = useLocale();
  const s: Strings = locale === "ar" ? ar : en;
  return { s, locale, dir, f: fmt };
}

export const className = (c: { name: string; nameAr: string }, locale: string) => (locale === "ar" ? c.nameAr : c.name);

// ---------------- icons ----------------
function Svg({ children, className: cls = "size-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cls}>
      {children}
    </svg>
  );
}
type P = { className?: string };
export const CalendarIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Svg>
);
export const VideoIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="6" width="12.5" height="12" rx="2" />
    <path d="m15.5 10.5 5.5-3v9l-5.5-3" />
  </Svg>
);
export const UsersIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5M16 5.6a3.1 3.1 0 0 1 0 5.8M18 14.8c1.6.7 2.7 2.2 3 4.4" />
  </Svg>
);
export const DownloadIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14" />
  </Svg>
);
export const SendIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 12 20 4l-4.5 16-3.5-6.5z" />
    <path d="m12 13.5 8-9.5" />
  </Svg>
);
export const PlayIcon = (p: P) => (
  <Svg {...p}>
    <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
  </Svg>
);
export const CheckCircleIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.3 2.8 2.8L16.3 9.5" />
  </Svg>
);
export const PinPointIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </Svg>
);
export const SignalIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2" />
  </Svg>
);

// ---------------- images ----------------
/** Photo with a graphite fallback so a missing file never shows a broken icon. */
export function ClassImage({
  src,
  alt,
  sizes,
  priority,
  className: cls = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#3a3f46,#15181b)]" />
      {!failed && <Image src={src} alt={alt} fill sizes={sizes} priority={priority} onError={() => setFailed(true)} className={`object-cover ${cls}`} />}
    </>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

export function Avatar({ coachId, size = 32 }: { coachId: string; size?: number }) {
  const coach = getCoach(coachId);
  const [failed, setFailed] = useState(false);
  const name = coach?.name ?? "";
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-iron text-[11px] font-bold text-white" style={{ width: size, height: size }}>
      <span aria-hidden="true">{initials(name)}</span>
      {!failed && <Image src={`/trainers/${coachId}.jpg`} alt="" width={size * 2} height={size * 2} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" />}
    </span>
  );
}

// ---------------- badges ----------------
export function FormatBadge({ format, className: cls = "" }: { format: ClassFormat; className?: string }) {
  const { s } = useS();
  return format === "live" ? (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded bg-[#fdebec] px-2 py-1 text-xs font-bold leading-none text-[#a31d24] ${cls}`}>
      <VideoIcon className="size-3.5" />
      {s.fmtLive}
    </span>
  ) : (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded bg-band px-2 py-1 text-xs font-bold leading-none text-iron ${cls}`}>
      <PinPointIcon className="size-3.5" />
      {s.fmtGym}
    </span>
  );
}

export function Spots({ session }: { session: Session }) {
  const { s, f } = useS();
  const left = spotsLeft(session);
  if (left === 0) return <span className="text-sm font-semibold text-steel">{s.full}</span>;
  if (left <= 3) return <span className="tabular text-sm font-bold text-plate-red">{f(left === 1 ? s.spotOne : s.spotsLeft, { n: left })}</span>;
  return <span className="tabular text-sm text-steel">{f(s.spotsOpen, { n: left })}</span>;
}

export function IntensityMeter({ value, showLabel = true }: { value: number; showLabel?: boolean }) {
  const { s, f } = useS();
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={f(s.intensityLabel, { n: value })}>
      <span className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`h-2 w-5 rounded-sm ${i <= value ? "bg-plate-red" : "bg-line"}`} />
        ))}
      </span>
      {showLabel && <span className="tabular text-xs font-semibold text-steel">{value}/5</span>}
    </span>
  );
}

export const levelLabel = (s: Strings, level: string) =>
  (({ "All levels": s.lvlAll, Beginner: s.lvlBeginner, Intermediate: s.lvlIntermediate, Advanced: s.lvlAdvanced }) as Record<string, string>)[level] ?? level;

/** Live badge with a soft pulse (disabled for reduced motion). */
export function LiveDot({ className: cls = "" }: { className?: string }) {
  return (
    <span className={`relative inline-flex size-2 ${cls}`} aria-hidden="true">
      <span className="absolute inline-flex size-full rounded-full bg-plate-red opacity-70 motion-safe:animate-ping" />
      <span className="relative inline-flex size-2 rounded-full bg-plate-red" />
    </span>
  );
}

// ---------------- layout helpers ----------------
/** Height of the sticky site header, so sticky bars can sit under it. */
export function useHeaderHeight(): number {
  const [h, setH] = useState(56);
  useEffect(() => {
    const el = document.querySelector("header");
    if (!el) return;
    const measure = () => setH(Math.round(el.getBoundingClientRect().height));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return h;
}

export const chipCls = (on: boolean) =>
  `inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors ${
    on ? "border-iron bg-iron text-white" : "border-line bg-white text-iron hover:border-iron"
  }`;

export const cardBase = "rounded-lg border border-line bg-white";

export function NotFound({ title, body, cta }: { title: string; body: string; cta: string }) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <h1 className="display text-4xl">{title}</h1>
      <p className="mt-3 max-w-md text-steel">{body}</p>
      <Link href="/classes" className="mt-6 inline-flex items-center justify-center rounded-md bg-plate-red px-5 py-3 text-sm font-semibold text-white hover:bg-plate-red-dark">
        {cta}
      </Link>
    </div>
  );
}

export { getClass };

export const fmtDateLong = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-AE", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" }).format(new Date(iso));
