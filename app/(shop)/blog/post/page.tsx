"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArticleView } from "@/components/services/content/article-view";

// Posts added in the admin (no pre-built page on the static site).
function Inner() {
  return <ArticleView slug={useSearchParams().get("slug") ?? ""} />;
}

export default function BlogPostBySlugPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
