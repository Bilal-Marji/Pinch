# Pinch design system

Owner: Nathan (UI and design). Every screen follows this file. No colours, fonts, radii or shadows that aren't listed here. Change this file first, then the code.

## Who we design for

1. **A judge at the Project Fair**, holding a phone for the first time, sprinkling salt on a dark tray in the gym. They must get through the flow with no help.
2. **The person holding the salt scoop**: a custodian or small contractor, outdoors in December, maybe in gloves, with sun on the screen.

Both need the same thing: big targets, high contrast, one job per screen, very few words.

## Format

- A website opened on a phone. Design at **390px wide**. Each step is its own full screen, like an app.
- On a laptop, the same column sits centred, max width 440px, on the page background. No desktop layout.
- Light mode only.
- The camera opens from a file input with `accept="image/*" capture="environment"`.

## Colour

Taken from the subject: asphalt, salt and creek water. No leaf greens, no gradients.

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | `#1F2328` | Text, dark surfaces, the photo backdrop |
| `muted` | `#5B6168` | Secondary text, captions, source lines |
| `salt` | `#F7F6F2` | Page background |
| `surface` | `#FFFFFF` | Raised panels (result panel, map sheet) |
| `line` | `#D9D7D0` | Dividers, panel borders |
| `line-strong` | `#7A7E84` | Input borders, the outline of corner handles |
| `creek` | `#1E5F8C` | The one accent: primary buttons, links, the "about right" verdict, creek and water on the map |
| `amber` | `#F2B33D` | "Too much" fill. Ink text on top, never white |
| `amber-text` | `#8A5A00` | Amber when it has to be text on salt |
| `red` | `#B42318` | "Far too much" fill with white text, and errors |

Checked contrast (WCAG): ink on salt 14.6, muted on salt 5.8, creek on salt 6.3, white on creek 6.8, ink on amber 8.5, white on red 6.6, amber-text on salt 5.5. Every text pair passes AA.

### Verdicts

Colour is never the only signal. Each verdict always has a word and an icon (lucide).

| Verdict | Range | Fill | Text | Icon | Label |
| --- | --- | --- | --- | --- | --- |
| `about_right` | up to 58 g/m² | `creek` | white | `Check` | About right |
| `too_much` | over 58 to 90 | `amber` | `ink` | `TriangleAlert` | Too much |
| `far_too_much` | over 90 | `red` | white | `OctagonAlert` | Far too much |

No green. The message is "you used the right amount", not "you are eco-friendly".

## Type

- One family: **Atkinson Hyperlegible** (`next/font/google`, `Atkinson_Hyperlegible`, weights 400 and 700). It was built to be easy to read. No Inter, no second family.
- All numbers use `tabular-nums` so the grams figure doesn't jump while it counts up.

| Style | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| `figure` | 88 / 88 | 700 | The grams number on the Result screen, only there |
| `title` | 32 / 38 | 700 | Screen titles, the name "Pinch" |
| `heading` | 22 / 28 | 700 | Section headings inside a screen |
| `body` | 18 / 26 | 400 | Everything else |
| `label` | 16 / 22 | 700 | Buttons, badges, field labels |
| `caption` | 14 / 20 | 400 | Sources, map credit, the scope note |

Nothing smaller than 14px.

## Space, shape, depth

- Spacing on a 4px grid. Use only 4, 8, 12, 16, 24, 32, 48, 64.
- Screen side padding 20px. Space between blocks 24px.
- Radii: `12px` for panels, buttons and the photo; `999px` for badges and the corner handles. Nothing else.
- One shadow, only for things that float over the photo or map: `0 2px 8px rgb(31 35 40 / 0.18)`.
- No cards inside cards. No icon tiles above headings.

## Touch

- Every tap target at least **48 x 48px**. Primary buttons are full width and 56px tall.
- The primary action sits at the bottom of the screen, inside thumb reach, above the safe area (`env(safe-area-inset-bottom)`).
- One primary button per screen. A second action is a plain text link.

