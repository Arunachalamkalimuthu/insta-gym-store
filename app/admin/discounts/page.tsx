"use client";

import { useState } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import { DiscountsIcon, PlusIcon } from "@/components/admin/icons";
import { showToast } from "@/components/admin/toast";
import {
  btnPrimary, btnSecondary, btnSm, cardCls, EmptyState, Field, inputCls, Loading, PageHeader, Panel, tableCls, tableWrap, td, tdR, th, thR, Toggle, trStatic,
} from "@/components/admin/ui";
import { aed, formatDate } from "@/lib/format";
import { catalog, useDemoData, useHydrated } from "@/lib/store";
import type { Coupon } from "@/lib/types";

interface Draft {
  original?: string;
  code: string;
  type: Coupon["type"];
  value: string;
  minSubtotal: string;
  active: boolean;
  uses: number;
  expiresAt?: string;
}

const TYPE_LABEL: Record<Coupon["type"], string> = { percent: "Percent off", fixed: "Fixed amount off", "free-delivery": "Free delivery" };
const blank: Draft = { code: "", type: "percent", value: "10", minSubtotal: "0", active: true, uses: 0 };

const describe = (c: Coupon) =>
  c.type === "percent" ? `${c.value}% off` : c.type === "fixed" ? `${aed(c.value)} off` : "Free delivery";

export default function DiscountsPage() {
  const hydrated = useHydrated();
  const { coupons } = useDemoData();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!hydrated) return <Loading />;

  const startEdit = (c: Coupon) => {
    setErrors({});
    setDraft({ original: c.code, code: c.code, type: c.type, value: String(c.value), minSubtotal: String(c.minSubtotal), active: c.active, uses: c.uses, expiresAt: c.expiresAt });
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const code = draft.code.trim().toUpperCase().replace(/\s+/g, "");
    const value = Number(draft.value);
    const min = Number(draft.minSubtotal || 0);
    const err: Record<string, string> = {};
    if (!code) err.code = "Enter a code.";
    else if (coupons.some((c) => c.code === code && c.code !== draft.original)) err.code = "That code already exists.";
    if (draft.type !== "free-delivery") {
      if (!(value > 0)) err.value = "Enter a value above 0.";
      else if (draft.type === "percent" && value > 100) err.value = "A percentage can't be above 100.";
    }
    if (!(min >= 0)) err.minSubtotal = "Enter 0 or more.";
    setErrors(err);
    if (Object.keys(err).length) return;
    catalog.saveCoupon(
      { code, type: draft.type, value: draft.type === "free-delivery" ? 0 : value, minSubtotal: min, active: draft.active, uses: draft.uses, expiresAt: draft.expiresAt },
      draft.original,
    );
    showToast("Discount saved");
    setDraft(null);
  };

  return (
    <>
      <PageHeader
        title="Discounts"
        sub="Codes customers can enter at checkout."
        actions={
          !draft && (
            <button type="button" className={btnPrimary} onClick={() => { setErrors({}); setDraft({ ...blank }); }}>
              <PlusIcon /> Add discount code
            </button>
          )
        }
      />

      {draft && (
        <Panel title={draft.original ? `Edit ${draft.original}` : "New discount code"} className="mb-4">
          <form onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Code" error={errors.code}>
              <input className={`${inputCls} uppercase`} value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })} />
            </Field>
            <Field label="Type">
              <select className={inputCls} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Coupon["type"] })}>
                {(Object.keys(TYPE_LABEL) as Coupon["type"][]).map((t) => (
                  <option key={t} value={t}>{TYPE_LABEL[t]}</option>
                ))}
              </select>
            </Field>
            <Field label={draft.type === "percent" ? "Value (%)" : "Value (AED)"} error={errors.value}>
              <input className={`${inputCls} tabular`} inputMode="decimal" disabled={draft.type === "free-delivery"} value={draft.type === "free-delivery" ? "" : draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} />
            </Field>
            <Field label="Minimum subtotal (AED)" error={errors.minSubtotal}>
              <input className={`${inputCls} tabular`} inputMode="decimal" value={draft.minSubtotal} onChange={(e) => setDraft({ ...draft, minSubtotal: e.target.value })} />
            </Field>
            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
              <Toggle checked={draft.active} onChange={(v) => setDraft({ ...draft, active: v })} label="Code is active" />
              <span className="text-sm">{draft.active ? "Active: customers can use it" : "Inactive: checkout rejects it"}</span>
            </div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
              <button type="submit" className={btnPrimary}>Save discount</button>
              <button type="button" className={btnSecondary} onClick={() => setDraft(null)}>Discard changes</button>
            </div>
          </form>
        </Panel>
      )}

      <div className={cardCls}>
        {coupons.length === 0 ? (
          <EmptyState
            icon={<DiscountsIcon size={20} />}
            title="No discount codes yet"
            action={
              <button type="button" className={btnPrimary} onClick={() => { setErrors({}); setDraft({ ...blank }); }}>
                <PlusIcon /> Add discount code
              </button>
            }
          >
            Create a code such as WELCOME10 and customers can enter it at checkout.
          </EmptyState>
        ) : (
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={th}>Code</th>
                  <th className={th}>Discount</th>
                  <th className={thR}>Minimum</th>
                  <th className={thR}>Uses</th>
                  <th className={th}>Active</th>
                  <th className={th}><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.code} className={trStatic}>
                    <td className={`${td} font-mono font-semibold`}>
                      {c.code}
                      {c.expiresAt && <span className="block font-sans text-xs font-normal text-steel">Expires {formatDate(c.expiresAt)}</span>}
                    </td>
                    <td className={td}>{describe(c)}</td>
                    <td className={tdR}>{c.minSubtotal ? aed(c.minSubtotal) : "None"}</td>
                    <td className={tdR}>{c.uses}</td>
                    <td className={td}>
                      <Toggle checked={c.active} label={`${c.code} is active`} onChange={(v) => catalog.saveCoupon({ ...c, active: v })} />
                    </td>
                    <td className={td}>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button type="button" className={`${btnSecondary} ${btnSm}`} onClick={() => startEdit(c)}>Edit</button>
                        <ConfirmInline
                          label="Delete"
                          message={`Delete ${c.code}?`}
                          confirmLabel="Yes, delete"
                          keepLabel="Keep code"
                          onConfirm={() => { catalog.deleteCoupon(c.code); showToast("Discount deleted"); }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
