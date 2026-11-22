// Sample data for the demo. Brands are fictional placeholders; the client's real
// brands, photos and prices replace them before launch.
import type {
  Brand,
  Category,
  Coupon,
  DemoData,
  Emirate,
  Goal,
  NutritionRow,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductForm,
  Review,
  Settings,
  Variant,
} from "./types";
import { computeTotals, variantLabel } from "./format";

export const DATA_VERSION = 5;

export const categories: Category[] = [
  { id: "protein", slug: "protein", name: "Protein", nameAr: "بروتين", plate: "red", blurb: "Whey, isolate and plant protein for daily intake and recovery." },
  { id: "pre-workout", slug: "pre-workout", name: "Pre-workout", nameAr: "ما قبل التمرين", plate: "blue", blurb: "Energy, focus and pump before you train." },
  { id: "creatine", slug: "creatine", name: "Creatine", nameAr: "كرياتين", plate: "yellow", blurb: "Strength and power, the most studied supplement there is." },
  { id: "amino", slug: "amino-recovery", name: "Amino & recovery", nameAr: "أحماض أمينية", plate: "green", blurb: "BCAA, EAA and glutamine for training days and rest days." },
  { id: "gainers", slug: "mass-gainers", name: "Mass gainers", nameAr: "زيادة الوزن", plate: "white", blurb: "High-calorie shakes for hard gainers." },
  { id: "vitamins", slug: "vitamins-health", name: "Vitamins & health", nameAr: "فيتامينات وصحة", plate: "green", blurb: "Multivitamins, omega-3, vitamin D and everyday health." },
  { id: "snacks", slug: "bars-snacks", name: "Bars & snacks", nameAr: "ألواح ووجبات خفيفة", plate: "yellow", blurb: "Protein bars and snacks for the bag and the office." },
  { id: "accessories", slug: "accessories", name: "Accessories", nameAr: "إكسسوارات", plate: "iron", blurb: "Shakers, straps and gym bags." },
];

export const brands: Brand[] = [
  { id: "insta-labs", name: "Insta Gym Labs", country: "UAE", ownLabel: true },
  { id: "forgeline", name: "Forgeline", country: "USA" },
  { id: "dune", name: "Dune Performance", country: "UAE" },
  { id: "northpeak", name: "Northpeak", country: "UK" },
  { id: "pureform", name: "PureForm", country: "Germany" },
  { id: "atlas", name: "Atlas Strength", country: "USA" },
];

export const goalLabels: Record<Goal, string> = {
  muscle: "Build muscle",
  "fat-loss": "Lose fat",
  energy: "Energy & focus",
  recovery: "Recovery",
  health: "Everyday health",
};

export const flavourColors: Record<string, string> = {
  "Double chocolate": "#5B3A29",
  "Vanilla ice cream": "#F1E3C2",
  "Strawberry": "#E8546B",
  "Cookies & cream": "#3B3B3B",
  "Salted caramel": "#C98A3D",
  "Mango": "#F5A623",
  "Blue raspberry": "#2F7DE1",
  "Watermelon": "#E2445C",
  "Green apple": "#7BC043",
  "Lemon lime": "#D8E33A",
  "Unflavoured": "#D9DCD6",
  "Chocolate peanut": "#7A4E2D",
  "Coffee": "#4A3527",
  "Pink lemonade": "#F28AB2",
};

// ---------- small deterministic PRNG so the demo looks the same everywhere ----------
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ProductSeed {
  slug: string;
  name: string;
  brandId: string;
  categoryId: string;
  goals: Goal[];
  form: ProductForm;
  labelColor: string;
  description: string;
  highlights: string[];
  servingSize: string;
  nutrition: NutritionRow[];
  howToUse: string;
  flavours?: string[];
  sizes: { size: string; price: number; compareAt?: number }[];
  rating: number;
  reviewCount: number;
  featured?: boolean;
}

const WARNING =
  "Food supplement. Not a substitute for a varied diet. Keep out of reach of children. Not for use by pregnant or nursing women or people under 18. Consult your doctor if you have a medical condition.";

const proteinPanel = (kcal: number, protein: number, carbs: number, fat: number): NutritionRow[] => [
  { label: "Calories", amount: `${kcal} kcal` },
  { label: "Protein", amount: `${protein} g`, dv: `${Math.round(protein * 2)}%` },
  { label: "Carbohydrates", amount: `${carbs} g`, dv: `${Math.max(1, Math.round(carbs / 3))}%` },
  { label: "of which sugars", amount: `${Math.max(1, Math.round(carbs / 3))} g` },
  { label: "Fat", amount: `${fat} g`, dv: `${Math.round(fat * 1.5)}%` },
  { label: "Sodium", amount: "120 mg", dv: "5%" },
  { label: "Calcium", amount: "130 mg", dv: "10%" },
];

