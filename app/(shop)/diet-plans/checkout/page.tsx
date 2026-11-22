import type { Metadata } from "next";
import { Suspense } from "react";
import { PlanCheckout } from "@/components/services/content/plan-checkout";

export const metadata: Metadata = { title: "Diet plan checkout" };

export default function PlanCheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-[1400px] animate-pulse px-4" aria-busy="true" />}>
      <PlanCheckout />
    </Suspense>
  );
}
