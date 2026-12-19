# Enso Curates — Design System & UI Specification

**Status:** Draft  
**Version:** 1.0  
**Product:** Enso Curates  
**Source Documents:** `PRD.md`, `TASKS.md`, `AGENTS.md`

---

## 1. Design Philosophy & Brand Direction

Enso Curates is an infant, baby, and children's e-commerce and parenting-content platform launching in **Bangladesh** (`en` / `bn`, **BDT `৳`**). The visual language draws from the meaning of *Enso*—a calm, balanced, intentional circle—rather than loud toy-store neon or generic SaaS templates.

### Guiding principles
1. **Calm confidence for parents:** Generous whitespace, unhurried editorial pacing, clear safety and policy facts, and zero deceptive urgency (no countdown timers, spinning wheels, or flash-sale clutter).
2. **Evidence before claims:** Badges such as **Verified purchase**, **Expert-reviewed**, and **Best Sellers** appear only when backed by real server data; otherwise, copy uses honest labels like **Curated**.
3. **Function and accessibility first:** Every control works by keyboard and touch, maintains WCAG AA contrast, and clearly communicates loading, empty, error, success, unavailable, and access-denied states.
4. **Restraint over decoration:** Clean typography, subtle hairline dividers, and consistent aspect ratios carry the hierarchy—never pill-badge clutter, thick left accent stripes, glowing effects, or fake status indicators.
5. **Free-tier & low-bandwidth respectful:** Lightweight assets, compressed responsive images, lazy-loaded YouTube facades, and fast server-rendered/skeleton-backed states suitable for mobile networks in Bangladesh.

---

## 2. Color System (60-30-10 Allocation)

Use cool, restrained mineral neutrals paired with one calm botanical-spruce accent. This avoids both harsh clinical white-and-blue templates and the generic cream-and-terracotta aesthetic.

### Core palette

| Role | Token | Hex | Usage | Budget |
|---|---|---|---|---|
| Canvas | `--color-canvas` | `#FFFFFF` | Primary page background, product cards | 60% |
| Surface Subtle | `--color-surface-subtle` | `#F5F7F6` | Section alternating bands, form areas, muted panels | — |
| Surface Elevated | `--color-surface-elevated` | `#FFFFFF` | Dropdowns, drawers, modals (with soft shadow) | — |
| Surface Muted | `--color-surface-muted` | `#EBEEED` | Skeletons, segmented tab tracks, subtle table headers | 30% |
| Hairline Border | `--color-border` | `#DDE2E0` | Dividers, inputs, card outlines (1px only) | — |
| Border Strong | `--color-border-strong` | `#BAC3C0` | Input hover, focused fallback outline | — |
| Ink Primary | `--color-ink` | `#16201F` | Headings, body copy, prices (`>14:1` on white) | — |
| Ink Secondary | `--color-ink-secondary` | `#4A5654` | Descriptions, labels, nav links (`>7:1` on white) | — |
| Ink Muted | `--color-ink-muted` | `#63706E` | Metadata, timestamps, helper text (`>4.9:1` on white) | — |
| Accent Primary | `--color-accent` | `#1E4D45` | Primary CTAs, active nav underline, focus ring (`>9:1` w/ white) | 10% |
| Accent Hover | `--color-accent-hover` | `#153933` | Hover/active state on primary actions | — |
| Accent Soft | `--color-accent-soft` | `#EAF1EF` | Active filter backgrounds, subtle selection highlight | — |

### Semantic states (always pair color with text and/or icon)

| State | Foreground | Soft Background | Border | Example Use |
|---|---|---|---|---|
| Success | `#1B5E42` | `#EDF6F2` | `#B8DBC9` | Order confirmed, review approved, file uploaded |
| Warning | `#80520B` | `#FDF6E9` | `#EBD3A3` | Pending moderation, email delivery delayed, near upload limit |
| Error / Danger | `#A12626` | `#FCEEEE` | `#E8B8B8` | Validation errors, upload rejected, refund denied |
| Info | `#1E4D6B` | `#EEF4F8` | `#BDD3E2` | Policy notes, curated collection notice, OTP sent |
| Internal Staff Note | `#4A3F6B` | `#F4F2F8` | `#D2CBE3` | Admin-only internal notes (never shown to customers) |

