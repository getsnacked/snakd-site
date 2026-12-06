# SNAKD_FEATURE_MATRIX.md

Status key: **Existing** (works today) · **Broken** (built, not working on current host) · **Implemented** (done on a branch, awaiting merge) · **Pending** (planned, can start) · **Blocked** (needs a decision, credential or integration; see blocker column).

| # | Feature | Status | Phase | Blocker |
|---|---|---|---|---|
| 1 | Brand identity (logo, colours, fonts) | Existing | 1 | |
| 2 | Arabic/English with RTL/LTR | Existing | 1 | |
| 3 | Delivery-app links (Jahez, HungerStation, Ninja) | Existing | 1 | |
| 4 | Social links (Instagram, TikTok) | Existing | 1 | Snapchat URL missing |
| 5 | Google Maps directions | Existing | 1 | |
| 6 | Feedback survey + free popcorn voucher | Retired (paused note shown) | 1 | Rebuilt in new platform |
| 7 | Staff voucher redemption `#staff` | Retired | 1 | Rebuilt in SNAKD HQ |
| 8 | Survey results `#results` | Retired | 1 | Rebuilt in SNAKD HQ |
| 9 | Crawlable fallback content, full title/description, canonical | Implemented | 1 | |
| 10 | Open Graph / Twitter card with real product image | Implemented | 1 | |
| 11 | Restaurant structured data (JSON-LD) | Implemented | 1 | Street address, hours, phone not yet known |
| 12 | robots.txt, sitemap.xml, 404 page | Implemented | 1 | |
| 13 | PWA manifest + icons (installable shell) | Implemented | 1/3 | Service worker waits for source access |
| 14 | Design system documentation | Implemented | 1 | |
| 15 | Digital menu with prices, photos, categories | Implemented (static, interim) | 1 | Calories, allergens; HQ-managed version in new platform |
| 16 | Product modifiers (sauces, popcorn flavours, nacho dips) | Pending | 1 | Platform decision |
| 17 | Cart, persistent cart | Pending | 1 | Platform decision |
| 18 | Checkout: pickup, ASAP/scheduled | Blocked | 1 | Platform + payment gateway |
| 19 | Apple Pay, mada, Visa, Mastercard | Blocked | 1 | Merchant account |
| 20 | Direct delivery, zones, map pin | Blocked | 1/2 | Fulfilment model |
| 21 | Mobile OTP sign-in | Blocked | 1 | SMS provider account |
| 22 | Order management / kitchen screen | Blocked | 1 | POS decision |
| 23 | Core analytics (GA4/GTM, pixels) with consent | Blocked | 1 | Measurement IDs |
| 24 | Server-rendered menu/product pages (SEO) | Pending | 1 | Platform decision |
| 25 | SNAKD CLUB loyalty + ledger | Blocked | 2 | Loyalty economics |
| 26 | Profiles, favourites, reorder | Pending | 2 | Needs 17–21 |
| 27 | Upsell engine (Make it a meal, free-delivery bar) | Pending | 2 | Needs 15–17 |
| 28 | Promo codes, influencer codes | Pending | 2 | Needs checkout |
| 29 | Referrals | Pending | 2 | Reward rules |
| 30 | Live order tracking (real events) | Blocked | 2 | POS/KDS events |
| 31 | SNAKD Together (group order) | Pending | 3 | Needs checkout |
| 32 | Build Your Own Box | Pending | 3 | Box rules (e.g. Happiness Box contents) |
| 33 | SNAKD Drops | Pending | 3 | |
| 34 | What's Your Craving? | Pending | 3 | Needs menu data |
| 35 | Mystery Box | Blocked (flag off) | 3 | Operational sign-off |
| 36 | SNAKD Pass | Blocked (flag off) | 3 | Commercial + subscription billing |
| 37 | Gift cards | Blocked (flag off) | 3 | Finance/accounting controls |
| 38 | QR dine-in ordering | Pending | 3 | Is there seating? |
| 39 | Push notifications | Pending | 3 | Needs service worker |
| 40 | SNAKD HQ (menu, orders, CRM, loyalty, marketing, finance, RBAC) | Pending | 4 (menu+orders in 1) | Platform decision |
| 41 | Foodics / POS integration | Blocked | 4 | POS confirmation + API access |
| 42 | ZATCA e-invoicing | Blocked | 4 | Accountant / POS confirmation |
| 43 | WhatsApp / SMS / email campaigns | Blocked | 4 | Provider accounts, consent flows |
