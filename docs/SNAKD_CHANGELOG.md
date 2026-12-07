# SNAKD website changelog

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
