import { ArticleView } from "@/components/services/content/article-view";
import { SEED_POSTS } from "@/components/services/content/seed-posts";

// Pre-built for the static export. Posts added in the admin open via /blog/post?slug=.
export function generateStaticParams() {
  return SEED_POSTS.map((p) => ({ slug: p.slug }));
}

export default async function BlogArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return <ArticleView slug={slug} />;
}
