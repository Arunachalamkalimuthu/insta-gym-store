"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, type DictKey } from "@/lib/i18n";
import { ArrowIcon, ChevronIcon } from "./icons";
import { wrap } from "./ui";

const SLIDES: { img: string; tag: DictKey; title: DictKey; body: DictKey; cta: DictKey; href: string }[] = [
  { img: "/banners/hero-3.jpg", tag: "hero0.tag", title: "hero0.title", body: "hero0.body", cta: "hero0.cta", href: "/join" },
  { img: "/banners/hero-1.jpg", tag: "hero1.tag", title: "hero1.title", body: "hero1.body", cta: "hero1.cta", href: "/shop?category=protein&sale=1" },
  { img: "/classes/hiit-burn.jpg", tag: "hero4.tag", title: "hero4.title", body: "hero4.body", cta: "hero4.cta", href: "/classes" },
  { img: "/banners/hero-2.jpg", tag: "hero2.tag", title: "hero2.title", body: "hero2.body", cta: "hero2.cta", href: "/shop?category=pre-workout" },
];

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const reducedNow = () => window.matchMedia(REDUCED).matches;

export function Hero() {
  const { t, dir } = useLocale();
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, () => true);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = SLIDES.length;

  const go = (to: number) => setI(((to % n) + n) % n);

  useEffect(() => {
    if (paused || reduced) return;
    const id = setTimeout(() => setI((c) => (c + 1) % n), 6000);
    return () => clearTimeout(id);
  }, [i, paused, reduced, n]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(i + (dir === "rtl" ? -1 : 1));
    if (e.key === "ArrowLeft") go(i + (dir === "rtl" ? 1 : -1));
  };

  const arrow =
    "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-iron shadow-md transition-colors hover:bg-white sm:grid";

  return (
    <section
      className={`${wrap} pt-3 sm:pt-4`}
      aria-roledescription="carousel"
      aria-label={t("hero.region")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className="relative aspect-[4/3] touch-pan-y overflow-hidden rounded-lg bg-iron sm:aspect-[16/7] lg:aspect-[21/8]"
        onTouchStart={(e) => {
          const p = e.touches[0];
          touch.current = { x: p.clientX, y: p.clientY };
        }}
        onTouchEnd={(e) => {
          const s = touch.current;
          touch.current = null;
          if (!s) return;
          const p = e.changedTouches[0];
          const dx = p.clientX - s.x;
          if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(p.clientY - s.y)) return;
          const forward = dir === "rtl" ? dx > 0 : dx < 0;
          go(i + (forward ? 1 : -1));
        }}
      >
        {SLIDES.map((s, idx) => {
          const active = idx === i;
          return (
            <div
              key={s.img}
              role="group"
              aria-roledescription="slide"
              aria-label={t("hero.slide", { n: idx + 1, total: n })}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-500 ${active ? "z-[1] opacity-100" : "opacity-0"}`}
            >
              <Image src={s.img} alt="" fill priority={idx === 0} sizes="(min-width: 1400px) 1336px, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/40 to-black/5 rtl:bg-linear-to-l" />
              <div className="relative flex h-full flex-col justify-center px-6 pb-8 sm:px-12 lg:px-16">
                <span className="mb-3 w-fit rounded bg-plate-red px-2.5 py-1 text-xs font-bold text-white">{t(s.tag)}</span>
                <h2 className="display max-w-[15ch] text-[2.1rem] text-white sm:max-w-[18ch] sm:text-5xl lg:text-6xl">{t(s.title)}</h2>
                <p className="mt-3 line-clamp-2 max-w-md text-sm text-white/90 sm:text-base">{t(s.body)}</p>
                <Link
                  href={s.href}
                  className="mt-5 inline-flex w-fit items-center gap-2 rounded-md bg-plate-red px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-plate-red-dark"
                >
                  {t(s.cta)}
                  <ArrowIcon className="size-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          );
        })}
        <button type="button" className={`${arrow} start-3`} onClick={() => go(i - 1)} aria-label={t("hero.prev")}>
          <ChevronIcon className="size-5 ltr:rotate-180" />
        </button>
        <button type="button" className={`${arrow} end-3`} onClick={() => go(i + 1)} aria-label={t("hero.next")}>
          <ChevronIcon className="size-5 rtl:rotate-180" />
        </button>
        <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center">
          {SLIDES.map((s, idx) => (
            <button
              key={s.img}
              type="button"
              onClick={() => go(idx)}
              aria-label={t("hero.goto", { n: idx + 1 })}
              aria-current={idx === i}
              className="group grid h-8 w-6 place-items-center"
            >
              <span className={`h-2 rounded-full transition-all ${idx === i ? "w-6 bg-white" : "w-2 bg-white/60 group-hover:bg-white"}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