### Media overlay rule
Whenever text sits on photography or video thumbnails, apply a measured scrim so contrast stays `>= 4.5:1`:
```css
background: linear-gradient(to top, rgba(22, 32, 31, 0.82) 0%, rgba(22, 32, 31, 0.35) 55%, rgba(22, 32, 31, 0) 100%);
```

### CSS custom properties (ready for `globals.css` / `index.css`)
```css
:root {
  --color-canvas: #ffffff;
  --color-surface-subtle: #f5f7f6;
  --color-surface-muted: #ebeeed;
  --color-border: #dde2e0;
  --color-border-strong: #bac3c0;

  --color-ink: #16201f;
  --color-ink-secondary: #4a5654;
  --color-ink-muted: #63706e;

  --color-accent: #1e4d45;
  --color-accent-hover: #153933;
  --color-accent-soft: #eaf1ef;

  --color-success: #1b5e42;
  --color-success-bg: #edf6f2;
  --color-warning: #80520b;
  --color-warning-bg: #fdf6e9;
  --color-error: #a12626;
  --color-error-bg: #fceeee;
  --color-info: #1e4d6b;
  --color-info-bg: #eef4f8;
  --color-internal: #4a3f6b;
  --color-internal-bg: #f4f2f8;

  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Plus Jakarta Sans", "Hind Siliguri", system-ui, sans-serif;
  --font-bn: "Hind Siliguri", "Noto Sans Bengali", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;

  --shadow-dropdown: 0 10px 30px -10px rgba(22, 32, 31, 0.14), 0 1px 2px rgba(22, 32, 31, 0.06);
  --shadow-card-hover: 0 8px 24px -12px rgba(22, 32, 31, 0.12);
}
```

---

## 3. Typography & Bilingual Support (`en` / `bn`)

### Font pairing (2 + 1 rule)
- **Display / Editorial Headings:** `Fraunces` (Regular `400`, SemiBold `600`) — soft, trustworthy editorial serif for hero headlines, section titles, and article headers.
- **Body / UI / Navigation / Forms:** `Plus Jakarta Sans` (Regular `400`, Medium `500`, SemiBold `600`) — crisp legibility at small sizes for product titles, filters, forms, and buttons.
- **Bengali (`bn`):** `Hind Siliguri` (fallback `Noto Sans Bengali`) automatically applied when `lang="bn"`. Increase line-height by `+0.1` for Bengali vowel/conjunct clarity and never clip translated buttons with rigid fixed widths.
- **Monospace outlier:** `JetBrains Mono` strictly for reference codes (`EC-CMP-XXXX`, `EC-RET-XXXX`), order IDs, OTP code slots, API request IDs in error panels, and tabular admin ID columns.

### Type scale

| Role | Size | Line Height | Weight | Font | Notes |
|---|---|---|---|---|---|
| Display Hero | `clamp(2.25rem, 4vw, 3.5rem)` | `1.12` | `400` / `600` | Display | `text-wrap: balance`; tight `-0.02em` tracking |
| Page Title (`h1`) | `clamp(1.75rem, 3vw, 2.5rem)` | `1.18` | `600` | Display | One `h1` per page |
| Section Heading (`h2`) | `clamp(1.375rem, 2vw, 1.875rem)` | `1.25` | `600` | Display | Natural title case, never `//` or snake_case |
| Card / Module Title (`h3`) | `1rem` – `1.125rem` | `1.35` | `600` | Sans | Uniform height across grids |
| Body Prose | `0.9375rem` – `1rem` (`15–16px`) | `1.6` (`1.7` `bn`) | `400` | Sans | Max measure `65–72ch` on articles/policies |
| UI Control / Button | `0.875rem` (`14px`) | `1.2` | `500` / `600` | Sans | Single-line `whitespace-nowrap` |
| Metadata / Helper | `0.75rem` – `0.8125rem` (`12–13px`) | `1.45` | `400` / `500` | Sans | Unboxed inline text with `·` or `/` separators |
| Prices / Metrics / OTP | Matches context | — | `500` / `600` | Sans / Mono | Always `font-variant-numeric: tabular-nums` |

