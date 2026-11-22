"use client";

import { useState } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import { showToast } from "@/components/admin/toast";
import { btnPrimary, Field, inputCls, Loading, PageHeader, Panel, tableCls, td, th } from "@/components/admin/ui";
import { catalog, useDemoData, useHydrated } from "@/lib/store";
import type { Settings } from "@/lib/types";

interface ZoneDraft {
  emirate: string;
  standardFee: string;
  standardEta: string;
  expressOffered: boolean;
  expressFee: string;
  expressEta: string;
}

function SettingsForm({ settings }: { settings: Settings }) {
  const [free, setFree] = useState(String(settings.freeDeliveryThreshold));
  const [cod, setCod] = useState(String(settings.codFee));
  const [low, setLow] = useState(String(settings.lowStockThreshold));
  const [zones, setZones] = useState<ZoneDraft[]>(() =>
    settings.zones.map((z) => ({
      emirate: z.emirate,
      standardFee: String(z.standardFee),
      standardEta: z.standardEta,
      expressOffered: z.expressFee != null,
      expressFee: z.expressFee != null ? String(z.expressFee) : "",
      expressEta: z.expressEta ?? "",
    })),
  );
  const [errors, setErrors] = useState<string[]>([]);

  const patch = (i: number, p: Partial<ZoneDraft>) => setZones(zones.map((z, j) => (j === i ? { ...z, ...p } : z)));
  const ok = (s: string) => s.trim() !== "" && Number(s) >= 0 && Number.isFinite(Number(s));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const err: string[] = [];
    if (!ok(free)) err.push("Free delivery threshold must be 0 or more.");
    if (!ok(cod)) err.push("Cash on delivery fee must be 0 or more.");
    if (!ok(low) || !Number.isInteger(Number(low))) err.push("Low-stock threshold must be a whole number.");
    for (const z of zones) {
      if (!ok(z.standardFee)) err.push(`${z.emirate}: standard fee must be 0 or more.`);
      if (z.expressOffered && !ok(z.expressFee)) err.push(`${z.emirate}: express fee must be 0 or more.`);
    }
    setErrors(err);
    if (err.length) return;
    catalog.updateSettings({
      freeDeliveryThreshold: Number(free),
      codFee: Number(cod),
      lowStockThreshold: Number(low),
      zones: zones.map((z) => ({
        emirate: z.emirate as Settings["zones"][number]["emirate"],
        standardFee: Number(z.standardFee),
        standardEta: z.standardEta.trim(),
        expressFee: z.expressOffered ? Number(z.expressFee) : null,
        expressEta: z.expressOffered ? z.expressEta.trim() : null,
      })),
    });
    showToast("Settings saved");
  };

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      {errors.length > 0 && (
        <ul role="alert" className="rounded-lg border border-[#f0c4c6] bg-[#fff7f7] px-4 py-3 text-sm font-medium text-plate-red">
          {errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      )}
      <Panel title="Store rules">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Free delivery from (AED)" hint="Standard delivery is free at or above this subtotal.">
            <input className={`${inputCls} tabular`} inputMode="decimal" value={free} onChange={(e) => setFree(e.target.value)} />
          </Field>
          <Field label="Cash on delivery fee (AED)" hint="Added to COD orders. 0 means no fee.">
            <input className={`${inputCls} tabular`} inputMode="decimal" value={cod} onChange={(e) => setCod(e.target.value)} />
          </Field>
          <Field label="Low-stock threshold (units)" hint="Variants at or below this show as low stock.">
            <input className={`${inputCls} tabular`} inputMode="numeric" value={low} onChange={(e) => setLow(e.target.value)} />
          </Field>
        </div>
      </Panel>
      <Panel title="Delivery zones" flush>
        <div className="overflow-x-auto">
          <table className={`${tableCls} min-w-[820px]`}>
            <thead>
              <tr>
                <th className={th}>Emirate</th>
                <th className={th}>Standard fee (AED)</th>
                <th className={th}>Standard ETA</th>
                <th className={th}>Express</th>
                <th className={th}>Express fee (AED)</th>
                <th className={th}>Express ETA</th>
              </tr>
            </thead>
            <tbody>
              {zones.map((z, i) => (
                <tr key={z.emirate}>
                  <td className={`${td} font-semibold whitespace-nowrap`}>{z.emirate}</td>
                  <td className="border-b border-line px-2 py-2"><input className={`${inputCls} tabular w-24`} inputMode="decimal" aria-label={`${z.emirate} standard fee`} value={z.standardFee} onChange={(e) => patch(i, { standardFee: e.target.value })} /></td>
                  <td className="border-b border-line px-2 py-2"><input className={inputCls} aria-label={`${z.emirate} standard ETA`} value={z.standardEta} onChange={(e) => patch(i, { standardEta: e.target.value })} /></td>
                  <td className={td}>
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <input type="checkbox" className="size-4 accent-plate-red" checked={z.expressOffered} onChange={(e) => patch(i, { expressOffered: e.target.checked, expressFee: e.target.checked && !z.expressFee ? "30" : z.expressFee })} />
                      {z.expressOffered ? "Offered" : "Not offered"}
                    </label>
                  </td>
                  <td className="border-b border-line px-2 py-2"><input className={`${inputCls} tabular w-24`} inputMode="decimal" aria-label={`${z.emirate} express fee`} disabled={!z.expressOffered} value={z.expressOffered ? z.expressFee : ""} onChange={(e) => patch(i, { expressFee: e.target.value })} /></td>
                  <td className="border-b border-line px-2 py-2"><input className={inputCls} aria-label={`${z.emirate} express ETA`} disabled={!z.expressOffered} value={z.expressOffered ? z.expressEta : ""} onChange={(e) => patch(i, { expressEta: e.target.value })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <button type="submit" className={btnPrimary}>Save settings</button>
    </form>
  );
}

export default function SettingsPage() {
  const hydrated = useHydrated();
  const { settings } = useDemoData();
  if (!hydrated) return <Loading />;
  return (
    <>
      <PageHeader title="Settings" sub="Delivery, fees and stock alerts." />
      <SettingsForm key={JSON.stringify(settings)} settings={settings} />
      <Panel title="Reset demo data" className="mt-6">
        <p className="mb-3 max-w-xl text-sm text-steel">
          Puts the products, orders, discounts and settings back to the original sample data and empties the shop cart. Everything you changed in this demo is lost.
        </p>
        <ConfirmInline
          label="Reset demo data"
          message="Replace everything with the original sample data?"
          confirmLabel="Yes, reset everything"
          keepLabel="Keep my changes"
          onConfirm={() => { catalog.resetDemo(); showToast("Demo data reset"); }}
        />
      </Panel>
    </>
  );
}
