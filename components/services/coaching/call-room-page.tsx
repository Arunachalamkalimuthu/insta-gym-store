"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CallRoom } from "./call-room";

function Inner() {
  return <CallRoom bookingId={useSearchParams().get("booking") ?? ""} />;
}

/** The video room for the booking in ?booking=. */
export function CallRoomPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
