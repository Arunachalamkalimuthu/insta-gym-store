"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductArt } from "@/components/product-art";
import { flavourColors, brands, categories, goalLabels } from "@/lib/mock-data";
import { slugify } from "@/lib/format";
import { catalog, useDemoData } from "@/lib/store";
import type { Goal, NutritionRow, Product, ProductForm as Form } from "@/lib/types";
import { ConfirmInline } from "./confirm-inline";
import { ChevronDownIcon, PlusIcon, TrashIcon } from "./icons";
import { PhotoPicker } from "./photo-picker";
import { showToast } from "./toast";
import { blankVariant, DraftVariant, VariantErrors, VariantsEditor } from "./variants-editor";
import { btnPrimary, btnSecondary, cardCls, Field, inputCls, Panel, textareaCls, Toggle } from "./ui";

const FORMS: { id: Form; label: string }[] = [
  { id: "tub", label: "Tub" },
  { id: "bottle", label: "Bottle" },
  { id: "capsules", label: "Capsules" },
  { id: "bar", label: "Bar" },
  { id: "shaker", label: "Shaker" },
];
const SWATCHES = ["#1a1d21", "#d7262e", "#1f4fbf", "#f2c230", "#1e9a55", "#ffffff", "#5B3A29", "#e8546b", "#7a4bd1"];

const toDraft = (p: Product): DraftVariant[] =>
  p.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    flavour: v.flavour ?? "",
    size: v.size,
    price: String(v.price),
    compareAt: v.compareAt ? String(v.compareAt) : "",
    stock: String(v.stock),
  }));

