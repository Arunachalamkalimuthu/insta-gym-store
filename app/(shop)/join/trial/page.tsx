import type { Metadata } from "next";
import { TrialFlow } from "@/components/services/membership/trial-flow";

export const metadata: Metadata = {
  title: "Free day pass",
  description: "Book a free day pass at Insta Gym Al Quoz. Try the whole gym, no payment needed.",
};

export default function Page() {
  return <TrialFlow />;
}
