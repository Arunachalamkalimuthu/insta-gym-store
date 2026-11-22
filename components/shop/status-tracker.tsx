"use client";

import { ORDER_FLOW, ORDER_STATUS_LABEL, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";
import { CheckIcon } from "./icons";

export function StatusTracker({ order }: { order: Pick<Order, "status" | "timeline"> }) {
  const cancelled = order.status === "cancelled";
  const reached = new Set(order.timeline.map((e) => e.status));
  const currentIdx = ORDER_FLOW.indexOf(order.status);
  const at = (s: string) => order.timeline.find((e) => e.status === s)?.at;
  const cancelledAt = at("cancelled");
  return (
    <div>
      {cancelled && (
        <div role="status" className="mb-4 border-s-4 border-plate-red bg-band px-4 py-3">
          <p className="font-bold text-plate-red-dark">{ORDER_STATUS_LABEL.cancelled}</p>
          {cancelledAt && <p className="text-xs text-steel">{formatDate(cancelledAt, true)}</p>}
        </div>
      )}
      <ol className="relative">
        {ORDER_FLOW.map((s, i) => {
          const done = cancelled ? reached.has(s) : i <= currentIdx;
          const current = !cancelled && i === currentIdx;
          const time = at(s);
          return (
            <li key={s} className="relative flex gap-3 pb-6 last:pb-0" aria-current={current ? "step" : undefined}>
              {i < ORDER_FLOW.length - 1 && (
                <span aria-hidden="true" className={`absolute start-[13px] top-7 bottom-0 w-0.5 ${done && !current ? "bg-iron" : "bg-line"}`} />
              )}
              <span
                aria-hidden="true"
                className={`relative grid size-7 shrink-0 place-items-center rounded-full border-2 ${
                  current ? "border-plate-red bg-plate-red text-white" : done ? "border-iron bg-iron text-white" : "border-line bg-white"
                }`}
              >
                {done && <CheckIcon className="size-3.5" />}
              </span>
              <div className="pt-0.5">
                <p className={`text-sm ${current ? "font-bold" : done ? "font-semibold" : "text-steel"}`}>{ORDER_STATUS_LABEL[s]}</p>
                {time && done && <p className="text-xs text-steel">{formatDate(time, true)}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
