# Insta Gym — store, gym and coaching demo

A clickable demo of the Insta Gym website (UAE): a supplement store, gym membership, live classes, 1:1 video coaching,
diet plans and a blog, plus the admin back office.
**Everything is sample data in the browser.** There is no database, no real payments, and no real login.

**Live preview:** https://arunachalamkalimuthu.github.io/insta-gym-store/ (rebuilt on every push to `main`).

## Run it

```bash
npm install
npm run build && npm start   # or: npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin (demo sign-in is prefilled; any email/password works)
- Customer account: on the sign-in page use **"Use demo account"** (Layla Hassan, with saved addresses and orders),
  or sign in with any UAE mobile number. No SMS is sent: a simulated message shows the one-time code, and its
  **"Fill code"** button enters it.

## What the demo covers

**Shop (English + Arabic/RTL):** banner slider, deals with countdown, categories, brands, product pages with
flavour/size variants and a supplement-facts panel, instant search preview, cart drawer, discount codes
(`INSTA10`, `WELCOME25`, `FREESHIP`), checkout with saved addresses / new UAE address (emirate + area search +
"Use my current location"), cash on delivery / card / Tabby (simulated), order confirmation and tracking.

**Gym and services:**
- **Join the gym** (`/join`): plans, facilities, free day pass, online sign-up with a digital membership card.
- **Live classes** (`/classes`): 14-day schedule, live online or at the gym, Live Pass, booking, a mock live room.
- **Online coaching** (`/coaching`): trainer profiles, slot booking, a mock video-call room (camera only on request).
- **Diet plans** (`/diet-plans`): calorie and macro calculator, 4 plans with 7-day menus, purchase, "My diet plans".
- **Blog** (`/blog`): articles with product callouts.
- **Accounts** (`/account`): sign in with a mobile number and a one-time code (SMS or WhatsApp, simulated) or
  with email and password; sign-up verifies the number and asks for a delivery address; orders, address book,
  profile (changing the number needs a code), links to bookings and plans.
- **Phone verification at checkout:** guests and new numbers confirm the mobile with a code before the order is
  placed; the admin sees "Phone verified" on the order and the customer.
- **Map pin addresses:** every address form has a map with a centre pin (OpenFreeMap tiles); moving it fills the
  emirate and area, and the admin order page shows the pin with "Open in Google Maps".

**Admin:** dashboard with period comparisons, orders (status flow, bulk confirm, printable tax invoice), products
(photos, variants, stock), customers, discounts, live classes, coaching bookings, members and trial passes,
blog posts and diet plans, settings, and "Reset demo data".

The website and admin share data through `localStorage` in the same browser.

## GitHub Pages build

`.github/workflows/pages.yml` builds a static copy (`GITHUB_PAGES=true npm run build` → `out/`) served from
`/insta-gym-store/`. To make that work:
- Pages that show something created in the browser (orders, class bookings, video sessions, admin products)
  read the id from the query string, e.g. `/order?id=IG-10234`. Always link with the helpers in `lib/routes.ts`.
- Catalogue pages (products, blog posts, diet plans, classes, trainers) are pre-built for the seeded records;
  products and posts added in the admin open through `/product?slug=` and `/blog/post?slug=`.
- Images go through a custom `next/image` loader (`lib/image-loader.ts`); plain `<img>` tags use `asset()`.

## How it's built

- Next.js 16 (App Router) + Tailwind 4, TypeScript. No backend.
- `lib/store.ts` — browser store (`createPersistentStore` + `useSyncExternalStore`); every feature keeps its own
  `insta-gym-demo-*` key. This is the seam to replace with real API calls.
- `lib/mock-data.ts` (catalog, orders), `lib/auth.ts` (demo accounts, SHA-256 password hashes), `lib/otp.ts`
  (one-time codes), `lib/track.ts` (order lookup), `lib/classes.ts`,
  `lib/coaching.ts`, `lib/content.ts`, `lib/membership.ts`, `lib/uae-areas.ts`.
- `lib/i18n.ts` plus per-feature `strings.ts` files — English and Arabic interface text.
- Logo: vector "Plate G" mark in `components/brand/logo.tsx` (favicon: `app/icon.svg`).
- Photos: generated with Canva (fictional brands), in `public/products`, `public/banners`, `public/classes`,
  `public/trainers`, `public/diet`, `public/blog`.

## Not real yet

Database and API, real auth, SMS/WhatsApp codes (e.g. Twilio Verify or Unifonic; see `lib/otp.ts`), Google Maps /
Places for addresses, payment gateway (Telr / Network International / Tabby), courier integration, emails /
WhatsApp notifications, real video calls and live streaming, Arabic product content, SEO, production hosting.
