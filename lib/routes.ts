// Links to pages that show one record. Always build these links with the helpers below.
//
// The site also runs as a static export (GitHub Pages), where only pre-built pages exist:
// - Catalogue pages (products, blog posts, diet plans, classes, trainers) are pre-built for the
//   seeded records and keep readable paths. Products and posts created in the admin use the
//   ?slug= page instead.
// - Records created in the browser (orders, bookings, sessions, admin products) read their id
//   from the query string.
import { SEED_POSTS } from "@/components/services/content/seed-posts";
import { SEED_PRODUCT_SLUGS } from "./mock-data";

const withQuery = (path: string, key: string, value: string) => `${path}?${key}=${encodeURIComponent(value)}`;
const seededProducts = new Set(SEED_PRODUCT_SLUGS);
const seededPosts = new Set(SEED_POSTS.map((p) => p.slug));

export const productPath = (slug: string) => (seededProducts.has(slug) ? "/product/" + slug : withQuery("/product", "slug", slug));
export const blogPostPath = (slug: string) => (seededPosts.has(slug) ? "/blog/" + slug : withQuery("/blog/post", "slug", slug));
export const dietPlanPath = (slug: string) => "/diet-plans/" + slug;
export const classPath = (slug: string) => "/classes/" + slug;
export const trainerPath = (trainerId: string) => "/coaching/" + trainerId;

export const orderPath = (id: string) => withQuery("/order", "id", id);
export const trackPath = (id?: string) => (id ? withQuery("/track", "id", id) : "/track");
export const classBookPath = (sessionId: string) => withQuery("/classes/book", "session", sessionId);
export const classLivePath = (sessionId: string) => withQuery("/classes/live", "session", sessionId);
export const coachingCallPath = (bookingId: string) => withQuery("/coaching/call", "booking", bookingId);
export const adminOrderPath = (id: string) => withQuery("/admin/orders/view", "id", id);
export const adminProductPath = (id: string) => withQuery("/admin/products/edit", "id", id);

/** Full URL for links that leave the site (calendar invites, sharing), including the base path. */
export function absoluteUrl(path: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
