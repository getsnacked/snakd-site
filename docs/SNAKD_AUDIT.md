# SNAKD_AUDIT.md: existing system audit

Audited 7 Dec 2026. Sources: this repository (`getsnacked/snakd-site`, branch `main` at `9dea67b`), the live site at https://getsnacked.app/, and the project hand-off notes for the survey build.

## 1. What actually exists

| Layer | Finding |
|---|---|
| Hosting | GitHub Pages, custom domain `getsnacked.app` (`CNAME`). Static files only: no server, no functions. |
| Source code | **Not in this repository.** The repo holds a compiled Vite/React build only: one minified bundle `assets/index-home.js` (212 KB), one CSS file, fonts, 5 product photos, logo. The React/TypeScript source, tests and Netlify backend described in the hand-off notes (`shared/`, `src/`, `netlify/functions/`) were not found here, in the user's connected GitHub repos, or on the connected computer. |
| Database | None. |
| APIs | The bundle calls `/api/submit`, `/api/voucher`, `/api/staff` and an admin endpoint. **None of them exist on GitHub Pages.** |
| Customers / orders / payments | None. Ordering is fully outsourced to Jahez, HungerStation and Ninja via deep links. No customer records or orders exist to migrate. |
| Integrations | Outbound links only: Jahez, HungerStation, Ninja, Instagram, TikTok, Google Maps, email. Snapchat and menu links are empty in config. Analytics are coded but not connected (no GA4 ID). |
| Admin | `#staff` (voucher redemption) and `#results` (survey totals) screens exist in the UI but depend on the missing backend. |

## 2. Critical issue found (live today)

**The feedback survey cannot save on the current hosting.** The home page opens on the six-question survey and every QR code points to `#feedback`. Submitting POSTs to `/api/submit`; a static host answers that with an error (reproduced locally: HTTP 501 on a static server; GitHub Pages returns 405/404). Customers see "We couldn't save your answers… Try again" and never receive the popcorn voucher. Staff redemption and results are also dead.

Fix options (business decision, see §6):
- A. Redeploy the full Netlify build (site + functions) from the original source folder and point the domain to Netlify. Restores the survey as designed.
- B. Move the survey into the new platform (Phase 1 backend).
- C. Interim: hide the survey and lead with ordering links until A or B is done. Needs a source rebuild (the bundle cannot be safely edited by hand).

## 3. Strengths to preserve

- Brand system already implemented: red `#E5302A`, black `#111111`, cream `#FDEEE3`, white; Anton + Montserrat (Latin), Cairo (Arabic); official logo file only.
- Arabic-first with a real English switch; RTL is handled properly, Arabic copy is natural Saudi dialect ("عطنا رأيك، والفشار علينا").
- Real product photography (nachos, boneless, caramel and cheese popcorn, pink lemonade slush), optimised as WebP at 480 px.
- Mobile-first layout, large tap targets, privacy notice, no personal data sent to servers.
- Happiness Box banner and creator credits already configurable in the source config.

## 4. Weaknesses

| Area | Issue | Severity |
|---|---|---|
| Survey/vouchers | Backend missing on current host (§2) | Critical |
| Source control | Only build output is versioned; source location unknown | Critical |
| Ordering | No direct ordering; every order pays 10–18 % aggregator commission | High (commercial) |
| SEO | Page is 100 % client-rendered; crawlers without JS saw only "SNAKD needs JavaScript."; title was just "SNAKD"; OG image was the 512×427 favicon; no sitemap, robots, structured data | High (fixed in part on branch `phase1-seo-foundation`) |
| Menu | No menu on the site (`menu` link empty) | High |
| PWA | No manifest, no icons beyond favicon, no service worker | Medium (manifest + icons added on branch) |
| Hosting headers | `_headers` is Netlify-only; GitHub Pages ignores it, so the security/caching headers are not applied | Medium |
| Analytics | Not connected | Medium |
| Branch info | One pickup window in Riyadh; no address text, hours or phone on the site | Medium |
| Repo visibility | Repository is **public**; do not commit costing, supplier prices, PINs or keys | Note |

## 5. Gap against the brief

Of the ~25 capability areas in the brief, the current site covers: brand identity, bilingual UI, social links, delivery-app links, a feedback survey (broken on current host), and a staff voucher screen (broken). Everything else (menu, cart, checkout, payments, OTP accounts, loyalty, tracking, HQ dashboard, integrations) is net-new. See `SNAKD_FEATURE_MATRIX.md`.

## 6. Decisions (answered 7 Dec 2026: GitHub hosting, apps-only delivery incl. Keeta, no payments, no POS; see SNAKD_ARCHITECTURE.md). Original questions:

1. **Source code**: where is the React source folder (with `netlify.toml`, `src/`, `shared/`)? Without it, the existing app can only be rebuilt, not edited.
2. **Platform/hosting** for a real backend (database, auth, payments). GitHub Pages cannot host it. Recommendation in `SNAKD_ARCHITECTURE.md`.
3. **Payment gateway** merchant account (e.g. Moyasar, HyperPay, Tap, or Geidea): needs a Saudi CR, bank account and the gateway's onboarding. Nothing can be charged until this exists, and no order will be marked paid without gateway confirmation.
4. **Fulfilment for direct delivery**: own drivers, NexOrder (already used per costing), or pickup-only at launch.
5. **POS**: which system the window uses (Foodics or other), to decide whether orders go to POS/KDS or to a SNAKD HQ kitchen screen.
6. **Menu data**: confirmed bilingual names, descriptions, prices incl. VAT, calories and allergens per item. Calories are a Saudi SFDA labelling requirement for food outlets, so they must come from you, not be estimated.
7. **Branches**: address text, opening hours, phone, service channels for the window (and any future branches).
8. **Loyalty economics**: earn rate, reward thresholds and expiry. These will be configurable, but launch values must be approved.
