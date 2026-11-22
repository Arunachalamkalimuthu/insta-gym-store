"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductView } from "@/components/shop/product-view";
import { btnPrimary, wrap } from "@/components/shop/ui";
import { useLocale } from "@/lib/i18n";
import { useDemoData } from "@/lib/store";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLocale();
  const product = useDemoData().products.find((p) => p.slug === slug && p.status === "active");
  if (!product) {
    return (
      <div className={`${wrap} py-20`}>
        <h1 className="display text-4xl">{t("pdp.notFound")}</h1>
        <p className="mt-3 text-steel">{t("pdp.notFound.body")}</p>
        <Link href="/shop" className={`${btnPrimary} mt-6`}>
          {t("cart.continue")}
        </Link>
      </div>
    );
  }
  return <ProductView key={product.id} product={product} />;
}
