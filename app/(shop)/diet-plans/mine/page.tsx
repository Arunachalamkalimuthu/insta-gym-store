import type { Metadata } from "next";
import { MyPlans } from "@/components/services/content/my-plans";

export const metadata: Metadata = { title: "My diet plans" };

export default function MyPlansPage() {
  return <MyPlans />;
}