### Typographic discipline
- Do **not** wrap static metadata (categories, dates, read times, tags, counts) in rounded pill boxes or colored capsules. Render as quiet inline text: `Infant · 0–6 Months · Updated Dec 2026`.
- Interactive filter controls (`<button>` / tabs) *may* use a segmented track (`#EBEEED` container with `#FFFFFF` active button).
- Do **not** use all-caps shouting micro-labels, ghost/watermark words behind headlines, or thick left accent bars (`border-l-4`) on callouts or blockquotes.
- Format currency consistently as **`৳1,250`** (Bangladeshi Taka with `tabular-nums`, no trailing `.00` unless fractional pricing applies).

---

## 4. Layout, Spacing & Elevation

### Grid & container widths
- **Breakpoints:** Mobile `< 640px` (`sm`), Tablet `640px–1023px` (`md`), Desktop `1024px–1279px` (`lg`), Wide Desktop `>= 1280px` (`xl`, baseline `1440px`).
- **Storefront container:** `max-width: 1280px`, centered, horizontal padding `16px` (mobile), `24px` (tablet), `32px` (desktop).
- **Editorial / policy / form reading container:** `max-width: 760px` centered (or `2/3` prose + `1/3` sticky TOC/summary on desktop).
- **Admin workspace container:** `max-width: 1440px`, fluid tables with horizontal scroll on narrow screens.

### Spacing rhythm
Use a 4px base scale (`4, 8, 12, 16, 24, 32, 48, 64, 96px`):
- Inside compact components: `8px`–`16px`
- Between cards in grids: `24px` (desktop), `16px` (mobile)
- Between major page sections: `56px` (mobile), `80px` (desktop)
- **Rule:** Outer container padding must always be `>=` inner gap between its children (minimum `16px`).

### Radius & depth math
- **Single-elevation depth:** Maximum 1 elevated card level per view. Avoid cards nested inside bordered cards; separate inner groups with whitespace or a `1px solid #DDE2E0` hairline.
- **Border or shadow, not both** on resting cards (exception: floating dropdowns/modals).
- **Nested radius rule:** `r_inner = r_outer - padding`. If a card is `rounded-xl` (`12px`) with `8px` image padding, the image uses `rounded-sm` (`4px`–`6px`), or sits flush (`overflow-hidden`) inside the `12px` frame.
- **Touch targets:** Minimum `44×44px` on mobile, `40×40px` on desktop. Button padding maintains roughly `2:1` horizontal-to-vertical ratio (`py-2.5 px-5`).

---

## 5. Navigation & Global Shell

### Top navigation bar (preserving PRD §4.1 exact order)
The primary navigation must stay **horizontal, sticky (`sticky top-0 z-40`), and never a permanent sidebar**, keeping these exact 12 top-level links in order:

`Home` · `Products` · `Offers/Discount` · `Trending` · `Infant` · `Baby` · `Boys` · `Girls` · `Special Child` · `Videos` · `About Us.` · `Contact`

*(Confirm before build whether the trailing period in `"About Us."` is intentional.)*

### Practical responsive header layout
Because 12 links is dense for a single horizontal bar, use a calm two-band sticky structure on desktop where **only the single primary bar sticks** while scrolling (keeping sticky height `<= 56px–60px` desktop and `<= 56px` mobile — well within the **15% mobile viewport sticky cap**):

