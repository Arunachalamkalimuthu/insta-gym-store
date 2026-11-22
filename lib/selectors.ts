import { brands, categories } from "./mock-data";
import type { Order, Product, Variant } from "./types";

export const brandById = (id: string) => brands.find((b) => b.id === id);
export const categoryById = (id: string) => categories.find((c) => c.id === id);
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

export function cheapestVariant(p: Product): Variant {
  const inStock = p.variants.filter((v) => v.stock > 0);
  const pool = inStock.length ? inStock : p.variants;
  return pool.reduce((a, b) => (b.price < a.price ? b : a));
}

export const totalStock = (p: Product) => p.variants.reduce((s, v) => s + v.stock, 0);
export const isOnSale = (p: Product) => p.variants.some((v) => v.compareAt && v.compareAt > v.price);
export const flavoursOf = (p: Product) => [...new Set(p.variants.map((v) => v.flavour).filter(Boolean))] as string[];
export const sizesOf = (p: Product) => [...new Set(p.variants.map((v) => v.size))];

export const activeProducts = (products: Product[]) => products.filter((p) => p.status === "active");

export interface CustomerSummary {
  name: string;
  email: string;
  phone: string;
  emirate: string;
  orders: number;
  spent: number;
  lastOrder: string;
}

export function customersFromOrders(orders: Order[]): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();
  for (const o of orders) {
    const key = o.customer.phone;
    const prev = map.get(key);
    const counted = o.status !== "cancelled";
    if (!prev) {
      map.set(key, {
        name: o.customer.name,
        email: o.customer.email,
        phone: o.customer.phone,
        emirate: o.address.emirate,
        orders: 1,
        spent: counted ? o.total : 0,
        lastOrder: o.createdAt,
      });
    } else {
      prev.orders += 1;
      prev.spent += counted ? o.total : 0;
      if (o.createdAt > prev.lastOrder) prev.lastOrder = o.createdAt;
    }
  }
  return [...map.values()].sort((a, b) => b.spent - a.spent);
}

/** Revenue and order count per day for the last `days` days, oldest first. */
export function salesByDay(orders: Order[], days = 30): { date: string; revenue: number; orders: number }[] {
  const out: { date: string; revenue: number; orders: number }[] = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(start.getTime() - i * 86400000);
    out.push({ date: d.toISOString(), revenue: 0, orders: 0 });
  }
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const d = new Date(o.createdAt);
    d.setHours(0, 0, 0, 0);
    const idx = Math.round((d.getTime() - new Date(out[0].date).getTime()) / 86400000);
    if (idx >= 0 && idx < out.length) {
      out[idx].revenue += o.total;
      out[idx].orders += 1;
    }
  }
  return out;
}

export function topProducts(orders: Order[], limit = 5) {
  const map = new Map<string, { productId: string; name: string; units: number; revenue: number }>();
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    for (const i of o.items) {
      const prev = map.get(i.productId) ?? { productId: i.productId, name: i.name, units: 0, revenue: 0 };
      prev.units += i.qty;
      prev.revenue += i.price * i.qty;
      map.set(i.productId, prev);
    }
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function lowStockVariants(products: Product[], threshold: number) {
  const out: { product: Product; variant: Variant }[] = [];
  for (const p of products) for (const v of p.variants) if (v.stock <= threshold) out.push({ product: p, variant: v });
  return out.sort((a, b) => a.variant.stock - b.variant.stock);
}
