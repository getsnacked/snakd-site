# SNAKD website test report: Phase 1

Date: 7 Dec 2026 · Branch `phase1-brand-site` · Tested locally in Chromium (Playwright) at 390×844 (phone) and 1280×800 (desktop).

| Area | Test | Result |
|---|---|---|
| Pages | 12 pages (6 × AR/EN) render, no console errors, no failed requests | Pass |
| Links | 1,171 internal links/images resolve; no duplicate IDs; JSON-LD parses | Pass |
| Order Now | Opens sheet from header, hero, cards, product sheet, About; Esc/backdrop/× close; `/order/` works without JS | Pass |
| Partner links | Keeta, Jahez, HungerStation, Ninja, Google Maps open in a new tab with the exact URLs provided | Pass |
| Product sheet | Opens from every card; correct title; calories/allergens or "Ask our team"; Order Now inside works | Pass |
| Deep link | `/en/menu/#nachos` opens Nachos; closing clears the hash | Pass |
| Mobile drawer | Opens/closes, Esc closes, links close it | Pass |
| Language | `/` ↔ `/en/` switch on every page; choice saved; home follows saved choice; shared links open as sent | Pass |
| Old QR codes | `/#feedback` shows "survey paused" note, clears hash | Pass |
| RTL/LTR | Arabic layout mirrored; "SNAKD" and prices isolated LTR; arrows flip | Pass (visual check) |
| Accessibility | axe-core (WCAG 2.2 AA + best practice): 0 violations, all 12 pages, both sizes | Pass |
| Lighthouse (mobile, simulated slow 4G, gzip server) | Performance 92–100 · Accessibility 100 · Best practices 100 · SEO 100; CLS ≤ 0.024 | Pass |

Lighthouse detail: Home 92 (LCP 3.3 s), Menu 94 (3.0 s), Order 99, Locations 100, About 96, EN Home 94, EN Menu 94.

## Not yet tested (needs the live site or a phone)
- Delivery-app links on a real iPhone and Android (they are in-app share links: on desktop they open the app store, which is expected)
- GitHub Pages headers/caching after merge
- Share preview in WhatsApp/Instagram after merge
- Google Rich Results Test on the live URL
