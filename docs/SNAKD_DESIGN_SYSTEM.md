# SNAKD design system (website)

Built on the existing SNAKD identity. Tokens live at the top of `assets/site.css`.

## Colour (final brief: primary / secondary / accent)
Primary = red · Secondary = cream · Accent = black (text, small details, footer) · White = cards. No other UI colours; food photos and partner logos are exempt.

| Token | Value | Use |
|---|---|---|
| `--red` | `#E5302A` | Brand red: logo, strip banner, large type, photo tiles |
| `--red-ink` | `#D2261F` | Accessible red: buttons (white text 5.2:1), small red text on cream (4.6:1), red sections with body text |
| `--black` | `#111111` | Text, dark sections, footer |
| `--cream` | `#FDEEE3` | Page background |
| `--cream-deep` | `#F9DED3` | Image placeholders, hover |
| `--white` | `#FFFFFF` | Cards |
| on dark | `#FF8A84` / `#FF6F68` | Small red labels and numbers on black (8.3:1 / 7.0:1) |

## Type
- Display: **Anton**, uppercase (Latin); **Cairo 900** (Arabic). "SNAKD" is always Latin Anton, isolated LTR inside Arabic.
- Body: **Montserrat** 500/700 (Latin), **Cairo** 500/700 (Arabic).
- Digits: Western (0–9) in both languages, matching the delivery apps.

## Components
Header (sticky; drawer on mobile) · Order Now button (red pill) · line button · kicker label · product card (photo, tags, name, description, price, kcal) · red type tile for items without an approved photo · product detail sheet · Order Now sheet with partner rows + "Visit our window" · store card · social tile · manifesto list · marquee strip · footer.

## Rules
- Real SNAKD photography only; never stock or AI-invented packaging.
- Logo: official file, never below 80 px, not recoloured. The web copies in `img/logo-*.webp` are resized only.
- Motion: one marquee strip and small hover lifts; all disabled under `prefers-reduced-motion`.
- Bottom sheets on phones, centred dialogs on desktop; Esc, backdrop tap and × close them.
