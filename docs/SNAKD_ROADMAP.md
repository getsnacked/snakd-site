# SNAKD website roadmap

Source of truth: *SNAKD Revised Website Strategy & Development Roadmap* (owner, 7 Dec 2026).
Principle: **Discover SNAKD. Explore the Menu. Order Anywhere. Visit Us. Follow Us.** The site sells the craving; the aggregators handle the transaction.

Statuses: Already implemented · Needs improvement · Pending · In progress · Completed · Awaiting approval · Deferred

Last updated: 7 Dec 2026, branch `phase1-brand-site`.

## Phase 1: Core Brand Website: **Completed, awaiting approval**

| Item | Status | Notes |
|---|---|---|
| Header: logo, Home / Menu / Locations / About Us, Order Now, AR/EN | Completed | Mobile: Order Now + menu drawer |
| Hero with real product photo, Order Now + Explore Menu | Completed | SNAKD Combo photo; slogan from packaging |
| Featured products (8) linking to full menu | Completed | Bestseller tags only where order data supports it |
| Delivery partners section | Completed | Keeta, Jahez, HungerStation, Ninja |
| Official aggregator logos | **Awaiting approval / input** | Need logo files; initials shown until then |
| Find us (store) section | Completed (partial content) | Address, hours, phone, photo hidden until provided |
| Follow us | Completed | Instagram, TikTok. Snapchat hidden until handle provided |
| Footer: logo, nav, apps, socials, contact, privacy, © | Completed | |
| Digital menu: 6 categories, 20 items, photos, descriptions | Completed | |
| Prices | **Awaiting approval** | Window prices from 9 Nov costing; one switch (`show_prices`) hides them |
| Calories, allergens | Completed (where data exists) | From "Delivery Apps Menu" sheet; items without data say "Ask our team" |
| New / Bestseller / Signature tags | Completed | Signature on SNAKD Combo only: confirm |
| Product detail modal + shareable link (`/menu/#nachos`) | Completed | |
| Order Now modal on every page + `/order/` page | Completed | `/order/` is a stable URL for QR codes |
| Locations page | Completed (partial content) | Built for multiple branches |
| About page | Completed | Copy = manifesto printed on SNAKD packaging; Arabic is a new translation: review |
| Arabic + English with RTL/LTR, separate URLs, saved preference | Completed | `/` Arabic, `/en/` English |
| SEO: titles, descriptions, canonical, hreflang, OG image, JSON-LD (restaurant + menu), sitemap, robots | Completed | |
| Privacy page | Completed | No tracking on the site |
| Old QR codes (`/#feedback`) | Completed | Land on home with a short "survey paused" note |
| Outbound-click measurement | **Pending (needs decision)** | Links carry `data-partner` / `data-social` hooks; needs an analytics account |
| Accessibility | Completed | axe: 0 violations on 12 pages × 2 screen sizes |
| Performance | Completed | Lighthouse mobile 92–100 (see test report) |

## Phase 2: Enhanced Brand Experience: **Deferred until Phase 1 approval**
SNAKD Drops · What's New (show/hide) · Enhanced product profiles · QR-friendly menu (URLs already stable) · Mobile enhancements (sticky Order Now, transitions) · The SNAKD Experience gallery · FAQ

## Phase 3: Brand Engagement & Community: **Deferred**
Social wall · Customer feedback (replaces the old survey) · Suggest a product · Launch notifications · Collaborations

## Phase 4: Website Management & Growth: **Deferred**
Lightweight CMS (today: edit `src/content.json`, run the build) · Analytics · Advanced SEO, branch pages, Search Console · Careers/franchise/partnership pages

## Out of scope (owner decision)
Direct ordering, cart, checkout, payments, accounts, OTP, loyalty, wallets, tracking, delivery/kitchen/POS/inventory, group ordering, subscriptions, gift cards, admin dashboards, native apps, AI recommendations.

## Set aside from earlier work (kept in Git history, not deleted)
- Old survey/voucher React build (`assets/index-home.js`, `assets/style-D57i_47x.css`): still in the repo, no longer linked.
- PR #1 (SEO foundation): its share image, icons, manifest, robots and 404 are reused here.
- PR #2 (interim order page with craving picker, menu search, offline cache): superseded. Recommend closing #1 and #2 once this is approved.

## Needs owner input
1. Store address, opening hours, phone, store photos, dine-in yes/no
2. Official logo files for Keeta, Jahez, HungerStation (and Ninja if kept)
3. Ninja: still active?
4. Snapchat handle (if any)
5. OK to show window prices?
6. Current menu: Better Together contents; are Cheetos/Takis popcorn, Lemon & Mint Slush, hot dog, candy still sold?
7. Calories for Happiness Box, SNAKD Combo, Boneless 10/15, Cheetos Loaded Fries; allergens for Happiness Box, SNAKD Combo, Cheetos Loaded Fries
8. Approve Arabic manifesto wording and the "Signature" tag
9. Analytics: which tool (if any) for counting Order Now / app clicks