1. **Slim top utility bar (non-sticky, scrolls away, height `38px`):**
   - Left: Single-element brand wordmark **`Enso Curates`** in `Fraunces` (`whitespace-nowrap shrink-0`). No tagline/pill badge attached.
   - Right: Concise utility actions — Search trigger, Language switch (`EN / বাং`), Account / Sign In, Cart icon with numeric count, and quiet links to `Parents` & `Reviews`.
2. **Primary sticky horizontal nav (`sticky top-0`, height `52px`, `#FFFFFF/95` + `backdrop-blur-sm` + `1px` bottom border `#DDE2E0`):**
   - Renders all 12 exact links in a single horizontal row (`whitespace-nowrap shrink-0`, `13px`–`13.5px` Medium, `gap-4 xl:gap-6`).
   - On desktop scroll, a compact `Enso Curates` mark + cart/menu trigger stays accessible only if needed without crowding the 12 links.
   - **`Products` dropdown:** Clean floating panel (`shadow-dropdown`, `1px` border) exposing `Shop All`, `New Arrivals`, `Best Sellers`, `Bags & Accessories`, `Lifestyle`. Opens on click/keyboard (`Enter`/`Space`/`ArrowDown`), closes on `Escape` or outside click; never trap hover-only users.
   - **Active link state:** Subtle `2px` bottom underline in `#1E4D45` plus `aria-current="page"`.
3. **Mobile & Tablet (`< 1024px`):**
   - Single sticky row (`56px`): Brand wordmark left, Search + Cart + Hamburger button right.
   - Slide-over mobile drawer with keyboard focus trap, `Escape` to close, clear active-page highlight, expandable `Products` submenu, followed by secondary links (`Parents`, `Reviews`, `Complaints`, `Returns & Refunds`) and language switcher.
4. **Anchor scroll offset:** Add `scroll-padding-top: 72px` on `<html>` so sticky navigation never hides focused elements or hash-link targets.

### Footer
Clean, quiet, 4-column layout on `#F5F7F6` with `1px` top border `#DDE2E0`:
1. **Brand:** `Enso Curates` wordmark + short approved summary from `docs/ABOUT_CONTENT.md` (no unverified claims or fake founding dates).
2. **Shop:** `Shop All`, `New Arrivals`, `Best Sellers`, `Offers/Discount`, `Bags & Accessories`, `Lifestyle`.
3. **Resources:** `Parents`, `Videos`, `Reviews`, `About Us.`, `Contact`.
4. **Support:** `Complaints` (submit & track), `Returns & Refunds` (policy, submit & track), approved public contact channels (`wa.me` / `m.me` / email).
- Bottom strip: Copyright + language toggle only. No telemetry, uptime badges, or ornamental tickers.

---

## 6. Component Specifications

### Product Card
- **Structure (identical field order across all grids):**
  1. Image container: `4:3` or `4:5` fixed aspect ratio (`<= 1%` variance across siblings), neutral `#F5F7F6` backdrop, `object-cover` (or `object-contain p-4` for cutout studio shots), subtle `scale(1.02)` on hover (`200ms`). Optional **max 1 quiet text status label** in top-left corner (`Out of stock` or `Offer`), never a cluster of colored pills.
  2. One-line unboxed kicker (`12px` muted `#63706E`): collection or category (e.g., `Infant · Organic Cotton`).
  3. Product title (`15px–16px` SemiBold `#16201F`, 2-line clamp max).
  4. Bottom-aligned baseline row: Price in `৳` (`tabular-nums`, SemiBold) + optional strikethrough compare-at price (`#63706E`) + subtle verified rating summary (`4.8 · 12 reviews`) **only when approved reviews exist**.
- **Hover interaction:** Subtle `translateY(-2px)` + `--shadow-card-hover` (`180ms cubic-bezier(0.16, 1, 0.3, 1)`). Zero layout shift.
- **No broken image frames:** Every `<img>` uses `referrerPolicy="no-referrer"`, descriptive `alt` text, and falls back to a calm `#F5F7F6` container with a simple minimal line icon and product title.

