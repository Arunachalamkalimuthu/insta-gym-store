"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { aed } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import { fmtDateTime, packageById, type Booking, type Trainer } from "@/lib/coaching";
import { Stars } from "@/components/shop/stars";
import { strings, type CKey } from "./strings";
import { trainerPath } from "@/lib/routes";

// ---------- text ----------
export function useC() {
  const { locale, dir } = useLocale();
  const dict = strings[locale];
  const t = (key: CKey, vars?: Record<string, string | number>) => {
    let s: string = dict[key] ?? strings.en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  return { t, locale, dir };
}
export type TFn = ReturnType<typeof useC>["t"];

export const trainerTitle = (t: TFn, id: string) => t(`trainer.${id}.title` as CKey);
export const firstName = (name: string) => name.split(" ")[0];
export const packageName = (t: TFn, id: string) => t(`pkg.${id}.name` as CKey);
export const goalLabelEn = (id: string) => strings.en[`goal.${id}` as CKey] ?? id;
export const bookingWhen = (b: Booking, locale: string) => fmtDateTime(b.startsAt, locale);
export const bookingPackage = (t: TFn, b: Booking) => `${packageName(t, b.packageId)} · ${aed(b.price)}`;
export { packageById };

export const specialtyList = (t: TFn, ids: string[]) => ids.map((s) => t(`spec.${s}` as CKey)).join(" · ");
export const languageList = (t: TFn, ids: string[]) => ids.map((s) => t(`lang.${s}` as CKey)).join(", ");

// ---------- classes ----------
export const card = "rounded-lg border border-line bg-white";
export const chip =
  "inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors";
export const chipOn = "border-iron bg-iron text-white";
export const chipOff = "border-line bg-white text-iron hover:border-iron";
export const eyebrow = "text-xs font-bold uppercase tracking-[0.12em] text-plate-red";

// ---------- icons ----------
function Ic({ children, className = "size-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}
type P = { className?: string };
export const VideoIcon = (p: P) => (
  <Ic {...p}>
    <rect x="2.5" y="6" width="13" height="12" rx="2.5" />
    <path d="m15.5 10.5 6-3.5v10l-6-3.5" />
  </Ic>
);
export const VideoOffIcon = (p: P) => (
  <Ic {...p}>
    <path d="M10.5 6h2A2.5 2.5 0 0 1 15 8.5v2l6-3.5v10l-3.2-1.8M15 15.5V16a2 2 0 0 1-2 2H5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 4.2 6.2" />
    <path d="m3 3 18 18" />
  </Ic>
);
export const MicIcon = (p: P) => (
  <Ic {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
  </Ic>
);
export const MicOffIcon = (p: P) => (
  <Ic {...p}>
    <path d="M9 9V6a3 3 0 0 1 5.7-1.3M15 10v1a3 3 0 0 1-4.6 2.5" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 10.3 5.3M18.5 11.5a6.4 6.4 0 0 1-.4 2.2M12 18v3" />
    <path d="m3 3 18 18" />
  </Ic>
);
export const ScreenIcon = (p: P) => (
  <Ic {...p}>
    <rect x="3" y="4.5" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16.5V20M12 13V8m0 0-2.5 2.5M12 8l2.5 2.5" />
  </Ic>
);
export const ChatIcon = (p: P) => (
  <Ic {...p}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z" />
  </Ic>
);
export const PhoneOffIcon = (p: P) => (
  <Ic {...p}>
    <path d="M3 14.5c2.8-3.3 6-4.7 9-4.7s6.2 1.4 9 4.7l-2.2 2.3-3.3-1.4v-2.5a11 11 0 0 0-7 0v2.5l-3.3 1.4z" />
  </Ic>
);
export const CalendarIcon = (p: P) => (
  <Ic {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Ic>
);
export const SendIcon = (p: P) => (
  <Ic {...p}>
    <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z" />
  </Ic>
);
export const GlobeIcon = (p: P) => (
  <Ic {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9S14.5 18.3 12 21c-2.5-2.7-3.7-5.7-3.7-9S9.5 5.7 12 3z" />
  </Ic>
);
export const AwardIcon = (p: P) => (
  <Ic {...p}>
    <circle cx="12" cy="9" r="5.5" />
    <path d="m8.5 13.5-1.5 7 5-2.8 5 2.8-1.5-7" />
  </Ic>
);
export const CheckCircleIcon = (p: P) => (
  <Ic {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.3 2.7 2.7L16 9.5" />
  </Ic>
);
export const ShieldCheckIcon = (p: P) => (
  <Ic {...p}>
    <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </Ic>
);
export const LockIcon = (p: P) => (
  <Ic {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </Ic>
);
export const XIcon = (p: P) => (
  <Ic {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Ic>
);

// ---------- trainer photo with initials fallback ----------
export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** Square-ish portrait filling its parent. The portraits may not exist yet, so initials sit underneath. */
export function TrainerPhoto({
  trainer,
  sizes,
  priority = false,
  className = "",
  position = "object-top",
}: {
  trainer: Pick<Trainer, "name" | "image">;
  sizes: string;
  priority?: boolean;
  className?: string;
  position?: string;
}) {
  const [failed, setFailed] = useState(false);
  // only default to `relative` when the caller doesn't position the box itself (both classes collapse it)
  const position_ = /\b(absolute|fixed)\b/.test(className) ? "" : "relative";
  return (
    <div className={`${position_} overflow-hidden bg-gradient-to-br from-[#33383e] to-iron ${className}`}>
      <span aria-hidden="true" className="display absolute inset-0 grid place-items-center text-[2.5rem] text-white/70">
        {initials(trainer.name)}
      </span>
      {!failed && (
        <Image src={trainer.image} alt={trainer.name} fill sizes={sizes} priority={priority} className={`object-cover ${position}`} onError={() => setFailed(true)} />
      )}
    </div>
  );
}

// ---------- trainer card ----------
export function TrainerCard({ trainer, nextSlot, compact = false }: { trainer: Trainer; nextSlot?: string | null; compact?: boolean }) {
  const { t } = useC();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow focus-within:shadow-[0_6px_18px_rgba(26,29,33,0.09)] hover:shadow-[0_6px_18px_rgba(26,29,33,0.09)]">
      <TrainerPhoto
        trainer={trainer}
        sizes={compact ? "(min-width: 1024px) 22vw, 46vw" : "(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 92vw"}
        className="aspect-[4/4.2] w-full [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03]"
      />
      <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
        <h3 className="text-[15px] font-bold leading-tight sm:text-base">
          <Link href={trainerPath(trainer.id)} className="after:absolute after:inset-0 hover:text-plate-red">
            {trainer.name}
          </Link>
        </h3>
        <p className="text-[13px] leading-snug text-steel">{trainerTitle(t, trainer.id)}</p>
        <Stars rating={trainer.rating} count={trainer.reviewCount} className="mt-0.5" />
        {!compact && (
          <p className="flex items-start gap-1.5 text-xs text-steel">
            <GlobeIcon className="mt-px size-3.5 shrink-0" />
            <span>{languageList(t, trainer.languages)}</span>
          </p>
        )}
        {nextSlot !== undefined && !compact && (
          <p className="mt-0.5 min-h-4 text-xs font-medium text-[#13693a]">{nextSlot ? t("card.next", { when: nextSlot }) : t("card.noSlots")}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <p className="text-xs text-steel">
            {t("common.from")} <span className="tabular text-base font-bold text-iron">{aed(trainer.pricePerSession)}</span>
          </p>
          <span className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[13px] font-semibold text-iron transition-colors group-hover:border-iron group-hover:bg-iron group-hover:text-white">
            {t("card.view")}
          </span>
        </div>
      </div>
    </article>
  );
}
