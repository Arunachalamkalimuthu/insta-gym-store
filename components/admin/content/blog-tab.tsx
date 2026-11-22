"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ConfirmInline } from "@/components/admin/confirm-inline";
import { showToast } from "@/components/admin/toast";
import { btnPrimary, btnSecondary, btnSm, EmptyState, Field, inputCls, Panel, tableCls, tableWrap, td, textareaCls, th, trHover } from "@/components/admin/ui";
import { BLOG_COVERS } from "@/components/services/content/covers";
import { bodyToText, contentActions, formatPostDate, POST_CATEGORIES, readMinutes, textToBody, TRAINERS, trainerById, useContent, type BlogPost, type PostCategory, type PublishStatus } from "@/lib/content";
import { slugify } from "@/lib/format";
import { useDemoData } from "@/lib/store";
import { CoverPicker } from "./cover-picker";
import { PublishPill } from "./pills";
import { blogPostPath } from "@/lib/routes";

interface Draft {
  title: string;
  slug: string;
  category: PostCategory;
  authorTrainerId: string;
  cover: string;
  excerpt: string;
  bodyText: string;
  status: PublishStatus;
  relatedProductIds: string[];
}

function Editor({ post, onClose }: { post?: BlogPost; onClose: () => void }) {
  const { posts } = useContent();
  const { products } = useDemoData();
  const [d, setD] = useState<Draft>(() =>
    post
      ? { title: post.title, slug: post.slug, category: post.category, authorTrainerId: post.authorTrainerId, cover: post.cover, excerpt: post.excerpt, bodyText: bodyToText(post.body), status: post.status, relatedProductIds: post.relatedProductIds }
      : { title: "", slug: "", category: "Nutrition", authorTrainerId: TRAINERS[0].id, cover: BLOG_COVERS[0], excerpt: "", bodyText: "", status: "draft", relatedProductIds: [] },
  );
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const ta = useRef<HTMLTextAreaElement>(null);

  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));

  const insert = (before: string, after = "", placeholder = "") => {
    const el = ta.current;
    const text = d.bodyText;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const sel = text.slice(start, end) || placeholder;
    const lead = start > 0 && !text.slice(0, start).endsWith("\n\n") ? (text.slice(0, start).endsWith("\n") ? "\n" : "\n\n") : "";
    const next = `${text.slice(0, start)}${lead}${before}${sel}${after}\n\n${text.slice(end).replace(/^\n+/, "")}`;
    patch({ bodyText: next });
    requestAnimationFrame(() => el?.focus());
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugify(d.slug || d.title);
    const body = textToBody(d.bodyText);
    const err: Record<string, string> = {};
    if (d.title.trim().length < 3) err.title = "Enter a title";
    if (!slug) err.slug = "Enter a slug";
    else if (posts.some((p) => p.slug === slug && p.slug !== post?.slug)) err.slug = "Another post already uses this slug";
    if (d.excerpt.trim().length < 10) err.excerpt = "Write a short excerpt";
    if (!body.length) err.body = "Add some body text";
    setErrors(err);
    if (Object.keys(err).length) return;
    const referenced = body.flatMap((b) => (b.type === "productCallout" ? [b.productId] : []));
    contentActions.savePost(
      {
        slug,
        title: d.title.trim(),
        excerpt: d.excerpt.trim(),
        category: d.category,
        authorTrainerId: d.authorTrainerId,
        date: post?.date ?? new Date().toISOString(),
        readMin: Math.max(1, readMinutes(body)),
        cover: d.cover,
        body,
        relatedProductIds: [...new Set([...d.relatedProductIds, ...referenced])],
        status: d.status,
      },
      post?.slug,
    );
    showToast(d.status === "published" ? "Post published" : "Draft saved");
    onClose();
  };

  const tool = "inline-flex min-h-9 items-center rounded-md border border-[#d5d9de] bg-white px-3 text-[13px] font-semibold hover:bg-[#f6f7f9] focus-visible:outline-2 focus-visible:outline-plate-blue";

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      <Panel title={post ? "Edit post" : "New post"}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Title" error={errors.title} className="md:col-span-2">
            <input
              className={inputCls}
              value={d.title}
              onChange={(e) => patch({ title: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })}
              aria-invalid={!!errors.title}
            />
          </Field>
          <Field label="Slug" error={errors.slug} hint={blogPostPath(d.slug || "your-slug")}>
            <input
              className={inputCls}
              value={d.slug}
              onChange={(e) => {
                setSlugTouched(true);
                patch({ slug: slugify(e.target.value) });
              }}
              aria-invalid={!!errors.slug}
            />
          </Field>
          <Field label="Status">
            <select className={inputCls} value={d.status} onChange={(e) => patch({ status: e.target.value as PublishStatus })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <Field label="Category">
            <select className={inputCls} value={d.category} onChange={(e) => patch({ category: e.target.value as PostCategory })}>
              {POST_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Author">
            <select className={inputCls} value={d.authorTrainerId} onChange={(e) => patch({ authorTrainerId: e.target.value })}>
              {TRAINERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Excerpt" error={errors.excerpt} className="md:col-span-2">
            <textarea className={textareaCls} rows={2} value={d.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} aria-invalid={!!errors.excerpt} />
          </Field>
        </div>
      </Panel>

      <Panel title="Cover image">
        <CoverPicker value={d.cover} onChange={(cover) => patch({ cover })} />
        <p className="mt-2 text-xs text-steel">Library of generated 16:9 covers for blog posts and diet plans.</p>
      </Panel>

      <Panel title="Body">
        <div className="mb-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Insert block">
          <button type="button" className={tool} onClick={() => insert("## ", "", "Heading")}>
            Heading
          </button>
          <button type="button" className={tool} onClick={() => insert("- ", "\n- ", "Item")}>
            List
          </button>
          <button type="button" className={tool} onClick={() => insert("> ", "", "Tip text")}>
            Tip box
          </button>
          <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
          <label className="sr-only" htmlFor="callout-product">
            Product for callout
          </label>
          <select id="callout-product" className={`${inputCls} !h-9 max-w-52`} value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button type="button" className={tool} onClick={() => productId && insert(`[[product:${productId}]]`)}>
            Insert product
          </button>
        </div>
        <Field label="Article text" error={errors.body} hint="Separate blocks with a blank line. ## Heading, - list item, > tip, [[product:id]] for a product card.">
          <textarea
            ref={ta}
            className={`${textareaCls} min-h-80 font-mono text-[13px] leading-relaxed`}
            value={d.bodyText}
            onChange={(e) => patch({ bodyText: e.target.value })}
            aria-invalid={!!errors.body}
            spellCheck
          />
        </Field>
        <p className="mt-2 text-xs text-steel">
          {textToBody(d.bodyText).length} blocks · about {Math.max(1, readMinutes(textToBody(d.bodyText)))} min read
        </p>
      </Panel>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btnPrimary}>
          {d.status === "published" ? "Save and publish" : "Save draft"}
        </button>
        <button type="button" className={btnSecondary} onClick={onClose}>
          Cancel
        </button>
        {post && (
          <>
            {post.status === "published" && (
              <Link href={blogPostPath(post.slug)} target="_blank" className="text-sm font-medium text-plate-blue hover:underline">
                View article
              </Link>
            )}
            <span className="ms-auto">
              <ConfirmInline
                label="Delete post"
                message="Delete this post for good?"
                confirmLabel="Delete"
                onConfirm={() => {
                  contentActions.deletePost(post.slug);
                  showToast("Post deleted");
                  onClose();
                }}
              />
            </span>
          </>
        )}
      </div>
    </form>
  );
}