### Buttons & Controls
- **Primary:** Solid `#1E4D45`, white text, `rounded-md`, `py-2.5 px-5`, hover `#153933`. One primary CTA per focal region.
- **Secondary:** Transparent / `#FFFFFF`, `1px` border `#BAC3C0`, `#16201F` text, hover `#F5F7F6`.
- **Quiet / Ghost:** Text only with subtle underline on hover (for nav links, secondary dismissals, "Clear filters").
- **Destructive:** `#A12626` solid or outlined only inside explicit confirmation dialogs (e.g., reject review, cancel/delete).
- **Disabled:** `opacity-50`, `cursor-not-allowed`, paired with helper explanation if user needs to know why.
- **Focus ring:** Consistent across all interactive elements:
  ```css
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D45]
  ```

### Forms, Validation & File Uploader
- **Labels above inputs** (never placeholder-only labels). Mark optional fields cleanly as `(Optional)` rather than cluttering every field with stars.
- **Inline field errors:** Paired directly below the field using `error.fields` from `docs/API_CONTRACT.md`, with clear corrective wording and `aria-describedby` + `aria-invalid="true"`.
- **File Uploader (strictly reflects approved limits):**

| Flow | Allowed Types | Max Count | Per-File Max | Submission Total | Special Note |
|---|---|---|---|---|---|
| Product images (Admin) | JPG, PNG, WebP | 6 | 5 MB | — (25 MP/image) | Authorized/supplier imagery only |
| Review photos | JPG, PNG, WebP | 3 | 3 MB | 15 MB (effective 9 MB) | No video uploads |
| Complaint files | JPG, PNG, WebP, PDF | 3 | 5 MB | 15 MB | Private/authenticated delivery |
| Return photos | JPG, PNG, WebP | 4 | 5 MB | 15 MB | Display live `X / 15 MB used` bar (since `4×5 MB = 20 MB > 15 MB`) |

- Show clear thumbnail previews (or PDF filename + size icon), remove button per file, upload progress, and real server-side rejection feedback. Never imply SVG, GIF, or video files are accepted.

### OTP Verification Widget
- Dedicated 6-digit input group (`font-mono`, `tabular-nums`, `inputMode="numeric"`, `autocomplete="one-time-code"`), supports paste and auto-advance.
- Show calm countdown for resend cooldown, remaining attempts messaging (without leaking whether an account/email exists), and clear states for **Expired**, **Invalid code**, **Too many attempts**, and **Email delivery delayed**.
- **Privacy rule:** Never display case details until the server confirms either an owner Better Auth session or a verified OTP session.

### Modals, Drawers & Confirmations
- Never trigger arrival/discount popups on load (minimum 10s dwell + user intent if ever used).
- Escape key closes drawers/modals; focus returns to the triggering button.
- Always show explicit confirmation before irreversible or customer-facing actions (e.g., publishing content, approving/rejecting a review, or **sending an outgoing customer case reply**).

---

## 7. Page Blueprints

### A. Home (`/`)
Keep to **4–5 well-paced sections** — no stacked flash-sale walls:
1. **Hero (Split or Centered Editorial):** One dominant `16:9` / `4:3` lifestyle photo, concise `Fraunces` headline (`max-w-xl`), 1-sentence subtitle, **1 primary CTA** (`Shop All`) and 1 quiet text link (`Explore Parents Hub`).
2. **Collection Entry Strip / Grid:** Clean cards into key collections (`Infant`, `Baby`, `Boys`, `Girls`, `Special Child`) with uniform aspect ratios.
3. **Featured Products (`3–4` columns desktop, `2` tablet/mobile):** Curated or verified New Arrivals / Best Sellers — labeled **Curated** unless backed by qualifying non-demo orders.
4. **Parents & Videos Feature Band:** Editorial split highlighting 2–3 published articles + 1 video preview (`16:9` thumbnail facade), paired with calm trust messaging (COD available, 7-day return policy summary).
5. **Footer.**

