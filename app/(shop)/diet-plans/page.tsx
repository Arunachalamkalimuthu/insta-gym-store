import type { Metadata } from "next";
import { DietPlansView } from "@/components/services/content/diet-plans-view";

export const metadata: Metadata = {
  title: "Diet plans",
  description: "7-day meal plans for fat loss, muscle gain, Ramadan and vegetarians, with a free calorie and macro calculator.",
};

export default function DietPlansPage() {
  return <DietPlansView />;
}