## Components (shadcn/ui only)

| Need | Component | Notes |
| --- | --- | --- |
| Actions | `Button` | `default` = creek fill, white text. `outline` = line-strong border. `link` for secondary actions |
| Verdict | `Badge` | Variants per the verdict table, pill shape, icon plus word |
| Result and map panels | `Card` | Surface, `line` border, no shadow unless floating |
| Photo not usable | `Alert` | Red border, the reason in plain words, a **Retake photo** button |
| Map details | `Sheet` (bottom) | Nearest catch basin and creek |
| Loading | `Skeleton` | Shapes the result panel while `/api/check` runs |

## Motion

- The grams figure counts up from 0 over 700ms, ease-out. The badge fades in 150ms after it lands.
- Screen changes: 200ms fade. Nothing bounces.
- With `prefers-reduced-motion`, show the final number at once and skip the fades.

## Screens

### 1. Start
- "Pinch" in `title`, tagline "Salt smarter for greener communities." in `body`.
- One line: "Take one photo of salted pavement. We tell you if it's too much and where it washes to."
- Scope note in `caption`: "Works on bare, dry, dark pavement only."
- Bottom: **Check my salt** button.

### 2. Photo
- Before the photo: a short instruction, "Put the reference square in the frame, then take the photo," and **Take photo** button.
- After the photo: the photo fills the width on an `ink` backdrop. Four corner handles are already placed near the photo's corners. The user drags each one onto a corner of the square.
- Handles: 44px circles, white fill, `line-strong` 2px border, each with a small creek dot at its centre. While dragging, a 2x zoom loupe (120px circle) appears above the thumb so the corner is visible.
- The square's outline is drawn between the handles in creek, 2px.
- Bottom: **Check this photo**. Secondary link: Retake.
- The four points go to the estimator in photo pixel coordinates, in order: top left, top right, bottom right, bottom left. Tell Moeen if this changes.

### 3. Result
- The main moment. Top to bottom:
  1. The grams figure (`figure`) with "g per m²" in `heading`, counting up.
  2. The verdict badge.
  3. A bar showing where the number sits: marks at 58 and 90, the three zones tinted with the verdict colours at low opacity, a solid `ink` marker for the user's number.
  4. Claude's one-line message in `body`.
  5. A line in `label`: "Nearest creek: Sixteen Mile Creek, 410 m", linking to the Map.
  6. Source in `caption`: "Benchmark: LSRCA parking lot study (Ontario)".
- Bottom: **See where it goes**. Secondary link: Check again.

### 4. Map
- Leaflet, OpenStreetMap tiles, full screen behind a bottom `Sheet`.
- Markers: the user's spot as an `ink` dot with a white ring; the catch basin as a creek square; the creek as a creek-coloured line with its name.
- The sheet lists the nearest catch basin and the nearest creek with distances. For Sixteen Mile or Fourteen Mile, add the Conservation Halton chloride note with its source.
- Always say "nearest creek", never "drains to".
- Credit in `caption`: "Map data: Town of Oakville open data, © OpenStreetMap contributors".

### 5. Sources
- A plain list: each fact shown in the app, then its source link. Links in creek, underlined.

## Writing

- Plain and specific. Short sentences. No em dashes. No hype words (seamless, revolutionize, unlock, smart as a boast).
- Numbers first: "74 g per m²", not "your salt level".
- Never blame the user. Say "you could use about a fifth less next time", not "you over-salted".
- Real Oakville content only. No lorem ipsum.

## Not allowed

- Purple or blue gradients, glassmorphism, neon.
- Inter, or any second font family.
- Green as a "good" colour.
- Cards inside cards, icon tiles above headings.
- Salt-crystal textures or a salt-specific logo before the 11:15 kill test. If Pinch is dropped for the trees fallback, the colours, type and components above carry over and only copy and screens change.
