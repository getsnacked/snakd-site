# SNAKD website changelog

## 2026-12-07 (night): free popcorn voucher + About cleanup (branch `final-phase1`, awaiting approval)
- Survey gains an optional last step: name, Saudi mobile, consent → free popcorn code (any flavour, pick up at the window). 30-day limit per number, valid 7 days. Ticket shown on screen and kept on the device until it expires.
- New staff page `/staff/` + `/en/staff/` (PIN, check, two-tap redeem, masked phone); noindex, robots-blocked, not in sitemap or nav.
- Apps Script v2 deployed (same URL; old site keeps working): Vouchers tab, dashboard rows, PIN in Script properties, Sheets-only scope, 6-month auto-delete of voucher rows.
- Privacy page and survey note updated for name/phone collection.
- Survey timer now counts from the first visit, so reloading near the end can't trigger "too fast".
- About page: "قواعدنا / House rules" section removed (owner request); text kept in content.json.
- Tests: 23 backend checks, 26 browser checks, axe 0 violations on all pages and voucher/staff states; live test on the real sheet passed.

## 2026-12-07 (night): PR #4 merged to `main` (owner approved), live on getsnacked.app
- Verified live: official logo, 5-meal carousel, no prices, no Ninja, red footer, survey pages (AR/EN) connected to the bader@getsnacked.app sheet.
- Rollback: revert merge commit d2b704a.

## 2026-12-07 (night): survey connected (branch `final-phase1`, not live)
- Apps Script project "SNAKD Survey" created in bader@getsnacked.app (standalone; `Code.gs` now opens the sheet by `SPREADSHEET_ID`), setup run, deployed as Web app (Me / Anyone).
- `settings.survey_endpoint` set → survey section, `/survey/`, `/en/survey/` and the footer feedback link are now built.
- Live test against the real endpoint: one row stored, duplicate ignored, invalid answer rejected.

## 2026-12-07 (evening): owner decisions applied (branch `final-phase1`)
- **Official logo** (supplied 7 Dec) in header and footer (`brand/snakd-logo-original.png`, web copies `img/snakd-logo-*.webp`, not recoloured). App icons, favicon and share image rebuilt from it.
- **Palette from the logo:** red `#B80106`, golden `#F1A101` (replaces `#E5302A` / sampled gold). Cream background, black text, white cards.
- **Footer** now brand red with cream/white text: logo on a cream badge, Explore, Order on, Visit us (address + hours), Follow us (+ feedback link when the survey is live), privacy, copyright, language. Mascot waits for a transparent asset.
- **Carousel** confirmed (SNAKD Combo, Better Together, Mine, Refresh & SNAK, 10-piece boneless): large outline numbers in gold, staggered text entrance, gently zooming photos, a progress bar inside the active dot that pauses with the carousel.
- **Survey (Phase 4 brought forward on approval):** `/survey/` (AR) and `/en/survey/`, homepage invitation "رأيك يفرق معنا!", one question per screen, progress bar, back/next, validation, NPS 0–10 + N/A, optional comment, draft kept on the device, same submission ID on retry, confirmation only after the server saves, "already sent" for 24 h. Hidden until `settings.survey_endpoint` is set.
- **Google Sheet** "SNAKD — Customer Experience & Feedback" created in SNAKD Drive (tabs: Survey Responses, Survey Dashboard, Configuration; 128 live formulas, tested with 60 sample rows against an independent calculation).
- **Receiver:** `survey-backend/Code.gs` (Google Apps Script): server-side validation, honeypot, minimum time, flood limit, duplicate-ID check under a lock, formula-injection guard. 15 unit checks + end-to-end browser test passed against a local stand-in.
- Fixed: hidden elements could still show when styled as buttons; honeypot no longer widens Arabic pages.

## 2026-12-07: Final brief, Phase 1 visual refinement (branch `final-phase1`, not live)
- Prices hidden everywhere (cards, product sheet, structured data, menu notes); data kept.
- المفضلين grid replaced by a five-meal carousel ("وش مشتهي اليوم؟"): auto-rotate 4.5 s, loop, arrows, dots, swipe, keyboard, pause button, pauses on hover/focus/touch, off under reduced motion, RTL-aware.
- Delivery section: red background, equal white tiles ("وين ما كنت، سناكد يوصلك"); same on Locations.
- Black content backgrounds removed (store tile red, About manifesto on cream); footer unchanged.
- Fonts: Cairo Latin subsets loaded; arrows and icons drawn as SVG, so no system font renders anywhere.
- Copy: اطلب الآن / اطلب سناكد / شوف المنيو / تعالنا! / خلك قريب; nav label "About".
- Hero photo changed to Nachos Your Way; marquee strip and About teaser removed from the homepage.
- Fixed phone padding on page titles (also on live site).
- Owner input (7 Dec, 17:08): Ninja removed (kept in data, `active: false`); store = SNAKD Al Muruj, Shuhada Badr, Al Muruj, Riyadh 12283, hours Sun–Mon 3 PM–2 AM, Tue–Wed 1 PM–3 AM, Thu–Sat 1 PM–4 AM (from SNAKD's Google Business Profile), shown on Home/Locations and in structured data; golden accent #F8B828 added (sampled from the approved mascot board) for badges, hero underline and footer headings only.
- Files: `src/build.py`, `src/content.json`, `assets/site.css`, `assets/site.js`, generated pages, `img/hero-nachos-*.webp`, docs. Rollback: revert the merge.

## 2026-12-07: Phase 1 core brand website (branch `phase1-brand-site`, not live)

**What changed**
- Replaced the single survey page with a 6-page bilingual brand site: Home, Menu, Order Now, Locations, About, Privacy, in Arabic (`/`) and English (`/en/`).
- Content moved into one file, `src/content.json` (menu, partners, socials, stores, About copy). `src/build.py` (Python standard library only) writes the HTML pages and `sitemap.xml`.
- New `assets/site.css` and `assets/site.js` (5 KB, no libraries). Every link works without JavaScript; JS adds the Order Now sheet, product details, mobile drawer and language memory.
- 15 approved product photos from SNAKD's Drive, converted to WebP at 480/640/960 px. Logo and favicon served at display size (same artwork).
- Accessible red shade `#D2261F` for buttons and small red text (brand red `#E5302A` kept for logo and large surfaces).
- SEO: canonical + hreflang per page, Open Graph image, FastFoodRestaurant and Menu structured data, sitemap with language alternates.

**Why**: owner's revised strategy (brand experience, no e-commerce).

**Files**: `index.html`, `menu/`, `order/`, `locations/`, `about/`, `privacy/`, `en/…`, `assets/site.css`, `assets/site.js`, `img/`, `icons/`, `src/`, `docs/`, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `og-image.jpg`, `404.html`.

**Not changed / kept**: old survey bundle files stay in `assets/`, unlinked. `CNAME`, `.nojekyll`, `_headers`, `favicon.png` unchanged.

**Database / config**: none. **Rollback**: revert the merge commit on GitHub.