const seeds: ProductSeed[] = [
  {
    slug: "insta-whey-isolate",
    name: "Insta Whey Isolate",
    brandId: "insta-labs",
    categoryId: "protein",
    goals: ["muscle", "recovery"],
    form: "tub",
    labelColor: "#D7262E",
    description:
      "Our own-label cold-filtered whey isolate. 25 g of protein per scoop, no added sugar, and it mixes smooth in a shaker with water in ten seconds.",
    highlights: ["25 g protein per scoop", "0 g added sugar", "Lab tested every batch", "Halal certified"],
    servingSize: "1 scoop (30 g)",
    nutrition: proteinPanel(110, 25, 1, 0.5),
    howToUse: "Mix 1 scoop with 250 ml of cold water or milk. Take within 30 minutes after training, or between meals.",
    flavours: ["Double chocolate", "Vanilla ice cream", "Salted caramel", "Strawberry"],
    sizes: [
      { size: "2 lb (907 g)", price: 199, compareAt: 229 },
      { size: "5 lb (2.27 kg)", price: 379, compareAt: 429 },
    ],
    rating: 4.8,
    reviewCount: 412,
    featured: true,
  },
  {
    slug: "forgeline-gold-whey",
    name: "Pro Whey Blend",
    brandId: "forgeline",
    categoryId: "protein",
    goals: ["muscle", "recovery"],
    form: "tub",
    labelColor: "#C9A227",
    description: "A whey concentrate and isolate blend with 24 g of protein per scoop. The everyday shake for people who train four or more days a week.",
    highlights: ["24 g protein", "5.5 g BCAA", "Instantised for easy mixing"],
    servingSize: "1 scoop (31 g)",
    nutrition: proteinPanel(120, 24, 3, 1.5),
    howToUse: "Mix 1 scoop with 200–250 ml of water or milk.",
    flavours: ["Double chocolate", "Cookies & cream", "Vanilla ice cream"],
    sizes: [
      { size: "2 lb (907 g)", price: 189 },
      { size: "5 lb (2.27 kg)", price: 349, compareAt: 389 },
      { size: "10 lb (4.54 kg)", price: 649 },
    ],
    rating: 4.7,
    reviewCount: 1287,
    featured: true,
  },
  {
    slug: "pureform-vegan-protein",
    name: "Vegan Protein Pea & Rice",
    brandId: "pureform",
    categoryId: "protein",
    goals: ["muscle", "health"],
    form: "tub",
    labelColor: "#1E9A55",
    description: "Pea and brown rice protein with a full amino acid profile. No dairy, no soy, no artificial sweeteners.",
    highlights: ["22 g plant protein", "Dairy and soy free", "Sweetened with stevia"],
    servingSize: "1 scoop (33 g)",
    nutrition: proteinPanel(125, 22, 4, 2),
    howToUse: "Blend 1 scoop with 300 ml of plant milk or water.",
    flavours: ["Double chocolate", "Vanilla ice cream"],
    sizes: [{ size: "1 kg", price: 219 }],
    rating: 4.4,
    reviewCount: 156,
  },
  {
    slug: "dune-casein-night",
    name: "Night Casein",
    brandId: "dune",
    categoryId: "protein",
    goals: ["muscle", "recovery"],
    form: "tub",
    labelColor: "#1F2A44",
    description: "Slow-digesting micellar casein for a steady release of protein overnight. Thick, pudding-like texture with less water.",
    highlights: ["24 g micellar casein", "Slow release over 7 hours", "Great as a pudding"],
    servingSize: "1 scoop (34 g)",
    nutrition: proteinPanel(120, 24, 3, 1),
    howToUse: "Mix 1 scoop with 300 ml of water or milk 30 minutes before bed.",
    flavours: ["Double chocolate", "Vanilla ice cream"],
    sizes: [{ size: "2 lb (907 g)", price: 209 }],
    rating: 4.5,
    reviewCount: 98,
  },
  {
    slug: "insta-ignite-pre-workout",
    name: "Ignite Pre-workout",
    brandId: "insta-labs",
    categoryId: "pre-workout",
    goals: ["energy"],
    form: "tub",
    labelColor: "#1F4FBF",
    description: "200 mg caffeine, 6 g citrulline and 3.2 g beta-alanine per scoop. Clean energy and a strong pump without the crash.",
    highlights: ["200 mg natural caffeine", "6 g L-citrulline", "30 servings"],
    servingSize: "1 scoop (14 g)",
    nutrition: [
      { label: "Calories", amount: "5 kcal" },
      { label: "L-citrulline", amount: "6 g" },
      { label: "Beta-alanine", amount: "3.2 g" },
      { label: "Betaine", amount: "2.5 g" },
      { label: "Caffeine", amount: "200 mg" },
      { label: "L-theanine", amount: "100 mg" },
    ],
    howToUse: "Mix 1 scoop with 300 ml of water 20–30 minutes before training. Do not take within 6 hours of sleep.",
    flavours: ["Blue raspberry", "Watermelon", "Mango"],
    sizes: [{ size: "30 servings", price: 159, compareAt: 179 }],
    rating: 4.7,
    reviewCount: 344,
    featured: true,
  },
  {
    slug: "atlas-overdrive",
    name: "Overdrive High-Stim",
    brandId: "atlas",
    categoryId: "pre-workout",
    goals: ["energy"],
    form: "tub",
    labelColor: "#111111",
    description: "A high-stimulant pre-workout for experienced users. 300 mg caffeine with tyrosine and alpha-GPC for focus.",
    highlights: ["300 mg caffeine", "Focus blend", "For experienced users only"],
    servingSize: "1 scoop (12 g)",
    nutrition: [
      { label: "L-citrulline", amount: "4 g" },
      { label: "Beta-alanine", amount: "3 g" },
      { label: "L-tyrosine", amount: "1 g" },
      { label: "Caffeine", amount: "300 mg" },
      { label: "Alpha-GPC", amount: "150 mg" },
    ],
    howToUse: "Start with half a scoop to check tolerance. Mix with 250 ml of water 30 minutes before training.",
    flavours: ["Green apple", "Pink lemonade"],
    sizes: [{ size: "25 servings", price: 169 }],
    rating: 4.3,
    reviewCount: 211,
  },
  {
    slug: "northpeak-stim-free-pump",
    name: "Stim-Free Pump",
    brandId: "northpeak",
    categoryId: "pre-workout",
    goals: ["energy"],
    form: "tub",
    labelColor: "#7BC1E8",
    description: "All the pump, none of the caffeine. For evening sessions and people sensitive to stimulants.",
    highlights: ["Caffeine free", "8 g citrulline malate", "Train late, sleep fine"],
    servingSize: "1 scoop (15 g)",
    nutrition: [
      { label: "Citrulline malate", amount: "8 g" },
      { label: "Glycerol", amount: "2 g" },
      { label: "Nitrates", amount: "500 mg" },
    ],
    howToUse: "Mix with 300 ml of water 20 minutes before training.",
    flavours: ["Lemon lime", "Watermelon"],
    sizes: [{ size: "30 servings", price: 139 }],
    rating: 4.2,
    reviewCount: 64,
  },
  {
    slug: "insta-creatine-monohydrate",
    name: "Creatine Monohydrate",
    brandId: "insta-labs",
    categoryId: "creatine",
    goals: ["muscle", "energy"],
    form: "tub",
    labelColor: "#F2C230",
    description: "Pure micronised creatine monohydrate. 5 g a day, every day, is all you need. Unflavoured, so it disappears into any drink.",
    highlights: ["100% creatine monohydrate", "Micronised, no grit", "60 or 100 servings"],
    servingSize: "1 scoop (5 g)",
    nutrition: [{ label: "Creatine monohydrate", amount: "5 g" }],
    howToUse: "Mix 5 g into water, juice or your protein shake once a day, training day or not.",
    flavours: ["Unflavoured"],
    sizes: [
      { size: "300 g", price: 89 },
      { size: "500 g", price: 129, compareAt: 149 },
    ],
    rating: 4.9,
    reviewCount: 908,
    featured: true,
  },
  {
    slug: "forgeline-creatine-gummies",
    name: "Creatine Gummies",
    brandId: "forgeline",
    categoryId: "creatine",
    goals: ["muscle"],
    form: "bottle",
    labelColor: "#E8546B",
    description: "Creatine you can chew. Four gummies give you 5 g, no shaker needed.",
    highlights: ["5 g per 4 gummies", "No mixing", "Sugar free"],
    servingSize: "4 gummies",
    nutrition: [
      { label: "Calories", amount: "15 kcal" },
      { label: "Creatine monohydrate", amount: "5 g" },
    ],
    howToUse: "Chew 4 gummies a day.",
    flavours: ["Strawberry", "Mango"],
    sizes: [{ size: "120 gummies", price: 149 }],
    rating: 4.1,
    reviewCount: 73,
  },
  {
    slug: "dune-eaa-hydrate",
    name: "EAA + Hydration",
    brandId: "dune",
    categoryId: "amino",
    goals: ["recovery", "energy"],
    form: "tub",
    labelColor: "#2BB3A3",
    description: "All nine essential amino acids plus electrolytes. Made for training in UAE heat.",
    highlights: ["10 g EAA", "Electrolytes for hot days", "Zero sugar"],
    servingSize: "1 scoop (15 g)",
    nutrition: [
      { label: "Essential amino acids", amount: "10 g" },
      { label: "of which leucine", amount: "3.5 g" },
      { label: "Sodium", amount: "300 mg" },
      { label: "Potassium", amount: "200 mg" },
      { label: "Magnesium", amount: "50 mg" },
    ],
    howToUse: "Sip 1 scoop in 500 ml of water during training.",
    flavours: ["Mango", "Blue raspberry", "Lemon lime"],
    sizes: [{ size: "30 servings", price: 145 }],
    rating: 4.6,
    reviewCount: 187,
    featured: true,
  },
  {
    slug: "northpeak-bcaa",
    name: "BCAA 2:1:1",
    brandId: "northpeak",
    categoryId: "amino",
    goals: ["recovery"],
    form: "tub",
    labelColor: "#6BBF59",
    description: "Classic 2:1:1 branched-chain amino acids for intra-workout sipping.",
    highlights: ["7 g BCAA", "2:1:1 ratio", "Sugar free"],
    servingSize: "1 scoop (10 g)",
    nutrition: [
      { label: "L-leucine", amount: "3.5 g" },
      { label: "L-isoleucine", amount: "1.75 g" },
      { label: "L-valine", amount: "1.75 g" },
    ],
    howToUse: "Mix 1 scoop with 500 ml of water and sip while training.",
    flavours: ["Watermelon", "Green apple"],
    sizes: [{ size: "40 servings", price: 119, compareAt: 139 }],
    rating: 4.3,
    reviewCount: 129,
  },
  {
    slug: "pureform-glutamine",
    name: "L-Glutamine",
    brandId: "pureform",
    categoryId: "amino",
    goals: ["recovery", "health"],
    form: "tub",
    labelColor: "#9AA5B1",
    description: "Pure fermented L-glutamine powder for recovery and gut health.",
    highlights: ["5 g per serving", "Fermented, vegan source"],
    servingSize: "1 scoop (5 g)",
    nutrition: [{ label: "L-glutamine", amount: "5 g" }],
    howToUse: "Mix 5 g with water after training or before bed.",
    flavours: ["Unflavoured"],
    sizes: [{ size: "500 g", price: 99 }],
    rating: 4.2,
    reviewCount: 52,
  },
  {
    slug: "atlas-serious-mass",
    name: "Serious Mass Gainer",
    brandId: "atlas",
    categoryId: "gainers",
    goals: ["muscle"],
    form: "tub",
    labelColor: "#3A3F47",
    description: "1,250 calories and 50 g of protein per serving for people who struggle to eat enough.",
    highlights: ["1,250 kcal per serving", "50 g protein", "Added creatine"],
    servingSize: "2 scoops (334 g)",
    nutrition: proteinPanel(1250, 50, 252, 4.5),
    howToUse: "Mix 2 scoops with 700 ml of milk. Split into two shakes if it is too much at once.",
    flavours: ["Double chocolate", "Vanilla ice cream", "Strawberry"],
    sizes: [
      { size: "6 lb (2.72 kg)", price: 249 },
      { size: "12 lb (5.44 kg)", price: 399, compareAt: 449 },
    ],
    rating: 4.4,
    reviewCount: 402,
  },
  {
    slug: "insta-lean-gainer",
    name: "Lean Gainer",
    brandId: "insta-labs",
    categoryId: "gainers",
    goals: ["muscle"],
    form: "tub",
    labelColor: "#8A5A3B",
    description: "A cleaner gainer with oats and whey. 600 calories without the sugar crash.",
    highlights: ["600 kcal", "40 g protein", "Oat-based carbs"],
    servingSize: "2 scoops (160 g)",
    nutrition: proteinPanel(600, 40, 90, 8),
    howToUse: "Mix 2 scoops with 500 ml of milk.",
    flavours: ["Double chocolate", "Coffee"],
    sizes: [{ size: "3 kg", price: 279 }],
    rating: 4.5,
    reviewCount: 88,
  },
  {
    slug: "pureform-daily-multi",
    name: "Daily Multivitamin",
    brandId: "pureform",
    categoryId: "vitamins",
    goals: ["health"],
    form: "bottle",
    labelColor: "#F5A623",
    description: "A complete one-a-day multivitamin with vitamin D3, B-complex and zinc, made for active adults.",
    highlights: ["24 vitamins and minerals", "One tablet a day", "90-day supply"],
    servingSize: "1 tablet",
    nutrition: [
      { label: "Vitamin D3", amount: "50 mcg", dv: "250%" },
      { label: "Vitamin C", amount: "200 mg", dv: "222%" },
      { label: "Vitamin B12", amount: "25 mcg", dv: "1042%" },
      { label: "Zinc", amount: "15 mg", dv: "136%" },
      { label: "Magnesium", amount: "100 mg", dv: "24%" },
    ],
    howToUse: "Take 1 tablet a day with food.",
    sizes: [{ size: "90 tablets", price: 79 }],
    rating: 4.6,
    reviewCount: 233,
  },
  {
    slug: "northpeak-omega-3",
    name: "Omega-3 Triple Strength",
    brandId: "northpeak",
    categoryId: "vitamins",
    goals: ["health", "recovery"],
    form: "capsules",
    labelColor: "#2F7DE1",
    description: "High-strength fish oil with 900 mg EPA and DHA per softgel. Molecularly distilled, no fishy aftertaste.",
    highlights: ["900 mg EPA + DHA", "Lemon-coated softgels", "Third-party tested"],
    servingSize: "1 softgel",
    nutrition: [
      { label: "Fish oil", amount: "1,250 mg" },
      { label: "EPA", amount: "540 mg" },
      { label: "DHA", amount: "360 mg" },
    ],
    howToUse: "Take 1–2 softgels a day with meals.",
    sizes: [
      { size: "60 softgels", price: 69 },
      { size: "120 softgels", price: 119 },
    ],
    rating: 4.7,
    reviewCount: 310,
  },
  {
    slug: "dune-vitamin-d3-k2",
    name: "Vitamin D3 + K2",
    brandId: "dune",
    categoryId: "vitamins",
    goals: ["health"],
    form: "capsules",
    labelColor: "#F2C230",
    description: "Most people in the Gulf are low on vitamin D, even with all the sun. 5,000 IU D3 with K2 for absorption.",
    highlights: ["5,000 IU vitamin D3", "100 mcg K2 (MK-7)", "Small, easy capsules"],
    servingSize: "1 capsule",
    nutrition: [
      { label: "Vitamin D3", amount: "125 mcg (5,000 IU)", dv: "625%" },
      { label: "Vitamin K2", amount: "100 mcg", dv: "83%" },
    ],
    howToUse: "Take 1 capsule a day with a meal that contains fat.",
    sizes: [{ size: "120 capsules", price: 59 }],
    rating: 4.8,
    reviewCount: 476,
  },
  {
    slug: "pureform-magnesium",
    name: "Magnesium Glycinate",
    brandId: "pureform",
    categoryId: "vitamins",
    goals: ["health", "recovery"],
    form: "capsules",
    labelColor: "#6C5CE7",
    description: "Gentle, highly absorbable magnesium for sleep, muscle cramps and recovery.",
    highlights: ["200 mg elemental magnesium", "Gentle on the stomach"],
    servingSize: "2 capsules",
    nutrition: [{ label: "Magnesium (as glycinate)", amount: "200 mg", dv: "53%" }],
    howToUse: "Take 2 capsules in the evening.",
    sizes: [{ size: "120 capsules", price: 75 }],
    rating: 4.6,
    reviewCount: 141,
  },
  {
    slug: "insta-protein-bar",
    name: "Insta Protein Bar",
    brandId: "insta-labs",
    categoryId: "snacks",
    goals: ["muscle"],
    form: "bar",
    labelColor: "#D7262E",
    description: "20 g of protein, 2 g of sugar and a real chocolate coating. Box of 12.",
    highlights: ["20 g protein", "2 g sugar", "Box of 12"],
    servingSize: "1 bar (60 g)",
    nutrition: proteinPanel(210, 20, 22, 8),
    howToUse: "Eat between meals or after training.",
    flavours: ["Chocolate peanut", "Cookies & cream", "Salted caramel"],
    sizes: [{ size: "Box of 12", price: 119, compareAt: 144 }],
    rating: 4.6,
    reviewCount: 265,
    featured: true,
  },
  {
    slug: "forgeline-protein-crisps",
    name: "Protein Crisps",
    brandId: "forgeline",
    categoryId: "snacks",
    goals: ["fat-loss"],
    form: "bar",
    labelColor: "#F5A623",
    description: "Crunchy, savoury protein crisps. 15 g protein per bag.",
    highlights: ["15 g protein", "Baked, not fried", "Box of 8 bags"],
    servingSize: "1 bag (32 g)",
    nutrition: proteinPanel(140, 15, 10, 4),
    howToUse: "A snack that fits your macros.",
    flavours: ["Salted caramel"],
    sizes: [{ size: "Box of 8", price: 79 }],
    rating: 4.0,
    reviewCount: 41,
  },
  {
    slug: "dune-l-carnitine",
    name: "L-Carnitine 3000",
    brandId: "dune",
    categoryId: "amino",
    goals: ["fat-loss", "energy"],
    form: "bottle",
    labelColor: "#E2445C",
    description: "Liquid L-carnitine to support fat metabolism with training and a calorie deficit.",
    highlights: ["3,000 mg per serving", "Liquid shot", "Zero sugar"],
    servingSize: "15 ml",
    nutrition: [{ label: "L-carnitine", amount: "3,000 mg" }],
    howToUse: "Take 15 ml 30 minutes before cardio.",
    flavours: ["Watermelon", "Pink lemonade"],
    sizes: [{ size: "500 ml", price: 89 }],
    rating: 4.1,
    reviewCount: 118,
  },
  {
    slug: "insta-steel-shaker",
    name: "Insta Steel Shaker",
    brandId: "insta-labs",
    categoryId: "accessories",
    goals: [],
    form: "shaker",
    labelColor: "#1A1D21",
    description: "Double-walled stainless steel shaker. Keeps your shake cold for hours in the car in August.",
    highlights: ["739 ml", "Keeps cold 12 hours", "Leak-proof lid"],
    servingSize: "—",
    nutrition: [],
    howToUse: "Hand wash recommended.",
    flavours: undefined,
    sizes: [{ size: "739 ml", price: 89 }],
    rating: 4.8,
    reviewCount: 197,
  },
  {
    slug: "atlas-lifting-straps",
    name: "Padded Lifting Straps",
    brandId: "atlas",
    categoryId: "accessories",
    goals: [],
    form: "shaker",
    labelColor: "#3A3F47",
    description: "Cotton lifting straps with neoprene padding for deadlifts and rows.",
    highlights: ["Neoprene padding", "60 cm length", "Pair"],
    servingSize: "—",
    nutrition: [],
    howToUse: "Wrap around the bar, twist and lift.",
    sizes: [{ size: "One size", price: 49 }],
    rating: 4.5,
    reviewCount: 66,
  },
];

