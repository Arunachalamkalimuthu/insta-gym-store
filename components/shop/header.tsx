"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useCurrentUser } from "@/lib/auth";
import { useLocale } from "@/lib/i18n";
import { categories } from "@/lib/mock-data";
import { cart } from "@/lib/store";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon, WhatsAppIcon } from "./icons";
import { SearchBox } from "./search-box";
import { Sheet } from "./sheet";
import { useCartView } from "./use-cart-view";
import { Wordmark } from "./wordmark";
import { iconBtn, wrap } from "./ui";

const WA = "https://wa.me/971500000000";

/** Gym services next to the shop categories. */
const SERVICE_LINKS = [
  { href: "/classes", key: "nav.classes" },
  { href: "/coaching", key: "nav.coaching" },
  { href: "/diet-plans", key: "nav.dietPlans" },
  { href: "/blog", key: "nav.blog" },
] as const;

function CategoryBar({ active, className = "" }: { active: string | null; className?: string }) {
  const { t, locale } = useLocale();
  const pathname = usePathname();
  const link = "relative inline-flex h-11 shrink-0 items-center whitespace-nowrap px-3 text-[13px] font-semibold transition-colors hover:text-plate-red";
  return (
    <nav aria-label={t("hdr.categories")} className={`border-t border-line ${className}`}>
      <ul className="no-scrollbar mx-auto flex w-full max-w-[1400px] items-center overflow-x-auto px-1 sm:px-4 lg:px-5">
        {categories.map((c) => {
          const on = active === c.slug;
          return (
            <li key={c.id} className="shrink-0">
              <Link href={`/shop?category=${c.slug}`} aria-current={on ? "page" : undefined} className={`${link} ${on ? "text-plate-red" : "text-iron"}`}>
                {locale === "ar" ? c.nameAr : c.name}
                {on && <span className="absolute inset-x-3 bottom-0 h-0.5 bg-plate-red" />}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0">
          <Link href="/shop?sale=1" className={`${link} font-bold text-plate-red`}>
            {t("nav.deals")}
          </Link>
        </li>
        <li className="shrink-0">
          <Link href="/#brands" className={`${link} text-iron`}>
            {t("nav.brands")}
          </Link>
        </li>
        <li aria-hidden="true" className="mx-2 h-5 w-px shrink-0 bg-line" />
        {SERVICE_LINKS.map((l) => {
          const on = pathname.startsWith(l.href);
          return (
            <li key={l.href} className="shrink-0">
              <Link href={l.href} aria-current={on ? "page" : undefined} className={`${link} ${on ? "text-plate-red" : "text-iron"}`}>
                {t(l.key)}
                {on && <span className="absolute inset-x-3 bottom-0 h-0.5 bg-plate-red" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ActiveCategoryBar() {
  const sp = useSearchParams();
  const pathname = usePathname();
  return <CategoryBar active={pathname === "/shop" ? sp.get("category") : null} />;
}

export function ShopHeader() {
  const { t, locale, setLocale } = useLocale();
  const pathname = usePathname();
  const { count } = useCartView();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);

  // Close panels when the route changes (state adjusted during render, store updated in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(false);
    setSearch(false);
  }
  useEffect(() => {
    cart.setOpen(false);
  }, [pathname]);

  const util = "inline-flex items-center gap-1.5 hover:text-white hover:underline";
  const langBtn = (cls: string) => (
    <button type="button" onClick={() => setLocale(locale === "en" ? "ar" : "en")} className={cls} lang={locale === "en" ? "ar" : "en"}>
      {t("nav.language")}
    </button>
  );

  return (
    <>
      <div className="bg-iron text-white/85">
        <div className={`${wrap} flex h-8 items-center justify-center gap-4 text-xs lg:justify-between`}>
          <p className="truncate">
            <span className="lg:hidden">{t("hdr.deliveryShort")}</span>
            <span className="hidden lg:inline">{t("hdr.delivery")}</span>
          </p>
          <div className="hidden items-center gap-5 lg:flex">
            <Link href="/join" className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-plate-red" />
              {t("hdr.joinPromo")}
            </Link>
            <Link href="/track" className={util}>
              {t("nav.track")}
            </Link>
            {langBtn(util)}
            <a href={WA} target="_blank" rel="noopener noreferrer" className={util}>
              <WhatsAppIcon className="size-4" />
              {t("footer.contact")}
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className={`${wrap} flex h-14 items-center gap-1 lg:h-[68px] lg:gap-6`}>
          <button type="button" onClick={() => setMenu(true)} className={`${iconBtn} -ms-2 lg:hidden`} aria-label={t("hdr.menu")}>
            <MenuIcon className="size-6" />
          </button>
          <Wordmark className="h-7 sm:h-8 lg:h-10" priority />
          <div className="mx-auto hidden max-w-2xl flex-1 lg:block">
            <Suspense fallback={<div className="h-11" />}>
              <SearchBox id="site-search" />
            </Suspense>
          </div>
          <div className="ms-auto flex items-center gap-0.5 lg:ms-0 lg:gap-1">
            <button type="button" onClick={() => setSearch((s) => !s)} className={`${iconBtn} lg:hidden`} aria-label={search ? t("hdr.closeSearch") : t("hdr.openSearch")} aria-expanded={search}>
              {search ? <CloseIcon className="size-6" /> : <SearchIcon className="size-6" />}
            </button>
            <Link
              href="/join"
              aria-label={t("nav.join")}
              className="me-1 inline-flex h-9 shrink-0 items-center rounded-full bg-iron px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-black sm:h-10 sm:px-4 sm:text-sm"
            >
              <span className="sm:hidden">{t("nav.joinShort")}</span>
              <span className="hidden sm:inline">{t("nav.join")}</span>
            </Link>
            <AccountLink />
            <button type="button" className={`${iconBtn} hidden lg:grid`} aria-label={`${t("hdr.wishlist")}, 0`}>
              <HeartIcon className="size-6" />
            </button>
            <button type="button" onClick={() => cart.setOpen(true)} className={iconBtn} aria-label={t("hdr.cartLabel", { n: count })}>
              <CartIcon className="size-6" />
              {count > 0 && (
                <span className="tabular absolute -end-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-plate-red px-1 text-[11px] font-bold leading-5 text-white">{count}</span>
              )}
            </button>
          </div>
        </div>
        {search && (
          <div className={`${wrap} pb-3 lg:hidden`}>
            <Suspense fallback={<div className="h-11" />}>
              <SearchBox id="site-search-m" onDone={() => setSearch(false)} />
            </Suspense>
          </div>
        )}
        <Suspense fallback={<CategoryBar active={null} />}>
          <ActiveCategoryBar />
        </Suspense>

        <Sheet open={menu} onClose={closeMenu} label={t("hdr.menu")} side="start">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <Wordmark className="h-8" />
            <button type="button" onClick={closeMenu} className={iconBtn} aria-label={t("hdr.closeMenu")}>
              <CloseIcon className="size-6" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-2" aria-label={t("hdr.menu")}>
            <Link href="/join" onClick={closeMenu} className="mb-2 block rounded-lg bg-iron px-4 py-3.5 text-white hover:bg-black">
              <span className="block text-[15px] font-bold">{t("nav.join")}</span>
              <span className="block text-xs text-white/75">{t("nav.joinPromo")}</span>
            </Link>
            <ul>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/shop?category=${c.slug}`} onClick={closeMenu} className="block rounded-md px-3 py-3 text-[15px] font-medium hover:bg-band">
                    {locale === "ar" ? c.nameAr : c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop?sale=1" onClick={closeMenu} className="block rounded-md px-3 py-3 text-[15px] font-bold text-plate-red hover:bg-band">
                  {t("nav.deals")}
                </Link>
              </li>
              <li>
                <Link href="/#brands" onClick={closeMenu} className="block rounded-md px-3 py-3 text-[15px] font-medium hover:bg-band">
                  {t("nav.brands")}
                </Link>
              </li>
            </ul>
            <p className="mt-2 border-t border-line px-3 pb-1 pt-3 text-xs font-semibold text-steel">{t("nav.trainEat")}</p>
            <ul>
              {SERVICE_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={closeMenu} className="block rounded-md px-3 py-3 text-[15px] font-medium hover:bg-band">
                    {t(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-2 border-t border-line pt-2 text-sm">
              <li>
                <Link href="/account" onClick={closeMenu} className="flex items-center gap-2 rounded-md px-3 py-3 font-medium hover:bg-band">
                  <UserIcon className="size-5" />
                  <MenuAccountLabel />
                </Link>
              </li>
              <li>
                <Link href="/track" onClick={closeMenu} className="block rounded-md px-3 py-3 hover:bg-band">
                  {t("nav.track")}
                </Link>
              </li>
              <li>
                <a href={WA} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-md px-3 py-3 hover:bg-band">
                  <WhatsAppIcon className="size-5" />
                  {t("footer.contact")}
                </a>
              </li>
              <li>{langBtn("w-full rounded-md px-3 py-3 text-start hover:bg-band")}</li>
            </ul>
          </nav>
        </Sheet>
      </header>
    </>
  );
}

function AccountLink() {
  const { t } = useLocale();
  const user = useCurrentUser();
  const first = user?.name.split(" ")[0];
  return (
    <Link
      href="/account"
      className="hidden h-11 items-center gap-2 rounded-full px-2.5 text-sm font-semibold text-iron hover:bg-band lg:inline-flex"
      aria-label={user ? t("nav.myAccount") : t("nav.signIn")}
    >
      <UserIcon className="size-6" />
      <span className="max-w-28 truncate">{first ? t("nav.hi", { name: first }) : t("nav.signIn")}</span>
    </Link>
  );
}

function MenuAccountLabel() {
  const { t } = useLocale();
  const user = useCurrentUser();
  return <span>{user ? t("nav.myAccount") : t("nav.signIn")}</span>;
}
