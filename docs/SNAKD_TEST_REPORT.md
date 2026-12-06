# SNAKD_TEST_REPORT.md

## 7 Dec 2026: branch `interim-order-page`

| Test | Result |
|---|---|
| Arabic (default) and English render at 390×844 and 1280×900 | Pass |
| Language switch flips lang/dir and persists after reload | Pass |
| `/#feedback` shows "survey paused" note and clears the hash | Pass |
| No empty links; no console errors or failed requests | Pass |
| "SNAKD." isolated LTR inside Arabic headline | Pass (after fix) |
| Real delivery-app taps on iPhone/Android | Not yet: do after merge |

## 7 Dec 2026: branch `phase1-seo-foundation`

| Test | Result |
|---|---|
| JSON-LD parses as valid JSON | Pass |
| `manifest.webmanifest` parses; icons 192/512 + maskable exist | Pass |
| `sitemap.xml` well-formed | Pass |
| Page renders at 390×844 (iPhone size) with the new head, no console errors or warnings | Pass |
| Existing app behaviour unchanged (same bundle and CSS, no JS edits) | Pass |
| OG image 1200×630 built from official logo and real product photos | Pass (visually checked) |
| `POST /api/submit` on a static host | **Fails (501 locally; 405/404 on GitHub Pages)**: confirms the survey cannot save on current hosting |

## Known issues

- The React app sets `document.title` to "SNAKD" after load, overriding the longer title for JS-rendering crawlers. Fix needs the source.
- No `hreflang`: the site switches language client-side on one URL. Separate `/ar` and `/en` URLs come with the Phase 1 rebuild.
- `_headers` security headers are not applied on GitHub Pages.
- Not yet tested: Rich Results Test and Facebook Sharing Debugger against the live URL (run after merge).
