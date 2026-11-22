"use client";

import { ProductForm } from "@/components/admin/product-form";
import { Breadcrumb, Loading, PageHeader } from "@/components/admin/ui";
import { useHydrated } from "@/lib/store";

export default function NewProductPage() {
  const hydrated = useHydrated();
  if (!hydrated) return <Loading />;
  return (
    <>
      <Breadcrumb items={[{ label: "Products", href: "/admin/products" }, { label: "New" }]} />
      <PageHeader title="Add product" sub="New products start as drafts. Switch to active to show one in the store." />
      <ProductForm />
    </>
  );
}
