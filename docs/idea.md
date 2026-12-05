# Pinch

Salt smarter for greener communities.

## Theme (exact wording)

"City Sustainability: Build something that creates a greener future for our communities."

## One-sentence pitch

Pinch is a phone tool that tells the person salting a walkway, from one photo, whether they put down too much salt, and shows the storm drain and creek that salt will wash into.

## User and buyer

- **User:** the person holding the salt scoop: a school custodian, a store manager, a small snow contractor.
- **Buyer:** the property manager or contractor who pays for the salt.
- **Not a user:** pedestrians.
- **Who pays, and why:** they save on salt. We do not pitch the photo as a legal record. At least four apps already sell that, and a saved "too little" result would be evidence against our user.

## Scope (say this in the pitch)

Bare, dry, dark pavement only: salting ahead of a storm. Not snow, wet ground or light concrete.

## Core flow

1. The user opens the site on their phone and taps **Check my salt**.
2. They take one photo of the salted pavement with the reference square in the frame.
3. They tap the four corners of the reference square.
4. In the browser, the app flattens the square to a top-down view, measures the share of the area covered by white salt, and converts it to grams per square metre using our calibration.
5. The app sends a small copy of the photo (location data removed) plus the number to `/api/check`. Claude confirms the photo is usable and writes a one-line verdict in plain words. Claude never estimates grams.
6. The result screen shows grams per m², the verdict and where that sits against the benchmark.
7. The map shows the user's location, the nearest Town catch basin and the nearest named creek, from `/api/nearby`.

## Decisions

