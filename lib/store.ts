"use client";

// Tiny browser-side store for the demo. Data lives in localStorage so that what the
// admin changes shows up in the shop, and orders placed in the shop show up in the admin
// (same browser only). Replace with real API calls when a backend exists.
import { useSyncExternalStore } from "react";
import { buildDemoData, DATA_VERSION } from "./mock-data";
import { computeTotals, variantLabel } from "./format";
import type {
  Address,
  CartLine,
  Coupon,
  DemoData,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Settings,
} from "./types";

const DATA_KEY = "insta-gym-demo-data";
const CART_KEY = "insta-gym-demo-cart";

// ---------------- generic external store ----------------
// Every demo store uses a localStorage key starting with this prefix; "Reset demo data" clears them all.
export const DEMO_KEY_PREFIX = "insta-gym-demo-";
const RESET_EVENT = "insta-gym-demo-reset";

export interface PersistentStore<T> {
  subscribe(cb: () => void): () => void;
  getSnapshot(): T;
  getServerSnapshot(): T;
  get(): T;
  set(next: T): void;
  update(fn: (prev: T) => T): void;
}

/**
 * A browser-persisted store usable with `usePersistentStore`. `key` must start with DEMO_KEY_PREFIX.
 * `initial` must be deterministic (it is also the server-render snapshot).
 */
export function createPersistentStore<T>(key: string, initial: () => T, validate?: (v: unknown) => v is T): PersistentStore<T> {
  return createStore(key, initial, validate);
}

export function usePersistentStore<T>(store: PersistentStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

function createStore<T>(key: string, initial: () => T, validate?: (v: unknown) => v is T): PersistentStore<T> {
  let serverValue: T | null = null;
  let value: T | null = null;
  const listeners = new Set<() => void>();

  const load = (): T => {
    if (value) return value;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!validate || validate(parsed)) {
          value = parsed as T;
          return value;
        }
      }
    } catch {
      // storage blocked or corrupt: fall back to fresh sample data
    }
    value = initial();
    return value;
  };

  const persist = () => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota / private mode
    }
  };

  return {
    subscribe(cb: () => void) {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) {
          value = null;
          cb();
        }
      };
      const onReset = () => {
        value = null;
        cb();
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener(RESET_EVENT, onReset);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(RESET_EVENT, onReset);
      };
    },
    getSnapshot: () => load(),
    getServerSnapshot: () => (serverValue ??= initial()),
    get: () => load(),
    set(next: T) {
      value = next;
      persist();
      listeners.forEach((l) => l());
    },
    update(fn: (prev: T) => T) {
      this.set(fn(load()));
    },
  };
}

const isDemoData = (v: unknown): v is DemoData =>
  !!v && typeof v === "object" && (v as DemoData).version === DATA_VERSION && Array.isArray((v as DemoData).products);

const dataStore = createStore<DemoData>(DATA_KEY, buildDemoData, isDemoData);

interface CartState {
  lines: CartLine[];
  couponCode: string | null;
  open: boolean;
}
const cartStore = createStore<CartState>(CART_KEY, () => ({ lines: [], couponCode: null, open: false }));

// Order numbers placed from this browser, newest first, so a guest can track them without
// typing the mobile number again.
const isIdList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const placedStore = createStore<string[]>("insta-gym-demo-placed", () => [], isIdList);

// ---------------- hooks ----------------
export function useDemoData(): DemoData {
  return useSyncExternalStore(dataStore.subscribe, dataStore.getSnapshot, dataStore.getServerSnapshot);
}

/** Order numbers placed from this browser, newest first. */
export function usePlacedHere(): string[] {
  return useSyncExternalStore(placedStore.subscribe, placedStore.getSnapshot, placedStore.getServerSnapshot);
}

export function useCart(): CartState {
  return useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);
}

