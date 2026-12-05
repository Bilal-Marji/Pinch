# Pinch

**Salt smarter for greener communities.**

Pinch is a phone tool that tells the person salting a walkway, from one photo, whether they put down too much salt, and shows the nearest storm drain and which creek's watershed they are standing in.

**Live:** https://pinchsalt.vercel.app

Built at Hack The Ridge 2026 (Oakville, Ontario) for the theme *"City Sustainability: Build something that creates a greener future for our communities."*

## The problem

Every winter, school custodians, store managers and small snow contractors spread salt by hand and guess how much to use. Most use more than they need.

- An Ontario study suggests **58 g of salt per m²** as a reasonable rate for a moderate winter storm. Real parking-lot rates "tended to be closer to 90 g/m², and are often much higher." ([LSRCA, Friction and Parking Lots, 2020](https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf))
- In the same study's example, a 15 hectare lot salted 70 times a season uses 913 tonnes at 87 g/m² and 609 tonnes at 58 g/m²: $30,400 saved at $100 a tonne. Salt now costs "as much as $400 per tonne." ([Landscape Ontario, 2026](https://landscapeontario.com/industry-calls-for-structural-reforms-to-address-ontarios-road-salt-supply-crisis/))
- The extra salt washes into storm drains and creeks. Conservation Halton reports that at Fourteen Mile Creek at Lakeshore Rd and Sixteen Mile Creek Main Branch at Speers Rd, at least one sample over a recent five-year period exceeded the provincial chloride guideline. ([Conservation Halton](https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf))
- Canada's long-term chloride guideline for freshwater life is 120 mg/L ([CCME](https://ccme.ca/en/chemical/28)). By our own arithmetic, 1 g of rock salt brings about 5 litres of fresh water to that level.

**Who uses it:** the person holding the salt scoop. **Who pays:** the property manager or contractor who buys the salt, because they save on it.

## What it does

1. **Pick your salt** from a dropdown: ICESHIELD (measured in our tray test), sodium chloride, calcium chloride, magnesium chloride, potassium chloride, calcium magnesium acetate, or other.
2. **Take one photo** of the salted pavement with a reference sheet in it (half a sheet of black construction paper). Pinch finds the sheet and places the corners for you; you can adjust them.
3. **Get the reading:** grams of salt per m², a verdict (within the storm rate, too much, or far too much), how much less to use next time, the grams on your sheet to check against a kitchen scale, and the next 12 hours of forecast for Oakville.
4. **See where it goes:** the nearest Town storm drain and the creek watershed you're standing in.

There's also a **How much should I use?** page: enter the size of the area, pick your salt, and see the most a moderate storm needs.

## How it works

- **Measurement runs on the phone.** The browser flattens the marked sheet to a straight-on view, so photos taken at an angle work too, then measures the share of the sheet covered by white salt and converts it to grams with that salt's calibration.
- **Thresholds live in code, not in the AI.** Up to 58 g/m² is within the storm rate, over 58 to 90 is too much, over 90 is far too much.
- **Claude checks the photo, not the grams.** A reduced copy of the photo goes to Anthropic's Claude API, which only judges whether the reading can be trusted (wet pavement, snow, a light surface, a blurry photo) and may add one short observation. Every number in the advice is written by our code. If Claude is unavailable, Pinch still gives the reading.
- **Map data is bundled.** 26,071 in-service catch basins from the Town of Oakville and Conservation Halton's watershed areas ship with the app, so the map works even if the Town's server is slow.
- **Weather is live.** The next 12 hours from Open-Meteo, cached for 15 minutes. It's context only: it never changes the 58 and 90 marks.
- **It says when a photo can't be measured.** A heap of salt or a reflection, a sheet that's too small in the frame, grains too small to count, or a photo more than 60° from straight above all ask for a retake instead of showing a wrong number.

## How accurate is it?

We weighed ICESHIELD on a kitchen scale, spread it on the reference sheet, photographed it from above, and predicted each photo from the other three:

| Weighed | Pinch measured | Off by |
| --- | --- | --- |
| 4 g | 4.0 g | 0% |
| 8 g | 8.7 g | +9% |
| 15 g | 13.3 g | -11% |
| 25 g | 26.7 g | +7% |

The calibration is for ICESHIELD, on this paper, in this light. Other salts use a typical value and are labelled as estimates. Photos taken more than 30° from straight above are flagged as less certain.

## Limits

- **Bare, dry, dark pavement only.** Not snow, wet ground, light concrete or most sidewalks: the salt has to stand out against the surface.
- **Rates for other compounds differ.** The 58 and 90 g/m² marks come from a study of rock salt, so for calcium chloride, magnesium chloride, potassium chloride and CMA the verdict is a rough guide.
- **One tray-tested salt so far.** Each new product needs its own short tray test.

