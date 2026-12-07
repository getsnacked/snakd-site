# SNAKD website changelog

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
