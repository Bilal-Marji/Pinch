# Pinch design system (v4, "salt glass")

Owner: Nathan (UI and design). Every screen follows this file. Change this file first, then the code. Product facts live in PRODUCT.md.

## Who we design for

1. **A judge at the Project Fair**, using a phone for the first time, sprinkling salt on a dark tray. They must finish the flow with no help.
2. **The person holding the salt scoop**: a custodian or contractor outdoors in winter, maybe in gloves and glare.

The look must feel **credible** (fit for a Town or a contractor), calm and a little playful. Never techy, toy-like or like a generic AI template.

## Direction

Apple's Liquid Glass design language on a quiet near-white page, with a slow backdrop of turning **line-art salt crystals** that ties the look to pavement salt. Glass is for controls and panels that float over the backdrop; text always sits on a frosted surface. Flat colour, no gradients on controls, no glows, no text shadows.

## Format

- A website opened on a phone, designed at 390px wide, max column 440px on larger screens. Each step is its own full screen.
- **Light and dark mode.** It follows the phone's setting; the switch at the top right of every screen cycles Automatic, Light, Dark (saved in `localStorage` as `pinch-theme`). A script in `<head>` applies it before first paint.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F5F7FA` | `#0B1119` | Page |
| `foreground` | `#16222E` | `#EEF3F8` | Text |
| `muted-foreground` | `#4E5D6A` | `#A9B6C4` | Secondary text |
| `cta` | `#0071E3` | `#0071E3` | Main button (white text, 4.7:1) |
| `cta-hover` | `#0062C4` | `#0A84FF` | Button pressed or hover |
| `link` | `#0066CC` | `#6CB2FF` | Links, step numbers, distances |
| `amber` | `#F2B33D` | `#F2B33D` | "Too much" badge (dark text) |
| red | `#B42318` | `#B42318` | "Far too much" badge (white text) |
| `border` | ink at 10% | white at 12% | Dividers |

### Verdicts

Flat badges, 12px corners, always an icon plus a word. Keys match `Verdict` in `web/lib/types.ts`.

| Verdict | Fill | Text | Label |
| --- | --- | --- | --- |
| `no_salt` | surface, grey border | ink | No salt found |
| `within_rate` | `cta` | white | Within the storm rate |
| `too_much` | `amber` | ink | Too much |
| `far_too_much` | red | white | Far too much |

No green, and never "about right" or "the right amount". 58 g/m² is a ceiling, not a target.

## Surfaces

| Class | Recipe | Used for |
| --- | --- | --- |
| `.surface` | white 66% (dark: `#1A222D` 62%), blur 18px, saturate 170%, 1px white edge, white inner top line, soft shadow, 18px corners | Content panels: how it works, result, sources, photo tips |
| `.glass` | white 55% (dark: `#1A222D` 55%), same blur, edge and top line | Floating controls: Back, theme switch, bottom dock, map sheet |
| `.glass-dark` | `#141A22` 50%, blur 16px, white text | Controls over a photo (currently unused) |
| `.shimmer` | quiet fill with a moving sheen | Loading placeholders |

Reduce Transparency: every surface turns opaque and the crystals hide. Blur sits behind `@supports (backdrop-filter)`.

## Backdrop

Two soft colour glows (CSS, blur 40px) and seven 3D salt chunks drawn as **line art** with three.js (`components/salt-rocks.tsx`, loaded after the page). Each chunk is a rounded, slightly taller-than-wide Himalayan-salt shape with flat facets; only its outline and sharper facet edges are drawn (thin lines: `#3F78B0` on light, `#BFE0FF` on dark), over a barely-there frosted fill that hides its own back edges. Farther chunks are fainter. Each turns slowly on its own random axis and floats a little. Paused when the tab is hidden, a still frame under Reduce Motion, hidden under Reduce Transparency, and skipped without WebGL.

## Type

Atkinson Hyperlegible, 400 and 700 only. **Bold only** for the big number, screen titles, the sheet heading, panel headings, the main button label and the verdict badge. Everything else is regular weight, including links, steps, units and the step label.

| Style | Size / line | Weight | Use |
| --- | --- | --- | --- |
| hero | 64 / 64, -0.04em | 700 | "Pinch." on Start |
| figure | 104 / 96, -0.04em | 700 | The grams number |
| title | 30 / 36 | 700 | Screen titles |
| heading | 22 / 28 | 700 | Map sheet heading |
| panel | 17 / 24 | 700 | The heading at the top of a panel ("Which salt did you spread?", "What it adds up to") |
| body | 17 / 25 | 400 | Text |
| small | 15 / 20 | 400 | Step label, chip title |
| caption | 13-14 / 18-20 | 400 | Bar labels, sources, credits |

