"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { BookFlow } from "@/components/services/classes/book-flow";

function Inner() {
  return <BookFlow sessionId={useSearchParams().get("session") ?? ""} />;
}

export default function BookClassPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
