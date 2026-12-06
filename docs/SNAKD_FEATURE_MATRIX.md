# SNAKD_FEATURE_MATRIX.md

Scope set by owner on 7 Dec 2026: static site on GitHub Pages; ordering through Jahez, HungerStation, Keeta and Ninja; no payments; no POS.

Status: **Live** · **Ready** (on PR, not merged) · **Pending** (in scope, not built) · **Blocked** (needs an input) · **Out of scope** (needs a server, payments or POS).

## In scope

| Feature | Status | Note |
|---|---|---|
| Brand identity (logo, colours, Anton/Montserrat/Cairo) | Ready | |
| Arabic-first with English switch, remembered on device | Ready | |
| Order buttons: Jahez, HungerStation, Ninja | Ready | |
| Order button: Keeta | Ready (interim) | Opens Keeta and says "search SNAKD"; needs SNAKD's Keeta store link |
| Window pickup (Google Maps) | Ready | |
| Full menu with window prices incl. VAT | Ready | Owner to confirm prices and items |
| Menu search (Arabic and English, tolerant of hamza/taa marbuta) | Ready | |
| Sticky category chips | Ready | |
| Tap an item → choose the app to order from | Ready | |
| Happiness Box feature with order button | Ready | |
| "What's your craving?" picker → real items + window total | Ready | |
| Sticky "Order now" bar | Ready | |
| SEO: titles, description, canonical, OG image, JSON-LD, sitemap, robots, 404 | Ready | |
| Install to home screen (manifest + icons) | Ready | |
| Offline: page and photos cached after first visit | Ready | |
| Old QR links (`#feedback` etc.) show a "survey paused" note | Ready | |
| Calories and allergens per item | Blocked | Needs figures from SNAKD (SFDA rules) |
| Window address text, opening hours, phone | Blocked | Needs details |
| Snapchat link | Blocked | Needs handle |
| More product photos (combos, fries, mozzarella, onion rings, Happiness Box) | Blocked | Needs real photos |
| Analytics (GA4 etc.) with consent banner | Pending | Needs owner OK + measurement ID |
| Separate `/en` URL for English search results | Pending | |
| SNAKD Drops / limited-release banner | Pending | Same static pattern as Happiness Box |

## Out of scope under current decisions

Cart and checkout, payments (Apple Pay, mada, cards), accounts and OTP, saved addresses, own delivery, order tracking, SNAKD CLUB points, referrals with rewards, promo codes applied on the site, SNAKD Together, Build Your Own Box checkout, Mystery Box, SNAKD Pass, gift cards, SNAKD HQ dashboard, CRM, POS/KDS/inventory, ZATCA e-invoicing, WhatsApp/SMS campaigns, the feedback survey and vouchers.

Promotions and loyalty can still run inside the delivery apps using their own offer tools; the site can advertise them.
