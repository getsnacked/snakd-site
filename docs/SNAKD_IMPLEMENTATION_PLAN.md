# SNAKD_IMPLEMENTATION_PLAN.md

## Phase 0: stabilise (now)

- [x] Audit (`SNAKD_AUDIT.md`)
- [x] SEO and share foundation on static site: title, description, canonical, OG/Twitter image from real product photos, FastFoodRestaurant JSON-LD, crawlable bilingual fallback, robots.txt, sitemap.xml, 404 page (branch `phase1-seo-foundation`)
- [x] PWA manifest and icons
- [ ] **Restore the survey backend** (audit §2), option A, B or C
- [ ] Locate and commit the React source to a private repo; keep `getsnacked/snakd-site` as the public build only, or retire it

## Phase 1: foundation and conversion (after platform + gateway decisions)

1. Scaffold Next.js app; port existing components, copy (ar/en), brand tokens and survey
2. Supabase schema + migrations for branches, menu, modifiers, orders, payments, survey/vouchers
3. SNAKD HQ v1: menu editor (bilingual, prices, calories, allergens, availability), branch hours, order board for the window
4. Menu pages (server-rendered), product sheet with modifiers and live price, cart
5. Checkout: pickup ASAP/scheduled, guest + phone OTP, gateway (sandbox first), webhook-verified payment, idempotent order creation, receipt
6. Analytics via GTM with consent; event spec doc
7. Mobile bottom nav (Home, Menu, Rewards, Orders, Profile), cart indicator
8. Tests: pricing/VAT unit tests, checkout E2E with sandbox cards, RTL screenshots, Lighthouse before/after
9. Cut-over: DNS to new host, redirects, keep `#feedback` QR links working

## Phase 2: revenue and retention
SNAKD CLUB (ledger, tiers, rewards), profiles/favourites/reorder, upsell rules, promo and influencer codes, referrals, order tracking from real events, segmentation.

## Phase 3: differentiation
SNAKD Together, Build Your Own Box (seeded from Happiness Box rules), Drops, What's Your Craving?, service worker + push, QR dine-in if seating exists. Mystery Box, SNAKD Pass, gift cards built behind flags, off until approved.

## Phase 4: operational excellence
Full HQ (CRM, finance, RBAC + audit), Foodics/KDS adapter, inventory sync, ZATCA e-invoicing via POS or provider, WhatsApp/SMS/email campaigns with consent.
