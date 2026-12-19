# Enso Curates — Release & Launch Checklist (Slice 17)

Use this checklist before deploying the `client/` (Next.js App Router) and `server/` (Express + MongoDB) apps to production.

## 1. Environment Variables
Copy values from `.env.example` into your hosting platform's secret manager (never commit `.env` files):

- **Server (`server/`)**
  - `NODE_ENV=production`
  - `MONGODB_URI` — production MongoDB connection string (separate from local/demo).
  - `CLIENT_ORIGIN` — exact deployed storefront URL (for CORS allowlist, no trailing slash).
  - `STAFF_TOKEN_SECRET` — random secret, minimum 16 characters (32+ bytes recommended).
  - `SUPPORT_TOKEN_SECRET` — random secret, minimum 16 characters (32+ bytes recommended).
  - `ADMIN_BOOTSTRAP_PASSCODE` — temporary passcode required to claim the first owner account (clear or rotate after owner setup is complete).
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — production mail provider for Complaint & Return Email OTP delivery.
- **Client (`client/`)**
  - `NEXT_PUBLIC_API_URL` — exact deployed Express API origin (e.g., `https://api.yourdomain.com`).
  - `NEXT_PUBLIC_CONTACT_EMAIL` — official public support email.
  - `NEXT_PUBLIC_SUPPORT_HOURS` — verified customer support hours.
  - `NEXT_PUBLIC_WHATSAPP_NUMBER` — official WhatsApp number (digits/country code), if active.
  - `NEXT_PUBLIC_MESSENGER_USERNAME` — official Messenger handle, if active.

## 2. Database & Seed Hygiene
- Do **not** run `server/src/scripts/seedDemoCatalog.js` against production (the script blocks `NODE_ENV=production`).
- Confirm MongoDB indexes exist on:
  - `products` (`slug`, `status`, `collections`)
  - `orders` (`orderNumber`)
  - `articles` / `videos` (`slug`, `status`, `category`, `publishedAt`)
  - `complaints` / `returnrequests` / `supportotps` (`referenceCode`, TTL expiry on `supportotps`)
  - `staffusers` (`email`)
- Confirm zero `isDemo: true` records remain in live catalog, articles, videos, or orders.

## 3. Initial Staff Setup & Security Verification
- Visit `/admin` once on production, claim the initial **owner** account using `ADMIN_BOOTSTRAP_PASSCODE`, and confirm `/api/admin/auth/status` reports setup is permanently locked.
- Create separate accounts for `admin`, `editor`, and `support` roles — verify:
  - `editor` can save product/article/video drafts only (cannot publish, view orders, or moderate queues).
  - `support` can manage orders and moderation/support queues (cannot edit catalog or publish content).
  - `owner` alone can manage staff accounts.
- Verify HTTPS is enforced end to end and CORS rejects unknown origins.
- Verify auth tokens and OTP tracking tokens remain memory-only (nothing in `localStorage` or `sessionStorage` besides cart items and language preference).

## 4. Manual Storefront & Support QA
- Browse all 26 Next.js routes (`/`, 12 collections, `/products/shop-all`, `/products/[slug]`, `/cart`, `/checkout`, `/parents`, `/parents/[slug]`, `/videos`, `/videos/[slug]`, `/reviews`, `/complaints`, `/returns`, `/contact`, `/about`, `/admin`).
- Verify checkout supports **Cash on Delivery (COD)** and **Contact-to-Order** only, with server-recalculated BDT totals and delivery fees.
- Toggle `en` / `bn` language switcher and check mobile layout (390px), tablet (768px), and desktop (1280px+).
- Submit a test complaint and return request, receive the 6-digit Email OTP, verify tracking unlocks **without** exposing `internalNotes` or `approvedRefundBdt`.
- Verify review moderation hides pending reviews, approves safely, and never lets staff spoof `verifiedPurchase`.
- Verify YouTube video detail pages render the click-to-load `youtube-nocookie.com` facade (no third-party iframe loaded before click).

## 5. Build, Test & Launch Commands
- Backend syntax & unit tests (from repo root):
  ```bash
  for f in $(find server/src -name '*.js' | sort); do node --check "$f" || exit 1; done
  node --test server/test/*.test.js
  ```
- Install & build in your deployment environments where `client/` and `server/` dependencies are installed:
  - `server/`: start Express API and confirm `GET /api/health` returns `{ success: true, data: { status: "ok" } }`.
  - `client/`: run `npm run build && npm start` and confirm zero console errors or broken links.
