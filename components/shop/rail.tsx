"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/lib/i18n";
import { ChevronIcon } from "./icons";

/** Horizontal scroller with snap and prev/next buttons on desktop. Items get a responsive basis. */
export function Rail({ children, itemClass = "basis-[46%] sm:basis-[31%] lg:basis-[calc(20%-0.8rem)]" }: { children: ReactNode[]; itemClass?: string }) {
  const { t, dir } = useLocale();
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: pos < 4, end: pos > max - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, children.length]);

  const go = (forward: boolean) => {
    const el = ref.current;
    if (!el) return;
    const sign = (forward ? 1 : -1) * (dir === "rtl" ? -1 : 1);
    el.scrollBy({ left: sign * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const btn =
    "absolute top-[34%] z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-iron shadow-md transition-opacity hover:bg-band disabled:pointer-events-none disabled:opacity-0 lg:grid";
  return (
    <div className="relative">
      <button type="button" className={`${btn} -start-4`} onClick={() => go(false)} disabled={edge.start} aria-label={t("common.prev")}>
        <ChevronIcon className="size-5 ltr:rotate-180" />
      </button>
      <ul ref={ref} onScroll={measure} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:gap-4 lg:px-0">
        {children.map((c, i) => (
          <li key={i} className={`min-w-0 shrink-0 grow-0 snap-start ${itemClass}`}>
            {c}
          </li>
        ))}
      </ul>
      <button type="button" className={`${btn} -end-4`} onClick={() => go(true)} disabled={edge.end} aria-label={t("common.next")}>
        <ChevronIcon className="size-5 rtl:rotate-180" />
      </button>
    </div>
  );
}
