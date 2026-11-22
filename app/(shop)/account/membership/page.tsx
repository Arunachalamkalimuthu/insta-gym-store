import type { Metadata } from "next";
import { MyMembership } from "@/components/services/membership/my-membership";

export const metadata: Metadata = { title: "My membership" };

export default function Page() {
  return <MyMembership />;
}
