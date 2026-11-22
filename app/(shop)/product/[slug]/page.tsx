import { ProductPage } from "@/components/shop/product-page";
import { SEED_PRODUCT_SLUGS } from "@/lib/mock-data";

// Pre-built for the static export. Products added in the admin open via /product?slug=.
export function generateStaticParams() {
  return SEED_PRODUCT_SLUGS.map((slug) => ({ slug }));
}

export default async function Page({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  return <ProductPage slug={slug} />;
}
