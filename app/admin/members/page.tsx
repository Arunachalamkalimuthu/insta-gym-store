import type { Metadata } from "next";
import { MembersAdmin } from "@/components/admin/membership/members-admin";

export const metadata: Metadata = { title: "Members" };

export default function Page() {
  return <MembersAdmin />;
}
