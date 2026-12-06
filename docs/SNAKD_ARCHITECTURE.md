# SNAKD_ARCHITECTURE.md

## Today

```
Browser ──> GitHub Pages (getsnacked.app)
              index.html + assets/index-home.js (React build, no source in repo)
              └─ POST /api/*  ──> nothing (404/405)
Ordering ──> Jahez / HungerStation / Ninja (deep links)
```

## Target (proposed, needs approval)

GitHub Pages cannot run a server, store orders or verify payments, so the ordering platform needs a host with server code and a database. Recommended stack, chosen to stay close to the existing React + TypeScript code and the Netlify set-up already planned for the survey:

| Concern | Recommendation | Why |
|---|---|---|
| Web app | Next.js (React, TypeScript) | Reuses existing components and copy; server-rendered menu, product and branch pages fix SEO |
| Hosting | Netlify (existing site `magenta-unicorn-0ce0f8`) or Vercel | Both run Next.js server code; Netlify keeps the survey functions in one place |
| Database + auth | Supabase (Postgres) | Relational data for orders/ledger, row-level security, phone OTP via an SMS provider (Unifonic or Twilio), EU/Middle East regions |
| Payments | Saudi gateway: Moyasar, HyperPay, Tap or Geidea | Apple Pay, mada, Visa, Mastercard; signed webhooks; orders become `paid` only from the verified webhook |
| POS/kitchen | Adapter layer; start with SNAKD HQ kitchen screen, add Foodics adapter if the window runs Foodics | Avoids blocking launch on POS API access |
| Delivery | Adapter layer; pickup-only at launch, then own drivers or a provider | Matches current window operation |
| Analytics | GTM container → GA4, Meta, TikTok, Snap, behind a consent banner | Brief §20 |

### Core data model (Postgres)

`branches`, `branch_hours`, `delivery_zones`, `categories`, `products` (bilingual fields, price_halalas, calories, allergens[], flags), `modifier_groups`, `modifiers`, `product_availability` (branch, time windows), `combos`/`box_rules`, `customers`, `addresses`, `carts`, `orders` (idempotency key, status), `order_items`, `order_events` (status history from real kitchen/POS events), `payments` (gateway ids, webhook log), `promotions`, `promo_redemptions`, `loyalty_accounts`, `loyalty_ledger` (append-only, unique per order), `rewards`, `referrals`, `survey_responses`, `vouchers`, `staff_users`, `roles`, `audit_log`, `feature_flags`, `integration_log`.

Money is stored as integer halalas incl. VAT with the VAT portion computed per line (15 %).

### Integration adapter contract

Each external service (payment, POS, delivery, SMS) implements `send`, `handleWebhook(signature-verified)`, `idempotencyKey`, retries with backoff, and writes to `integration_log`. Services without credentials stay behind a feature flag and report "not connected" in SNAKD HQ, never a fake success.
