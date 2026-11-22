export type Goal = "muscle" | "fat-loss" | "energy" | "recovery" | "health";

export type ProductForm = "tub" | "bottle" | "capsules" | "bar" | "shaker";

export type PlateColor = "red" | "blue" | "yellow" | "green" | "white" | "iron";

export interface Category {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  plate: PlateColor;
  blurb: string;
}

export interface Brand {
  id: string;
  name: string;
  country: string;
  ownLabel?: boolean;
}

export interface Variant {
  id: string;
  sku: string;
  flavour?: string;
  size: string;
  price: number; // AED, VAT inclusive
  compareAt?: number; // AED, original price when on sale
  stock: number;
}

export interface NutritionRow {
  label: string;
  amount: string;
  dv?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string; // ISO
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brandId: string;
  categoryId: string;
  goals: Goal[];
  form: ProductForm;
  labelColor: string; // hex for the illustrated tub label (fallback when there is no photo)
  image?: string; // product photo path, e.g. /products/<slug>.jpg
  description: string;
  highlights: string[];
  servingSize: string;
  nutrition: NutritionRow[];
  howToUse: string;
  warnings: string;
  variants: Variant[];
  rating: number;
  reviewCount: number;
  reviews: Review[];
  status: "active" | "draft";
  featured: boolean;
  createdAt: string; // ISO
}

export type Emirate =
  | "Dubai"
  | "Abu Dhabi"
  | "Sharjah"
  | "Ajman"
  | "Umm Al Quwain"
  | "Ras Al Khaimah"
  | "Fujairah";

export interface DeliveryZone {
  emirate: Emirate;
  standardFee: number;
  standardEta: string;
  expressFee: number | null; // null = express not offered
  expressEta: string | null;
}

export interface Settings {
  freeDeliveryThreshold: number;
  codFee: number;
  zones: DeliveryZone[];
  lowStockThreshold: number;
}

export type PaymentMethod = "cod" | "card" | "tabby";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "out-for-delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  price: number;
  qty: number;
}

/** A map pin (WGS84). */
export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Address {
  emirate: Emirate;
  area: string;
  street: string;
  building: string;
  notes?: string;
  location?: GeoPoint; // map pin the customer confirmed, for the courier
}

export interface Order {
  id: string; // e.g. IG-10234
  userId?: string; // set when placed while signed in
  createdAt: string; // ISO
  customer: { name: string; phone: string; email: string; phoneVerified?: boolean };
  address: Address;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  codFee: number;
  total: number; // VAT inclusive
  deliverySpeed: "standard" | "express";
  payment: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  timeline: { status: OrderStatus; at: string; note?: string }[];
}

export interface Coupon {
  code: string;
  type: "percent" | "fixed" | "free-delivery";
  value: number; // percent or AED; ignored for free-delivery
  minSubtotal: number;
  active: boolean;
  uses: number;
  expiresAt?: string;
}

export interface CartLine {
  productId: string;
  variantId: string;
  qty: number;
}

export interface DemoData {
  version: number;
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  settings: Settings;
}
