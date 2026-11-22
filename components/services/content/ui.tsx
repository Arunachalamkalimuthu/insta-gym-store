"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronIcon, DumbbellIcon } from "@/components/shop/icons";
import { wrap } from "@/components/shop/ui";
import { formatPostDate, planPrice, trainerById, type BlogPost, type DietPlan } from "@/lib/content";
import { CATEGORY_KEY, useStrings } from "./strings";
import { blogPostPath, dietPlanPath } from "@/lib/routes";

/** 16:9 cover image with a quiet fallback while the artwork is missing. */
export function Cover({
  src,
  alt = "",
  sizes,
  priority = false,
  className = "",
}: {
  src: string;
  alt?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const bad = failed === src;
  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-[#e9ebee] ${className}`}>
      {bad ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[#eceef0] to-[#d9dce0] text-steel/60" aria-hidden="true">
          <DumbbellIcon className="size-10" />
        </div>
      ) : (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" onError={() => setFailed(src)} />
      )}
    </div>
  );
}

export function Avatar({ id, name, size = 32 }: { id: string; name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-iron text-[11px] font-bold text-white" style={{ width: size, height: size }}>
      {failed ? (
        <span aria-hidden="true">{initials}</span>
      ) : (
        <Image src={`/trainers/${id}.jpg`} alt="" fill sizes={`${size}px`} className="object-cover" onError={() => setFailed(true)} />
      )}
    </span>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-steel">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <ChevronIcon className="size-3.5 rtl:rotate-180" />}
          {it.href ? (
            <Link href={it.href} className="py-1.5 hover:text-iron hover:underline">
              {it.label}
            </Link>
          ) : (
            <span aria-current="page" className="py-1.5 text-iron">
              {it.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Pill({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "red" | "dark" }) {
  const cls = tone === "red" ? "bg-plate-red text-white" : tone === "dark" ? "bg-iron text-white" : "bg-band text-iron";
  return <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${cls}`}>{children}</span>;
}

/** Page hero band: small label, display title, lead and actions. */
export function PageHero({ eyebrow, title, lead, children, aside }: { eyebrow: string; title: string; lead: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-band">
      <div className={`${wrap} grid items-center gap-8 py-8 sm:py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-14`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-plate-red">{eyebrow}</p>
          <h1 className="display mt-2 text-[2.4rem] sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-steel sm:text-base">{lead}</p>
          {children}
        </div>
        {aside}
      </div>
    </section>
  );
}

export function PlanCard({ plan, className = "" }: { plan: DietPlan; className?: string }) {
  const { s, f } = useStrings();
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow focus-within:shadow-[0_6px_18px_rgba(26,29,33,0.09)] hover:shadow-[0_6px_18px_rgba(26,29,33,0.09)] ${className}`}>
      <div className="relative">
        <Cover src={plan.cover} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 90vw" />
        <span className="absolute start-3 top-3">
          <Pill tone="dark">{plan.goalLabel}</Pill>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="display text-[1.6rem]">
          <Link href={dietPlanPath(plan.slug)} className="after:absolute after:inset-0 hover:text-plate-red">
            {plan.name}
          </Link>
        </h3>
        <p className="tabular mt-1 text-xs font-medium text-steel">
          {f(s.weeks, { n: plan.durationWeeks })} · {f(s.kcalDay, { a: plan.kcalRange[0].toLocaleString("en-US"), b: plan.kcalRange[1].toLocaleString("en-US") })}
        </p>
        <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-steel">{plan.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-xs text-steel">
            {s.from}
            <span className="tabular mt-0.5 block text-lg font-bold text-iron">
              {s.aed} {planPrice(plan, "plan")}
            </span>
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-plate-red">
            {s.viewPlan}
            <ChevronIcon className="size-4 rtl:rotate-180" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function PostCard({ post, className = "" }: { post: BlogPost; className?: string }) {
  const { s, f } = useStrings();
  const author = trainerById(post.authorTrainerId);
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow focus-within:shadow-[0_6px_18px_rgba(26,29,33,0.09)] hover:shadow-[0_6px_18px_rgba(26,29,33,0.09)] ${className}`}>
      <Cover src={post.cover} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-plate-red">{s[CATEGORY_KEY[post.category]]}</p>
        <h3 className="mt-1.5 text-[17px] font-bold leading-snug">
          <Link href={blogPostPath(post.slug)} className="after:absolute after:inset-0 hover:text-plate-red">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-steel">{post.excerpt}</p>
        <div className="mt-auto flex items-center gap-2.5 pt-4 text-xs text-steel">
          {author && <Avatar id={author.id} name={author.name} />}
          <div className="min-w-0">
            <p className="truncate font-semibold text-iron">{author?.name}</p>
            <p className="tabular">
              {formatPostDate(post.date)} · {f(s.readMin, { n: post.readMin })}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export function NotFound({ title, body, href, label }: { title: string; body: string; href: string; label: string }) {
  return (
    <div className={`${wrap} py-20 text-center`}>
      <h1 className="display text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-steel">{body}</p>
      <Link href={href} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-plate-red px-5 text-sm font-semibold text-white hover:bg-plate-red-dark">
        {label}
      </Link>
    </div>
  );
}
