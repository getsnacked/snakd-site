# SNAKD_CHANGELOG.md

## 2026-12-07: scope set, page upgraded (`interim-order-page`, not yet live)

**Scope (owner):** GitHub hosting; ordering via Jahez, HungerStation, Keeta, Ninja only; no payments; no POS; brand name SNAKD.

**What:** added Keeta (interim link + "search SNAKD"); every menu item is tappable and opens a sheet listing the four apps; menu search (Arabic/English); thumbnails from real photos; "Order it now" on the Happiness Box; "What's your craving?" picker using live menu prices; JS moved to `assets/site.js`; offline cache `sw.js`; "Get SNAKD" replaced by "SNAKD"; docs rewritten for the new scope.

**Files:** `index.html`, `assets/site.js`, `sw.js`, `docs/*`. **Risk:** low. **Rollback:** revert the PR.

## 2026-12-07: `interim-order-page` (not yet live)

**What:** replaced the React survey build with a single static bilingual page: order rows for Jahez, HungerStation, Ninja and window pickup; Happiness Box banner; full menu with window prices incl. VAT (from the 9 Nov 2026 costing sheet); product photo strip; Instagram/TikTok; creators; privacy notice; sticky "Order now" bar; language switch saved on the device. Old links ending in `#feedback`, `#voucher`, `#staff`, `#results` show a "survey paused" note instead of a broken form. Removed `assets/index-home.js` and `assets/style-*.css` (kept in git history).

**Why:** owner chose to retire the survey until the new platform rebuilds it, because its backend cannot run on GitHub Pages and the source is not available.

**Files:** `index.html`, `assets/` (2 files removed), docs. **Risk:** low; no data existed server-side. **Rollback:** revert the PR.

**Needs owner check before merge:** menu prices and contents (Better Together and Cheetos Popcorn left out as "to confirm"; Pizza and Mixed popcorn included).

## 2026-12-07: `phase1-seo-foundation` (not yet live)

**What:** bilingual title and meta description, canonical URL, robots meta; Open Graph and Twitter large-image card with a new 1200×630 `og-image.jpg` made from the official logo and existing product photos; FastFoodRestaurant JSON-LD (name, Riyadh, email, map, Instagram, TikTok only: no invented address or hours); crawlable bilingual `<noscript>` fallback with real ordering and social links; `manifest.webmanifest` and icons (`icons/`); `robots.txt`; `sitemap.xml`; branded bilingual `404.html`; docs in `docs/`.

**Why:** crawlers and link previews saw only "SNAKD needs JavaScript." and a cropped favicon; the site was not installable.

**Files:** `index.html`, `og-image.jpg`, `icons/*`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `404.html`, `docs/*`.

**Database / config:** none. **Risk:** low: no change to the app bundle or CSS. **Rollback:** revert the merge commit.
