"use client";

import { useMemo, useState } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import { SearchIcon, WhatsAppIcon } from "@/components/admin/icons";
import { Kpi } from "@/components/admin/kpi";
import { showToast } from "@/components/admin/toast";
import { btnSecondary, btnSm, cardCls, EmptyState, inputCls, Loading, PageHeader, Pagination, tableCls, tableWrap, td, th, trStatic } from "@/components/admin/ui";
import { aed } from "@/lib/format";
import {
  cancelMembership,
  fmtKey,
  freezeMembership,
  getPlan,
  hhmmLabel,
  monthlyRevenue,
  PLANS,
  renewalDate,
  setTrialStatus,
  slotOf,
  statusOf,
  unfreezeMembership,
  addDays,
  useMembershipState,
  useToday,
  type MemberStatus,
  type TrialStatus,
} from "@/lib/membership";
import { useHydrated } from "@/lib/store";

const PLAN_NAME: Record<string, string> = { monthly: "Monthly", quarterly: "3 months", annual: "12 months", offpeak: "Off-peak" };
const PAGE = 10;

const MEMBER_PILL: Record<MemberStatus, string> = {
  active: "bg-[#e5f6ec] text-[#13693a]",
  frozen: "bg-[#fff4e0] text-[#8a5200]",
  cancelled: "bg-[#eef0f2] text-[#4b525a]",
};
const TRIAL_PILL: Record<TrialStatus, string> = {
  booked: "bg-[#e8effd] text-[#1a43a1]",
  attended: "bg-[#e5f6ec] text-[#13693a]",
  "no-show": "bg-[#fdebec] text-[#a31d24]",
  joined: "bg-[#f1ebfb] text-[#5b34a3]",
};
const TRIAL_LABEL: Record<TrialStatus, string> = { booked: "Booked", attended: "Attended", "no-show": "No-show", joined: "Joined" };

