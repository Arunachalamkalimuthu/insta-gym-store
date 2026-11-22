"use client";

import { useState } from "react";
import { TrashIcon, PlusIcon } from "./icons";
import { btnSecondary, Field, inputCls, Panel, tableCls, th } from "./ui";

export interface DraftVariant {
  id: string;
  sku: string;
  flavour: string;
  size: string;
  price: string;
  compareAt: string;
  stock: string;
}

let seq = 0;
export const newVariantId = () => `v-${Date.now().toString(36)}${(seq++).toString(36)}`;

export const blankVariant = (): DraftVariant => ({
  id: newVariantId(),
  sku: "",
  flavour: "",
  size: "",
  price: "",
  compareAt: "",
  stock: "0",
});

export type VariantErrors = Record<string, Partial<Record<"size" | "price" | "compareAt" | "stock", string>>>;

const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const code = (s: string, n: number) => s.replace(/[^a-zA-Z0-9]/g, "").slice(0, n).toUpperCase();

export function VariantsEditor({
  variants,
  onChange,
  errors,
  generalError,
  skuPrefix,
}: {
  variants: DraftVariant[];
  onChange: (v: DraftVariant[]) => void;
  errors: VariantErrors;
  generalError?: string;
  skuPrefix: string;
}) {
  const [flavours, setFlavours] = useState("");
  const [sizes, setSizes] = useState("");

  const patch = (id: string, p: Partial<DraftVariant>) => onChange(variants.map((v) => (v.id === id ? { ...v, ...p } : v)));

  const generate = () => {
    const fl = split(flavours);
    const sz = split(sizes);
    if (!fl.length && !sz.length) return;
    const basePrice = variants.find((v) => v.price)?.price ?? "";
    const existing = new Set(variants.map((v) => `${v.flavour}|${v.size}`));
    const made: DraftVariant[] = [];
    for (const f of fl.length ? fl : [""]) {
      for (const s of sz.length ? sz : [""]) {
        if (existing.has(`${f}|${s}`)) continue;
        made.push({
          id: newVariantId(),
          sku: [skuPrefix, code(f, 3), code(s, 6)].filter(Boolean).join("-"),
          flavour: f,
          size: s,
          price: basePrice,
          compareAt: "",
          stock: "0",
        });
      }
    }
    // A single untouched blank row is replaced by the generated set.
    const keep = variants.filter((v) => v.sku || v.flavour || v.size || v.price);
    onChange([...keep, ...made]);
  };

  const cell = "border-b border-line px-2 py-2";
  return (
    <Panel title="Variants" flush>
      <div className="grid gap-3 border-b border-line p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Flavours (comma separated)">
          <input className={inputCls} placeholder="Vanilla, Chocolate, Strawberry" value={flavours} onChange={(e) => setFlavours(e.target.value)} />
        </Field>
        <Field label="Sizes (comma separated)">
          <input className={inputCls} placeholder="1 kg, 2 kg" value={sizes} onChange={(e) => setSizes(e.target.value)} />
        </Field>
        <button type="button" className={btnSecondary} onClick={generate}>
          Generate variants
        </button>
      </div>
      {generalError && (
        <p role="alert" className="px-5 pt-3 text-sm font-medium text-plate-red">{generalError}</p>
      )}
      <div className="overflow-x-auto">
        <table className={`${tableCls} min-w-[720px]`}>
          <thead>
            <tr>
              <th className={th}>Flavour</th>
              <th className={th}>Size</th>
              <th className={th}>SKU</th>
              <th className={th}>Price (AED)</th>
              <th className={th}>Compare-at</th>
              <th className={th}>Stock</th>
              <th className={th}><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {variants.map((v, i) => {
              const e = errors[v.id] ?? {};
              const n = i + 1;
              return (
                <tr key={v.id} className="align-top">
                  <td className={cell}>
                    <input className={inputCls} aria-label={`Variant ${n} flavour`} value={v.flavour} onChange={(ev) => patch(v.id, { flavour: ev.target.value })} />
                  </td>
                  <td className={cell}>
                    <input className={inputCls} aria-label={`Variant ${n} size`} value={v.size} onChange={(ev) => patch(v.id, { size: ev.target.value })} />
                    {e.size && <p role="alert" className="mt-1 text-xs text-plate-red">{e.size}</p>}
                  </td>
                  <td className={cell}>
                    <input className={inputCls} aria-label={`Variant ${n} SKU`} value={v.sku} onChange={(ev) => patch(v.id, { sku: ev.target.value })} />
                  </td>
                  <td className={cell}>
                    <input className={`${inputCls} tabular`} inputMode="decimal" aria-label={`Variant ${n} price`} value={v.price} onChange={(ev) => patch(v.id, { price: ev.target.value })} />
                    {e.price && <p role="alert" className="mt-1 text-xs text-plate-red">{e.price}</p>}
                  </td>
                  <td className={cell}>
                    <input className={`${inputCls} tabular`} inputMode="decimal" aria-label={`Variant ${n} compare-at price`} value={v.compareAt} onChange={(ev) => patch(v.id, { compareAt: ev.target.value })} />
                    {e.compareAt && <p role="alert" className="mt-1 text-xs text-plate-red">{e.compareAt}</p>}
                  </td>
                  <td className={cell}>
                    <input className={`${inputCls} tabular`} inputMode="numeric" aria-label={`Variant ${n} stock`} value={v.stock} onChange={(ev) => patch(v.id, { stock: ev.target.value })} />
                    {e.stock && <p role="alert" className="mt-1 text-xs text-plate-red">{e.stock}</p>}
                  </td>
                  <td className={cell}>
                    <button type="button" aria-label={`Remove variant ${n}`} className="grid size-9 place-items-center rounded-lg text-steel hover:bg-[#fdf0f0] hover:text-plate-red focus-visible:outline-2 focus-visible:outline-plate-blue" onClick={() => onChange(variants.filter((x) => x.id !== v.id))}>
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line p-4">
        <button type="button" className={btnSecondary} onClick={() => onChange([...variants, blankVariant()])}>
          <PlusIcon /> Add variant
        </button>
      </div>
    </Panel>
  );
}
