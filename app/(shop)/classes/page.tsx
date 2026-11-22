import type { Metadata } from "next";
import { ClassesPage } from "@/components/services/classes/classes-page";

export const metadata: Metadata = {
  title: "Live classes",
  description: "Book live gym lessons streamed online or at Insta Gym in Al Quoz, Dubai. HIIT, strength, yoga, boxing, cycling and mobility.",
};

export default function Page() {
  return <ClassesPage />;
}
