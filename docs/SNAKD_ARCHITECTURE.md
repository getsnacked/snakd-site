# SNAKD_ARCHITECTURE.md

## Decisions (owner, 7 Dec 2026)

| Topic | Decision |
|---|---|
| Hosting | GitHub Pages (`getsnacked/snakd-site`, domain `getsnacked.app`) |
| Payments | None on the website |
| Delivery | Through Jahez, HungerStation, Keeta and Ninja only. Brand name on every app: **SNAKD** |
| POS / till | Not integrated |
| Old survey | Retired; not recovered |

So the website is a **static, no-server site whose job is to turn visitors into orders on the delivery apps or at the window.** Features from the original brief that need a server (accounts, OTP, cart and checkout, payments, loyalty points, order tracking, SNAKD HQ, CRM, POS/KDS, group orders, gift cards) are out of scope while this decision stands.

## How it works

```
Visitor ──> GitHub Pages (getsnacked.app)
              index.html      all content, menu and prices (crawlable, bilingual)
              assets/site.js  language switch, menu search, order sheet, craving picker
              sw.js           offline cache (page network-first, images cache-first)
              manifest.webmanifest + icons/   install to home screen
Order taps ──> Jahez / HungerStation / Keeta / Ninja apps, or Google Maps to the window
```

- **Single source of truth:** each menu item is one `<button class="item" data-id data-price data-ar data-en>` line in `index.html`. Search, the order sheet and the craving picker read names and prices from those lines, so a price is only ever changed in one place.
- **Delivery-app links** live only in the `#apps` block in `index.html`; the order sheet copies them.
- **No data leaves the browser.** The only stored value is the language choice (`localStorage`, key `snakd_lang`).
- **No build step.** Edit a file on GitHub, commit, and it is live in about a minute.
