"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { categories } from "@/lib/mock-data";
import { InstagramIcon, MailIcon, PinIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon } from "./icons";
import { PaymentBadges } from "./payment-badges";
import { wrap } from "./ui";
import { Wordmark } from "./wordmark";

export function ShopFooter() {
  const { t, locale } = useLocale();
  const link = "text-sm text-white/75 hover:text-white hover:underline";
  const head = "mb-3 text-sm font-bold text-white";
  const social = "grid size-9 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white hover:bg-white hover:text-iron";
  return (
    <footer className="bg-iron text-white">
      <div className={`${wrap} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr]`}>
        <div className="sm:col-span-2 lg:col-span-1">
          <Wordmark className="h-9" tone="light" />
          <p className="mt-4 max-w-xs text-sm text-white/75">{t("footer.about")}</p>
          <p className="mb-2 mt-5 text-xs font-semibold text-white/60">{t("footer.follow")}</p>
          <ul className="flex gap-2">
            {[
              [InstagramIcon, "Instagram"],
              [TikTokIcon, "TikTok"],
              [YouTubeIcon, "YouTube"],
            ].map(([Icon, name]) => {
              const I = Icon as typeof InstagramIcon;
              return (
                <li key={name as string}>
                  <a href="#" onClick={(e) => e.preventDefault()} className={social} aria-label={name as string}>
                    <I className="size-[18px]" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav aria-labelledby="f-shop">
          <h2 id="f-shop" className={head}>
            {t("footer.shop")}
          </h2>
          <ul className="space-y-2">
            {categories.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.slug}`} className={link}>
                  {locale === "ar" ? c.nameAr : c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/shop?sale=1" className={link}>
                {t("nav.deals")}
              </Link>
            </li>
            <li>
              <Link href="/shop" className={link}>
                {t("nav.shop")}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="f-help">
          <h2 id="f-help" className={head}>
            {t("footer.help")}
          </h2>
          <ul className="space-y-2">
            <li>
              <Link href="/track" className={link}>
                {t("nav.track")}
              </Link>
            </li>
            <li>
              <Link href="/cart" className={link}>
                {t("nav.cart")}
              </Link>
            </li>
            <li>
              <a href="https://wa.me/971500000000" target="_blank" rel="noopener noreferrer" className={link}>
                {t("footer.contact")}
              </a>
            </li>
            <li>
              <a href="mailto:info@instagym.ae" className={link}>
                info@instagym.ae
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="f-company">
          <h2 id="f-company" className={head}>
            {t("footer.company")}
          </h2>
          <ul className="space-y-2">
            <li>
              <Link href="/shop?brand=insta-labs" className={link}>
                {t("footer.labs")}
              </Link>
            </li>
            <li>
              <Link href="/#brands" className={link}>
                {t("nav.brands")}
              </Link>
            </li>
            <li>
              <Link href="/shop?sort=popular" className={link}>
                {t("footer.bestsellers")}
              </Link>
            </li>
            <li>
              <Link href="/shop?sort=new" className={link}>
                {t("footer.newArrivals")}
              </Link>
            </li>
            <li>
              <Link href="/join" className={link}>
                {t("nav.join")}
              </Link>
            </li>
            <li>
              <Link href="/classes" className={link}>
                {t("nav.classes")}
              </Link>
            </li>
            <li>
              <Link href="/coaching" className={link}>
                {t("nav.coaching")}
              </Link>
            </li>
            <li>
              <Link href="/diet-plans" className={link}>
                {t("nav.dietPlans")}
              </Link>
            </li>
            <li>
              <Link href="/blog" className={link}>
                {t("nav.blog")}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className={head}>{t("footer.getInTouch")}</h2>
          <ul className="space-y-3 text-sm text-white/75">
            <li>
              <a href="https://wa.me/971500000000" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                <WhatsAppIcon className="size-5 shrink-0" />
                <span dir="ltr">+971 50 000 0000</span>
              </a>
            </li>
            <li>
              <a href="mailto:info@instagym.ae" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                <MailIcon className="size-5 shrink-0" />
                info@instagym.ae
              </a>
            </li>
            <li className="flex items-start gap-2">
              <PinIcon className="mt-0.5 size-5 shrink-0" />
              {t("footer.address")}
            </li>
          </ul>
          <p className="mb-2 mt-5 text-xs font-semibold text-white/60">{t("cart.weAccept")}</p>
          <PaymentBadges dark />
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-xs text-white/60`}>
          <p>
            {t("footer.copy")} <span className="hidden sm:inline">·</span> <span className="block sm:inline">{t("footer.demo")}</span>
          </p>
          <Link href="/admin" className="hover:text-white hover:underline">
            {t("nav.admin")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
