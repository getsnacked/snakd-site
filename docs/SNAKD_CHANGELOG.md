# SNAKD_CHANGELOG.md

## 2026-12-07: `phase1-seo-foundation` (not yet live)

**What:** bilingual title and meta description, canonical URL, robots meta; Open Graph and Twitter large-image card with a new 1200×630 `og-image.jpg` made from the official logo and existing product photos; FastFoodRestaurant JSON-LD (name, Riyadh, email, map, Instagram, TikTok only: no invented address or hours); crawlable bilingual `<noscript>` fallback with real ordering and social links; `manifest.webmanifest` and icons (`icons/`); `robots.txt`; `sitemap.xml`; branded bilingual `404.html`; docs in `docs/`.

**Why:** crawlers and link previews saw only "SNAKD needs JavaScript." and a cropped favicon; the site was not installable.

**Files:** `index.html`, `og-image.jpg`, `icons/*`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `404.html`, `docs/*`.

**Database / config:** none. **Risk:** low: no change to the app bundle or CSS. **Rollback:** revert the merge commit.