export function ProductForm({ initial }: { initial?: Product }) {
  const router = useRouter();
  const { products } = useDemoData();
  const isNew = !initial;

  const [name, setName] = useState(initial?.name ?? "");
  const [brandId, setBrandId] = useState(initial?.brandId ?? brands[0].id);
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0].id);
  const [goals, setGoals] = useState<Goal[]>(initial?.goals ?? []);
  const [status, setStatus] = useState<Product["status"]>(initial?.status ?? "draft");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [form, setForm] = useState<Form>(initial?.form ?? "tub");
  const [image, setImage] = useState<string | undefined>(initial?.image);
  const [labelColor, setLabelColor] = useState(initial?.labelColor ?? "#1a1d21");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [highlights, setHighlights] = useState<string[]>(initial?.highlights ?? []);
  const [servingSize, setServingSize] = useState(initial?.servingSize ?? "");
  const [nutrition, setNutrition] = useState<NutritionRow[]>(initial?.nutrition ?? []);
  const [howToUse, setHowToUse] = useState(initial?.howToUse ?? "");
  const [warnings, setWarnings] = useState(initial?.warnings ?? "");
  const [variants, setVariants] = useState<DraftVariant[]>(() => (initial ? toDraft(initial) : [blankVariant()]));
  const [errors, setErrors] = useState<{ name?: string; variants?: string; rows: VariantErrors }>({ rows: {} });

  const library = useMemo(
    () => [...new Set(products.map((p) => p.image).filter((i): i is string => !!i && i.startsWith("/products/")))],
    [products],
  );
  const slugBase = slugify(name) || "new-product";
  const uniqueSlug = () => {
    let s = slugBase;
    let n = 2;
    while (products.some((p) => p.id === s)) s = `${slugBase}-${n++}`;
    return s;
  };
  const previewAccent = variants.find((v) => v.flavour)?.flavour;
  const brandName = brands.find((b) => b.id === brandId)?.name ?? "";

  const validate = () => {
    const rows: VariantErrors = {};
    let name_: string | undefined;
    let general: string | undefined;
    if (!name.trim()) name_ = "Enter a product name.";
    if (variants.length === 0) general = "Add at least one variant.";
    for (const v of variants) {
      const e: VariantErrors[string] = {};
      if (!v.size.trim()) e.size = "Size is required.";
      const price = Number(v.price);
      if (!v.price.trim() || !(price > 0)) e.price = "Price must be above 0.";
      if (v.compareAt.trim() && !(Number(v.compareAt) > price)) e.compareAt = "Must be above the price.";
      if (!/^\d+$/.test(v.stock.trim())) e.stock = "Whole number, 0 or more.";
      if (Object.keys(e).length) rows[v.id] = e;
    }
    setErrors({ name: name_, variants: general, rows });
    return !name_ && !general && Object.keys(rows).length === 0;
  };

  const save = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const slug = initial?.slug ?? uniqueSlug();
    const product: Product = {
      id: initial?.id ?? slug,
      slug,
      name: name.trim(),
      brandId,
      categoryId,
      goals,
      form,
      labelColor,
      image,
      description: description.trim(),
      highlights: highlights.map((h) => h.trim()).filter(Boolean),
      servingSize: servingSize.trim(),
      nutrition: nutrition.filter((r) => r.label.trim()),
      howToUse: howToUse.trim(),
      warnings: warnings.trim(),
      variants: variants.map((v, i) => ({
        id: v.id,
        sku: v.sku.trim() || `${slug.toUpperCase().slice(0, 8)}-${i + 1}`,
        flavour: v.flavour.trim() || undefined,
        size: v.size.trim(),
        price: Number(v.price),
        compareAt: v.compareAt.trim() ? Number(v.compareAt) : undefined,
        stock: Number(v.stock),
      })),
      rating: initial?.rating ?? 0,
      reviewCount: initial?.reviewCount ?? 0,
      reviews: initial?.reviews ?? [],
      status,
      featured,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    };
    catalog.saveProduct(product);
    showToast("Product saved");
    router.push("/admin/products");
  };

  const hasErrors = !!errors.name || !!errors.variants || Object.keys(errors.rows).length > 0;

  return (
    <form onSubmit={save} noValidate className="space-y-5 pb-20">
      {hasErrors && (
        <p role="alert" className="rounded-lg border border-[#f0c4c6] bg-[#fff7f7] px-4 py-3 text-sm font-medium text-plate-red">
          Fix the highlighted fields before saving.
        </p>
      )}

      <PhotoPicker image={image} onChange={setImage} library={library} form={form} color={labelColor} brand={brandName} name={name} />

      <Panel title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" error={errors.name} className="sm:col-span-2" hint={`Web address: /product/${initial?.slug ?? slugBase}`}>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
          </Field>
          <Field label="Brand">
            <select className={inputCls} value={brandId} onChange={(e) => setBrandId(e.target.value)}>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Category">
            <select className={inputCls} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-1 text-xs font-semibold text-steel">Goals</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {(Object.keys(goalLabels) as Goal[]).map((g) => (
                <label key={g} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-plate-red"
                    checked={goals.includes(g)}
                    onChange={(e) => setGoals(e.target.checked ? [...goals, g] : goals.filter((x) => x !== g))}
                  />
                  {goalLabels[g]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
            <div className="flex items-center gap-2">
              <Toggle checked={status === "active"} onChange={(v) => setStatus(v ? "active" : "draft")} label="Product is active" />
              <span className="text-sm">{status === "active" ? "Active: visible in the store" : "Draft: hidden from the store"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Toggle checked={featured} onChange={setFeatured} label="Featured product" />
              <span className="text-sm">Featured on the home page</span>
            </div>
          </div>
        </div>
      </Panel>

      <details className={`group ${cardCls}`}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-3.5 focus-visible:outline-2 focus-visible:outline-plate-blue [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-sm font-semibold">Fallback illustration</span>
            <span className="block text-xs text-steel">Drawn in place of the photo when a product has none.</span>
          </span>
          <span className="text-steel transition-transform group-open:rotate-180">
            <ChevronDownIcon size={16} />
          </span>
        </summary>
        <div className="flex flex-col gap-5 border-t border-line p-5 sm:flex-row">
          <div className="size-36 shrink-0 overflow-hidden rounded-xl border border-line bg-[#f6f7f9]">
            <ProductArt form={form} color={labelColor} accent={previewAccent ? flavourColors[previewAccent] : undefined} brand={brandName} name={name || "Product name"} className="size-full" />
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 text-[13px] font-medium">Shape</p>
            <div role="radiogroup" aria-label="Product form" className="mb-4 flex flex-wrap gap-1.5">
              {FORMS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={form === f.id}
                  onClick={() => setForm(f.id)}
                  className={`h-8 rounded-lg border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-plate-blue ${form === f.id ? "border-iron bg-iron text-white" : "border-[#d5d9de] bg-white hover:bg-[#f6f7f9]"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <p className="mb-1.5 text-[13px] font-medium">Label colour</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Label colour ${c}`}
                  aria-pressed={labelColor.toLowerCase() === c.toLowerCase()}
                  onClick={() => setLabelColor(c)}
                  className={`size-7 rounded-md focus-visible:outline-2 focus-visible:outline-plate-blue ${labelColor.toLowerCase() === c.toLowerCase() ? "ring-2 ring-plate-blue ring-offset-2" : "border border-[#d5d9de]"}`}
                  style={{ background: c }}
                />
              ))}
              <input type="color" aria-label="Custom label colour" value={/^#[0-9a-f]{6}$/i.test(labelColor) ? labelColor : "#1a1d21"} onChange={(e) => setLabelColor(e.target.value)} className="size-7 cursor-pointer rounded-md border border-[#d5d9de] bg-white p-0" />
            </div>
          </div>
        </div>
      </details>

      <Panel title="Description">
        <div className="space-y-4">
          <Field label="Description">
            <textarea className={textareaCls} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div>
            <p className="mb-1 text-xs font-semibold text-steel">Highlights</p>
            <ul className="space-y-2">
              {highlights.map((h, i) => (
                <li key={i} className="flex gap-2">
                  <input className={inputCls} aria-label={`Highlight ${i + 1}`} value={h} onChange={(e) => setHighlights(highlights.map((x, j) => (j === i ? e.target.value : x)))} />
                  <button type="button" aria-label={`Remove highlight ${i + 1}`} className="grid size-9 shrink-0 place-items-center rounded-lg text-steel hover:bg-[#fdf0f0] hover:text-plate-red focus-visible:outline-2 focus-visible:outline-plate-blue" onClick={() => setHighlights(highlights.filter((_, j) => j !== i))}>
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={`${btnSecondary} mt-2`} onClick={() => setHighlights([...highlights, ""])}>
              <PlusIcon /> Add highlight
            </button>
          </div>
        </div>
      </Panel>

      <VariantsEditor
        variants={variants}
        onChange={setVariants}
        errors={errors.rows}
        generalError={errors.variants}
        skuPrefix={slugBase.toUpperCase().replace(/-/g, "").slice(0, 6)}
      />

      <Panel title="Nutrition and usage">
        <div className="space-y-4">
          <Field label="Serving size" className="max-w-sm">
            <input className={inputCls} value={servingSize} onChange={(e) => setServingSize(e.target.value)} placeholder="1 scoop (30 g)" />
          </Field>
          <div>
            <p className="mb-1 text-xs font-semibold text-steel">Nutrition rows</p>
            <ul className="space-y-2">
              {nutrition.map((r, i) => {
                const patch = (p: Partial<NutritionRow>) => setNutrition(nutrition.map((x, j) => (j === i ? { ...x, ...p } : x)));
                return (
                  <li key={i} className="grid grid-cols-[1fr_5.5rem_4.5rem_2.25rem] gap-2 sm:grid-cols-[1fr_8rem_6rem_2.25rem]">
                    <input className={inputCls} aria-label={`Nutrition ${i + 1} label`} placeholder="Protein" value={r.label} onChange={(e) => patch({ label: e.target.value })} />
                    <input className={inputCls} aria-label={`Nutrition ${i + 1} amount`} placeholder="24 g" value={r.amount} onChange={(e) => patch({ amount: e.target.value })} />
                    <input className={inputCls} aria-label={`Nutrition ${i + 1} percent daily value`} placeholder="% DV" value={r.dv ?? ""} onChange={(e) => patch({ dv: e.target.value })} />
                    <button type="button" aria-label={`Remove nutrition row ${i + 1}`} className="grid size-9 place-items-center rounded-lg text-steel hover:bg-[#fdf0f0] hover:text-plate-red focus-visible:outline-2 focus-visible:outline-plate-blue" onClick={() => setNutrition(nutrition.filter((_, j) => j !== i))}>
                      <TrashIcon />
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className={`${btnSecondary} mt-2`} onClick={() => setNutrition([...nutrition, { label: "", amount: "", dv: "" }])}>
              <PlusIcon /> Add nutrition row
            </button>
          </div>
          <Field label="How to use">
            <textarea className={textareaCls} rows={3} value={howToUse} onChange={(e) => setHowToUse(e.target.value)} />
          </Field>
          <Field label="Warnings">
            <textarea className={textareaCls} rows={3} value={warnings} onChange={(e) => setWarnings(e.target.value)} />
          </Field>
        </div>
      </Panel>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <button type="submit" className={btnPrimary}>Save product</button>
        <Link href="/admin/products" className={btnSecondary}>Discard changes</Link>
        {!isNew && initial && (
          <div className="ml-auto">
            <ConfirmInline
              label="Delete product"
              message={`Delete ${initial.name} for good?`}
              confirmLabel="Yes, delete product"
              keepLabel="Keep product"
              onConfirm={() => {
                catalog.deleteProduct(initial.id);
                showToast("Product deleted");
                router.push("/admin/products");
              }}
            />
          </div>
        )}
      </div>
    </form>
  );
}
