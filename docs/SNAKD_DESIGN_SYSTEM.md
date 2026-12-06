# SNAKD_DESIGN_SYSTEM.md

Extracted from the live stylesheet (`assets/style-*.css`) and brand rules in the hand-off notes. New screens must use these tokens.

## Colour

| Token | Value | Use |
|---|---|---|
| `--red` | `#E5302A` | Primary actions, SNAKD wordmark, price highlights |
| `--black` | `#111111` | Text, secondary buttons |
| `--cream` | `#FDEEE3` | Page background |
| `--cream-deep` | `#F9DED3` | Cards on cream, pressed states |
| `--white` | `#FFFFFF` | Cards, text on red |
| `--ink-soft` | `rgba(17,17,17,.72)` | Secondary text |
| `--line` | `rgba(17,17,17,.1)` | Dividers, input borders |

White on red passes WCAG AA for large/bold text only (about 4.0:1); use bold ≥ 18.66 px (14 pt bold) for white-on-red labels.

## Type

- Display/headings: **Anton** (Latin), **Cairo 900** (Arabic)
- Body: **Montserrat** 500/700 (Latin), **Cairo** 500/700 (Arabic)
- Arabic layout uses Cairo first; Latin layout uses Montserrat first. "SNAKD" is always Latin, wrapped in an LTR isolate inside Arabic text.

## Shape and spacing

Radii `--r-sm 12px`, `--r-md 18px`, `--r-lg 26px`; gutter 16 px; soft shadow `0 2px 0 rgba(17,17,17,.05), 0 8px 20px -10px rgba(17,17,17,.25)`, lift shadow for primary cards. Use rounded cards sparingly: product photos and primary CTAs, not every container.

## Logo

Official file only; minimum 80 px wide; never rotated, recoloured, outlined or shadowed.

## Components (current)

`btn btn-red btn-lg` (primary), `btn btn-link`, `pill pill-lang` (language switch), survey card, voucher ticket, delivery-app rows with arrow, icon circles for social. Phase 1 adds: bottom nav, product card, product sheet, modifier group, quantity stepper, cart bar, checkout steps, toast, skeletons, empty and error states. Each will be added here with ar/en screenshots.

## Motion

Respect `prefers-reduced-motion`; the current popcorn intro animation must be skipped when reduced motion is set and on `#feedback` entry.
