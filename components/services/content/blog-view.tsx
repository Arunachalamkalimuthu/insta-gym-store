"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronIcon, SearchIcon } from "@/components/shop/icons";
import { wrap, inputCls } from "@/components/shop/ui";
import { formatPostDate, POST_CATEGORIES, publishedPosts, trainerById, useContent, type PostCategory } from "@/lib/content";
import { CATEGORY_KEY, useStrings } from "./strings";
import { Avatar, Cover, PageHero, PostCard } from "./ui";
import { blogPostPath } from "@/lib/routes";

export function BlogView() {
  const { s, f } = useStrings();
  const { posts } = useContent();
  const [cat, setCat] = useState<PostCategory | "all">("all");
  const [q, setQ] = useState("");

  const live = publishedPosts(posts);
  const query = q.trim().toLowerCase();
  const filtered = live.filter(
    (p) => (cat === "all" || p.category === cat) && (!query || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(query)),
  );
  const filtering = cat !== "all" || !!query;
  const featured = live[0];
  const grid = filtering ? filtered : live.slice(1);
  const author = featured ? trainerById(featured.authorTrainerId) : undefined;

  const chip = (active: boolean) =>
    `inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${active ? "border-iron bg-iron text-white" : "border-line bg-white text-iron hover:bg-band"}`;

  return (
    <>
      <PageHero eyebrow={s.blogEyebrow} title={s.blogTitle} lead={s.blogLead} />

      {featured && !filtering && (
        <section className={`${wrap} pt-6 sm:pt-8`} aria-label={s.featured}>
          <article className="group relative grid overflow-hidden rounded-lg border border-line bg-white focus-within:shadow-[0_6px_18px_rgba(26,29,33,0.09)] hover:shadow-[0_6px_18px_rgba(26,29,33,0.09)] lg:grid-cols-[1.3fr_1fr]">
            <Cover src={featured.cover} sizes="(min-width: 1024px) 55vw, 100vw" priority className="lg:aspect-auto lg:h-full lg:min-h-[340px]" />
            <div className="flex flex-col justify-center p-5 sm:p-8">
              <p className="text-[11px] font-bold uppercase tracking-wide text-plate-red">
                {s.featured} · {s[CATEGORY_KEY[featured.category]]}
              </p>
              <h2 className="display mt-2 text-[2rem] sm:text-4xl lg:text-5xl">
                <Link href={blogPostPath(featured.slug)} className="after:absolute after:inset-0 hover:text-plate-red">
                  {featured.title}
                </Link>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-steel">{featured.excerpt}</p>
              <div className="mt-5 flex items-center gap-3 text-sm text-steel">
                {author && <Avatar id={author.id} name={author.name} size={36} />}
                <div>
                  <p className="font-semibold text-iron">{author?.name}</p>
                  <p className="tabular text-xs">
                    {formatPostDate(featured.date)} · {f(s.readMin, { n: featured.readMin })}
                  </p>
                </div>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-plate-red">
                {s.readArticle}
                <ChevronIcon className="size-4 rtl:rotate-180" />
              </span>
            </div>
          </article>
        </section>
      )}

      <section className={`${wrap} py-6 sm:py-8`} aria-labelledby="posts-h">
        <h2 id="posts-h" className="sr-only">
          {s.latestPosts}
        </h2>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Category" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>
              {s.all}
            </button>
            {POST_CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>
                {s[CATEGORY_KEY[c]]}
              </button>
            ))}
          </div>
          <div className="relative lg:w-80">
            <label htmlFor="blog-search" className="sr-only">
              {s.searchPosts}
            </label>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-steel" />
            <input id="blog-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.searchPlaceholder} className={`${inputCls} min-h-11 ps-9`} />
          </div>
        </div>

        <p className="tabular mt-4 text-sm text-steel" aria-live="polite">
          {filtering ? (filtered.length === 1 ? s.articleOne : f(s.articlesCount, { n: filtered.length })) : s.latestPosts}
        </p>

        {grid.length === 0 && filtering ? (
          <div className="mt-4 rounded-lg border border-dashed border-line bg-band px-4 py-14 text-center">
            <p className="display text-3xl">{s.noPosts}</p>
            <p className="mt-2 text-sm text-steel">{s.noPostsBody}</p>
            <button
              type="button"
              onClick={() => {
                setCat("all");
                setQ("");
              }}
              className="mt-5 inline-flex min-h-11 items-center rounded-md border border-iron px-5 text-sm font-semibold hover:bg-iron hover:text-white"
            >
              {s.clearFilters}
            </button>
          </div>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {grid.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