const reviewers = [
  "Ahmed K.", "Fatima R.", "Omar S.", "Priya N.", "Rashid A.", "Sara M.", "Daniel P.",
  "Hessa A.", "Yousef T.", "Maria L.", "Khalid H.", "Aisha B.", "Joseph D.", "Noura F.",
];
const reviewTexts: [string, string][] = [
  ["Delivered next morning", "Ordered at 10pm, it was at my door in JLT by 11am. Mixes well, no clumps."],
  ["Taste is great", "Honestly the best flavour I have tried. Not too sweet."],
  ["Good value", "Cheaper than my gym's shop and the expiry date is more than a year away."],
  ["Does the job", "Solid product. Packaging was sealed and the scoop was inside."],
  ["Will buy again", "Second tub already. COD made it easy."],
  ["A bit sweet for me", "Works fine but I mix it with extra water. Still four stars."],
];

function buildReviews(rand: () => number, count: number): Review[] {
  const out: Review[] = [];
  for (let i = 0; i < count; i++) {
    const [title, body] = reviewTexts[Math.floor(rand() * reviewTexts.length)];
    const rating = title.includes("sweet") ? 4 : rand() > 0.25 ? 5 : 4;
    const daysAgo = Math.floor(rand() * 120) + 2;
    out.push({
      id: `r${i}`,
      author: reviewers[Math.floor(rand() * reviewers.length)],
      rating,
      title,
      body,
      date: new Date(Date.UTC(2026, 10, 20) - daysAgo * 86400000).toISOString(),
      verified: rand() > 0.15,
    });
  }
  return out;
}

