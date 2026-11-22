"use client";

import { useState } from "react";
import { aed } from "@/lib/format";
import { buyLivePass, LIVE_PASS_PRICE, passActive, useLivePasses, useNow } from "@/lib/classes";
import { useCurrentUser } from "@/lib/auth";
import { CheckIcon } from "@/components/shop/icons";
import { btnPrimary, wrap } from "@/components/shop/ui";
import { fmtDateLong, useS } from "./common";

export function PassBand() {
  const { s, f, locale } = useS();
  const user = useCurrentUser();
  const passes = useLivePasses();
  const now = useNow();
  const [done, setDone] = useState(false);
  const active = now ? passActive(passes, user?.id, now) : null;
  const perks = [s.passPerk1, s.passPerk2, s.passPerk3, s.passPerk4];

  return (
    <section id="pass" className="scroll-mt-24 bg-iron text-white">
      <div className={`${wrap} grid gap-8 py-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-14`}>
        <div>
          <p className="text-sm font-bold text-[#ff8a90]">{s.passKicker}</p>
          <h2 className="display mt-2 text-[2rem] sm:text-5xl">{s.passTitle}</h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/80">{s.passBody}</p>
          <ul className="mt-5 space-y-2.5">
            {perks.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-[15px]">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-plate-red">
                  <CheckIcon className="size-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-white p-6 text-iron sm:p-8">
          <p className="text-sm font-semibold text-steel">{s.passName}</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="display tabular text-5xl">{aed(LIVE_PASS_PRICE)}</span>
            <span className="text-steel">{s.perMonth}</span>
          </p>
          <p className="mt-1 text-sm text-steel">{s.passFine}</p>
          {active ? (
            <div role="status" className="mt-5 rounded-md border border-[#bfe5cd] bg-[#e5f6ec] p-4 text-sm text-[#13693a]">
              <p className="font-bold">{done ? s.passBought : s.passActive}</p>
              <p className="mt-0.5">{f(s.passUntil, { date: fmtDateLong(active.expiresAt, locale) })}</p>
            </div>
          ) : (
            <button
              type="button"
              className={`${btnPrimary} mt-5 min-h-12 w-full`}
              onClick={() => {
                buyLivePass(user?.id);
                setDone(true);
              }}
            >
              {f(s.buyPassBtn, { price: aed(LIVE_PASS_PRICE) })}
            </button>
          )}
          <p className="mt-3 text-center text-xs font-semibold text-steel">{s.demoNoPayment}</p>
        </div>
      </div>
    </section>
  );
}
