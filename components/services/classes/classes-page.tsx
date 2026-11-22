"use client";

import Link from "next/link";
import { CLASS_TYPES, getCoach, LIVE_PASS_PRICE, LIVE_PRICE, GYM_PRICE } from "@/lib/classes";
import { aed } from "@/lib/format";
import { ArrowIcon, BoltIcon, ChevronDownIcon } from "@/components/shop/icons";
import { Section } from "@/components/shop/section";
import { btnPrimary, wrap } from "@/components/shop/ui";
import { Avatar, CalendarIcon, ClassImage, IntensityMeter, LiveDot, PinPointIcon, SignalIcon, UsersIcon, className, levelLabel, useS } from "./common";
import { PassBand } from "./pass-band";
import { Schedule } from "./schedule";
import { classPath } from "@/lib/routes";

export function ClassesPage() {
  const { s, f, locale } = useS();
  const props = [
    { icon: <UsersIcon className="size-6" />, title: s.vp1t, body: s.vp1b },
    { icon: <SignalIcon className="size-6" />, title: s.vp2t, body: s.vp2b },
    { icon: <BoltIcon className="size-6" />, title: f(s.vp3t, { price: aed(LIVE_PRICE) }), body: f(s.vp3b, { gym: aed(GYM_PRICE) }) },
    { icon: <CalendarIcon className="size-6" />, title: s.vp4t, body: f(s.vp4b, { price: aed(LIVE_PASS_PRICE) }) },
  ];
  const faqs = [
    [s.faq1q, s.faq1a],
    [s.faq2q, s.faq2a],
    [s.faq3q, s.faq3a],
    [s.faq4q, s.faq4a],
    [s.faq5q, s.faq5a],
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-iron text-white">
        <ClassImage src="/classes/hiit-burn.jpg" alt="" sizes="100vw" priority className="opacity-60" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/10 rtl:bg-gradient-to-l" />
        <div className={`${wrap} relative py-12 sm:py-16 lg:py-24`}>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/25">
            <LiveDot />
            {s.heroBadge}
          </p>
          <h1 className="display mt-4 max-w-2xl text-[2.6rem] sm:text-6xl lg:text-7xl">{s.heroTitle}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{s.heroBody}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#pass" className={`${btnPrimary} min-h-12 px-6`}>
              {s.ctaPass}
            </a>
            <a href="#schedule" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-white/60 px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-iron">
              {s.ctaSchedule}
            </a>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-white/75">
            <PinPointIcon className="size-4 shrink-0" />
            {s.heroLocation}
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <ul className={`${wrap} grid gap-x-8 gap-y-6 py-7 sm:grid-cols-2 lg:grid-cols-4`}>
          {props.map((p) => (
            <li key={p.title} className="flex gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-band text-plate-red">{p.icon}</span>
              <div>
                <p className="font-bold">{p.title}</p>
                <p className="mt-0.5 text-sm leading-snug text-steel">{p.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Section title={s.scheduleTitle} id="schedule-section" aside={<span className="text-sm text-steel">{s.timezoneNote}</span>}>
        <Schedule />
      </Section>

      <Section title={s.typesTitle} band>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLASS_TYPES.map((c) => (
            <li key={c.slug}>
              <Link href={classPath(c.slug)} className="group block h-full overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-md">
                <div className="relative aspect-video overflow-hidden bg-iron">
                  <ClassImage src={c.image} alt="" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw" className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold group-hover:text-plate-red">{className(c, locale)}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-steel">{c.description}</p>
                  <div className="mt-3 flex items-center gap-2 text-sm text-steel">
                    <Avatar coachId={c.coachId} size={24} />
                    <span className="truncate">{getCoach(c.coachId)?.name}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs font-semibold text-steel">
                    <span className="tabular">
                      {f(s.minutes, { n: c.durationMin })} · {levelLabel(s, c.level)}
                    </span>
                    <IntensityMeter value={c.intensity} showLabel={false} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <PassBand />

      <section className="bg-white">
        <div className={`${wrap} py-10 lg:py-14`}>
          <h2 className="display text-[1.65rem] sm:text-4xl">{s.faqTitle}</h2>
          <div className="mt-5 max-w-3xl divide-y divide-line border-y border-line">
            {faqs.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDownIcon className="size-5 shrink-0 text-steel transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-4 pe-8 text-[15px] leading-relaxed text-steel">{a}</p>
              </details>
            ))}
          </div>
          <Link href="/classes/bookings" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-plate-red hover:text-plate-red-dark hover:underline">
            {s.myBookings}
            <ArrowIcon className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>
    </>
  );
}
