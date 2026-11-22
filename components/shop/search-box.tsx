"use client";

// Header search with an instant results preview: products, categories, brands, gym membership,
// live classes, coaches, diet plans and articles.
// Combobox pattern: arrow keys move through results, Enter opens one (or searches), Esc closes.
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ProductArt } from "@/components/product-art";
import { CLASS_TYPES, getCoach } from "@/lib/classes";
import { TRAINERS } from "@/lib/coaching";
import { publishedPlans, publishedPosts, useContent } from "@/lib/content";
import { aed } from "@/lib/format";
import { useLocale, type DictKey } from "@/lib/i18n";
import { brands, categories, flavourColors, goalLabels } from "@/lib/mock-data";
import { activeProducts, brandById, categoryById, cheapestVariant } from "@/lib/selectors";
import { useDemoData } from "@/lib/store";
import type { Product } from "@/lib/types";
import { SearchIcon } from "./icons";
import { blogPostPath, classPath, dietPlanPath, productPath, trainerPath } from "@/lib/routes";
import { asset } from "@/lib/asset";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

const GYM_WORDS = ["gym", "join", "member", "membership", "trial", "pass", "ladies", "نادي", "عضوية", "انضم"];

const POPULAR: { key: DictKey; href: string }[] = [
  { key: "search.gym", href: "/join" },
  { key: "search.p.whey", href: "/shop?q=whey" },
  { key: "search.p.creatine", href: "/shop?category=creatine" },
  { key: "search.p.pre", href: "/shop?category=pre-workout" },
  { key: "search.p.vitd", href: "/product/dune-vitamin-d3-k2" },
  { key: "search.p.bars", href: "/shop?category=bars-snacks" },
  { key: "search.p.classes", href: "/classes" },
];

function productScore(p: Product, terms: string[]): number {
  const brand = brandById(p.brandId)?.name ?? "";
  const cat = categoryById(p.categoryId);
  const name = norm(p.name);
  const hay = norm(
    [p.name, brand, cat?.name, cat?.nameAr, p.variants.map((v) => v.flavour ?? "").join(" "), p.goals.map((g) => goalLabels[g]).join(" "), p.description].join(" "),
  );
  let score = 0;
  for (const t of terms) {
    if (!hay.includes(t)) return 0; // every word must match somewhere
    if (name.startsWith(t)) score += 6;
    else if (name.split(/\s+/).some((w) => w.startsWith(t))) score += 4;
    else if (name.includes(t)) score += 3;
    else if (norm(brand).includes(t) || norm(cat?.name ?? "").includes(t)) score += 2;
    else score += 1;
  }
  return score + Math.min(p.reviewCount, 2000) / 10000;
}

type Opt = { id: string; href: string };

