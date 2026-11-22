"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProductPage } from "@/components/shop/product-page";

// Products added in the admin (no pre-built page on the static site).
function Inner() {
  return <ProductPage slug={useSearchParams().get("slug") ?? ""} />;
}

export default function ProductBySlugPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
