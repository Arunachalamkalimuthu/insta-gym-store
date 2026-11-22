import type { Metadata } from "next";
import { JoinLanding } from "@/components/services/membership/landing";

export const metadata: Metadata = {
  title: "Join the gym",
  description: "Join Insta Gym Al Quoz in Dubai. No joining fee and your first week free. See plans, facilities and book a free day pass.",
};

export default function Page() {
  return <JoinLanding />;
}
