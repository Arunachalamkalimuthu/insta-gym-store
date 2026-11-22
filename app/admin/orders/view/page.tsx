"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OrderDetail } from "@/components/admin/order-detail";
import { Loading } from "@/components/admin/ui";

function Inner() {
  return <OrderDetail id={useSearchParams().get("id") ?? ""} />;
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Inner />
    </Suspense>
  );
}
