"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LiveRoom } from "@/components/services/classes/live-room";

function Inner() {
  return <LiveRoom sessionId={useSearchParams().get("session") ?? ""} />;
}

export default function LiveClassPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