### B. Products Landing, Collections & Shop All
- Breadcrumbs (`Home / Products / Infant`).
- Short collection header: `Fraunces` title + 1–2 line description + item count (`tabular-nums`).
- **Shop All toolbar:** Search input + category select + approved filter controls (price range, availability, age/collection) + sort dropdown + `Clear filters` link. All state synced to URL query parameters for shareability and browser back/forward.
- On mobile, filters collapse into a clean `"Filters"` button opening a bottom sheet / drawer with an explicit `"Apply"` action.
- Bounded pagination below the grid (`Previous`, numbered pages, `Next`) — never infinite-scroll away the footer.

### C. Product Detail Page (`/products/[slug]`)
- **Two-column desktop layout (`items-start`):**
  - Left (`55–60%`): Sticky gallery — primary image + selectable thumbnail strip (`4:3` / `1:1`), keyboard arrow support, calm fallback if missing.
  - Right (`40–45%`): Contiguous sticky purchase module — category kicker, `h1` title, price in `৳` (`tabular-nums`), availability status (`In stock` / `Out of stock`), variant/quantity stepper, primary CTA (`Order with Cash on Delivery` / `Add to Cart`), secondary free click-to-confirm links (`Confirm via WhatsApp` / `Confirm via Messenger` — `wa.me` / `m.me`), and compact trust lines (7-day return window summary, Inside/Outside Dhaka shipping notice).
- Mobile: Sticky bottom purchase bar only when the main purchase button scrolls out of view (keep height `<= 64px` and respect safe-area insets).
- Below the split: Product description, specifications table, **Approved Customer Reviews** section, and **Related Videos** (hidden cleanly or graceful empty note if none exist).

### D. Cart & Checkout (COD + Optional SSLCommerz Sandbox/Live)
- Clear itemized summary with thumbnail, quantity steppers, remove action, subtotal, **VAT** line (configured separately), **Inside Dhaka / Outside Dhaka** delivery charge selector, and **Total in `৳`**.
- **Payment options:**
  - **Cash on Delivery (COD):** `$0 / ৳0 COD fee` clearly stated. Simple form: Name, Phone, Email (recommended for online order tracking), Address, Delivery Area.
  - **SSLCommerz:** Render only when server configuration enables Sandbox/Live mode; label clearly in development/testing as Sandbox. Never expose store credentials in client UI.
- **Post-order confirmation screen:** Receipt card with non-guessable Order ID (`font-mono`), status, total, and pre-filled `wa.me` / `m.me` confirmation buttons.

### E. Parents Hub & Articles
- Horizontal interactive topic filter tabs (`All`, `Parenting Tips`, `Newborn Care Guides`, `Baby Care Information`, `Child Development`, `Kids' Learning & Activities`, `Parenting Articles`, `Baby Product Buying Guides`) + search bar.
- Article card: `4:3` editorial image, topic + date metadata (unboxed), `Fraunces` title, 2-line excerpt.
- Article detail: Clean reading column (`max-w-[700px]`), publish/update dates, author, and **`Expert-reviewed`** attribution line **only** when reviewer name, qualification, verification evidence, and approval timestamp exist in the record. Related products strip at bottom.

### F. Video Gallery & Detail
- Category filter tabs (`All`, `Product Demos`, `Reviews`, `Tutorials`, `New Showcases`, `Parenting & Baby Care`, `Shorts`).
- **Two clear aspect layouts:** `16:9` cards for standard videos; dedicated `9:16` horizontal-scroll or 4-column shelf for vertical short-form videos.
- **Consent-aware YouTube facade:** Never auto-load heavy YouTube iframes in the grid or on page load. Show crisp thumbnail, accessible play button, duration, and title; inject the privacy-enhanced `youtube-nocookie.com` iframe only after user click. Always provide a fallback `"Watch on YouTube"` link if the embed fails or is blocked.