| Decision | Choice |
| --- | --- |
| Name | Pinch |
| Salt rate source | Ontario, LSRCA parking-lot study only. We never show the Minnesota numbers. |
| Verdict thresholds | Up to 58 g/m²: about right. Over 58 to 90: too much. Over 90: far too much. Thresholds live in code, not in the AI. |
| Estimator | Share of the reference area covered by salt, calibrated against weighed samples. Not grain counting, because grains overlap at high amounts. |
| Where the estimate runs | In the browser. The full photo never leaves the phone. |
| AI provider | Claude API (Moeen's credit). This overrides "Gemini or OpenAI" in CLAUDE.md. |
| Workshop we implement | EMKAL (owning your data): estimation on the device, location data stripped before upload, no accounts, nothing stored. |
| Reference object | Demo: the dark tray itself, with its size measured. Real use: a fixed-size square frame on the pavement. Final size set at the 11:15 kill test. |

## What we're cutting

- Snow, wet pavement and light concrete
- Accounts, history and a photo log (and any "legal protection" framing)
- Anything for pedestrians
- Live chloride numbers per creek, salt prices and savings figures (not verified)
- Geotab data and collision data (none is open to us)
- Grain counting and any grams estimate from the AI

## Screens

1. **Start:** name, tagline, one-line explanation, **Check my salt** button, the scope note.
2. **Photo:** camera or upload, then tap the four corners of the reference square. Retake if the AI says the photo isn't usable.
3. **Result:** grams per m², the verdict badge, a bar showing where the number sits against 58 and 90 g/m², Claude's one-line verdict and the source citation.
4. **Map:** the user's spot, the nearest catch basin and the nearest creek. If the creek is Sixteen Mile or Fourteen Mile, a note that Conservation Halton lists that spot as over the chloride guideline, with the source. Credit to Town of Oakville open data.
5. **Sources:** every fact and link shown in the app.

## API routes

All routes live in `web/app/api/`. The Claude key is only read on the server.

### `POST /api/check`

Checks the photo and writes the verdict text.

Input (JSON):

```json
{
  "image": "data:image/jpeg;base64,...",
  "gramsPerM2": 74.2,
  "coverage": 0.081,
  "verdict": "too_much"
}
```

- `image`: JPEG, longest side 1024px or less, location data removed.
- `verdict`: computed in the browser from the thresholds: `about_right`, `too_much` or `far_too_much`.

Output (JSON):

```json
{
  "usable": true,
  "problem": null,
  "message": "About 74 g per square metre. That is more than the 58 g Ontario's study uses as its benchmark, so you could use about a fifth less next time."
}
```

- If `usable` is false, `problem` says why in plain words (for example "The pavement looks wet" or "The reference square isn't fully in the photo") and `message` is null.

### `GET /api/nearby?lat=43.45&lng=-79.68`

Finds the nearest catch basin and named creek from Town of Oakville open data (`maps.oakville.ca/oakgis/rest/services`, no key, `outSR=4326`).

Output (JSON):

```json
{
  "catchBasin": { "id": "CB-12345", "lat": 43.4501, "lng": -79.6803, "distanceM": 38 },
  "creek": {
    "name": "Sixteen Mile Creek",
    "lat": 43.452,
    "lng": -79.69,
    "distanceM": 410,
    "chlorideNote": "Conservation Halton lists Sixteen Mile Creek at Speers Rd as over the chloride guideline.",
    "source": "https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf"
  }
}
```

- Catch basins: `PGIS_BULK/STM_CatchBasin/FeatureServer/0` (26,083 points). Query a small box around the point, then pick the closest.
- Creeks: `Reach_Break_Streams` under `PGIS_BULK`. The Town publishes no catchment areas, so "your creek" means the nearest named stream. Say "nearest creek", never "drains to".
- `chlorideNote` is null for any creek other than the two Conservation Halton names.

## Checked facts we can show (cite on screen)

- No app or paper found that estimates salt amount from a photo.
- Ontario parking-lot benchmark of 58 g/m², with contractors observed near 90 g/m²: https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf
- Conservation Halton names Sixteen Mile Creek at Speers Rd and Fourteen Mile Creek at Lakeshore Rd as over the chloride guideline: https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf
- Town of Oakville catch basins (26,083) and streams: https://maps.oakville.ca/oakgis/rest/services

Do not state as fact: chloride mg/L per creek, how salt contracts are billed, any price or savings figure.

## Who owns what

| Person | Role | Owns |
| --- | --- | --- |
| Bilal | Integrator: GitHub and backend setup | The repo, `main`, PR reviews and merges, the stack, Vercel, env vars, the Claude connection, this file. Audits all code before merge. Calls the 1:30 checkpoint. |
| Moeen | Builder | The estimator and calibration (`web/lib/`), API routes (`web/app/api/`), Claude prompts, map data queries |
| Nathan | UI and design | `DESIGN.md`, every screen (`web/app/` pages), components (`web/components/`). Approves anything visual. Runs the 3:15 design check. |
| To be decided | Pitch | The pitch script, slides, the custodian's name and quote, the Devpost write-up |

Shared files (`package.json`, `next.config.*`, `web/app/globals.css`, `.env.example`, this file) change only through Bilal.

## Stack

- Next.js (App Router, TypeScript, Tailwind) in `web/`, shadcn/ui components
- Leaflet (react-leaflet) with OpenStreetMap tiles
- Claude API through `web/app/api/check`. Key: `ANTHROPIC_API_KEY` in `web/.env.local` and in Vercel, never committed.
- Vercel, deploying from `main`, Root Directory `web`

## Checkpoints

| Time | What must be true |
| --- | --- |
| **11:15** | **Kill test.** Photograph three weighed amounts of salt on the dark tray. If the estimates don't clearly separate them, switch to the fallback below. |
| **1:30** | The core flow works on the live Vercel site, on a phone: photo, grams per m², verdict, map with real Town data. If not, cut scope now. |
| **3:15** | Feature freeze. Demo path locked, backup video recorded. Only bug fixes after this. |
| **5:15** | Submitted (deadline 5:30). Pitch rehearsed twice. |

## Demo

Weigh salt on a kitchen scale. A judge sprinkles it on the dark tray and takes a photo. We compare the app's estimate with the scale.

Still needed: road salt, a dark tray, a kitchen scale, and a real custodian's name and quote on how they decide how much salt to use.

## Fallback if the kill test fails

**Trees that talk back:** a voice chat with a real Town tree from the open inventory. Layer: `https://maps.oakville.ca/oakgis/rest/services/PGIS_BULK/Parks_Tree_Forestry/FeatureServer/0` (219,866 trees, 17,062 on the water list, queried today).
