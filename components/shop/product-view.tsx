"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { ProductArt } from "@/components/product-art";
import { aed, discountPercent } from "@/lib/format";
import { useLocale } from "@/lib/i18n";
import { flavourColors } from "@/lib/mock-data";
import { activeProducts, brandById, categoryById, cheapestVariant, flavoursOf, sizesOf, totalStock } from "@/lib/selectors";
import { cart, useDemoData } from "@/lib/store";
import type { Product } from "@/lib/types";
import { CashIcon, CheckIcon, ChevronIcon, PlusIcon, ReturnIcon, ShieldIcon, TruckIcon, ZoomIcon } from "./icons";
import { NutritionPanel } from "./nutrition-panel";
import { Price } from "./price";
import { ProductCard } from "./product-card";
import { QtyStepper } from "./qty-stepper";
import { Rail } from "./rail";
import { Reviews } from "./reviews";
import { Stars } from "./stars";
import { btnDark, btnPrimary, inputCls, wrap } from "./ui";
import { productPath } from "@/lib/routes";

const chip = "rounded-md border px-3 py-2 text-sm font-medium transition-colors";
const chipOn = "border-iron bg-iron text-white";
const chipOff = "border-[#cfd3d8] bg-white hover:border-iron";

// ---------------- gallery ----------------
function Gallery({ product, accent, out }: { product: Product; accent?: string; out: boolean }) {
  const { t } = useLocale();
  const [shot, setShot] = useState<"photo" | "facts">("photo");
  const zoomRef = useRef<HTMLDivElement>(null);
  const brand = brandById(product.brandId);
  const thumb = (on: boolean) => `grid size-16 place-items-center overflow-hidden rounded-md border-2 bg-[#f4f5f6] ${on ? "border-plate-red" : "border-line hover:border-iron"}`;

  return (
    <div className="lg:sticky lg:top-40 lg:self-start">
      <div
        className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-[#f4f5f6]"
        onMouseMove={(e) => {
          const el = zoomRef.current;
          if (!el) return;
          const r = e.currentTarget.getBoundingClientRect();
          el.style.setProperty("--ox", `${((e.clientX - r.left) / r.width) * 100}%`);
          el.style.setProperty("--oy", `${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        {shot === "photo" ? (
          <>
            <div ref={zoomRef} className="size-full transition-transform duration-200 lg:cursor-zoom-in lg:group-hover:scale-[1.8]" style={{ transformOrigin: "var(--ox, 50%) var(--oy, 50%)" }}>
              <ProductArt
                image={product.image}
                priority
                form={product.form}
                color={product.labelColor}
                accent={accent}
                brand={brand?.name ?? ""}
                name={product.name}
                className={`size-full ${out ? "opacity-50 grayscale" : ""}`}
              />
            </div>
            <span className="pointer-events-none absolute bottom-3 start-3 hidden items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs text-steel lg:inline-flex lg:group-hover:hidden">
              <ZoomIcon className="size-4" />
              {t("pdp.zoomHint")}
            </span>
          </>
        ) : (
          <div className="grid size-full place-items-center overflow-auto bg-white p-4">
            <NutritionPanel product={product} />
          </div>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setShot("photo")} aria-pressed={shot === "photo"} aria-label={t("pdp.photo")} className={thumb(shot === "photo")}>
          <ProductArt image={product.image} form={product.form} color={product.labelColor} accent={accent} brand={brand?.name ?? ""} name={product.name} className="size-full" />
        </button>
        <button type="button" onClick={() => setShot("facts")} aria-pressed={shot === "facts"} aria-label={t("pdp.facts")} className={`${thumb(shot === "facts")} text-[8.5px] font-bold leading-[1.1] text-iron`}>
          <span className="rounded-sm border-2 border-iron bg-white px-0.5 py-1.5 text-center">{t("pdp.facts")}</span>
        </button>
      </div>
    </div>
  );
}

// ---------------- delivery estimate ----------------
function DeliveryBox({ subtotal }: { subtotal: number }) {
  const { t } = useLocale();
  const id = useId();
  const settings = useDemoData().settings;
  const [emirate, setEmirate] = useState("Dubai");
  const zone = settings.zones.find((z) => z.emirate === emirate) ?? settings.zones[0];
  const free = subtotal >= settings.freeDeliveryThreshold;
  const threshold = aed(settings.freeDeliveryThreshold);
  return (
    <div className="rounded-lg border border-line p-4">
      <div className="flex items-center gap-3">
        <TruckIcon className="size-6 shrink-0 text-plate-red" />
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
          <label htmlFor={id} className="text-sm font-bold">
            {t("pdp.deliverTo")}
          </label>
          <select id={id} value={emirate} onChange={(e) => setEmirate(e.target.value)} className={`${inputCls} !w-auto !py-1.5`}>
            {settings.zones.map((z) => (
              <option key={z.emirate} value={z.emirate}>
                {z.emirate}
              </option>
            ))}
          </select>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm" aria-live="polite">
        <div className="flex justify-between gap-3">
          <dt className="text-steel">{t("pdp.eta")}</dt>
          <dd className="font-semibold">{zone.standardEta}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-steel">{t("pdp.fee")}</dt>
          <dd className="tabular font-semibold">{free ? t("cart.free") : aed(zone.standardFee)}</dd>
        </div>
        {zone.expressFee != null && (
          <div className="flex justify-between gap-3">
            <dt className="text-steel">{t("pdp.express")}</dt>
            <dd className="text-end">
              <span className="tabular font-semibold">{aed(zone.expressFee)}</span>
              <span className="block text-xs text-steel">{zone.expressEta}</span>
            </dd>
          </div>
        )}
      </dl>
      <p className="mt-2 text-xs font-semibold text-plate-green">{t("pdp.freeOver", { v: threshold })}</p>
    </div>
  );
}

// ---------------- frequently bought together ----------------
const COMPANION: Record<string, string> = {
  protein: "creatine",
  creatine: "protein",
  "pre-workout": "amino",
  amino: "creatine",
  gainers: "creatine",
  vitamins: "protein",
  snacks: "protein",
  accessories: "protein",
};

function pickCompanions(product: Product, all: Product[]): Product[] {
  const pool = all.filter((p) => p.id !== product.id && totalStock(p) > 0);
  const best = (cat: string, not: string[] = []) =>
    pool.filter((p) => p.categoryId === cat && !not.includes(p.id)).sort((a, b) => b.reviewCount - a.reviewCount)[0];
  const a = best(COMPANION[product.categoryId] ?? "protein");
  const b = best(product.categoryId === "accessories" ? "creatine" : "accessories", a ? [a.id] : []) ?? best(product.categoryId, a ? [a.id] : []);
  return [a, b].filter((x): x is Product => !!x);
}

function FrequentlyBought({ product, selected }: { product: Product; selected: { variantId: string; price: number } }) {
  const { t } = useLocale();
  const all = useDemoData().products;
  const companions = useMemo(() => pickCompanions(product, activeProducts(all)), [product, all]);
  const [off, setOff] = useState<Set<string>>(new Set());
  if (companions.length === 0) return null;

  const items = [
    { product, variantId: selected.variantId, price: selected.price, isThis: true },
    ...companions.map((p) => {
      const v = cheapestVariant(p);
      return { product: p, variantId: v.id, price: v.price, isThis: false };
    }),
  ];
  const chosen = items.filter((i) => !off.has(i.product.id));
  const total = chosen.reduce((s, i) => s + i.price, 0);
  const toggle = (id: string) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section aria-labelledby="fbt-title" className="rounded-lg border border-line p-4 lg:p-6">
      <h2 id="fbt-title" className="display mb-4 text-2xl sm:text-3xl">
        {t("pdp.fbt")}
      </h2>
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem] lg:items-center">
        <ul className="flex flex-wrap items-stretch gap-2 sm:flex-nowrap sm:gap-3">
          {items.map((it, idx) => {
            const on = !off.has(it.product.id);
            const brand = brandById(it.product.brandId);
            return (
              <li key={it.product.id} className="flex min-w-0 flex-1 basis-[42%] items-center gap-2 sm:basis-0 sm:gap-3">
                {idx > 0 && <PlusIcon className="hidden size-5 shrink-0 text-steel sm:block" />}
                <div className={`relative min-w-0 flex-1 rounded-lg border p-2 ${on ? "border-iron" : "border-line opacity-60"}`}>
                  <label className="absolute start-2 top-2 z-10 grid size-6 cursor-pointer place-items-center rounded bg-white/90">
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={it.isThis}
                      onChange={() => toggle(it.product.id)}
                      className="size-4 accent-plate-red"
                      aria-label={it.isThis ? t("pdp.thisItem") : it.product.name}
                    />
                  </label>
                  <div className="bg-[#f4f5f6]">
                    <ProductArt image={it.product.image} form={it.product.form} color={it.product.labelColor} brand={brand?.name ?? ""} name={it.product.name} className="aspect-square w-full" />
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-xs font-semibold leading-5">
                    {it.isThis ? <span className="text-plate-red">{t("pdp.thisItem")}: </span> : null}
                    {it.isThis ? it.product.name : <Link href={productPath(it.product.slug)} className="hover:underline">{it.product.name}</Link>}
                  </p>
                  <p className="tabular text-sm font-bold">{aed(it.price)}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="rounded-lg bg-band p-4">
          <p className="text-sm text-steel">{t("pdp.totalFor", { n: chosen.length })}</p>
          <p className="tabular text-2xl font-bold">{aed(total)}</p>
          <button
            type="button"
            onClick={() => chosen.forEach((i) => cart.add(i.product.id, i.variantId, 1))}
            className={`${btnPrimary} mt-3 w-full`}
          >
            {t("pdp.addAll")}
          </button>
        </div>
      </div>
    </section>
  );
}

// ---------------- tabs ----------------
type TabId = "description" | "nutrition" | "usage" | "warnings" | "reviews";

export function ProductView({ product }: { product: Product }) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const all = useDemoData().products;
  const [variantId, setVariantId] = useState(() => cheapestVariant(product).id);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<TabId>("description");
  const tabsRef = useRef<HTMLDivElement>(null);

  const variant = product.variants.find((v) => v.id === variantId) ?? cheapestVariant(product);
  const flavours = flavoursOf(product);
  const sizes = sizesOf(product);
  const brand = brandById(product.brandId);
  const category = categoryById(product.categoryId);
  const out = variant.stock <= 0;
  const max = Math.max(1, variant.stock);
  const q = Math.min(qty, max);
  const accent = variant.flavour ? flavourColors[variant.flavour] : undefined;
  const pct = discountPercent(variant);
  const saving = variant.compareAt && pct ? variant.compareAt - variant.price : 0;
  const tabby = Math.round((variant.price / 4) * 100) / 100;

  const pick = (flavour: string | undefined, size: string) => {
    const next =
      product.variants.find((v) => v.flavour === flavour && v.size === size) ??
      product.variants.find((v) => flavour === undefined || v.flavour === flavour) ??
      variant;
    setVariantId(next.id);
  };

  const related = useMemo(() => {
    const act = activeProducts(all).filter((p) => p.id !== product.id);
    const same = act.filter((p) => p.categoryId === product.categoryId);
    const rest = act.filter((p) => p.categoryId !== product.categoryId && p.featured);
    return [...same, ...rest].slice(0, 10);
  }, [all, product]);

  const tabs: { id: TabId; label: string }[] = [
    { id: "description", label: t("product.description") },
    { id: "nutrition", label: t("product.nutrition") },
    { id: "usage", label: t("product.howToUse") },
    { id: "warnings", label: t("product.warnings") },
    { id: "reviews", label: t("pdp.reviewsTab", { n: product.reviewCount }) },
  ];
  const onTabKey = (e: React.KeyboardEvent) => {
    const idx = tabs.findIndex((x) => x.id === tab);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const flip = locale === "ar" ? -1 : 1;
    const next = tabs[(idx + step * flip + tabs.length) % tabs.length];
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  const addToCart = () => cart.add(product.id, variant.id, q);
  const buyNow = () => {
    cart.add(product.id, variant.id, q, false);
    router.push("/checkout");
  };

  return (
    <div className="pb-20 lg:pb-0">
      <div className={`${wrap} py-4 lg:py-6`}>
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-steel">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:underline">
                {t("common.home")}
              </Link>
            </li>
            {category && (
              <li className="flex items-center gap-1">
                <ChevronIcon className="size-3 rtl:rotate-180" />
                <Link href={`/shop?category=${category.slug}`} className="hover:underline">
                  {locale === "ar" ? category.nameAr : category.name}
                </Link>
              </li>
            )}
            <li className="flex min-w-0 items-center gap-1" aria-current="page">
              <ChevronIcon className="size-3 shrink-0 rtl:rotate-180" />
              <span className="truncate text-iron">{product.name}</span>
            </li>
          </ol>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
          <Gallery product={product} accent={accent} out={out} />

          <div>
            <Link href={`/shop?brand=${product.brandId}`} className="text-sm font-semibold text-plate-red hover:underline">
              {brand?.name}
            </Link>
            <h1 className="mt-1 text-2xl font-bold leading-tight sm:text-[1.75rem]">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars rating={product.rating} size="size-4" />
              <span className="tabular text-sm font-semibold">{product.rating.toFixed(1)}</span>
              <button
                type="button"
                className="text-sm text-steel underline underline-offset-2 hover:text-iron"
                onClick={() => {
                  setTab("reviews");
                  requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
                }}
              >
                <span className="tabular">{product.reviewCount}</span> {t("product.reviews")}
              </button>
              <span className="text-xs text-steel">
                {t("pdp.sku")}: <span className="tabular">{variant.sku}</span>
              </span>
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <Price variant={variant} size="lg" badge />
              {saving > 0 && <p className="tabular mt-1 text-sm font-semibold text-plate-green">{t("pdp.save", { v: aed(saving) })}</p>}
              <p className="mt-0.5 text-xs text-steel">{t("product.vatIncl")}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-1.5 rounded-md bg-band px-3 py-2 text-[13px]">
                <span className="tabular">{t("pdp.tabby", { v: aed(tabby) })}</span>
                <span className="rounded bg-[#3bffc8] px-1.5 py-0.5 text-xs font-extrabold text-iron" lang="en" dir="ltr">
                  tabby
                </span>
              </p>
            </div>

            {flavours.length > 0 && (
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-bold">
                  {t("product.flavour")}: <span className="font-normal text-steel">{variant.flavour}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {flavours.map((f) => {
                    const on = variant.flavour === f;
                    return (
                      <button key={f} type="button" aria-pressed={on} onClick={() => pick(f, variant.size)} className={`${chip} inline-flex items-center gap-2 ${on ? chipOn : chipOff}`}>
                        <span aria-hidden="true" className="size-4 rounded-full border border-black/20" style={{ background: flavourColors[f] ?? "#d9dcd6" }} />
                        {f}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {sizes.length > 1 && (
              <fieldset className="mt-4">
                <legend className="mb-2 text-sm font-bold">
                  {t("product.size")}: <span className="font-normal text-steel">{variant.size}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => {
                    const on = variant.size === s;
                    return (
                      <button key={s} type="button" aria-pressed={on} onClick={() => pick(variant.flavour, s)} className={`${chip} ${on ? chipOn : chipOff}`}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <p className={`mt-4 flex items-center gap-1.5 text-sm font-semibold ${out || variant.stock <= 5 ? "text-plate-red-dark" : "text-plate-green"}`} role="status">
              {!out && <CheckIcon className="size-4" />}
              {out ? t("product.outOfStock") : variant.stock <= 5 ? t("product.onlyLeft", { n: variant.stock }) : t("product.inStock")}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <QtyStepper value={q} max={max} onChange={setQty} label={t("product.qty")} />
              <button type="button" disabled={out} onClick={addToCart} className={`${btnPrimary} h-11 min-w-40 flex-1`}>
                {out ? t("product.outOfStock") : t("product.addToCart")}
              </button>
              <button type="button" disabled={out} onClick={buyNow} className={`${btnDark} h-11 flex-1 disabled:bg-steel/30 sm:min-w-32`}>
                {t("pdp.buyNow")}
              </button>
            </div>

            <div className="mt-5">
              <DeliveryBox subtotal={variant.price * q} />
            </div>

            <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-semibold">
              {[
                [ShieldIcon, "usp.authentic"],
                [CashIcon, "usp.cod"],
                [ReturnIcon, "usp.returns"],
              ].map(([Icon, key]) => {
                const I = Icon as typeof ShieldIcon;
                return (
                  <li key={key as string} className="flex flex-col items-center gap-1.5 rounded-lg bg-band px-2 py-3">
                    <I className="size-6 text-plate-red" />
                    <span className="leading-tight">{t(key as "usp.cod")}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-8 lg:mt-12">
          <FrequentlyBought product={product} selected={{ variantId: variant.id, price: variant.price }} />
        </div>

        <div ref={tabsRef} className="mt-8 scroll-mt-40 lg:mt-12">
          <div role="tablist" aria-label={t("pdp.details")} onKeyDown={onTabKey} className="no-scrollbar -mx-4 flex overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
            {tabs.map((x) => (
              <button
                key={x.id}
                id={`tab-${x.id}`}
                role="tab"
                type="button"
                aria-selected={tab === x.id}
                aria-controls={`panel-${x.id}`}
                tabIndex={tab === x.id ? 0 : -1}
                onClick={() => setTab(x.id)}
                className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${tab === x.id ? "border-plate-red text-plate-red" : "border-transparent text-steel hover:text-iron"}`}
              >
                {x.label}
              </button>
            ))}
          </div>
          <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="py-6">
            {tab === "description" && (
              <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <p className="max-w-prose text-[15px] leading-relaxed">{product.description}</p>
                <div>
                  <h3 className="mb-2 text-sm font-bold">{t("pdp.highlights")}</h3>
                  <ul className="space-y-2">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex gap-2 text-sm">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-plate-green" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {tab === "nutrition" && <NutritionPanel product={product} />}
            {tab === "usage" && <p className="max-w-prose text-[15px] leading-relaxed">{product.howToUse}</p>}
            {tab === "warnings" && <p className="max-w-prose text-[15px] leading-relaxed text-steel">{product.warnings || "—"}</p>}
            {tab === "reviews" && <Reviews product={product} />}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-band">
          <div className={`${wrap} py-8 lg:py-10`}>
            <h2 className="display mb-4 text-2xl sm:text-4xl">{t("product.related")}</h2>
            <Rail>{related.map((p) => <ProductCard key={p.id} product={p} />)}</Rail>
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-2.5 shadow-[0_-4px_14px_rgba(26,29,33,0.08)] lg:hidden">
        <div className="min-w-0">
          <p className="tabular text-lg font-bold leading-tight text-iron">{aed(variant.price)}</p>
          {saving > 0 && <p className="tabular text-xs text-steel line-through">{aed(variant.compareAt ?? 0)}</p>}
        </div>
        <button type="button" disabled={out} onClick={addToCart} className={`${btnPrimary} h-11 flex-1`}>
          {out ? t("product.outOfStock") : t("product.addToCart")}
        </button>
      </div>
    </div>
  );
}
