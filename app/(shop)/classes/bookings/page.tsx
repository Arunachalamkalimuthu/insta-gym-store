import type { Metadata } from "next";
import { BookingsView } from "@/components/services/classes/bookings-view";

export const metadata: Metadata = { title: "My class bookings" };

export default function Page() {
  return <BookingsView />;
}
