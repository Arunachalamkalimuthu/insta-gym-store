"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { ProductArt } from "@/components/product-art";
import { useLocale, type DictKey } from "@/lib/i18n";
import { brands, categories } from "@/lib/mock-data";
import { activeProducts } from "@/lib/selectors";
import { useDemoData } from "@/lib/store";
import type { Goal } from "@/lib/types";
import { ArrowIcon, BoltIcon, CashIcon, DumbbellIcon, FlameIcon, LeafIcon, MoonIcon, ReturnIcon, ShieldIcon, TruckIcon } from "./icons";
import { Skeleton, btnDark, inputCls, wrap } from "./ui";

// ---------------- USP strip ----------------
const USPS: { icon: typeof TruckIcon; title: DictKey; body: DictKey }[] = [
  { icon: TruckIcon, title: "usp.delivery", body: "usp.delivery.body" },
  { icon: CashIcon, title: "usp.cod", body: "usp.cod.body" },
  { icon: ShieldIcon, title: "usp.authentic", body: "usp.authentic.body" },
  { icon: ReturnIcon, title: "usp.returns", body: "usp.returns.body" },
];

export function UspStrip() {
  const { t } = useLocale();
  return (
    <section aria-label="Why shop with us" className="mt-4 border-y border-line bg-white sm:mt-5">
      <ul className={`${wrap} grid grid-cols-2 gap-x-4 gap-y-4 py-4 lg:grid-cols-4`}>
        {USPS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-band text-plate-red">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-bold leading-tight sm:text-sm">{t(title)}</span>
              <span className="block text-xs leading-snug text-steel">{t(body)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------- countdown to local midnight ----------------
const subscribeSecond = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
const nowSecond = () => Math.floor(Date.now() / 1000);

export function Countdown() {
  const { t } = useLocale();
  const sec = useSyncExternalStore(subscribeSecond, nowSecond, () => null);
  let parts: string[] | null = null;
  if (sec !== null) {
    const now = new Date(sec * 1000);
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const left = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
    parts = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((x) => String(x).padStart(2, "0"));
  }
  return (
    <div className="flex items-center gap-2 text-sm" role="timer" aria-label={`${t("deals.ends")} ${parts ? parts.join(":") : ""}`}>
      <span className="text-steel">{t("deals.ends")}</span>
      <span className="flex items-center gap-1" dir="ltr" aria-hidden="true">
        {parts
          ? parts.map((p, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span className="font-bold text-iron">:</span>}
                <span className="tabular grid h-8 min-w-9 place-items-center rounded bg-iron px-1.5 text-base font-bold text-white">{p}</span>
              </span>
            ))
          : [0, 1, 2].map((i) => <Skeleton key={i} className="h-8 w-9" />)}
      </span>
    </div>
  );
}

// ---------------- category tiles ----------------
export function CategoryTiles() {
  const { locale } = useLocale();
  const products = activeProducts(useDemoData().products);
  return (
    <ul className="grid grid-cols-4 gap-x-3 gap-y-5 lg:grid-cols-8 lg:gap-x-4">
      {categories.map((c) => {
        const inCat = products.filter((p) => p.categoryId === c.id);
        const rep = inCat.find((p) => p.featured) ?? inCat[0];
        const name = locale === "ar" ? c.nameAr : c.name;
        return (
          <li key={c.id}>
            <Link href={`/shop?category=${c.slug}`} className="group flex flex-col items-center gap-2 text-center">
              <span className="relative block aspect-square w-full max-w-[9.5rem] overflow-hidden rounded-full border border-line bg-[#f4f5f6] transition-shadow group-hover:shadow-[0_6px_18px_rgba(26,29,33,0.12)]">
                {rep &&
                  (rep.image ? (
                    <Image src={rep.image} alt="" fill sizes="(min-width: 1024px) 152px, 22vw" className="object-cover mix-blend-multiply transition-transform duration-300 group-hover:scale-110" />
                  ) : (
                    <ProductArt form={rep.form} color={rep.labelColor} accent={undefined} brand="" name={rep.name} className="size-full p-2" />
                  ))}
              </span>
              <span className="text-[13px] font-semibold leading-tight group-hover:text-plate-red">{name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// ---------------- brand strip ----------------
const BRAND_STYLE: Record<string, string> = {
  "insta-labs": "tracking-[0.08em]",
  forgeline: "tracking-[0.2em] font-black",
  dune: "tracking-[0.04em] italic",
  northpeak: "tracking-[0.14em]",
  pureform: "tracking-[0.02em] lowercase",
  atlas: "tracking-[0.18em] font-black",
};

export function BrandStrip() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
      {brands.map((b) => (
        <li key={b.id}>
          <Link
            href={`/shop?brand=${b.id}`}
            className="grid h-20 place-items-center rounded-lg border border-line bg-white px-3 text-center text-[15px] font-extrabold uppercase leading-tight text-[#7b8189] transition-colors hover:border-iron hover:text-iron"
            lang="en"
            dir="ltr"
          >
            <span className={BRAND_STYLE[b.id] ?? ""}>{b.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ---------------- promo tiles ----------------
export function PromoTile({ img, title, body, cta, href }: { img: string; title: string; body: string; cta: string; href: string }) {
  return (
    <Link href={href} className="group relative block aspect-[16/10] overflow-hidden rounded-lg bg-iron sm:aspect-[16/9]">
      <Image src={img} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      <span className="absolute inset-0 bg-linear-to-r from-black/75 via-black/40 to-transparent rtl:bg-linear-to-l" />
      <span className="absolute inset-0 flex flex-col justify-center gap-2 p-6 sm:p-8">
        <span className="display max-w-[16ch] text-3xl text-white sm:text-4xl">{title}</span>
        <span className="max-w-xs text-sm text-white/90">{body}</span>
        <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-iron transition-colors group-hover:bg-plate-red group-hover:text-white">
          {cta}
          <ArrowIcon className="size-4 rtl:rotate-180" />
        </span>
      </span>
    </Link>
  );
}

// ---------------- goals ----------------
const GOALS: { id: Goal; icon: typeof BoltIcon }[] = [
  { id: "muscle", icon: DumbbellIcon },
  { id: "fat-loss", icon: FlameIcon },
  { id: "energy", icon: BoltIcon },
  { id: "recovery", icon: MoonIcon },
  { id: "health", icon: LeafIcon },
];

export function GoalTiles() {
  const { t } = useLocale();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
      {GOALS.map(({ id, icon: Icon }, i) => (
        <li key={id} className={i === GOALS.length - 1 ? "col-span-2 sm:col-span-1" : ""}>
          <Link href={`/shop?goal=${id}`} className="group flex h-full items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-iron">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-band text-plate-red transition-colors group-hover:bg-plate-red group-hover:text-white">
              <Icon className="size-6" />
            </span>
            <span className="text-sm font-bold leading-tight">{t(`goal.${id}`)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ---------------- own label band ----------------
export function OwnLabelBand({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  return (
    <section className="bg-iron text-white">
      <div className={`${wrap} py-10 lg:py-14`}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-1.5 rounded bg-plate-red px-2 py-1 text-xs font-bold">
              {t("hero3.tag")}
            </p>
            <h2 className="display text-4xl sm:text-5xl">{t("home.ownLabel")}</h2>
            <p className="mt-3 max-w-lg text-sm text-white/75 sm:text-base">{t("home.ownLabel.body")}</p>
          </div>
          <Link href="/shop?brand=insta-labs" className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-iron transition-colors hover:bg-plate-red hover:text-white">
            {t("home.ownLabel.cta")}
            <ArrowIcon className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        {children}
      </div>
    </section>
  );
}

// ---------------- newsletter ----------------
export function Newsletter() {
  const { t } = useLocale();
  const id = useId();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  return (
    <section className="border-t border-line bg-band">
      <div className={`${wrap} grid gap-5 py-10 lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-12`}>
        <div>
          <h2 className="display text-3xl sm:text-4xl">{t("news.title")}</h2>
          <p className="mt-2 max-w-md text-sm text-steel sm:text-base">{t("news.body")}</p>
        </div>
        {done ? (
          <p role="status" className="flex items-center gap-2 rounded-lg border border-plate-green/40 bg-white px-4 py-4 text-sm font-semibold text-plate-green">
            {t("news.done")}
          </p>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
                setError(t("news.invalid"));
                return;
              }
              setError("");
              setDone(true); // demo: nothing is sent
            }}
          >
            <label htmlFor={id} className="sr-only">
              {t("news.label")}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={id}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("news.placeholder")}
                autoComplete="email"
                dir="ltr"
                aria-invalid={!!error}
                aria-describedby={`${id}-msg`}
                className={`${inputCls} h-12 flex-1 sm:!w-auto`}
              />
              <button type="submit" className={`${btnDark} h-12 px-8`}>
                {t("news.cta")}
              </button>
            </div>
            <p id={`${id}-msg`} className="mt-1.5 text-xs text-steel" role={error ? "alert" : undefined}>
              <span className={error ? "text-plate-red-dark" : ""}>{error || t("news.demo")}</span>
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
