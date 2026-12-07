# SNAKD website: getsnacked.app

The official home of SNAKD, a Saudi snack brand born in Riyadh. Arabic at `/`, English at `/en/`.
Static files served by GitHub Pages from `main`. No server, no database, no build service.

## Change content

All content is in **`src/content.json`**: menu items, prices, calories, allergens, categories, delivery partners, social links, stores and the About copy.

1. Edit `src/content.json`.
2. Run `python3 src/build.py` (Python 3, nothing to install).
3. Commit everything it changed and open a pull request. Merging to `main` publishes within about a minute.

Common edits:

| To… | Change in `src/content.json` |
|---|---|
| Change a price | the item's `"price"` |
| Hide all prices | `"settings" → "show_prices": false` |
| Add a store's address, hours, phone, photo | `"stores"` (empty fields stay hidden) |
| Add an app logo | put the file in `img/`, set the partner's `"logo": "/img/keeta.png"` |
| Hide a delivery app or social account | `"active": false` |
| Add Snapchat | fill `"handle"` and `"url"`, set `"active": true` |
| Mark an item New / Bestseller / Signature | `"tags": ["new"]` |
| Show an item on the home page | `"featured": true` (first 8 are shown) |
| Add a product photo | `img/<name>-480.webp`, `-640.webp`, `-960.webp` (square), then `"photo": "<name>"` |

Never publish a value SNAKD has not approved: empty fields are hidden, not filled with placeholders.

## Files
- `src/`: content and the build script (source)
- `index.html`, `menu/`, `order/`, `locations/`, `about/`, `privacy/`, `en/`: generated pages (do not edit by hand)
- `assets/site.css`, `assets/site.js`: styles and the small script; `assets/*.woff2`: brand fonts
- `img/`, `icons/`: photos, logo sizes, app icons
- `docs/`: roadmap, changelog, design system, test report

Stable URLs for QR codes: `/`, `/menu/`, `/order/`, `/locations/` (and `/en/…`). Product links: `/menu/#nachos`.