/** Slugs of the catalogue products, for pre-built product pages. */
export const SEED_PRODUCT_SLUGS: string[] = seeds.map((s) => s.slug);

function buildProducts(): Product[] {
  const rand = mulberry32(42);
  return seeds.map((s, pi) => {
    const flavours = s.flavours ?? [undefined];
    const variants: Variant[] = [];
    let vi = 0;
    for (const f of flavours) {
      for (const sz of s.sizes) {
        const stockRoll = rand();
        variants.push({
          id: `${s.slug}-v${vi++}`,
          sku: `IG-${String(pi + 1).padStart(3, "0")}-${vi}`,
          flavour: f,
          size: sz.size,
          price: sz.price,
          compareAt: sz.compareAt,
          stock: stockRoll < 0.08 ? 0 : stockRoll < 0.2 ? Math.floor(rand() * 5) + 1 : Math.floor(rand() * 80) + 10,
        });
      }
    }
    return {
      id: s.slug,
      slug: s.slug,
      name: s.name,
      brandId: s.brandId,
      categoryId: s.categoryId,
      goals: s.goals,
      form: s.form,
      labelColor: s.labelColor,
      image: `/products/${s.slug}.jpg`,
      description: s.description,
      highlights: s.highlights,
      servingSize: s.servingSize,
      nutrition: s.nutrition,
      howToUse: s.howToUse,
      warnings: s.categoryId === "accessories" ? "" : WARNING,
      variants,
      rating: s.rating,
      reviewCount: s.reviewCount,
      reviews: buildReviews(rand, 4),
      status: "active",
      featured: !!s.featured,
      createdAt: new Date(Date.UTC(2026, 3, 1) + pi * 5 * 86400000).toISOString(),
    };
  });
}

