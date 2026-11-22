"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { ChevronIcon } from "@/components/shop/icons";
import { ProductGrid } from "@/components/shop/product-card";
import { Section } from "@/components/shop/section";
import { wrap } from "@/components/shop/ui";
import { formatPostDate, publishedPosts, trainerById, useContent, type Block, type BlogPost } from "@/lib/content";
import { ProductArt } from "@/components/product-art";
import { brandById } from "@/lib/selectors";
import { useDemoData } from "@/lib/store";
import type { Product } from "@/lib/types";
import { CATEGORY_KEY, useStrings } from "./strings";
import { Avatar, Cover, Crumbs, NotFound, PostCard } from "./ui";

function CopyLink() {
  const { s } = useStrings();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      ok = false;
    }
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  };
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-white px-4 text-sm font-semibold hover:bg-band">
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.8.8M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.8-.8" />
        </svg>
        {s.copyLink}
      </button>
      <span role="status" aria-live="polite" className="min-w-14 text-sm font-semibold text-plate-green">
        {state === "copied" ? s.copied : ""}
      </span>
    </span>
  );
}

function ProductCallout({ product }: { product: Product }) {
  const { s } = useStrings();
  const brand = brandById(product.brandId);
  return (
    <aside className="not-prose my-8 overflow-hidden rounded-lg border border-line bg-band" aria-label={product.name}>
      <p className="border-b border-line bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-plate-red">{s.inArticle}</p>
      <div className="grid grid-cols-[110px_1fr] items-center gap-4 p-4 sm:grid-cols-[150px_1fr] sm:gap-5">
        <div className="overflow-hidden rounded-md bg-[#f4f5f6]">
          <ProductArt image={product.image} form={product.form} color={product.labelColor} brand={brand?.name ?? ""} name={product.name} className="aspect-square w-full" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-steel">{brand?.name}</p>
          <p className="mt-0.5 text-[17px] font-bold leading-snug">{product.name}</p>
          <p className="mt-1 line-clamp-2 hidden text-[13.5px] leading-relaxed text-steel sm:block">{product.description}</p>
          <Link href={`/product/${product.slug}`} className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-md bg-plate-red px-4 text-sm font-semibold text-white hover:bg-plate-red-dark">
            {s.viewProduct}
            <ChevronIcon className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

function Blocks({ blocks, products }: { blocks: Block[]; products: Product[] }) {
  const { s } = useStrings();
  return (
    <div className="max-w-[68ch] text-[16.5px] leading-[1.75] text-[#2b2f34]" lang="en" dir="ltr">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "heading":
            return (
              <h2 key={i} className="display mb-3 mt-10 text-[1.9rem] text-iron sm:text-[2.2rem]">
                {b.text}
              </h2>
            );
          case "paragraph":
            return (
              <p key={i} className="mb-5">
                {b.text}
              </p>
            );
          case "list":
            return (
              <ul key={i} className="mb-5 space-y-2 ps-1">
                {b.items.map((it, j) => (
                  <li key={j} className="relative ps-5 before:absolute before:start-0 before:top-[0.72em] before:size-1.5 before:rounded-full before:bg-plate-red">
                    {it}
                  </li>
                ))}
              </ul>
            );
          case "tip":
            return (
              <div key={i} className="my-7 rounded-lg border border-[#f2dfa0] border-s-4 border-s-plate-yellow bg-[#fffaf0] p-4 text-[15.5px] leading-relaxed">
                <p className="text-xs font-bold uppercase tracking-wide text-[#8a5200]">{s.tip}</p>
                <p className="mt-1">{b.text}</p>
              </div>
            );
          case "productCallout": {
            const product = products.find((p) => p.id === b.productId && p.status === "active");
            return product ? <ProductCallout key={i} product={product} /> : null;
          }
        }
      })}
    </div>
  );
}

function related(post: BlogPost, all: BlogPost[]): BlogPost[] {
  return publishedPosts(all)
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: (p.category === post.category ? 2 : 0) + p.relatedProductIds.filter((id) => post.relatedProductIds.includes(id)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);
}

export function ArticleView() {
  const { slug } = useParams<{ slug: string }>();
  const { s, f } = useStrings();
  const { posts } = useContent();
  const { products } = useDemoData();
  const post = posts.find((p) => p.slug === slug && p.status === "published");
  if (!post) return <NotFound title={s.postNotFound} body={s.postNotFoundBody} href="/blog" label={s.allArticles} />;

  const author = trainerById(post.authorTrainerId);
  const shop = post.relatedProductIds.map((id) => products.find((p) => p.id === id && p.status === "active")).filter((p) => !!p);
  const more = related(post, posts);

  return (
    <>
      <div className={`${wrap} pt-3`}>
        <Crumbs items={[{ label: s.home, href: "/" }, { label: s.blog, href: "/blog" }, { label: post.title }]} />
      </div>
      <article className={`${wrap} pb-10 pt-3`}>
        <header className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-wide text-plate-red">{s[CATEGORY_KEY[post.category]]}</p>
          <h1 className="display mt-2 text-[2.2rem] sm:text-5xl lg:text-6xl" lang="en" dir="ltr">
            {post.title}
          </h1>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-steel sm:text-lg" lang="en" dir="ltr">
            {post.excerpt}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
            <div className="flex items-center gap-3">
              {author && <Avatar id={author.id} name={author.name} size={40} />}
              <div className="text-sm">
                <p className="font-semibold">{author ? f(s.by, { name: author.name }) : ""}</p>
                <p className="tabular text-xs text-steel">
                  {formatPostDate(post.date)} · {f(s.readMin, { n: post.readMin })}
                </p>
              </div>
            </div>
            <CopyLink />
          </div>
        </header>

        <div className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-lg border border-line">
          <Cover src={post.cover} alt="" sizes="(min-width: 1024px) 896px, 100vw" priority />
        </div>

        <div className="mx-auto mt-8 max-w-4xl">
          <Blocks blocks={post.body} products={products} />
          <p className="mt-8 max-w-[68ch] border-t border-line pt-4 text-[13px] text-steel">{s.disclaimer}</p>

          {author && (
            <div className="mt-8 flex flex-col gap-4 rounded-lg border border-line bg-band p-4 sm:flex-row sm:items-center sm:p-5">
              <Avatar id={author.id} name={author.name} size={64} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-steel">{s.aboutAuthor}</p>
                <p className="mt-0.5 text-lg font-bold">{author.name}</p>
                <p className="text-sm text-steel">{author.role}</p>
              </div>
              <Link href={`/coaching/${author.id}`} className="inline-flex min-h-11 items-center justify-center gap-1 rounded-md border border-iron px-4 text-sm font-semibold hover:bg-iron hover:text-white">
                {s.viewCoach}
                <ChevronIcon className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          )}
        </div>
      </article>

      {shop.length > 0 && (
        <Section band title={s.shopArticle}>
          <ProductGrid products={shop} />
        </Section>
      )}

      {more.length > 0 && (
        <Section title={s.relatedPosts} href="/blog" hrefLabel={s.allArticles}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
