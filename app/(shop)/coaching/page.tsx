import type { Metadata } from "next";
import { CoachingLanding } from "@/components/services/coaching/landing";

export const metadata: Metadata = {
  title: "Online coaching: 1:1 training by video call",
  description: "Book a certified personal trainer for a 45-minute 1:1 video session from AED 199. Arabic, English, Hindi, Malayalam and German spoken.",
};

export default function CoachingPage() {
  return <CoachingLanding />;
}