export const defaultSettings: Settings = {
  freeDeliveryThreshold: 200,
  codFee: 0,
  lowStockThreshold: 5,
  zones: [
    { emirate: "Dubai", standardFee: 15, standardEta: "Next day", expressFee: 30, expressEta: "Same day if ordered by 2pm" },
    { emirate: "Abu Dhabi", standardFee: 20, standardEta: "1–2 days", expressFee: 40, expressEta: "Next morning" },
    { emirate: "Sharjah", standardFee: 15, standardEta: "Next day", expressFee: 30, expressEta: "Same day if ordered by 12pm" },
    { emirate: "Ajman", standardFee: 20, standardEta: "Next day", expressFee: null, expressEta: null },
    { emirate: "Umm Al Quwain", standardFee: 25, standardEta: "1–2 days", expressFee: null, expressEta: null },
    { emirate: "Ras Al Khaimah", standardFee: 25, standardEta: "1–2 days", expressFee: null, expressEta: null },
    { emirate: "Fujairah", standardFee: 30, standardEta: "2–3 days", expressFee: null, expressEta: null },
  ],
};

export const defaultCoupons: Coupon[] = [
  { code: "INSTA10", type: "percent", value: 10, minSubtotal: 0, active: true, uses: 214 },
  { code: "WELCOME25", type: "fixed", value: 25, minSubtotal: 150, active: true, uses: 87 },
  { code: "FREESHIP", type: "free-delivery", value: 0, minSubtotal: 100, active: true, uses: 41 },
  { code: "MEMBER10", type: "percent", value: 10, minSubtotal: 0, active: true, uses: 38 },
  { code: "RAMADAN20", type: "percent", value: 20, minSubtotal: 200, active: false, uses: 563, expiresAt: "2026-03-30T00:00:00.000Z" },
];

