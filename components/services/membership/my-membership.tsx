"use client";

import Link from "next/link";
import { useState } from "react";
import { AccountShell, AccountSkeleton, EmptyPanel, useRequireUser } from "@/components/account/ui";
import { btnPrimary, btnSecondary } from "@/components/shop/ui";
import { aed } from "@/lib/format";
import {
  cancelMembership,
  fmtKey,
  FREEZE_OPTIONS,
  freezeLeft,
  freezeMembership,
  getPlan,
  renewalDate,
  statusOf,
  unfreezeMembership,
  useMyMembership,
  useToday,
} from "@/lib/membership";
import { CheckBullet, fmt, includesOf, MemberCard, useS } from "./common";

export function MyMembership() {
  const { s, locale } = useS();
  const user = useRequireUser();
  const m = useMyMembership(user);
  const today = useToday();
  const [ask, setAsk] = useState<number | "cancel" | null>(null);

  if (!user || !today) return <AccountSkeleton />;

  if (!m) {
    return (
      <AccountShell title={s.mmTitle} sub={s.mmSub}>
        <EmptyPanel title={s.mmEmptyT} body={s.mmEmptyB}>
          <Link href="/join" className={`${btnPrimary} min-h-12`}>
            {s.joinNow}
          </Link>
          <Link href="/join/trial" className={`${btnSecondary} min-h-12`}>
            {s.bookTrial}
          </Link>
        </EmptyPanel>
      </AccountShell>
    );
  }

  const plan = getPlan(m.plan);
  const status = statusOf(m, today);
  const frozen = status === "frozen";
  const left = freezeLeft(m);
  const renew = renewalDate(m, today);
  const statusText = frozen ? fmt(s.mmStatusFrozen, { date: fmtKey(m.frozenUntil ?? today, locale) }) : s.mmStatusActive;
  const row = "flex items-baseline justify-between gap-4 border-b border-line py-3 text-sm last:border-b-0";
  const panel = "rounded-xl border border-line bg-white p-5";
  const confirmBox = "mt-4 rounded-lg border border-[#f0c4c6] bg-[#fff7f7] p-4";

  return (
    <AccountShell title={s.mmTitle} sub={s.mmSub}>
      <div className="grid gap-6 xl:grid-cols-[28rem_1fr] xl:items-start">
        <MemberCard name={m.name} memberNo={m.memberNo} planLabel={s.plan[plan.id].name} validFrom={fmtKey(m.startDate, locale)} status={statusText} s={s} frozen={frozen} />

        <div className="space-y-5">
          <section className={panel} aria-labelledby="mm-details">
            <h2 id="mm-details" className="sr-only">
              {s.mmPlan}
            </h2>
            <dl>
              <div className={row}>
                <dt className="text-steel">{s.mmPlan}</dt>
                <dd className="font-semibold">{s.plan[plan.id].name}</dd>
              </div>
              <div className={row}>
                <dt className="text-steel">{s.mmStatus}</dt>
                <dd className={`font-semibold ${frozen ? "text-[#7a5b00]" : "text-plate-green"}`}>{statusText}</dd>
              </div>
              <div className={row}>
                <dt className="text-steel">{plan.upfront ? s.mmEnds : s.mmRenews}</dt>
                <dd className="tabular font-semibold">{fmtKey(renew, locale)}</dd>
              </div>
              <div className={row}>
                <dt className="text-steel">{s.mmBilling}</dt>
                <dd className="tabular font-semibold">{plan.upfront ? fmt(s.paidUpfront, { n: plan.months }) + ` · ${aed(plan.price)}` : `${aed(plan.price)}${s.perMonth}`}</dd>
              </div>
            </dl>
            <h3 className="mt-5 text-sm font-bold">{s.mmPerks}</h3>
            <ul className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
              {includesOf(s, plan).map((l) => (
                <CheckBullet key={l}>{l}</CheckBullet>
              ))}
            </ul>
          </section>

          {frozen ? (
            <section className={panel} aria-labelledby="mm-unfreeze">
              <h2 id="mm-unfreeze" className="text-lg font-bold">
                {s.mmFreezeT}
              </h2>
              <p className="mt-1 text-sm text-steel">{s.mmUnfreezeB}</p>
              <button type="button" className={`${btnPrimary} mt-4 min-h-12`} onClick={() => unfreezeMembership(m.id)}>
                {s.mmUnfreeze}
              </button>
            </section>
          ) : (
            <section className={panel} aria-labelledby="mm-freeze">
              <h2 id="mm-freeze" className="text-lg font-bold">
                {s.mmFreezeT}
              </h2>
              <p className="mt-1 text-sm text-steel">{fmt(s.mmFreezeB, { n: left })}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {FREEZE_OPTIONS.map((n) => (
                  <button key={n} type="button" disabled={n > left} aria-pressed={ask === n} onClick={() => setAsk(n)} className={`${btnSecondary} min-h-11 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-iron`}>
                    {fmt(s.mmFreezeN, { n })}
                  </button>
                ))}
              </div>
              {typeof ask === "number" && (
                <div role="alertdialog" aria-label={fmt(s.mmFreezeAsk, { n: ask })} className={confirmBox}>
                  <p className="text-sm font-semibold">{fmt(s.mmFreezeAsk, { n: ask })}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`${btnPrimary} min-h-11`}
                      onClick={() => {
                        freezeMembership(m.id, ask);
                        setAsk(null);
                      }}
                    >
                      {s.mmFreezeConfirm}
                    </button>
                    <button type="button" className={`${btnSecondary} min-h-11`} onClick={() => setAsk(null)}>
                      {s.mmKeep}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          <section className={panel} aria-labelledby="mm-cancel">
            <h2 id="mm-cancel" className="text-lg font-bold">
              {s.mmCancel}
            </h2>
            <p className="mt-1 text-sm text-steel">{s.mmCancelB}</p>
            {ask === "cancel" ? (
              <div role="alertdialog" aria-label={s.mmCancelAsk} className={confirmBox}>
                <p className="text-sm font-semibold">{s.mmCancelAsk}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={`${btnPrimary} min-h-11`}
                    onClick={() => {
                      cancelMembership(m.id);
                      setAsk(null);
                    }}
                  >
                    {s.mmCancelConfirm}
                  </button>
                  <button type="button" className={`${btnSecondary} min-h-11`} onClick={() => setAsk(null)}>
                    {s.mmKeep}
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="mt-4 inline-flex min-h-11 items-center rounded-md border border-[#f0c4c6] px-4 text-sm font-semibold text-plate-red-dark hover:bg-[#fdf0f0]" onClick={() => setAsk("cancel")}>
                {s.mmCancel}
              </button>
            )}
          </section>
        </div>
      </div>
    </AccountShell>
  );
}
