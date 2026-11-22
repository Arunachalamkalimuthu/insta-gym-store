"use client";

import { Rail } from "@/components/shop/rail";
import { Section } from "@/components/shop/section";
import { publishedPlans, publishedPosts, useContent } from "@/lib/content";
import { useStrings } from "./strings";
import { PlanCard, PostCard } from "./ui";

/** Home page teaser: up to four diet plan cards. */
export function DietPlansTeaser() {
  const { s } = useStrings();
  const plans = publishedPlans(useContent().plans).slice(0, 4);
  if (!plans.length) return null;
  return (
    <Section title={s.teaserPlans} href="/diet-plans" hrefLabel={s.teaserPlansAll}>
      <Rail itemClass="basis-[82%] sm:basis-[46%] lg:basis-[calc(25%-0.75rem)]">
        {plans.map((p) => (
          <PlanCard key={p.slug} plan={p} />
        ))}
      </Rail>
    </Section>
  );
}

/** Home page teaser: the latest three published articles. */
export function BlogTeaser() {
  const { s } = useStrings();
  const posts = publishedPosts(useContent().posts).slice(0, 3);
  if (!posts.length) return null;
  return (
    <Section band title={s.teaserBlog} href="/blog" hrefLabel={s.teaserBlogAll}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {posts.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </Section>
  );
}