const customerPool: { name: string; email: string; phone: string; emirate: Emirate; area: string }[] = [
  { name: "Ahmed Khalil", email: "ahmed.k@example.com", phone: "+971 50 123 4567", emirate: "Dubai", area: "JLT" },
  { name: "Fatima Rashed", email: "fatima.r@example.com", phone: "+971 55 234 5678", emirate: "Abu Dhabi", area: "Al Reem Island" },
  { name: "Omar Saeed", email: "omar.s@example.com", phone: "+971 52 345 6789", emirate: "Sharjah", area: "Al Majaz" },
  { name: "Priya Nair", email: "priya.n@example.com", phone: "+971 56 456 7890", emirate: "Dubai", area: "Dubai Marina" },
  { name: "Rashid Al Mansoori", email: "rashid.m@example.com", phone: "+971 50 567 8901", emirate: "Dubai", area: "Al Barsha" },
  { name: "Sara Mahmoud", email: "sara.m@example.com", phone: "+971 54 678 9012", emirate: "Ajman", area: "Al Nuaimiya" },
  { name: "Daniel Price", email: "daniel.p@example.com", phone: "+971 58 789 0123", emirate: "Dubai", area: "Business Bay" },
  { name: "Hessa Al Ketbi", email: "hessa.k@example.com", phone: "+971 50 890 1234", emirate: "Abu Dhabi", area: "Khalifa City" },
  { name: "Yousef Tariq", email: "yousef.t@example.com", phone: "+971 55 901 2345", emirate: "Ras Al Khaimah", area: "Al Nakheel" },
  { name: "Maria Lopez", email: "maria.l@example.com", phone: "+971 52 012 3456", emirate: "Dubai", area: "Jumeirah Village Circle" },
  { name: "Khalid Hamdan", email: "khalid.h@example.com", phone: "+971 56 111 2222", emirate: "Sharjah", area: "Al Nahda" },
  { name: "Aisha Bakr", email: "aisha.b@example.com", phone: "+971 50 333 4444", emirate: "Fujairah", area: "Al Faseel" },
  { name: "Joseph D'Souza", email: "joseph.d@example.com", phone: "+971 55 555 6666", emirate: "Dubai", area: "Al Qusais" },
  { name: "Noura Faisal", email: "noura.f@example.com", phone: "+971 54 777 8888", emirate: "Abu Dhabi", area: "Mussafah" },
];