No spaced capitals and no eyebrow labels above headings. Paragraphs use `text-wrap: pretty`, headings `balance`.

## Layout and touch

- **Top bar** (every screen): 44px glass Back button, "Step 2 of 3 · Result" in plain text, 44px glass theme switch.
- **Bottom dock**: a glass bar holding the main button (flat `cta`, 54px tall, 14px corners, 17px bold white label) and one secondary text link (17px regular, `link`) underneath.
- Targets at least 44px. Corners: 14px controls, 18px panels, 22px dock, 26px map sheet top.
- Anything you can drag also works without dragging: tap a corner handle, then tap the photo.

## Screens

1. **Start**: theme switch, "Pinch." and the tagline, one panel with the square picture and three numbered steps, then **Check my salt** and **Try it with a sample photo** (`/result?demo=too_much`, labelled as a sample).
2. **Photo**: "Take a photo"; a panel "Which salt did you spread?" with a native dropdown (48px, 14px corners, see-through fill, hairline border, chevron at the right). It starts on "Pick an option" in grey, and **Take photo** and **Choose a photo instead** stay disabled, with "Pick which salt you spread first." above them, until a salt is picked. Under the dropdown, one caption line describes the chosen salt: "Measured in our tray test." for a calibrated salt, or an amber "Estimate only" line with a warning icon for the rest. Then a picture of the phone held over the square, and three tips: "Take a photo of the salted pavement.", "Hold the phone above it so it fills most of the screen.", "Works on bare, dry, dark pavement." **Take photo** and **Choose a photo instead**.
3. **Scanner** (after the photo, follows light or dark mode): a frosted viewfinder runs from the top bar down to the buttons, with a glass status chip at its top (icon in `link` blue, never green) and the photo centred below it, as large as the space allows, chrome corner handles and a loupe while dragging. The chip says:
   - "Salt in the square" / "Line the circles up with the corners"
   - "No salt in the square yet" / "Aim the square at the salt"
   - "Put each circle on a corner" / "Drag them, or tap one then tap the corner"

   The chip uses a quick brightness check (`components/salt-check.ts`); the real measurement runs after **Check this photo**.
4. **Result**: shimmer placeholders while measuring; then the number counting up with "g per m²", one quiet line with the salt and range ("Plain rock salt · likely 65 to 120 g per m², a close call"), an amber "Estimate only" line for uncalibrated salts, "About 14 g on your sheet" (the number to check on a kitchen scale), or "Sample result, not from your photo", the verdict badge, one panel with the bar (marks labelled "Storm rate 58" and "Typical lot 90"), the advice and, under a hairline, the forecast from `/api/weather`: a blue cloud icon, "Next 12 hours in Oakville:" in grey, the summary, and "Forecast: Open-Meteo" as a caption link. Nothing at all if the call fails, then "What it adds up to" (water and a winter of salt on a parking lot, only for calibrated rock salt over the storm rate), then the "What we counted" panel (the flattened square with counted grains in red, capped at 256px), then the source. Retake and Check again always start a fresh photo.
5. **Location**: "Where does it wash to?", why location is needed, **Use my location** or **Use a sample spot in Oakville**.
6. **Map**: OpenStreetMap with "You" and "Storm drain" labels and a dashed line between them, a "Sample spot" chip when relevant, glass Back, and a glass sheet with the watershed, the drain distance, the chloride note and **Done**. Dark mode dims and inverts the tiles. The OSM credit sits top right.
7. **Sources**: "How accurate is it?" (the tray test table: on the scale, the app measured, off by), "Your photo and your data" (what happens to the photo and location), then every fact with its source link, in one panel.
8. **Plan** (`/plan`, linked from Start as "Not salted yet? Work out how much to use."): "How much should I use?", length and width fields in one panel, then a panel with the most a moderate storm needs for that area as a big figure, and **Check what I put down**.
9. **404**: "Nothing here." and **Back to Pinch**.

## Writing

Plain and specific, short sentences, no em dashes, no hype words. Numbers first. Never blame the user. Never say the photo never leaves the phone; say "We measure on your phone and store nothing". Say "plants" or "vegetation", not "trees".

## Not allowed

Gradients on buttons or badges, coloured glows, text shadows, glossy sheens, spaced-capital eyebrow labels, cards inside cards, icon tiles above headings, green as "good", fonts other than Atkinson Hyperlegible.
