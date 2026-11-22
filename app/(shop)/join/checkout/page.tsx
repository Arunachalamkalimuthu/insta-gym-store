import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutFlow } from "@/components/services/membership/checkout-flow";

export const metadata: Metadata = { title: "Join Insta Gym" };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-[1400px] px-4" aria-busy="true" />}>
      <CheckoutFlow />
    </Suspense>
  );
}