function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function buildOrders(products: Product[], settings: Settings): Order[] {
  const rand = mulberry32(7);
  const today = startOfToday();
  const orders: Order[] = [];
  const active = products.filter((p) => p.status === "active");
  let seq = 10180;
  // 60 days of history so the dashboard can compare a 30-day period with the one before it
  for (let day = 59; day >= 0; day--) {
    const perDay = 2 + Math.floor(rand() * 5) + (day < 7 ? 1 : 0);
    for (let k = 0; k < perDay; k++) {
      const c = customerPool[Math.floor(rand() * customerPool.length)];
      const items: OrderItem[] = [];
      const lines = 1 + Math.floor(rand() * 3);
      for (let l = 0; l < lines; l++) {
        const p = active[Math.floor(rand() * active.length)];
        const v = p.variants[Math.floor(rand() * p.variants.length)];
        if (items.some((i) => i.variantId === v.id)) continue;
        items.push({ productId: p.id, variantId: v.id, name: p.name, variantLabel: variantLabel(v), price: v.price, qty: rand() > 0.8 ? 2 : 1 });
      }
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const payment: PaymentMethod = rand() < 0.55 ? "cod" : rand() < 0.75 ? "card" : "tabby";
      const speed = rand() < 0.2 && (c.emirate === "Dubai" || c.emirate === "Sharjah") ? "express" : "standard";
      const couponCode = rand() < 0.2 ? "INSTA10" : undefined;
      const coupon = couponCode ? defaultCoupons[0] : null;
      const t = computeTotals({ subtotal, coupon, settings, emirate: c.emirate, speed, payment });
      let createdAt = today - day * 86400000 + Math.floor((8 + rand() * 14) * 3600000);
      // today's sample orders must not be in the future, or a real order placed now sorts below them
      if (createdAt > Date.now() - 10 * 60000) createdAt = Math.max(today, Date.now() - Math.floor((1 + rand() * 6) * 3600000));
      let status: OrderStatus;
      if (day >= 3) status = rand() < 0.06 ? "cancelled" : "delivered";
      else if (day === 2) status = rand() < 0.5 ? "delivered" : "out-for-delivery";
      else if (day === 1) status = (["confirmed", "packed", "out-for-delivery"] as OrderStatus[])[Math.floor(rand() * 3)];
      else status = rand() < 0.6 ? "placed" : "confirmed";
      const flowIdx = ["placed", "confirmed", "packed", "out-for-delivery", "delivered"].indexOf(status);
      const timeline: Order["timeline"] = [];
      const steps: OrderStatus[] = status === "cancelled" ? ["placed", "cancelled"] : (["placed", "confirmed", "packed", "out-for-delivery", "delivered"] as OrderStatus[]).slice(0, flowIdx + 1);
      steps.forEach((s, i) => timeline.push({ status: s, at: new Date(createdAt + i * 5 * 3600000).toISOString() }));
      const paid = payment !== "cod" ? status !== "cancelled" : status === "delivered";
      orders.push({
        id: `IG-${seq++}`,
        createdAt: new Date(createdAt).toISOString(),
        customer: { name: c.name, phone: c.phone, email: c.email },
        address: { emirate: c.emirate, area: c.area, street: `${Math.floor(rand() * 40) + 1} Street`, building: `Building ${Math.floor(rand() * 90) + 10}, Apt ${Math.floor(rand() * 900) + 100}` },
        items,
        subtotal: t.subtotal,
        discount: t.discount,
        couponCode,
        deliveryFee: t.deliveryFee,
        codFee: t.codFee,
        total: t.total,
        deliverySpeed: speed,
        payment,
        paymentStatus: status === "cancelled" && payment !== "cod" ? "refunded" : paid ? "paid" : "pending",
        status,
        timeline,
      });
    }
  }
  return orders.reverse(); // newest first
}

export function buildDemoData(): DemoData {
  const products = buildProducts();
  const settings = structuredClone(defaultSettings);
  return {
    version: DATA_VERSION,
    products,
    orders: buildOrders(products, settings),
    coupons: structuredClone(defaultCoupons),
    settings,
  };
}