### G. Customer Reviews (`/reviews` & PDP panel)
- Summary block: Average rating (`tabular-nums`), total approved reviews, clean horizontal bar breakdown (`5★` → `1★` using `#1E4D45` on `#EBEEED`).
- Filter/sort controls (`All ratings`, `Verified purchase`, `With photos`; `Newest`, `Highest`, `Lowest`).
- Review card: Reviewer display name, rating stars (`aria-label="4 out of 5 stars"`), date, unboxed **`Verified purchase`** label **only** when server-derived from qualifying order data, body text, optional photo thumbnails (max 3, click to lightbox).
- Submission form: Requires Better Auth sign-in + matching delivered order. Show a clear, respectful prompt if signed out or ineligible. On submit, show explicit **Pending moderation** confirmation.

### H. Complaints & Returns/Refunds
- **Policy page (Returns & Refunds):** Rendered from the same config object used by server validation — scannable table covering the **7-day `deliveredAt` window**, eligible conditions, exclusions, photo rules (up to 4, 5 MB each, 15 MB total), stock-dependent exchange fallback, and **5–7 business days** refund expectation after staff inspection/approval.
- **Submission forms:** Single-column progressive sections (`Your Details` → `Order & Item` → `Reason / Condition & Evidence` → `Preferred Resolution`). Clear note on how email enables OTP status tracking.
- **Success screen:** Highlighted non-guessable reference code (`font-mono`) with `Copy` button. If confirmation email failed, display a calm warning banner reassuring the customer their request **is saved** and showing their reference right on screen (plus a safe rate-limited resend control).
- **Secure Status Lookup:** Two-step card — (1) Enter reference + verification (`Sign in` for account orders or `Email OTP` for guest orders), (2) Privacy-safe status timeline showing actor/timestamped customer-visible updates only. Internal notes and raw private Cloudinary URLs never appear.

### I. Admin Dashboard (`/admin`)
- Protected staff layout with calm, functional top bar (Brand + Section nav: `Overview`, `Catalog`, `Articles`, `Videos`, `Reviews`, `Complaints`, `Returns`, `Audit Log` + Sign Out). May use compact left sub-navigation *inside `/admin` only* if queues warrant it — never on the customer storefront.
- **Data tables:** Crisp `1px` horizontal row dividers, `tabular-nums` for IDs/dates/amounts/counts, search + status filter bar, server pagination, no decorative colored dots scattered on every row (use concise text status labels).
- **Case detail split view:**
  - Left: Customer info, order summary, private attachment preview buttons (opened via short-lived signed URLs), status/priority/assignment selectors.
  - Right: Unified chronological timeline with **unmistakable visual distinction** between:
    - **Customer-visible message** (clean `#FFFFFF` surface, `1px` `#DDE2E0` border)
    - **Internal staff note** (`#F4F2F8` surface, `#D2CBE3` border, lock icon + `"Internal note — hidden from customer"` label)
  - Outgoing reply composer requires a **second confirmation prompt** (`"Send this reply to the customer?"`) before dispatching email + timeline update.
- **Moderation & Catalog approvals:** Explicit source/authorization checkbox for product publishing; required rejection reason textarea when rejecting a review; authoritative citation field for health/parenting editorial claims.

---

## 8. Required Interface States

Every dynamic view must implement all applicable states consistently:

| State | Visual Pattern | Copy Tone |
|---|---|---|
| **Loading** | Geometry-matched `#EBEEED` pulse skeletons (respect `prefers-reduced-motion`: static subtle shimmer off) | Quiet; `aria-busy="true"` |
| **Empty / No Results** | Calm centered block with minimal line icon, 1-line explanation, 1 action (`Clear filters` or `Browse Shop All`) | Plain, helpful |
| **Unavailable / Draft** | Soft `#F5F7F6` panel explaining item is currently unavailable or unpublished, link back to collection | Neutral, honest |
| **API / Network Error** | `#FCEEEE` subtle panel with icon, clear reason, `Retry` button, and optional `Request ID` (`font-mono`, `12px`) | Accountable, actionable |
| **Success** | `#EDF6F2` inline notice (`role="status"`, `aria-live="polite"`) with next step / reference | Clear, reassuring |
| **Access Denied (`403`)** | Dedicated card explaining staff/owner permission is required; link back to storefront | Calm, no leakage |
| **Session Expired (`401`)** | Inline prompt to sign in again, preserving return path where safe | Direct |
| **Not Found (`404`)** | Editorial centered page with `Home` and `Shop All` links | Helpful, warm |

