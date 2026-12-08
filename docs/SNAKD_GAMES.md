# SNAKD Games (الألعاب)

## Levels + prize (8 Dec 2026, branch `levels`)
- Order on the Games page: **SNAKD RUN → Catch the Popcorn → XO** (XO is just for fun, no prize).
- SNAKD RUN and Catch the Popcorn each have **30 levels**. Progress is saved on the player's phone (no sign-up), with 1–3 stars per level.
- **6 new levels per game per day** (replays are unlimited) so players come back. Change `DAILY_NEW` in `assets/games/kit.js` and `survey-backend/Code.gs` together.
- **Prize:** finishing all 30 levels of RUN *or* Catch → name + Saudi mobile + consent → free popcorn code (SNK-XXXXX, any flavour, valid 7 days). **Once per mobile number, ever**, separate from the survey popcorn. Staff page shows "Games prize".
- **Basic anti-cheat (server):** every finished level is logged with a random device ID (no personal data) in the **Game Progress** tab; the server only accepts levels in order, at a realistic pace (≥ 9 s RUN / 20 s Catch between levels) and max 6 new per day, and only issues the prize when all 30 are logged. A determined person could still script it; staff check name + last 4 digits at the window.
- **SNAKD RUN in Riyadh:** 5 districts × 6 levels: Al Muruj (sunset villas), King Fahd Road (Kingdom Centre, Al Faisaliah, green "طريق الملك فهد" sign), Olaya, Financial District (night towers), Riyadh by Night. Landmarks are simplified silhouettes drawn in code (no logos); every level ends at the **SNAKD Al Muruj branch** (official logo image on the sign). Distance to the branch grows from 120 m to 758 m; speed and obstacle mix rise per level.
- **Catch the Popcorn:** 3 stages × 10 levels (SNAKD Stage, Golden Cinema, Riyadh Night); target 12 → 79 points in 30 s; faster/swaying/burnt kernels increase.
- Apps Script **version 3** deployed 8 Dec 2026 (same URL).

## Earlier notes (7 Dec 2026)

## Structure
- Nav: Home · Menu · **Games / الألعاب** · Locations · About (+ Order Now). Switch: `settings.sections.games` in `src/content.json` (false = nav item and pages removed).
- Pages (AR + EN): `/games/` landing, `/games/xo/`, `/games/catch/`, `/games/run/`. Each game page loads only `assets/games/kit.js` + its own game file (lazy per route). Games CSS is inlined on game pages only.
- Mascot artwork: `img/mascot/*.webp`, cut directly from the approved mascot board (no redrawing): `hero`, `gamer`, `bucket`, `run`, `celebrate`, `exp-laugh`, `exp-cool`, `exp-stars`, `exp-think`, `exp-yum`.
- Local storage: `snakd_best_xo` (best win streak), `snakd_best_catch`, `snakd_best_run`, `snakd_sound` (sound off by default).

## Games
| Game | Mascot role | Tech | Key features |
|---|---|---|---|
| تحدّى سناكد / Beat the Boss — XO | Host/referee (gamer pose + 5 expressions, speech bubble) | DOM + SVG pieces | vs SNAKD (minimax, ~22% random so beatable) or 2 players; score; win line; reactions; keyboard; share; Order |
| لمّ البوب كورن / Catch the Popcorn | Player (holding his popcorn bucket) | Canvas | 30 s, plain +1 / golden +3 / burnt −5, streak ×2/×3, rising difficulty, drag or ←/→, countdown, best, share, Order |
| ركضة سناكد / SNAKD RUN | Runner | Canvas, 3 parallax layers | tap/Space/↑, hold = higher jump, coyote time, sauce spill / fries box / snack boxes / slush cup, popcorn +10 / golden +30, speed ramps, distance score, best, share, Order |

Shared: countdown, game-over card (count-up score, new-best badge, Another round / Share / Order SNAKD), pause on tab switch, reduced-motion support, synthesized sound effects (muted by default).

## Assets needed for final polish
1. **Transparent high-resolution renders** (≥1000 px tall PNG) of the mascot for: game host idle, the 5 expressions, celebrate, holding bucket. Current cutouts come from the concept board and are ~120–190 px tall, so they look soft on large/retina screens (Lighthouse "image-size-responsive").
2. **Run cycle** for SNAKD RUN: 6–8 frame side-view sprite sheet (+ jump, land, fall frames). Today one running pose is animated with bob/tilt/squash.
3. **Catch sprites**: walking left/right frames holding the bucket (text on gloves/bucket must not be mirrored, so we don't flip the current pose).
4. **XO pieces** (optional): branded X/O artwork if the brand team wants something other than the current red X and golden popcorn ring.
5. Brand confirmation that cut-outs from the approved board may be used publicly until production renders exist (guidelines ask for approved individual renders).
6. Optional: SNAKD sound logo / jingle; currently simple synthesized effects.

## QA (7 Dec 2026)
- Play-through tests: XO (vs CPU and 2 players), Catch (full 30 s to game over), RUN (to game over, play again), bests saved and shown on landing; no JS errors.
- axe: 0 violations on all pages incl. games. Lighthouse (local, mobile): games 88–93 perf, 100 accessibility, 96–100 best practices, 100 SEO.

## My SNAKD Shop (game 4, added 8 Dec 2026)
- Page: /games/shop/ (+ /en/games/shop/). Code: assets/games/shop.js (original art drawn in code; inspired by restaurant-sim games, no copied art or names).
- Save: on the phone only (localStorage `snakd_shop`), no sign-up. Offline earnings up to 3 h.
- Loop: real SNAKD menu items (photos from /img) → set prices, upgrade recipe quality with ingredients (daily gift, daily popcorn question, pantry shop) → customers order, staff cook/deliver/clean → coins, XP, rating.
- Stations: popcorn machine, drinks bar (lv 3), fryer (lv 6), grill (lv 12). Shop grows 6×6 → 10×10. Staff: chef, waiter, cleaner.
- Prize: shop level 15 → free popcorn, once per mobile number, separate from the RUN/Catch prize (Vouchers Source = `shop`). Server counts at most 3 shop levels a day, at least 60 s play per level (Game Progress tab, game `shop`).
- "Suggest a new item" → new sheet tab **Flavour Ideas** (Date, Time, Idea, Description, optional Name, Shop level, Language, Status). Needs Apps Script redeploy + running `setup()` once to create the tab.
- Tunables at top of shop.js: PRIZE_LEVEL, DISH list, ITEMS prices/levels, need(), slots().
