# Pinch

Salt smarter for greener communities.

## Theme (exact wording)

"City Sustainability: Build something that creates a greener future for our communities."

## One-sentence pitch

Pinch is a phone tool that tells the person salting a walkway, from one photo, whether they put down too much salt, and shows the nearest storm drain and which creek's watershed they are standing in.

## User and buyer

- **User:** the person holding the salt scoop: a school custodian, a store manager, a small snow contractor.
- **Buyer:** the property manager or contractor who pays for the salt.
- **Not a user:** pedestrians.
- **Who pays, and why:** they save on salt. The Ontario study we cite works one example: a 15 hectare parking lot going from 87 to 58 g/m² uses 304 fewer tonnes a season and saves $30,400 at $100 a tonne. We do not pitch the photo as a legal record. At least four apps already sell that, and a saved "too little" result would be evidence against our user.

## Scope (say this in the pitch)

Bare, dry, dark pavement only: salting ahead of a storm. Not snow, wet ground or light concrete.

The 58 g/m² mark is the rate the Ontario study suggests for a moderate winter event, with snow already on the ground. We use it as a ceiling: on bare pavement, anything above the full storm rate is too much. We do not call any amount "the right amount".

## Core flow

1. The user opens the site on their phone and taps **Check my salt**.
2. They take one photo of the salted pavement with the reference square in the frame.
3. They drag four handles onto the corners of the reference square.
4. In the browser, the app flattens the square to a top-down view, measures the share of the area covered by white salt, and converts it to grams per square metre using our calibration. If it finds almost no salt, the result is "No salt found" and the flow stops here. If the photo can't be measured (crossed corners, the square too small in the photo, grains too small to count, or a large bright patch such as a heap of salt or a reflection), the user gets the reason and a Retake button instead of a number.
5. The app sends a reduced copy of the photo (location data removed) plus the numbers to `/api/check`. Claude only judges whether the photo can be trusted (wet, snow, light surface, blurry, not pavement) and may add one short observation, such as salt piled in one spot. The verdict sentence and every number in it are written by the route, never by Claude. If Claude is slow or unavailable, the plain verdict sentence is shown.
6. The result screen shows grams per m², the verdict and where that sits against the 58 and 90 g/m² marks.
7. The map shows the user's location, the nearest Town catch basin and the creek watershed the spot is in, from `/api/nearby`.

## Decisions