function Pill({ cls, children }: { cls: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

function Phone({ phone, name }: { phone: string; name: string }) {
  const digits = phone.replace(/[^\d]/g, "");
  return (
    <span className="inline-flex items-center gap-2">
      <span className="tabular" dir="ltr">
        {phone}
      </span>
      <a
        href={`https://wa.me/${digits}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${name}`}
        className="grid size-7 place-items-center rounded-md text-plate-green hover:bg-[#e5f6ec] focus-visible:outline-2 focus-visible:outline-plate-blue"
      >
        <WhatsAppIcon />
      </a>
    </span>
  );
}

export function MembersAdmin() {
  const hydrated = useHydrated();
  const { members, trials } = useMembershipState();
  const today = useToday();
  const [tab, setTab] = useState<"members" | "trials">("members");
  const [q, setQ] = useState("");
  const [planF, setPlanF] = useState("all");
  const [statusF, setStatusF] = useState("all");
  const [page, setPage] = useState(1);
  const [tpage, setTpage] = useState(1);

  const kpis = useMemo(() => {
    if (!today) return null;
    const month = today.slice(0, 7);
    // week = Monday to Sunday containing today
    const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
    const from = addDays(today, -dow);
    const to = addDays(from, 6);
    return {
      active: members.filter((m) => statusOf(m, today) === "active").length,
      fresh: members.filter((m) => m.startDate.slice(0, 7) === month || m.createdAt.slice(0, 7) === month).length,
      week: trials.filter((t) => t.date >= from && t.date <= to).length,
      mrr: monthlyRevenue(members, today),
    };
  }, [members, trials, today]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return members
      .filter((m) => {
        const st = statusOf(m, today || "9999-12-31");
        return (
          (planF === "all" || m.plan === planF) &&
          (statusF === "all" || st === statusF) &&
          (!needle || `${m.memberNo} ${m.name} ${m.phone} ${m.email}`.toLowerCase().includes(needle))
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [members, q, planF, statusF, today]);

  const sortedTrials = useMemo(() => [...trials].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)), [trials]);

  if (!hydrated || !kpis) return <Loading />;

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const tcur = Math.min(tpage, Math.max(1, Math.ceil(sortedTrials.length / PAGE)));
  const tshown = sortedTrials.slice((tcur - 1) * PAGE, tcur * PAGE);
  const tabCls = (on: boolean) => `inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold ${on ? "bg-iron text-white" : "text-steel hover:bg-[#f0f2f4]"} focus-visible:outline-2 focus-visible:outline-plate-blue`;

  return (
    <>
      <PageHeader title="Members" sub="Gym memberships and free day passes. Demo data lives in this browser." />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi label="Active members" value={String(kpis.active)} note="Not frozen or cancelled" />
        <Kpi label="New this month" value={String(kpis.fresh)} note="Joined or starting this month" />
        <Kpi label="Trial passes this week" value={String(kpis.week)} note="Monday to Sunday" />
        <Kpi label="Monthly recurring revenue" value={aed(kpis.mrr)} note="Active plans, per-month equivalent" />
      </div>

      <div role="tablist" aria-label="Members and trial passes" className="mb-4 flex gap-1">
        <button type="button" role="tab" id="tab-members" aria-selected={tab === "members"} aria-controls="panel-members" className={tabCls(tab === "members")} onClick={() => setTab("members")}>
          Members ({members.length})
        </button>
        <button type="button" role="tab" id="tab-trials" aria-selected={tab === "trials"} aria-controls="panel-trials" className={tabCls(tab === "trials")} onClick={() => setTab("trials")}>
          Trial passes ({trials.length})
        </button>
      </div>

      {tab === "members" ? (
        <section role="tabpanel" id="panel-members" aria-labelledby="tab-members" className={cardCls}>
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
            <label className="relative min-w-52 flex-1 sm:max-w-xs">
              <span className="sr-only">Search members</span>
              <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-steel">
                <SearchIcon />
              </span>
              <input type="search" className={`${inputCls} !ps-9`} placeholder="Search name, number, phone" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            </label>
            <label>
              <span className="sr-only">Plan</span>
              <select className={`${inputCls} !w-auto`} value={planF} onChange={(e) => { setPlanF(e.target.value); setPage(1); }}>
                <option value="all">All plans</option>
                {PLANS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {PLAN_NAME[p.id]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Status</span>
              <select className={`${inputCls} !w-auto`} value={statusF} onChange={(e) => { setStatusF(e.target.value); setPage(1); }}>
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="frozen">Frozen</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>
            <p className="tabular ms-auto text-sm text-steel" aria-live="polite">
              {rows.length} {rows.length === 1 ? "member" : "members"}
            </p>
          </div>
          {shown.length === 0 ? (
            <EmptyState title="No members match">Try a different search or clear the filters.</EmptyState>
          ) : (
            <div className={tableWrap} tabIndex={0} role="region" aria-label="Members table">
              <table className={tableCls}>
                <thead>
                  <tr>
                    <th className={th}>Member no</th>
                    <th className={th}>Name</th>
                    <th className={th}>Phone</th>
                    <th className={th}>Plan</th>
                    <th className={th}>Status</th>
                    <th className={th}>Start date</th>
                    <th className={th}>Renewal</th>
                    <th className={th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((m) => {
                    const st = statusOf(m, today);
                    return (
                      <tr key={m.id} className={trStatic}>
                        <td className={`${td} tabular font-semibold`} dir="ltr">
                          {m.memberNo}
                        </td>
                        <td className={td}>
                          <span className="block font-medium">{m.name}</span>
                          <span className="block text-xs text-steel">{m.email}</span>
                        </td>
                        <td className={td}>
                          <Phone phone={m.phone} name={m.name} />
                        </td>
                        <td className={td}>
                          {PLAN_NAME[getPlan(m.plan).id]}
                          <span className="tabular ms-1.5 text-xs text-steel">{aed(getPlan(m.plan).price)}</span>
                        </td>
                        <td className={td}>
                          <Pill cls={MEMBER_PILL[st]}>{st === "frozen" && m.frozenUntil ? `Frozen to ${fmtKey(m.frozenUntil)}` : st[0].toUpperCase() + st.slice(1)}</Pill>
                        </td>
                        <td className={`${td} tabular`}>{fmtKey(m.startDate)}</td>
                        <td className={`${td} tabular`}>{st === "cancelled" ? "—" : fmtKey(renewalDate(m, today))}</td>
                        <td className={td}>
                          {st === "cancelled" ? (
                            <span className="text-xs text-steel">No actions</span>
                          ) : (
                            <div className="flex items-center gap-2">
                              {st === "frozen" ? (
                                <button type="button" className={`${btnSecondary} ${btnSm}`} onClick={() => { unfreezeMembership(m.id); showToast(`${m.name} unfrozen`); }}>
                                  Unfreeze
                                </button>
                              ) : (
                                <ConfirmInline label="Freeze 14 days" message={`Freeze ${m.name} for 14 days?`} confirmLabel="Freeze" keepLabel="Keep active" onConfirm={() => { freezeMembership(m.id, 14); showToast(`${m.name} frozen for 14 days`); }} />
                              )}
                              <ConfirmInline label="Cancel" message={`Cancel ${m.name}'s membership?`} confirmLabel="Cancel membership" onConfirm={() => { cancelMembership(m.id); showToast(`${m.name}'s membership cancelled`); }} />
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={cur} pageSize={PAGE} total={rows.length} onPage={setPage} />
        </section>
      ) : (
        <section role="tabpanel" id="panel-trials" aria-labelledby="tab-trials" className={cardCls}>
          {tshown.length === 0 ? (
            <EmptyState title="No trial passes yet">Free day passes booked on the website appear here.</EmptyState>
          ) : (
            <div className={tableWrap} tabIndex={0} role="region" aria-label="Trial passes table">
              <table className={tableCls}>
                <thead>
                  <tr>
                    <th className={th}>Date</th>
                    <th className={th}>Window</th>
                    <th className={th}>Name</th>
                    <th className={th}>Phone</th>
                    <th className={th}>Status</th>
                    <th className={th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tshown.map((t) => {
                    const sl = slotOf(t.slot);
                    const mark = (status: TrialStatus, label: string) => (
                      <button key={status} type="button" className={`${btnSecondary} ${btnSm}`} onClick={() => { setTrialStatus(t.id, status); showToast(`${t.name} marked ${label}`); }}>
                        Mark {label}
                      </button>
                    );
                    return (
                      <tr key={t.id} className={trStatic}>
                        <td className={`${td} tabular`}>{fmtKey(t.date)}</td>
                        <td className={`${td} tabular text-steel`}>
                          {hhmmLabel(sl.from)} – {hhmmLabel(sl.to)}
                        </td>
                        <td className={td}>
                          <span className="block font-medium">{t.name}</span>
                          <span className="block text-xs text-steel">{t.code}</span>
                        </td>
                        <td className={td}>
                          <Phone phone={t.phone} name={t.name} />
                        </td>
                        <td className={td}>
                          <Pill cls={TRIAL_PILL[t.status]}>{TRIAL_LABEL[t.status]}</Pill>
                        </td>
                        <td className={td}>
                          <div className="flex items-center gap-2">
                            {t.status === "booked" && (
                              <>
                                {mark("attended", "attended")}
                                {mark("no-show", "no-show")}
                                {mark("joined", "joined")}
                              </>
                            )}
                            {t.status === "attended" && (
                              <>
                                {mark("joined", "joined")}
                                {mark("no-show", "no-show")}
                              </>
                            )}
                            {(t.status === "no-show" || t.status === "joined") && <span className="text-xs text-steel">No actions</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={tcur} pageSize={PAGE} total={sortedTrials.length} onPage={setTpage} />
        </section>
      )}
    </>
  );
}