export function SearchBox({ id, className = "", onDone }: { id: string; className?: string; onDone?: () => void }) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLFormElement>(null);
  const products = activeProducts(useDemoData().products);
  const content = useContent();
  const listId = `${id}-results`;

  // close whenever the page changes (reset during render, the React-recommended pattern)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setActive(-1);
  }

  const terms = useMemo(() => norm(q.trim()).split(/\s+/).filter(Boolean), [q]);
  const searching = terms.length > 0;

  const results = useMemo(() => {
    if (!searching) return { products: [], total: 0, cats: [], brandHits: [], classes: [], gym: false, coaches: [], plans: [], posts: [] };
    const ranked = products
      .map((p) => ({ p, s: productScore(p, terms) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);
    const has = (s: string) => terms.every((t) => norm(s).includes(t));
    return {
      products: ranked.slice(0, 5).map((x) => x.p),
      total: ranked.length,
      cats: categories.filter((c) => has(c.name) || has(c.nameAr)).slice(0, 3),
      brandHits: brands.filter((b) => has(b.name)).slice(0, 3),
      classes: CLASS_TYPES.filter((c) => has(`${c.name} ${c.nameAr} ${getCoach(c.coachId)?.name ?? ""}`)).slice(0, 2),
      gym: terms.some((t) => GYM_WORDS.some((w) => w.startsWith(t) || t.startsWith(w))),
      coaches: TRAINERS.filter((tr) => has(`${tr.name} ${tr.title} ${tr.specialties.join(" ")}`)).slice(0, 2),
      plans: publishedPlans(content.plans).filter((pl) => has(`${pl.name} ${pl.goalLabel} ${pl.summary}`)).slice(0, 2),
      posts: publishedPosts(content.posts).filter((po) => has(`${po.title} ${po.excerpt} ${po.category}`)).slice(0, 2),
    };
  }, [products, terms, searching, content]);

  // flat list of navigable options, in visual order
  const options: Opt[] = useMemo(() => {
    if (!searching) return POPULAR.map((p) => ({ id: `${id}-pop-${p.key}`, href: p.href }));
    const all: Opt[] = [
      ...results.products.map((p) => ({ id: `${id}-p-${p.id}`, href: productPath(p.slug) })),
      ...results.cats.map((c) => ({ id: `${id}-c-${c.id}`, href: `/shop?category=${c.slug}` })),
      ...results.brandHits.map((b) => ({ id: `${id}-b-${b.id}`, href: `/shop?brand=${b.id}` })),
      ...(results.gym ? [{ id: `${id}-gym`, href: "/join" }] : []),
      ...results.classes.map((c) => ({ id: `${id}-k-${c.slug}`, href: classPath(c.slug) })),
      ...results.coaches.map((c) => ({ id: `${id}-t-${c.id}`, href: trainerPath(c.id) })),
      ...results.plans.map((pl) => ({ id: `${id}-d-${pl.slug}`, href: dietPlanPath(pl.slug) })),
      ...results.posts.map((po) => ({ id: `${id}-a-${po.slug}`, href: blogPostPath(po.slug) })),
    ];
    if (results.total > 0) all.push({ id: `${id}-all`, href: `/shop?q=${encodeURIComponent(q.trim())}` });
    return all;
  }, [searching, results, id, q]);

  const go = (href: string) => {
    setOpen(false);
    setActive(-1);
    router.push(href);
    onDone?.();
  };

  const submit = () => {
    const v = q.trim();
    go(v ? `/shop?q=${encodeURIComponent(v)}` : "/shop");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (!options.length) return;
      setActive((i) => (e.key === "ArrowDown" ? (i + 1) % options.length : i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && options[active]) go(options[active].href);
      else submit();
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      }
    }
  };

  const optCls = (optId: string) =>
    `flex w-full items-center gap-3 rounded-md px-3 py-2 text-start ${options[active]?.id === optId ? "bg-band" : "hover:bg-band"}`;
  const hover = (optId: string) => () => setActive(options.findIndex((o) => o.id === optId));
  const heading = "px-3 pb-1 pt-3 text-xs font-semibold text-steel";
  const showPanel = open && (searching || options.length > 0);

  return (
    <form
      ref={wrapRef}
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t("nav.search")}
      </label>
      <input
        id={id}
        type="search"
        value={q}
        autoComplete="off"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showPanel && active >= 0 ? options[active]?.id : undefined}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
        placeholder={t("nav.search")}
        className="h-11 w-full rounded-md border border-[#cfd3d8] bg-white ps-4 pe-12 text-sm text-iron placeholder:text-steel/80 focus:border-iron"
      />
      <button type="submit" aria-label={t("hdr.search")} className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-e-md bg-plate-red text-white transition-colors hover:bg-plate-red-dark">
        <SearchIcon className="size-5" />
      </button>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          aria-label={t("nav.search")}
          // keep focus in the input while clicking a result
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-[min(75vh,560px)] overflow-y-auto rounded-lg border border-line bg-white p-1.5 shadow-[0_12px_32px_rgba(26,29,33,0.14)]"
        >
          {!searching && (
            <>
              <p className={heading}>{t("search.popular")}</p>
              <div className="flex flex-wrap gap-2 px-3 pb-3 pt-1">
                {POPULAR.map((p) => {
                  const oid = `${id}-pop-${p.key}`;
                  const on = options[active]?.id === oid;
                  return (
                    <Link
                      key={p.key}
                      id={oid}
                      role="option"
                      aria-selected={on}
                      href={p.href}
                      onClick={() => go(p.href)}
                      onMouseEnter={hover(oid)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium ${on ? "border-iron bg-band" : "border-line hover:border-iron"}`}
                    >
                      <SearchIcon className="size-3.5 text-steel" />
                      {t(p.key)}
                    </Link>
                  );
                })}
              </div>
            </>
          )}

          {searching && results.products.length > 0 && (
            <>
              <p className={heading}>{t("search.products")}</p>
              {results.products.map((p) => {
                const v = cheapestVariant(p);
                const oid = `${id}-p-${p.id}`;
                const brand = brandById(p.brandId)?.name ?? "";
                const sale = v.compareAt && v.compareAt > v.price;
                return (
                  <Link key={p.id} id={oid} role="option" aria-selected={options[active]?.id === oid} href={productPath(p.slug)} onClick={() => go(productPath(p.slug))} onMouseEnter={hover(oid)} className={optCls(oid)}>
                    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-[#f4f5f6]">
                      <ProductArt image={p.image} form={p.form} color={p.labelColor} accent={v.flavour ? flavourColors[v.flavour] : undefined} brand={brand} name={p.name} className="size-12" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-iron">{p.name}</span>
                      <span className="block truncate text-xs text-steel">
                        {brand} · {locale === "ar" ? categoryById(p.categoryId)?.nameAr : categoryById(p.categoryId)?.name}
                      </span>
                    </span>
                    <span className="tabular shrink-0 text-end text-sm font-bold">
                      <span className={sale ? "text-plate-red" : "text-iron"}>{aed(v.price)}</span>
                      {sale && <span className="block text-[11px] font-normal text-steel line-through">{aed(v.compareAt!)}</span>}
                    </span>
                  </Link>
                );
              })}
            </>
          )}

          {searching && (results.cats.length > 0 || results.brandHits.length > 0) && (
            <>
              <p className={heading}>{t("search.categories")}</p>
              <div className="flex flex-wrap gap-2 px-3 pb-2 pt-1">
                {results.cats.map((c) => {
                  const oid = `${id}-c-${c.id}`;
                  const on = options[active]?.id === oid;
                  return (
                    <Link key={c.id} id={oid} role="option" aria-selected={on} href={`/shop?category=${c.slug}`} onClick={() => go(`/shop?category=${c.slug}`)} onMouseEnter={hover(oid)} className={`inline-flex h-9 items-center rounded-full border px-3.5 text-[13px] font-medium ${on ? "border-iron bg-band" : "border-line hover:border-iron"}`}>
                      {locale === "ar" ? c.nameAr : c.name}
                    </Link>
                  );
                })}
                {results.brandHits.map((b) => {
                  const oid = `${id}-b-${b.id}`;
                  const on = options[active]?.id === oid;
                  return (
                    <Link key={b.id} id={oid} role="option" aria-selected={on} href={`/shop?brand=${b.id}`} onClick={() => go(`/shop?brand=${b.id}`)} onMouseEnter={hover(oid)} className={`inline-flex h-9 items-center rounded-full border px-3.5 text-[13px] font-medium ${on ? "border-iron bg-band" : "border-line hover:border-iron"}`}>
                      {b.name}
                    </Link>
                  );
                })}
              </div>
            </>
          )}

          {searching && results.gym && (
            <Link id={`${id}-gym`} role="option" aria-selected={options[active]?.id === `${id}-gym`} href="/join" onClick={() => go("/join")} onMouseEnter={hover(`${id}-gym`)} className={`${optCls(`${id}-gym`)} mt-1`}>
              <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-iron">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/banners/hero-3.jpg")} alt="" className="size-full object-cover" loading="lazy" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-iron">{t("nav.join")}</span>
                <span className="block truncate text-xs text-steel">{t("search.gymBody")}</span>
              </span>
            </Link>
          )}

          {searching && results.classes.length > 0 && (
            <>
              <p className={heading}>{t("search.classes")}</p>
              {results.classes.map((c) => {
                const oid = `${id}-k-${c.slug}`;
                return (
                  <Link key={c.slug} id={oid} role="option" aria-selected={options[active]?.id === oid} href={classPath(c.slug)} onClick={() => go(classPath(c.slug))} onMouseEnter={hover(oid)} className={optCls(oid)}>
                    <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-iron">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(c.image)} alt="" className="size-full object-cover" loading="lazy" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-iron">{locale === "ar" ? c.nameAr : c.name}</span>
                      <span className="block truncate text-xs text-steel">
                        {getCoach(c.coachId)?.name} · {c.durationMin} min
                      </span>
                    </span>
                  </Link>
                );
              })}
            </>
          )}

          {searching && results.coaches.length > 0 && (
            <>
              <p className={heading}>{t("search.coaches")}</p>
              {results.coaches.map((c) => {
                const oid = `${id}-t-${c.id}`;
                return (
                  <Link key={c.id} id={oid} role="option" aria-selected={options[active]?.id === oid} href={trainerPath(c.id)} onClick={() => go(trainerPath(c.id))} onMouseEnter={hover(oid)} className={optCls(oid)}>
                    <span className="size-10 shrink-0 overflow-hidden rounded-full bg-band">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(c.image)} alt="" className="size-full object-cover" loading="lazy" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-iron">{c.name}</span>
                      <span className="block truncate text-xs text-steel">
                        {c.title} · {aed(c.pricePerSession)}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </>
          )}

          {searching && results.plans.length > 0 && (
            <>
              <p className={heading}>{t("search.plans")}</p>
              {results.plans.map((pl) => {
                const oid = `${id}-d-${pl.slug}`;
                return (
                  <Link key={pl.slug} id={oid} role="option" aria-selected={options[active]?.id === oid} href={dietPlanPath(pl.slug)} onClick={() => go(dietPlanPath(pl.slug))} onMouseEnter={hover(oid)} className={optCls(oid)}>
                    <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-band">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(`/diet/${pl.slug}.jpg`)} alt="" className="size-full object-cover" loading="lazy" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-iron">{pl.name}</span>
                      <span className="block truncate text-xs text-steel">
                        {pl.durationWeeks} weeks · {aed(pl.price)}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </>
          )}

          {searching && results.posts.length > 0 && (
            <>
              <p className={heading}>{t("search.articles")}</p>
              {results.posts.map((po) => {
                const oid = `${id}-a-${po.slug}`;
                return (
                  <Link key={po.slug} id={oid} role="option" aria-selected={options[active]?.id === oid} href={blogPostPath(po.slug)} onClick={() => go(blogPostPath(po.slug))} onMouseEnter={hover(oid)} className={optCls(oid)}>
                    <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-band">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(po.cover)} alt="" className="size-full object-cover" loading="lazy" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-iron">{po.title}</span>
                      <span className="block truncate text-xs text-steel">
                        {po.category} · {po.readMin} min read
                      </span>
                    </span>
                  </Link>
                );
              })}
            </>
          )}

          {searching && results.total > 0 && (
            <Link
              id={`${id}-all`}
              role="option"
              aria-selected={options[active]?.id === `${id}-all`}
              href={`/shop?q=${encodeURIComponent(q.trim())}`}
              onClick={() => go(`/shop?q=${encodeURIComponent(q.trim())}`)}
              onMouseEnter={hover(`${id}-all`)}
              className={`mt-1 flex items-center justify-between rounded-md border-t border-line px-3 py-3 text-sm font-semibold text-plate-red ${options[active]?.id === `${id}-all` ? "bg-band" : "hover:bg-band"}`}
            >
              {t("search.seeAll", { q: q.trim(), n: results.total })}
              <span aria-hidden="true" className="rtl:rotate-180">›</span>
            </Link>
          )}

          {searching &&
            results.total === 0 &&
            !results.gym &&
            [results.cats, results.brandHits, results.classes, results.coaches, results.plans, results.posts].every((l) => l.length === 0) && (
            <div className="px-3 py-4 text-sm">
              <p className="font-semibold text-iron">{t("search.none", { q: q.trim() })}</p>
              <p className="mt-1 text-steel">{t("search.noneHint")}</p>
              <Link href="/shop" onClick={() => go("/shop")} className="mt-3 inline-block font-semibold text-plate-red hover:underline">
                {t("search.browseAll")}
              </Link>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
