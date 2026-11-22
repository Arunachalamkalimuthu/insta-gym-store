"use client";

import { ClassesTeaser } from "@/components/services/classes/home-teaser";
import { CoachingTeaser } from "@/components/services/coaching/home-teaser";
import { BlogTeaser, DietPlansTeaser } from "@/components/services/content/home-teasers";
import { JoinGymBand } from "@/components/services/membership/promo";
import { Hero } from "@/components/shop/hero";
import {
  BrandStrip,
  CategoryTiles,
  Countdown,
  GoalTiles,
  Newsletter,
  OwnLabelBand,
  PromoTile,
  UspStrip,
} from "@/components/shop/home-sections";
import { ProductCard } from "@/components/shop/product-card";
import { Rail } from "@/components/shop/rail";
import { Section } from "@/components/shop/section";
import { wrap } from "@/components/shop/ui";
import { useLocale } from "@/lib/i18n";
import { activeProducts, brandById, isOnSale } from "@/lib/selectors";
import { useDemoData } from "@/lib/store";

export default function HomePage() {
  const { t } = useLocale();
  const products = activeProducts(useDemoData().products);
  const viewAll = t("common.viewAll");

  const deals = products.filter(isOnSale).sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 10);
  const best = [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 10);
  const fresh = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  const own = products.filter((p) => brandById(p.brandId)?.ownLabel).slice(0, 10);

  return (
    <>
      <Hero />
      <UspStrip />

      {deals.length > 0 && (
        <Section title={t("deals.title")} aside={<Countdown />} href="/shop?sale=1" hrefLabel={viewAll} band>
          <Rail>{deals.map((p) => <ProductCard key={p.id} product={p} />)}</Rail>
        </Section>
      )}

      <JoinGymBand />

      <Section title={t("home.categories")}>
        <CategoryTiles />
      </Section>

      <ClassesTeaser />

      <Section title={t("home.brands")} id="brands" band>
        <BrandStrip />
      </Section>

      <section className={`${wrap} grid gap-4 py-8 md:grid-cols-2 lg:py-10`}>
        <PromoTile img="/banners/promo-1.jpg" title={t("promo1.title")} body={t("promo1.body")} cta={t("promo1.cta")} href="/shop?goal=muscle" />
        <PromoTile img="/banners/promo-2.jpg" title={t("promo2.title")} body={t("promo2.body")} cta={t("promo2.cta")} href="/product/dune-eaa-hydrate" />
      </section>

      <Section title={t("home.bestsellers")} href="/shop?sort=popular" hrefLabel={viewAll}>
        <Rail>{best.map((p) => <ProductCard key={p.id} product={p} />)}</Rail>
      </Section>

      <CoachingTeaser />

      <Section title={t("home.new")} href="/shop?sort=new" hrefLabel={viewAll} band>
        <Rail>{fresh.map((p) => <ProductCard key={p.id} product={p} />)}</Rail>
      </Section>

      <DietPlansTeaser />

      <Section title={t("nav.goals")} id="goals">
        <GoalTiles />
      </Section>

      {own.length > 0 && (
        <OwnLabelBand>
          <Rail>{own.map((p) => <ProductCard key={p.id} product={p} />)}</Rail>
        </OwnLabelBand>
      )}

      <BlogTeaser />

      <Newsletter />
    </>
  );
}
