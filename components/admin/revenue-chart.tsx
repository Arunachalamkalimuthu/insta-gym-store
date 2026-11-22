"use client";

import { useEffect, useRef, useState } from "react";
import { aed } from "@/lib/format";

interface Day {
  date: string;
  revenue: number;
  orders: number;
}

// Drawn at the container's real pixel width so labels stay 11px at any screen size.
const H = 260;
const M = { top: 12, right: 4, bottom: 28, left: 44 };

function niceMax(v: number): number {
  if (v <= 0) return 100;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

const tickLabel = (v: number) => (v === 0 ? "0" : v >= 1000 ? `${Math.round((v / 1000) * 10) / 10}k` : String(Math.round(v)));
const dayLabel = (iso: string) => new Date(iso).toLocaleDateString("en-AE", { day: "numeric", month: "short" });
const dayLong = (iso: string) =>
  new Date(iso).toLocaleDateString("en-AE", { weekday: "short", day: "numeric", month: "short" });

/** Bar with only the top corners rounded. */
function barPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h);
  return `M${x} ${y + h}V${y + rr}Q${x} ${y} ${x + rr} ${y}H${x + w - rr}Q${x + w} ${y} ${x + w} ${y + rr}V${y + h}Z`;
}

export function RevenueChart({ data }: { data: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const max = niceMax(Math.max(...data.map((d) => d.revenue), 0));
  const ticks = [0, 1, 2, 3].map((i) => (max / 3) * i);
  const iw = W - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const slot = iw / data.length;
  const barW = Math.max(3, Math.min(28, slot * 0.62));
  const labelEvery = data.length <= 7 ? 1 : slot >= 34 ? 2 : slot >= 18 ? 5 : 7;
  const y = (v: number) => M.top + ih - (v / max) * ih;
  const todayIdx = data.length - 1;
  const act = active != null ? data[active] : null;
  const actX = active != null ? M.left + slot * active + slot / 2 : 0;

  return (
    <div className="relative" ref={wrapRef}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="block w-full"
        role="group"
        aria-label={`Revenue by day, last ${data.length} days, in AED`}
        onMouseLeave={() => setActive(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#dfe2e6" : "#eef0f2"} strokeWidth={1} />
            <text x={M.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--steel)" className="tabular">
              {tickLabel(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = M.left + slot * i + (slot - barW) / 2;
          const h = Math.max(d.revenue > 0 ? 3 : 0, (d.revenue / max) * ih);
          const isToday = i === todayIdx;
          return (
            <g key={d.date}>
              <rect
                x={M.left + slot * i}
                y={M.top}
                width={slot}
                height={ih}
                rx={6}
                fill={active === i ? "rgba(26,29,33,0.045)" : "transparent"}
                tabIndex={0}
                role="img"
                aria-label={`${dayLong(d.date)}: ${aed(d.revenue)}, ${d.orders} orders`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="outline-none focus-visible:stroke-plate-blue focus-visible:stroke-2"
              />
              {h > 0 && (
                <path
                  d={barPath(x, M.top + ih - h, barW, h, 5)}
                  fill={isToday ? "var(--plate-red)" : active === i ? "#4b5560" : "#9aa4b0"}
                  pointerEvents="none"
                />
              )}
              {i % labelEvery === (data.length - 1) % labelEvery && (
                <text
                  x={M.left + slot * i + slot / 2}
                  y={H - 9}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={isToday ? 600 : 400}
                  fill={isToday ? "var(--iron)" : "var(--steel)"}
                >
                  {isToday ? "Today" : dayLabel(d.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {act && (
        <div
          className="pointer-events-none absolute top-1 z-10 w-40 -translate-x-1/2 rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-[0_8px_24px_rgba(16,24,40,0.12)]"
          style={{ left: `clamp(84px, ${(actX / W) * 100}%, calc(100% - 84px))` }}
        >
          <p className="font-semibold text-iron">{dayLong(act.date)}</p>
          <p className="tabular mt-0.5 text-iron">{aed(act.revenue)}</p>
          <p className="tabular text-steel">
            {act.orders} {act.orders === 1 ? "order" : "orders"}
          </p>
        </div>
      )}
    </div>
  );
}
