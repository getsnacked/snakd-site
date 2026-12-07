# SNAKD website roadmap

Source of truth: **SNAKD Final Approved Website Development Brief** + **Brand Guidelines, Digital & Mascot Edition V1.0** (owner, 7 Dec 2026). Supersedes earlier roadmaps.
Principle: **Discover SNAKD. Explore the Menu. Order Anywhere. Play. Visit Us. Follow Us.**

Statuses: Already implemented · Needs improvement · In progress · Completed · Awaiting assets · Awaiting approval · Deferred
Last updated: 7 Dec 2026, branch `final-phase1`.

## Phase 1: Website visual refinement: **Completed, awaiting approval**
| Item | Status | Notes |
|---|---|---|
| Brand palette unified (primary red, secondary cream, accent black, white cards) | Completed | Red #E5302A (accessible #D2261F/#B51F19), cream #FDEEE3, golden #F8B828 (approved 7 Dec, sampled from mascot board: confirm against official file), black #111111 text, white cards |
| Black backgrounds removed from content sections | Completed | Delivery section now red; store tile red; About manifesto on cream. Footer stays black (accent): confirm |
| Fonts verified in the browser | Completed | Anton, Montserrat, Cairo only; Cairo Latin files now loaded so Arabic pages never fall back; symbol glyphs replaced by SVG icons. 0 system fonts rendered |
| Remove المفضلين section | Completed | Data kept (`featured` flag unused) |
| Remove all prices (site-wide, AR/EN, structured data) | Completed | Prices kept in `src/content.json`; `show_prices: false` |
| Five rotating meals, "وش مشتهي اليوم؟" | Completed | SNAKD Combo, Better Together, Mine, Refresh & SNAK, Boneless 10. Choice editable in `settings.showcase`: **awaiting approval** |
| Delivery section "وين ما كنت، سناكد يوصلك" on red | Completed | Equal white tiles, one tap each |
| Official aggregator logos | **Awaiting assets** | Names shown until files arrive |
| Navigation: Home, Menu, (Arcade), Locations, About + اطلب الآن + AR/EN | Completed | Arcade hidden until Phase 3 |
| Homepage order per brief | Completed | Arcade, Survey, Meet SNAKD hidden until their phases (`settings.sections`) |
| Hero: اطلب سناكد / شوف المنيو | Completed | Nachos photo (not repeated in carousel). Mascot added in Phase 2 |
| Full menu without prices | Completed | 20 items, calories/allergens where verified |
| Locations | Completed | Address + weekly hours from Google Business Profile; phone and store photos **awaiting assets** |
| Page-title padding on phones | Completed | Fix for Menu/Locations/About/Order |

## Phase 2: Mascot and brand personality: **Awaiting assets**
Hero placement, partner section, Arcade host, survey invite/thanks, Meet SNAKD ("هلا والله، أنا سناكد…"), 404. Needs individual transparent renders (see "Assets needed").

## Phase 3: SNAKD Arcade: **Deferred (next after approval)**
X & O (friend / computer), Catch the Popcorn (30 s), SNAKD Run. Vanilla JS + canvas, one page each (`/arcade/xo/`, `/arcade/catch/`, `/arcade/run/`), loaded on demand, local best scores, Web Share. Mechanics can be built before sprites; not published until approved art exists.

## Phase 4: Survey: **Awaiting approval of approach**
Old Netlify backend is gone; GitHub Pages cannot store data. Proposal: Google Apps Script web app writing to a Google Sheet in SNAKD's Drive (honeypot + rate limit + submission IDs; CSV via Sheets). No hosting change.

## Phase 5: Digital connectivity: **Deferred**
`/links` page, branded 404 ("شكلنا أكلنا الصفحة!"), Snapchat/WhatsApp (need handles), privacy-friendly click analytics (needs tool choice).

## Phase 6: Final QA: **Deferred**

## Assets and information needed
1. Mascot (transparent PNG, ≥1200 px): main pose; welcome/wave; thumbs-up/celebrate; gamer; confused/thinking (404)
2. Game sprites: SNAKD run cycle (4–6 frames), jump, idle, hit (side view); SNAKD popcorn box; popcorn pieces; obstacles (sauce spill, giant fries, box)
3. Official logos: Keeta, Jahez, HungerStation (+ Ninja if active)
4. ~~Ninja~~: not needed (removed)
5. Store phone, store photos, dine-in yes/no (address and hours done)
6. Snapchat / WhatsApp: not available yet
7. Official golden code to confirm #F8B828, and the original brand guideline file
8. Missing calories/allergens: Happiness Box, SNAKD Combo, Boneless 10/15, Cheetos Loaded Fries

## Out of scope
Direct ordering, cart, checkout, payments, accounts, OTP, loyalty, wallets, subscriptions, gift cards, delivery tracking, POS, inventory, kitchen, complex dashboards, native apps, extra mascots, extra games, chatbot, speaking mascot, 3D production.
