"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { Breadcrumb, Loading, PageHeader } from "@/components/admin/ui";
import { useDemoData, useHydrated } from "@/lib/store";

function EditProduct() {
  const id = useSearchParams().get("id") ?? "";
  const hydrated = useHydrated();
  const { products } = useDemoData();
  if (!hydrated) return <Loading />;
  const product = products.find((p) => p.id === id);
  return (
    <>
      <Breadcrumb items={[{ label: "Products", href: "/admin/products" }, { label: product?.name ?? id }]} />
      {product ? (
        <>
          <PageHeader title={product.name} sub="Changes show in the store as soon as you save." />
          <ProductForm key={product.id} initial={product} />
        </>
      ) : (
        <PageHeader title="Product not found" sub="It may have been deleted." />
      )}
    </>
  );
}

export default function EditProductPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EditProduct />
    </Suspense>
  );
}