| Decision | Choice |
| --- | --- |
| Name | Pinch |
| Salt rate source | Ontario, LSRCA parking-lot bulletin only. We never show the Minnesota numbers. |
| Verdict thresholds | Under the minimum coverage: no salt found. Up to 58 g/m²: within the storm rate. Over 58 to 90: too much. Over 90: far too much. Thresholds live in code, not in the AI. The minimum coverage is set at the 11:15 kill test. |
| Estimator | Share of the reference area covered by salt, calibrated against weighed samples. Not grain counting, because grains overlap at high amounts. The calibration only holds for the kind of salt we calibrated with. |
| Where the estimate runs | The measurement runs in the browser on the full photo. Only a reduced copy (longest side 1024px, location data removed) goes to Claude for the usability check. We store nothing. Do not say the photo never leaves the phone. |
| AI provider | Claude API (Moeen's credit). This overrides "Gemini or OpenAI" in CLAUDE.md. |
| Workshop we implement | EMKAL. The workshop was about cloud vendor lock-in, outages, privacy and subscriptions, and open source and self-hosting as the way to keep control. Our claim: Pinch is built on open source and open data (see "EMKAL workshop" below). We stay on Claude's API; it's the one paid cloud service and the app still measures without it. No code changes for this, only the README, Devpost and pitch wording. |
| Reference object | Half a sheet of black construction paper, 55.8 by 35.5 cm (`REFERENCE` in `web/lib/calibration.ts`). The app can find the dark sheet and place the corners for the user (`suggestCorners`, #15); the user adjusts them. |
| Salt types | Each salt has its own calibration profile (`SALTS` in `web/lib/calibration.ts`). Default: ICESHIELD Premium ice melter, the demo salt. Only offer a salt once its `calibrated` is true. |
| Live weather | Owned and written by Bilal (see "Live weather" below). Forecast shown as context only; no change to the 58 and 90 marks without a sourced number. |

## What we're cutting

- Snow, wet pavement and light concrete
- Sidewalks and other light or coloured surfaces. Not built today: in the pitch as "what's next" (a small dark sample mat, then telling grains apart by shape) and as the honest limitation
- Accounts, history and a photo log (and any "legal protection" framing)
- Anything for pedestrians
- Live chloride numbers per creek, salt prices, and any savings figure other than the study's worked example
- Geotab data and collision data (none is open to us)
- Grain counting, and any grams estimate or arithmetic from the AI
- Live queries to the Town's map server while the app runs (the data is bundled)

## Screens

These are the screens as they will be once #12 (the "salt glass" design, DESIGN.md v4) and #18 (corner placement and the counted-salt picture) are merged. Every screen has a "Step N of 3" top bar and an Automatic / Light / Dark switch at the top right.

1. **Start:** "Pinch.", tagline, a picture of the reference square, three numbered steps, the scope note (bare, dry, dark pavement), **Check my salt**, and **Try it with a sample photo** (`/result?demo=too_much`, labelled "Sample result, not from your photo") as a reliable demo path.
2. **Photo:** three tips, including "fill most of the screen". **Take photo**, or **Choose a photo instead**. After the photo, the app places the four corners on the dark sheet (`suggestCorners`) and the user only adjusts them: drag a handle, or tap a handle then tap the photo. A status chip on the photo says "Salt in the square" or "No salt in the square yet". **Check this photo**, or **Retake**.
3. **Result:** shimmer while measuring, then grams per m², the verdict badge, a bar marked "Storm rate 58" and "Typical lot 90", the advice sentence plus Claude's observation, the measuring notes, "Likely between X and Y" when the range is wide, and the source. "What we counted": the square seen straight on with every counted grain marked (real photos only). **See where it goes**, or **Check again** (always a fresh photo). States: no photo yet, no salt found, photo not usable (reason plus **Retake photo**), and a fallback if the photo check fails.
4. **Map:** location is asked only after **Use my location**, with a one-line reason first; **Use a sample spot in Oakville** if location is off, labelled "Sample spot". Markers labelled "You" and "Storm drain", a dashed line between them, and a glass sheet with the watershed sentence, the drain distance, the chloride note for Sixteen Mile Creek or Fourteen Mile Creek, and credits. Empty states for no drain within 300 m and outside the mapped area.
5. **Sources:** every fact and link shown in the app, as one list.
6. **404:** branded page with a way back to Start.

### Nathan's next steps (in order)

1. **Merge #18 into `ui-glass`.** It places the corners on the sheet automatically and adds "What we counted". Without it the default corners measure only the middle of the sheet and read about 35% high. Choose the mark colour: red also means "far too much" on the badge.
2. **Show the salt on the Result screen:** "Salt: ICESHIELD Premium ice melter" from `result.salt.name`. The calibration is for that product only, so the user should see which one was assumed.
3. **Salt picker on the Photo screen: only once a second salt is calibrated.** List only `SALTS` entries with `calibrated: true`, pass the chosen id as `saltId` to `analyzePhoto`. With one calibrated salt, show the name on Result instead of a one-item menu.
4. **Weather line on Result:** Bilal is writing `/api/weather` (see "Live weather"). Leave a spot for one line under the advice; it shows nothing if the call fails.
5. Then tell Bilal #12 is ready to merge. He merges with a merge commit so Vercel deploys it.

## API routes

All routes live in `web/app/api/`. The Claude key is only read on the server.

### `POST /api/check`

Checks the photo and writes the verdict text. Not called when the browser's result is `no_salt`.

Input (JSON):

```json
{
  "image": "data:image/jpeg;base64,...",
  "gramsPerM2": 74.2,
  "coverage": 0.081,
  "verdict": "too_much",
  "reductionPct": 22
}
```

- `image`: JPEG, longest side 1024px or less, location data removed.
- `verdict`: computed in the browser from the thresholds: `no_salt`, `within_rate`, `too_much` or `far_too_much`.
- `reductionPct`: computed in the browser, the share of the salt above the 58 g/m² mark, rounded: `(gramsPerM2 - 58) / gramsPerM2 * 100`. It is 0 at or under 58. The route puts it into the sentence; Claude never sees or writes numbers.

Output (JSON):

```json
{
  "usable": true,
  "problem": null,
  "message": "About 74 g per square metre. That is over the 58 g the Ontario study suggests for a moderate storm, so you could use about 22% less next time."
}
```

- `message` is the route's verdict sentence, followed by Claude's optional observation (at most one short sentence; any reply containing a digit is dropped).
- If `usable` is false, `problem` says why in plain words (for example "The pavement looks wet") and `message` is null.
- No key, a timeout (12 s, no retry) or any API error: the route still answers 200 with the plain sentence.

### `GET /api/nearby?lat=43.45&lng=-79.68`

Finds the nearest catch basin and the creek watershed the point is in. The data is downloaded once and bundled in `web/lib/data/`, so the route makes no outside calls and still works if the Town's server is slow on demo day.

Output (JSON):

```json
{
  "catchBasin": { "lat": 43.4501, "lng": -79.6803, "distanceM": 38 },
  "creek": {
    "name": "Sixteen Mile Creek",
    "chlorideNote": "Conservation Halton lists Sixteen Mile Creek Main Branch at Speers Rd among sites where at least one sample in a recent five-year period exceeded the provincial chloride guideline.",
    "source": "https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf"
  }
}
```

- Catch basins: `PGIS_BULK/STM_CatchBasin/FeatureServer/0` on `maps.oakville.ca/oakgis/rest/services` (26,083 points, 26,071 in service; we keep the ones in service). `catchBasin` is null when none is within 300 m.
- Creeks: the 25 named watershed areas at `Hosted/CH_Watersheds/FeatureServer/0` on the same server (name field `watershed_`). `creek` is the area the point falls inside, and is null outside the mapped area. The shoreline strip that belongs to no creek returns the name "Lake Ontario shoreline". A watershed has no single point, so there is no creek lat, lng or distance.
- Do not use `Reach_Break_Streams` for names. Its `STREAM_NAME` field is empty in all 874 rows.
- Wording: "this spot is in the Sixteen Mile Creek watershed". The answer comes from the watershed boundary, not from tracing the pipes, so never say which pipe or outlet the salt takes.
- `chlorideNote` is null for any watershed other than Sixteen Mile Creek and Fourteen Mile Creek. Use the exact wording from the checked facts below.
- The watershed areas are public on the Town's map server, but we have not confirmed they are in its open data catalogue. Credit both the Town of Oakville and Conservation Halton on screen.

## Checked facts we can show (cite on screen)

- 58 g/m² (13 lb per 1,000 sq ft) "has been suggested as being a reasonable rate to use for 'moderate' winter events", and typical real-world parking-lot rates "tended to be closer to 90 g/m², and are often much higher": LSRCA, Friction and Parking Lots, Technical Bulletin Volume 3, September 2020, https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf
- Same bulletin, Table 2: a 15 hectare lot over 70 applications uses 913 tonnes of salt a season at 87 g/m² and 609 tonnes at 58 g/m², a saving of $30,400 at $100 a tonne. Always show it as the study's example, with the lot size.
- Conservation Halton, Watershed-Based Resource Management Strategy, page 35: "At least one sample taken from most monitoring sites over a recent five-year period exceeds the provincial guideline (e.g., Fourteen Mile Creek at Lakeshore Rd, Oakville; Sixteen Mile Creek Main Branch at Speers Rd; and Sheldon Creek at Shell Park, Oakville)." https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf
  - Say "at least one sample in five years exceeded the provincial guideline". Never say the creek "is over" the guideline. The document gives no number and every page is marked as a draft.
- Canadian guideline for chloride to protect freshwater life (CCME, 2011): 120 mg/L long-term, 640 mg/L short-term. https://ccme.ca/en/chemical/28
  - Our own arithmetic from that: salt is 60.7% chloride by weight, so 1 g of salt brings about 5 litres of fresh water to the long-term guideline. Label it as our calculation from the federal guideline. Do not attach it to the Conservation Halton sentence, which uses a provincial guideline.
- Town of Oakville: "Salt is less effective at temperatures below -10C." and "The use of salt has adverse environmental impacts." https://www.oakville.ca/transportation-roads/roads-sidewalks/snow-clearing/
- Environment and Climate Change Canada: "the heavy use of road salts can lead to damage to vegetation". https://www.canada.ca/en/environment-climate-change/services/pollutants/road-salts/frequently-asked-questions.html
  - No source we opened names trees, so say "vegetation" or "plants", not "trees".
- Landscape Ontario, February 2026: "The cost of salt has escalated from roughly $100 per tonne to as much as $400 per tonne". https://landscapeontario.com/industry-calls-for-structural-reforms-to-address-ontarios-road-salt-supply-crisis/
- Town of Oakville catch basins (26,071 in service) and Conservation Halton watershed areas: https://maps.oakville.ca/oakgis/rest/services
- Iroquois Ridge High School is inside the Sixteen Mile Creek watershed area (checked against the bundled data).

Pitch only, never on screen: we searched and could not find an app or paper that estimates salt amount from a photo. Say "we couldn't find one", not "none exists".

Do not state as fact: chloride mg/L per creek, how salt contracts are billed, how much salt the Town of Oakville uses, any price or savings figure other than the ones sourced above.

## Live weather (Bilal)

Bilal writes this feature. Moeen and Nathan don't create or edit its files; Nathan only adds its line to the Result screen.

- **Why:** the 58 g/m² mark is for a moderate storm. Whether ice, snow or freezing rain is actually coming decides whether salting is needed at all, which is often the biggest saving.
- **What it does:** `GET /api/weather?lat=..&lng=..` returns the next 12 hours for the user's spot from a free forecast service with no key (Open-Meteo or Environment Canada open data): lowest temperature, snow, rain, and whether freezing rain is expected, plus a short plain sentence and the source.
- **On screen:** one line on the Result screen, for example "Freezing rain expected tonight in Oakville" or "No snow or ice in the next 12 hours, so this salt may not be needed yet." Credit the forecast source on screen and on Sources.
- **Rules:** context only. It never changes the 58 and 90 marks or suggests a different rate unless that number comes from a source we have checked and added below. If the forecast call fails, the Result screen shows no weather line; nothing else breaks.
- **Built:** `web/app/api/weather/route.ts` calls `getWeather` in `web/lib/weather.ts` (Open-Meteo, 12 hours, cached 15 minutes per spot with `use cache` and `cacheLife`, 5 s timeout). `web/lib/weather-summary.ts` writes the sentence and is tested in `web/lib/__tests__/weather.test.mjs`. `web/components/weather-line.tsx` shows it in the Result panel under the advice, for Oakville (the Result screen has no location yet), and shows nothing if the call fails.
- **Response** (`WeatherResponse` in `web/lib/types.ts`):

```json
{
  "hours": 12,
  "minTempC": 4.2,
  "maxTempC": 6.7,
  "snowCm": 0,
  "rainMm": 0,
  "freezingRain": false,
  "summary": "No snow, rain or freezing is forecast, so this salt may not be needed yet.",
  "coldNote": null,
  "source": { "name": "Open-Meteo", "href": "https://open-meteo.com/" }
}
```

- `summary`, in priority order: freezing rain; snow (cm); rain then freezing; rain above freezing (salt may wash away); dry and freezing (salt only helps on existing ice); dry and above freezing (salt may not be needed yet). `coldNote` is set below -10°C, using the Town of Oakville's checked fact. 400 for missing or invalid `lat`/`lng`, 502 if the forecast fails.
- Credited on screen ("Forecast: Open-Meteo") and on Sources ("Weather data by Open-Meteo.com (CC BY 4.0)").

## EMKAL workshop (for the README, Devpost and pitch)

Moeen puts this in the README and the Devpost write-up. Paste-ready README section:

```markdown
## Workshop: EMKAL (owning your software and data)

The EMKAL workshop showed how cloud services bring vendor lock-in, outages and
privacy risks, and how open source and open data give that control back. Pinch
is built on open tools and open data wherever it can be:

- **Maps:** OpenStreetMap data (ODbL) drawn with Leaflet (BSD-2-Clause),
  instead of a paid map service.
- **Weather:** Open-Meteo, an open-source forecast service with open data
  (CC BY 4.0), instead of a paid weather API.
- **Local data:** Town of Oakville open data (26,071 catch basins) and
  Conservation Halton's public watershed areas, bundled into the app so it
  doesn't depend on anyone's server on the day.
- **App:** Next.js (MIT), shadcn/ui and three.js (MIT).

What that gives a school or town using Pinch:
- **No subscriptions** for maps, weather or data.
- **Keeps working when services fail:** if the forecast is down, the weather
  line just hides; the map data is built in; the salt measurement runs on the
  phone itself.
- **Privacy:** the photo is measured on the phone, location data is stripped
  before the one reduced copy is checked, and nothing is stored.

The one paid cloud service is Anthropic's Claude API, which checks whether a
photo is usable. Pinch still measures and gives a verdict without it.
```

- **Pitch line:** "For the EMKAL workshop: Pinch runs on open source and open data, OpenStreetMap for maps, Open-Meteo for weather, the Town's open data, so there's no subscription, and it keeps working if a service goes down."
- Licence names above are the ones we checked. Don't name react-leaflet as open source: it doesn't use a standard open-source licence.
- Don't say the location is never saved: `/api/nearby` sends it in the URL, and Vercel's request logs keep URLs for a while. "We don't keep it in any database" is accurate.

## What's next (pitch only, not built)

- **Phone depth sensing instead of the paper square.** A phone's AR (ARKit with LiDAR on iPhone, ARCore on Android) gives real-world scale and the ground plane, so no reference square is needed and angled photos are handled from the camera's own tilt. AR can't see individual grains (the depth map is centimetre-scale), so the photo still does the counting. On the web only Android Chrome supports this (WebXR); on iPhone it needs a native app.
- **Grain size times density.** With real scale, measure each grain in millimetres and convert to grams with the chosen compound's density, so each compound gets a physics-based estimate, not a borrowed calibration. A tray test is still needed once to tune the grain shape.
- **Light surfaces and sidewalks:** a small dark sample mat, then telling grains apart by shape.

## Who owns what

| Person | Role | Owns |
| --- | --- | --- |
| Bilal | Integrator: GitHub and backend setup | The repo, `main`, PR reviews and merges, the stack, Vercel, env vars, the Claude connection, this file. The live weather feature: `web/app/api/weather/`, `web/lib/weather.ts` and the `Weather` types in `web/lib/types.ts`. Audits all code before merge. Calls the 1:30 checkpoint. |
| Moeen | Builder and pitch | The estimator, salt profiles and calibration (`web/lib/`), bundled map data (`web/lib/data/`), API routes (`web/app/api/`) except `/api/weather`, Claude prompts. Also the pitch script, slides and the Devpost write-up, starting at 2:00. |
| Nathan | UI and design | `DESIGN.md`, every screen (`web/app/` pages), components (`web/components/`). Approves anything visual. Runs the 3:15 design check. |
| All three | Errands | Road salt, a dark tray, a kitchen scale, and the custodian's name and quote. |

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

Kill test notes: a kitchen scale reads to 1 g, and 58 g/m² on a 30 by 40 cm tray is only 7 g. Use about 5 g, 10 g and 20 g so each photo lands in a different verdict band. Calibrate with the same salt we will demo with.

## Demo

Weigh salt on a kitchen scale. A judge sprinkles it on the dark tray and takes a photo. We compare the app's estimate with the scale.

Still needed: road salt, a dark tray, a kitchen scale, and a real custodian's name and quote on how they decide how much salt to use.

## Fallback if the kill test fails

**Trees that talk back:** a voice chat with a real Town tree from the open inventory. Layer: `https://maps.oakville.ca/oakgis/rest/services/PGIS_BULK/Parks_Tree_Forestry/FeatureServer/0` (219,866 trees, 17,062 on the water list, queried today).
