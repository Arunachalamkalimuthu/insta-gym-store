import type { Metadata } from "next";
import { BlogView } from "@/components/services/content/blog-view";

export const metadata: Metadata = {
  title: "Blog",
  description: "Training and nutrition articles from the Insta Gym coaches.",
};

export default function BlogPage() {
  return <BlogView />;
}
