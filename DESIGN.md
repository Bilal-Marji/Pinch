# Pinch design system (v3, "soft club glass")

Owner: Nathan (UI and design). Every screen follows this file. No colours, fonts, radii or shadows that aren't listed here. Change this file first, then the code.

Figma drafts (Nathan's drafts, kit plus six screens): https://www.figma.com/design/EX4d8LLlGxASIsyfp4qhuT

## Who we design for

1. **A judge at the Project Fair**, holding a phone for the first time, sprinkling salt on a dark tray in the gym. They must get through the flow with no help.
2. **The person holding the salt scoop**: a custodian or small contractor, outdoors in December, maybe in gloves, with sun on the screen.

Both need the same thing: big targets, high contrast, one job per screen, very few words.

## Direction

A light, early-2000s "soft club" feel: pale sky-to-mist backdrop, a faint blue grid, soft blurred glows, glossy blue buttons, chrome corner handles and small spaced mono labels. A little Liquid Glass, used the way Apple uses it: **glass only on controls that float over content** (the map sheet and the map's Back button). Content (steps, result, sources) sits on near-opaque white surfaces so text stays readable. Edges are fairly straight: 6px corners.

## Format

- A website opened on a phone. Design at **390px wide**. Each step is its own full screen, like an app.
- On a laptop, the same column sits centred, max width 440px. No desktop layout.
- Light mode only.
- The camera opens from a file input with `accept="image/*" capture="environment"`, with "Choose a photo instead" as the fallback.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `ink` (`foreground`) | `#16222E` | Text, the dark Photo backdrop |
| `muted-foreground` | `#4E5D6A` | Secondary text, captions, mono labels |
| `sky` | `#DCEBF5` | Top of the page gradient |
| `mist` (`background`) | `#F3F5F6` | Bottom of the page gradient |
| `surface` (`card`) | `#FFFFFF` | Content panels, at 92% |
| `muted` | `#E6EDF2` | Skeletons, quiet fills |
| `border` | ink at 10% | Dividers, panel edges |
| `creek` (`primary`) | `#1E5F8C` | Primary buttons, links, the "within the storm rate" verdict, the drain on the map |
| `creek-mid` | `#2F77A8` | Top of the button and badge gradients, the step progress |
| `amber` | `#F2B33D` | "Too much" fill. Ink text on top, never white |
| `amber-text` | `#8A5A00` | Amber when it has to be text |
| `red` (`destructive`) | `#B42318` | "Far too much" fill with white text, and errors |

Checked contrast (WCAG AA): ink on sky 13.2, muted on sky 5.6, creek on sky 5.6, white on creek-mid 4.9 (the lightest end of the button), white on creek 6.8, ink on amber 8.7, white on red 6.6.

### Verdicts

Colour is never the only signal. Each verdict always has a word and an icon (lucide). The keys match `Verdict` in `web/lib/types.ts`; the thresholds live in `web/lib/verdict.ts`. Badges are 6px rectangles with a top-to-bottom gradient and a 1px white top highlight.

| Verdict | Range | Fill | Text | Icon | Label |
| --- | --- | --- | --- | --- | --- |
| `no_salt` | under the minimum coverage | white, `muted-foreground` border | `ink` | `CircleDashed` | No salt found |
| `within_rate` | up to 58 g/m² | `creek-mid` to `creek` | white | `Check` | Within the storm rate |
| `too_much` | over 58 to 90 | `#F7C766` to `amber` | `ink` | `TriangleAlert` | Too much |
| `far_too_much` | over 90 | `#C8392D` to `red` | white | `OctagonAlert` | Far too much |

No green, and never the words "about right" or "the right amount". 58 g/m² is a ceiling (the rate the Ontario study suggests for a moderate storm), not a target.

## Type

- **Atkinson Hyperlegible** (400, 700) for everything people read. Its **Mono** cut (500) only for small step labels and measurement labels (`.label-mono`: 12px, 0.12em tracking, capitals). Never mono for the verdict, advice or body text.
- All numbers use `tabular-nums`.

| Style | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| `figure` | 104 / 96, -0.04em | 700 | The grams number on the Result screen, only there |
| hero | 64 / 64, -0.04em | 700 | "Pinch" on the Start screen, only there |
| `title` | 32 / 38 | 700 | Screen titles |
| `heading` | 22 / 28 | 700 | The map sheet heading, the unit next to the figure |
| `body` | 18 / 26 | 400 | Everything else |
| `label` | 16 / 22 | 700 | Buttons, badges |
| `caption` | 14 / 20 | 400 | Sources, credits, the scope note |
| mono label | 12 / 16, caps | 500 | "Step 2 of 3 / Result", "58", "90" |

Nothing smaller than 12px, and only mono labels go below 14px.

## Space, shape, depth

- Spacing on a 4px grid. Screen side padding 20px. Space between blocks 24px.
- Radius: **6px** (`--radius`, `rounded-md`) for panels, buttons, badges and the photo. Full circles only for the corner handles and the map dot. The map sheet's top corners are 10px.
- Depth, three levels only:
  - `.surface` (content): white at 92%, 1px `border`, `0 2px 8px` ink at 6%. No blur.
  - `.glass` (floating controls): `#F6F9FB` at 82%, 24px backdrop blur, 1px white edge, `0 8px 24px` ink at 12%, 1px white inner top highlight.
  - `.btn-glossy` (primary action): `creek-mid` to `creek` gradient, white inner top highlight, soft creek glow below.
- **Reduce Transparency** (`prefers-reduced-transparency`): glass and surfaces become opaque, no blur. Blur sits behind `@supports (backdrop-filter)`.
- No cards inside cards. No icon tiles above headings. No eyebrow labels above headings.

## Touch

- Every tap target at least **44 x 44px**. Primary buttons are full width and 56px tall; text links 48px tall.
- The primary action sits at the bottom of the screen, in thumb reach, above `env(safe-area-inset-bottom)`.
- One primary button per screen. A second action is a plain text link.
- Anything you can drag also works without dragging (WCAG 2.5.7): tap a corner handle to pick it, then tap the photo where it goes. Arrow keys move a focused handle.

## Progress

Steps 1 to 3 (Photo, Result, Map) show a header: "Step 2 of 3 / Result" in a mono label over three 3px segments, filled in creek for steps done. Start and Sources have no step header.

## Motion

- The grams figure counts up from 0 over 700ms, ease-out. The badge fades in 150ms after it lands.
- Nothing bounces. With `prefers-reduced-motion`, show the final number at once and skip the fades.

## Screens

### 1. Start
- "Pinch" (hero) and the tagline "Salt smarter for greener communities."
- One `.surface` "How it works": a drawn picture of the reference square on salted pavement with chrome corner handles, then three numbered steps (the numbers carry the order).
- Bottom: the scope note, **Check my salt**, and the link **Try it with a sample photo** (opens `/result?demo=too_much`, labelled as a sample).

### 2. Photo
- Light, before the photo: "Take a photo", one instruction, **Take photo** and **Choose a photo instead**.
- Dark, after the photo: "Move each circle onto a corner of the square." plus "Drag it, or tap a circle and then tap the corner."
- Chrome handles (44px, white to `#C9D3DC`, creek centre dot). A picked handle gets a light blue ring. A 2x loupe appears above the thumb while dragging.
- The square's outline is light blue (`#9CC7E4`) 2px over a dark 5px under-stroke, so it shows on salt and on pavement.
- Bottom: **Check this photo**. Secondary: Retake.
- The four points go to the estimator in photo pixels, in order: top left, top right, bottom right, bottom left.

### 3. Result
- Step header, then the figure with "g per m²", then (real photos) "Likely between X and Y g per m²", or "Sample result, not from your photo." in demo mode.
- The verdict badge.
- One `.surface`: the rate bar (mono "g per m² / 58 is the storm rate", zones, ink marker, 58 and 90 marks; a `role="meter"` for screen readers), a divider, the one-line advice, and any measuring notes.
- Advice wording: "That is more than the 58 g a moderate storm needs. Next time, use about 22% less." Don't repeat the big number.
- Source line, then **See where it goes** and the link Check again.
- Photo not usable: an `Alert` with the reason and **Retake photo**. No salt found: the neutral badge, one line, **Retake photo**.

### 4. Map, before location
- Step header, "Where does it wash to?", and "We use your location once to find the nearest storm drain and your creek's watershed. We don't store it."
- **Use my location** asks for permission only when tapped. Secondary: **Use a sample spot in Oakville**. If location is refused, say why in bold and offer Try again.

### 5. Map
- Leaflet with OpenStreetMap tiles. The credit sits top right so the sheet never covers it.
- The user as an ink dot with a white ring, the nearest drain as a creek square, and a dashed creek line between them.
- A glass Back button top left, and a glass bottom sheet with a grabber, the step header, "This spot is in the Sixteen Mile Creek watershed.", the drain distance large in creek with a creek square key, the chloride note (Sixteen Mile and Fourteen Mile only) with its source, "Data: Town of Oakville, Conservation Halton. All sources", and **Done**.
- Wording: "is in the ... watershed". Never "drains to" or "flows into". Never say a creek "is over" the guideline.

### 6. Sources
- "Sources", one line, then one `.surface` list with dividers: each fact, then its source link. No numbering.
- Use only the checked facts in `docs/idea.md`, with their exact wording.

## Writing

- Plain and specific. Short sentences. No em dashes. No hype words.
- Numbers first: "74 g per m²", not "your salt level".
- Never blame the user. "Next time, use about 22% less", not "you over-salted".
- Never say the photo never leaves the phone. Say "We measure on your phone and store nothing."
- Say "plants" or "vegetation", not "trees", about salt damage.
- "We couldn't find an app that does this" is for the pitch only, never on screen.
- Real Oakville content only. No lorem ipsum.

## Not allowed

- Glass on content cards, or glass on glass.
- Purple gradients, neon, gradient text.
- Inter, or any family other than Atkinson Hyperlegible and its Mono cut.
- Green as a "good" colour.
- Cards inside cards, icon tiles above headings, eyebrow labels above headings.
- Decoration that hides content: the grid and glows stay faint behind everything.
