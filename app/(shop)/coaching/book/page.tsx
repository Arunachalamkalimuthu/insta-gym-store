import { Suspense } from "react";
import { BookingFlow } from "@/components/services/coaching/booking-flow";

export const metadata = { title: "Book your session" };

export default function BookPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <BookingFlow />
    </Suspense>
  );
}