---

## 9. Motion & Interaction Budget

- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` (smooth settle, zero bounce).
- **Durations:**
  - Hover, focus, press, toggle: `120–180ms`
  - Dropdown, tooltip, tab indicator: `160–200ms`
  - Mobile drawer, modal, lightbox: `240–280ms`
- **Properties:** Animate only `transform` and `opacity` (compositor-friendly). Never animate `width`, `height`, `top`, `left`, or `margin`.
- **Zero-latency content:** Primary hero copy, prices, navigation, and forms are immediately visible in DOM without waiting for scroll-reveal animations.
- **Reduced motion:** Wrap transitions/animations with `@media (prefers-reduced-motion: reduce)` to disable transforms/pulses and swap to instant or simple opacity changes.

---

## 10. Imagery, Video & Asset Rules

- **Aspect ratios:**
  - Hero campaign banners: `16:9` desktop, `4:3` or `3:4` mobile crop
  - Product cards & article cards: `4:3` (consistent within every grid)
  - Square thumbnails / gallery thumbs / avatars: `1:1`
  - Short-form vertical videos: `9:16`
- **Photography direction:** Soft natural window light, calm neutral/stone/linen backgrounds, tactile organic fabrics and safe baby/kids materials, zero harsh flash or plastic-looking renders.
- **Ownership rule (from `TASKS.md` 0.2.8):** Storefront catalog uses owner photography or authorized supplier/manufacturer assets only; never web-scraped/unlicensed images.
- **No external placeholder hosts:** Never link fragile third-party placeholder services in production or previews. Always render a resilient CSS/SVG fallback when an image fails to load.
- **Alt text:** Informative product/article images carry concise descriptive alt text (e.g., `"Organic cotton swaddle blanket in soft sage, folded"`). Purely decorative backgrounds use `alt=""` and `aria-hidden="true"`.

---

## 11. Pre-Ship UI Verification Checklist

Before closing any feature slice, verify:
- [ ] Primary top navigation matches PRD §4.1 exact order and wording, stays single-line on desktop, sticky without covering anchors, and works cleanly via mobile hamburger drawer.
- [ ] All interactive elements are keyboard operable with visible `2px` `#1E4D45` focus rings and `>= 44px` mobile touch targets.
- [ ] Mobile sticky chrome stays `<= 15%` of viewport height.
- [ ] Static metadata uses unboxed text with `·` / `/` separators (no pill-badge clutter); interactive filters are proper `<button>` elements.
- [ ] Contrast meets WCAG AA (`>= 4.5:1` body, `>= 3:1` large) and no state relies on color alone.
- [ ] Prices, IDs, OTP inputs, and tables use `tabular-nums`; Bengali (`bn`) text renders cleanly without clipped buttons or cramped line-height.
- [ ] Evidence-backed labels (`Verified purchase`, `Expert-reviewed`, sales-ranked `Best Sellers`) reflect trusted backend data only.
- [ ] Upload UI enforces the exact per-flow file types, counts, per-file limits, and 15 MB total cap.
- [ ] Internal staff notes are visually isolated from customer-visible replies and never exposed to customer views.
- [ ] Loading, empty, error, unavailable, success, 401/403, and 404 states are implemented and tested across mobile, tablet, and desktop.
- [ ] Animations honor `prefers-reduced-motion` and use compositor-only properties.
