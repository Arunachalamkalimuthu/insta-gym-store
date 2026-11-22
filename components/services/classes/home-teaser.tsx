"use client";

import Link from "next/link";
import { aed } from "@/lib/format";
import { fmtDay, fmtTime, getClass, getCoach, hasEnded, isFull, sessionDayKey, useNow, useSessions } from "@/lib/classes";
import { Section } from "@/components/shop/section";
import { Avatar, ClassImage, FormatBadge, Spots, className, useS } from "./common";
import { classBookPath } from "@/lib/routes";

/** Home-page section: the next four open class sessions. */
export function ClassesTeaser() {
  const { s, locale } = useS();
  const now = useNow();
  const next = useSessions()
    .filter((x) => x.status === "scheduled" && !hasEnded(x, now) && (!now || new Date(x.startsAt).getTime() > now) && !isFull(x))
    .slice(0, 4);
  return (
    <Section title={s.teaserTitle} href="/classes" hrefLabel={s.teaserLink} band>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {next.map((x) => {
          const c = getClass(x.classSlug);
          if (!c) return null;
          return (
            <li key={x.id}>
              <Link href={classBookPath(x.id)} className="group block h-full overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-md">
                <div className="relative aspect-video overflow-hidden bg-iron">
                  <ClassImage src={c.image} alt="" sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw" className="transition-transform duration-500 group-hover:scale-105" />
                  <FormatBadge format={x.format} className="absolute start-2 top-2" />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-steel">
                    {fmtDay(sessionDayKey(x.startsAt), locale, "short")} · <span className="tabular">{fmtTime(x.startsAt, locale)}</span>
                  </p>
                  <h3 className="mt-1 text-base font-bold group-hover:text-plate-red">{className(c, locale)}</h3>
                  <p className="mt-2 flex items-center gap-2 text-sm text-steel">
                    <Avatar coachId={c.coachId} size={24} />
                    <span className="truncate">{getCoach(c.coachId)?.name}</span>
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                    <Spots session={x} />
                    <span className="tabular text-sm font-bold">{aed(x.priceAED)}</span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