export function BlogTab() {
  const { posts } = useContent();
  const [editing, setEditing] = useState<{ slug?: string } | null>(null);

  if (editing) {
    const post = editing.slug ? posts.find((p) => p.slug === editing.slug) : undefined;
    return <Editor key={editing.slug ?? "new"} post={post} onClose={() => setEditing(null)} />;
  }

  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Panel
      title={`${posts.length} posts`}
      flush
      actions={
        <button type="button" className={`${btnPrimary} ${btnSm}`} onClick={() => setEditing({})}>
          New post
        </button>
      }
    >
      {sorted.length === 0 ? (
        <EmptyState title="No posts yet" action={<button type="button" className={btnPrimary} onClick={() => setEditing({})}>New post</button>}>
          Write your first article. Drafts stay hidden from the shop.
        </EmptyState>
      ) : (
        <div className={tableWrap}>
          <table className={`${tableCls} min-w-[720px]`}>
            <thead>
              <tr>
                <th className={th}>Title</th>
                <th className={th}>Category</th>
                <th className={th}>Author</th>
                <th className={th}>Status</th>
                <th className={th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.slug} className={trHover} onClick={() => setEditing({ slug: p.slug })}>
                  <td className={`${td} max-w-sm`}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditing({ slug: p.slug });
                      }}
                      className="line-clamp-2 text-start font-semibold text-iron hover:text-plate-red focus-visible:outline-2 focus-visible:outline-plate-blue"
                    >
                      {p.title}
                    </button>
                  </td>
                  <td className={td}>{p.category}</td>
                  <td className={`${td} whitespace-nowrap`}>{trainerById(p.authorTrainerId)?.name}</td>
                  <td className={td}>
                    <PublishPill status={p.status} />
                  </td>
                  <td className={`${td} tabular whitespace-nowrap text-steel`}>{formatPostDate(p.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
