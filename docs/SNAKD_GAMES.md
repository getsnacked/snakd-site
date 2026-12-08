# SNAKD Games (الألعاب): development notes (7 Dec 2026, branch `games`, not live)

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
