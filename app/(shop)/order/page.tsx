"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OrderView } from "@/components/shop/order-view";
import { Skeleton, wrap } from "@/components/shop/ui";

function Inner() {
  return <OrderView id={useSearchParams().get("id") ?? ""} />;
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className={`${wrap} py-10`}>
          <Skeleton className="h-16 w-72" />
          <Skeleton className="mt-6 h-48 w-full" />
        </div>
      }
    >
      <Inner />
    </Suspense>
  );
}