## Workshop: EMKAL (owning your software and data)

The EMKAL workshop showed how cloud services bring vendor lock-in, outages and privacy risks, and how open source and open data give that control back. Pinch is built on open tools and open data wherever it can be:

- **Maps:** OpenStreetMap data (ODbL) drawn with Leaflet (BSD-2-Clause), instead of a paid map service.
- **Weather:** Open-Meteo, an open-source forecast service with open data (CC BY 4.0), instead of a paid weather API.
- **Local data:** Town of Oakville open data (26,071 catch basins) and Conservation Halton's public watershed areas, bundled into the app so it doesn't depend on anyone's server on the day.
- **App:** Next.js (MIT), shadcn/ui and three.js (MIT).

What that gives a school or town using Pinch:

- **No subscriptions** for maps, weather or data.
- **Keeps working when services fail:** if the forecast is down, the weather line just hides; the map data is built in; the salt measurement runs on the phone itself.
- **Privacy:** the photo is measured on the phone, location data is stripped before the one reduced copy is checked, and nothing is stored.

The one paid cloud service is Anthropic's Claude API, which checks whether a photo is usable. Pinch still measures and gives a verdict without it.

## Privacy

- We measure your photo on your phone and store nothing.
- A small copy goes to Anthropic's Claude to check the photo is usable. Your phone redraws it first, which removes its location and other hidden details.
- Your location is only read when you tap Use my location, to find the storm drain and watershed. We don't keep it in any database.
- No accounts, no ads, no tracking.

## Tech stack

- Next.js 16 (App Router, TypeScript), Tailwind CSS 4, shadcn/ui on Base UI
- Leaflet with OpenStreetMap tiles, three.js for the background
- Anthropic Claude API (`@anthropic-ai/sdk`) for the photo check
- Open-Meteo for the forecast
- Deployed on Vercel

## Run it yourself

You need Node.js 22.6 or later (the tests use Node's built-in TypeScript support).

```bash
cd web
npm install
cp .env.example .env.local   # add your ANTHROPIC_API_KEY (optional: without it, the photo check is skipped)
npm run dev                  # http://localhost:3000
```

Other commands, from `web/`:

```bash
npm run build                # production build
npm run lint                 # ESLint
node --experimental-strip-types --test lib/__tests__/*.test.mjs   # engine, angle, scanner and weather tests
```

Optional settings in `web/.env.local`:

- `ANTHROPIC_API_KEY`: enables the Claude photo check.
- `PINCH_MODEL`: the Claude model for the photo check (default `claude-opus-5-5`).

To refresh the bundled map data from the Town of Oakville's map server: `cd web/lib/data && python3 build_data.py`.

On Vercel, set the Root Directory to `web` and add `ANTHROPIC_API_KEY` as an environment variable.

## Project layout

```text
web/
  app/                 screens: Start, Photo, Result, Map, Sources, Plan
  app/api/check/       POST: Claude photo check, writes the advice sentence
  app/api/nearby/      GET: nearest catch basin and creek watershed (bundled data)
  app/api/weather/     GET: next 12 hours of forecast (Open-Meteo, cached)
  components/          screens and UI pieces
  lib/salt.ts          the measurement: flattening, salt detection, calibration
  lib/analyze-photo.ts the in-browser photo analysis
  lib/calibration.ts   salt profiles and the tray test calibration
  lib/data/            bundled catch basins and watersheds, and the script that builds them
docs/idea.md           the plan, API contract and checked facts
DESIGN.md              the design system
```

## What's next

- **Phone depth sensing instead of the paper sheet.** AR on phones (ARKit with LiDAR, ARCore) gives real-world scale and the ground plane, so no reference sheet would be needed. It needs a native app on iPhone.
- **Grain size times density.** With real scale, measure each grain in millimetres and convert to grams with each compound's density, instead of a borrowed calibration.
- **Light surfaces and sidewalks:** a small dark sample mat, then telling grains apart by shape.
- **More tray-tested salts.**

## Sources

Every fact shown in the app is listed with its link on the [Sources screen](https://pinchsalt.vercel.app/sources). Map data: Town of Oakville open data and Conservation Halton. Map tiles: © OpenStreetMap contributors. Weather data by Open-Meteo.com (CC BY 4.0).

## Team

- **Bilal Marji** ([@Bilal-Marji](https://github.com/Bilal-Marji)): integrator, backend, GitHub and deployment, live weather
- **Moeen Shahid** ([@moeen-shahid](https://github.com/moeen-shahid)): measurement engine, calibration, Claude photo check, pitch
- **Nathan Jia** ([@Na-bonaparte](https://github.com/Na-bonaparte)): UI and design system
