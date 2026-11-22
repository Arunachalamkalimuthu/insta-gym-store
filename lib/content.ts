"use client";

// Diet plans, blog posts and plan purchases for the demo. Everything lives in one browser-persisted
// store (admin edits and shop purchases included). Seed data lives in components/services/content/seed-*.ts.
import { createPersistentStore, usePersistentStore } from "./store";
import { SEED_PLANS } from "@/components/services/content/seed-plans";
import { SEED_POSTS } from "@/components/services/content/seed-posts";

// ---------------- types ----------------
export type PublishStatus = "published" | "draft";
export type PlanGoal = "fat-loss" | "muscle" | "ramadan" | "plant";
export type PlanTier = "plan" | "coached";
export type PlanPayment = "card" | "apple-pay" | "tabby";
export type PostCategory = "Nutrition" | "Training" | "Supplements" | "Lifestyle";

export const POST_CATEGORIES: PostCategory[] = ["Nutrition", "Training", "Supplements", "Lifestyle"];

export interface Trainer {
  id: string;
  name: string;
  role: string;
}
export const TRAINERS: Trainer[] = [
  { id: "omar-haddad", name: "Omar Haddad", role: "Strength coach" },
  { id: "sara-al-mansoori", name: "Sara Al Mansoori", role: "Women's strength and pilates coach" },
  { id: "ravi-menon", name: "Ravi Menon", role: "Fat loss and nutrition coach" },
  { id: "lena-fischer", name: "Lena Fischer", role: "HIIT and endurance coach" },
];
export const trainerById = (id: string) => TRAINERS.find((t) => t.id === id);

export interface Meal {
  time: string; // 24h "07:30"
  name: string;
  items: string[];
  kcal: number;
  protein: number; // grams
}
export interface MealDay {
  day: number; // 1..7
  label: string; // "Monday"
  meals: Meal[];
}
export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
} // % of calories

export interface DietPlan {
  slug: string;
  name: string;
  goal: PlanGoal;
  goalLabel: string;
  durationWeeks: number;
  kcalRange: [number, number];
  macros: Macros;
  price: number; // AED, plan only
  priceCoached: number; // AED, with weekly check-ins
  summary: string;
  audience: string[];
  includes: string[];
  days: MealDay[];
  recommendedProductIds: string[];
  cover: string;
  note: string;
  status: PublishStatus;
}

export type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "productCallout"; productId: string };

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory;
  authorTrainerId: string;
  date: string; // ISO
  readMin: number;
  cover: string;
  body: Block[];
  relatedProductIds: string[];
  status: PublishStatus;
}

export interface PlanPurchase {
  id: string;
  planSlug: string;
  tier: PlanTier;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  payment: PlanPayment;
  amount: number; // AED charged (demo: nothing is actually taken)
  createdAt: string; // ISO
}

interface ContentState {
  version: number;
  posts: BlogPost[];
  plans: DietPlan[];
  purchases: PlanPurchase[];
}

const VERSION = 1;

// ---------------- store ----------------
const isContentState = (v: unknown): v is ContentState =>
  !!v &&
  typeof v === "object" &&
  (v as ContentState).version === VERSION &&
  Array.isArray((v as ContentState).posts) &&
  Array.isArray((v as ContentState).plans) &&
  Array.isArray((v as ContentState).purchases);

const store = createPersistentStore<ContentState>(
  "insta-gym-demo-content",
  () => ({ version: VERSION, posts: SEED_POSTS, plans: SEED_PLANS, purchases: [] }),
  isContentState,
);

export const useContent = () => usePersistentStore(store);