const noopSubscribe = () => () => {};
/** False during server render and hydration, true afterwards. Use to gate browser-only data. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

// ---------------- catalog / admin actions ----------------
export const catalog = {
  saveProduct(product: Product) {
    dataStore.update((d) => {
      const exists = d.products.some((p) => p.id === product.id);
      return {
        ...d,
        products: exists ? d.products.map((p) => (p.id === product.id ? product : p)) : [product, ...d.products],
      };
    });
  },
  deleteProduct(id: string) {
    dataStore.update((d) => ({ ...d, products: d.products.filter((p) => p.id !== id) }));
  },
  setStock(productId: string, variantId: string, stock: number) {
    dataStore.update((d) => ({
      ...d,
      products: d.products.map((p) =>
        p.id !== productId
          ? p
          : { ...p, variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: Math.max(0, stock) } : v)) },
      ),
    }));
  },
  updateOrderStatus(orderId: string, status: OrderStatus, note?: string) {
    dataStore.update((d) => {
      const target = d.orders.find((o) => o.id === orderId);
      const restock = status === "cancelled" && target && target.status !== "cancelled" ? target.items : [];
      return {
      ...d,
      products: restock.length
        ? d.products.map((p) => ({
            ...p,
            variants: p.variants.map((v) => {
              const back = restock.filter((i) => i.variantId === v.id).reduce((s, i) => s + i.qty, 0);
              return back ? { ...v, stock: v.stock + back } : v;
            }),
          }))
        : d.products,
      orders: d.orders.map((o) => {
        if (o.id !== orderId) return o;
        const paymentStatus =
          status === "delivered" && o.payment === "cod"
            ? "paid"
            : status === "cancelled" && o.paymentStatus === "paid"
              ? "refunded"
              : o.paymentStatus;
        return { ...o, status, paymentStatus, timeline: [...o.timeline, { status, at: new Date().toISOString(), note }] };
      }),
      };
    });
  },
  saveCoupon(coupon: Coupon, originalCode?: string) {
    dataStore.update((d) => {
      const key = originalCode ?? coupon.code;
      const exists = d.coupons.some((c) => c.code === key);
      return {
        ...d,
        coupons: exists ? d.coupons.map((c) => (c.code === key ? coupon : c)) : [coupon, ...d.coupons],
      };
    });
  },
  deleteCoupon(code: string) {
    dataStore.update((d) => ({ ...d, coupons: d.coupons.filter((c) => c.code !== code) }));
  },
  updateSettings(settings: Settings) {
    dataStore.update((d) => ({ ...d, settings }));
  },
  resetDemo() {
    // clear every feature store (classes, coaching, content, accounts…) but keep the language choice
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(DEMO_KEY_PREFIX) && !k.endsWith("-locale"))
        .forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(RESET_EVENT));
    dataStore.set(buildDemoData());
    cartStore.set({ lines: [], couponCode: null, open: false });
  },
};

// ---------------- cart actions ----------------
export const cart = {
  add(productId: string, variantId: string, qty = 1, openDrawer = true) {
    cartStore.update((c) => {
      const existing = c.lines.find((l) => l.variantId === variantId);
      const lines = existing
        ? c.lines.map((l) => (l.variantId === variantId ? { ...l, qty: l.qty + qty } : l))
        : [...c.lines, { productId, variantId, qty }];
      return { ...c, lines, open: openDrawer ? true : c.open };
    });
  },
  setQty(variantId: string, qty: number) {
    cartStore.update((c) => ({
      ...c,
      lines: qty <= 0 ? c.lines.filter((l) => l.variantId !== variantId) : c.lines.map((l) => (l.variantId === variantId ? { ...l, qty } : l)),
    }));
  },
  remove(variantId: string) {
    cartStore.update((c) => ({ ...c, lines: c.lines.filter((l) => l.variantId !== variantId) }));
  },
  applyCoupon(code: string): { ok: true } | { ok: false; reason: string } {
    const normalized = code.trim().toUpperCase();
    const d = dataStore.get();
    const coupon = d.coupons.find((c) => c.code === normalized);
    if (!coupon) return { ok: false, reason: `"${normalized}" isn't a valid code. Check the spelling and try again.` };
    if (!coupon.active) return { ok: false, reason: `"${normalized}" has expired.` };
    const subtotal = cartSubtotal(cartStore.get().lines, d.products);
    if (subtotal < coupon.minSubtotal)
      return { ok: false, reason: `"${normalized}" needs a cart of AED ${coupon.minSubtotal} or more.` };
    cartStore.update((c) => ({ ...c, couponCode: normalized }));
    return { ok: true };
  },
  removeCoupon() {
    cartStore.update((c) => ({ ...c, couponCode: null }));
  },
  setOpen(open: boolean) {
    cartStore.update((c) => ({ ...c, open }));
  },
  clear() {
    cartStore.set({ lines: [], couponCode: null, open: false });
  },
};

// ---------------- derived helpers ----------------
export interface ResolvedLine {
  line: CartLine;
  product: Product;
  variant: Product["variants"][number];
  lineTotal: number;
}

export function resolveCart(lines: CartLine[], products: Product[]): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const line of lines) {
    const product = products.find((p) => p.id === line.productId);
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (product && variant) out.push({ line, product, variant, lineTotal: variant.price * line.qty });
  }
  return out;
}

export function cartSubtotal(lines: CartLine[], products: Product[]): number {
  return resolveCart(lines, products).reduce((s, l) => s + l.lineTotal, 0);
}

export interface CheckoutInput {
  customer: Order["customer"];
  address: Address;
  deliverySpeed: "standard" | "express";
  payment: PaymentMethod;
  userId?: string;
}

/** Turns the current cart into an order, takes the stock and empties the cart. */
export function placeOrder(input: CheckoutInput): Order {
  const d = dataStore.get();
  const c = cartStore.get();
  const resolved = resolveCart(c.lines, d.products);
  const subtotal = resolved.reduce((s, l) => s + l.lineTotal, 0);
  const coupon = c.couponCode ? (d.coupons.find((x) => x.code === c.couponCode) ?? null) : null;
  const t = computeTotals({
    subtotal,
    coupon,
    settings: d.settings,
    emirate: input.address.emirate,
    speed: input.deliverySpeed,
    payment: input.payment,
  });
  const maxSeq = d.orders.reduce((m, o) => Math.max(m, Number(o.id.replace("IG-", "")) || 0), 10000);
  const now = new Date().toISOString();
  const order: Order = {
    id: `IG-${maxSeq + 1}`,
    userId: input.userId,
    createdAt: now,
    customer: input.customer,
    address: input.address,
    items: resolved.map((r) => ({
      productId: r.product.id,
      variantId: r.variant.id,
      name: r.product.name,
      variantLabel: variantLabel(r.variant),
      price: r.variant.price,
      qty: r.line.qty,
    })),
    subtotal: t.subtotal,
    discount: t.discount,
    couponCode: coupon && t.discount + (coupon.type === "free-delivery" ? 1 : 0) > 0 ? coupon.code : undefined,
    deliveryFee: t.deliveryFee,
    codFee: t.codFee,
    total: t.total,
    deliverySpeed: input.deliverySpeed,
    payment: input.payment,
    paymentStatus: input.payment === "cod" ? "pending" : "paid",
    status: "placed",
    timeline: [{ status: "placed", at: now }],
  };
  dataStore.update((data) => ({
    ...data,
    orders: [order, ...data.orders],
    coupons: data.coupons.map((cp) => (cp.code === order.couponCode ? { ...cp, uses: cp.uses + 1 } : cp)),
    products: data.products.map((p) => ({
      ...p,
      variants: p.variants.map((v) => {
        const line = resolved.find((r) => r.variant.id === v.id);
        return line ? { ...v, stock: Math.max(0, v.stock - line.line.qty) } : v;
      }),
    })),
  }));
  placedStore.update((ids) => [order.id, ...ids.filter((x) => x !== order.id)].slice(0, 50));
  cart.clear();
  return order;
}