const newId = () => `pp-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const contentActions = {
  savePost(post: BlogPost, originalSlug?: string) {
    store.update((s) => {
      const key = originalSlug ?? post.slug;
      const exists = s.posts.some((p) => p.slug === key);
      return { ...s, posts: exists ? s.posts.map((p) => (p.slug === key ? post : p)) : [post, ...s.posts] };
    });
  },
  deletePost(slug: string) {
    store.update((s) => ({ ...s, posts: s.posts.filter((p) => p.slug !== slug) }));
  },
  savePlan(plan: DietPlan) {
    store.update((s) => ({ ...s, plans: s.plans.map((p) => (p.slug === plan.slug ? plan : p)) }));
  },
  buyPlan(input: Omit<PlanPurchase, "id" | "createdAt" | "amount">): PlanPurchase | null {
    const plan = store.get().plans.find((p) => p.slug === input.planSlug);
    if (!plan) return null;
    const purchase: PlanPurchase = {
      ...input,
      id: newId(),
      amount: input.tier === "coached" ? plan.priceCoached : plan.price,
      createdAt: new Date().toISOString(),
    };
    store.update((s) => ({ ...s, purchases: [purchase, ...s.purchases] }));
    return purchase;
  },
};

// ---------------- guest purchases ----------------
// Which purchases belong to this browser's guest. Signed-in users match on userId; guests match on id list.
const GUEST_KEY = "insta-gym-demo-content-guest";
const guestStore = createPersistentStore<string[]>(GUEST_KEY, () => [], (v): v is string[] => Array.isArray(v));
export const useGuestPurchaseIds = () => usePersistentStore(guestStore);
export const rememberGuestPurchase = (id: string) => guestStore.update((ids) => [...ids, id]);

// ---------------- selectors ----------------
export const publishedPosts = (posts: BlogPost[]) =>
  posts.filter((p) => p.status === "published").sort((a, b) => b.date.localeCompare(a.date));
export const publishedPlans = (plans: DietPlan[]) => plans.filter((p) => p.status === "published");
export const dayTotals = (d: MealDay) => ({
  kcal: d.meals.reduce((s, m) => s + m.kcal, 0),
  protein: d.meals.reduce((s, m) => s + m.protein, 0),
});
export const planPrice = (p: DietPlan, tier: PlanTier) => (tier === "coached" ? p.priceCoached : p.price);

// ---------------- body <-> text (the admin editor works on a markdown-ish textarea) ----------------
export { bodyToText, textToBody, readMinutes } from "@/components/services/content/body";

// ---------------- calorie and macro calculator ----------------
export type Sex = "male" | "female";
export type CalcGoal = "lose" | "maintain" | "gain";
export type Activity = "sedentary" | "light" | "moderate" | "very" | "athlete";

export const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  athlete: 1.9,
};

export interface CalcInput {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: CalcGoal;
}
export interface CalcResult {
  bmr: number;
  tdee: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number; // grams
}

/** Mifflin-St Jeor. Goal adjusts calories by -20% / 0 / +10%, with a safety floor. */
export function calcTargets(i: CalcInput): CalcResult {
  const bmr = 10 * i.weightKg + 6.25 * i.heightCm - 5 * i.age + (i.sex === "male" ? 5 : -161);
  const tdee = bmr * ACTIVITY_FACTOR[i.activity];
  const raw = i.goal === "lose" ? tdee * 0.8 : i.goal === "gain" ? tdee * 1.1 : tdee;
  const floor = i.sex === "male" ? 1500 : 1200;
  const kcal = Math.round(Math.max(raw, floor) / 10) * 10;
  const perKg = i.goal === "lose" ? 2.0 : i.goal === "gain" ? 1.8 : 1.6;
  const protein = Math.round(i.weightKg * perKg);
  const fat = Math.round(Math.max((kcal * 0.25) / 9, i.weightKg * 0.6));
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, carbs, fat };
}

export type CalcDiet = "any" | "vegetarian";

/** Picks the plan that suits the calculator result. */
export function recommendPlan(plans: DietPlan[], goal: CalcGoal, kcal: number, diet: CalcDiet, fasting: boolean): DietPlan | undefined {
  const live = publishedPlans(plans);
  const by = (slug: string) => live.find((p) => p.slug === slug);
  if (fasting && by("ramadan-fit")) return by("ramadan-fit");
  if (diet === "vegetarian" && by("plant-power")) return by("plant-power");
  if (goal === "lose" && by("lean-cut")) return by("lean-cut");
  if (goal === "gain" && by("muscle-gain")) return by("muscle-gain");
  const core = live.filter((p) => p.goal === "fat-loss" || p.goal === "muscle");
  return [...(core.length ? core : live)].sort(
    (a, b) => Math.abs((a.kcalRange[0] + a.kcalRange[1]) / 2 - kcal) - Math.abs((b.kcalRange[0] + b.kcalRange[1]) / 2 - kcal),
  )[0];
}

export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
