# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **First: a hackathon judge** at the Hack The Ridge Project Fair (Oakville, Dec 5 2026), picking up a phone for the first time, sprinkling weighed salt on a dark tray and taking one photo. They must get through the whole flow in about a minute with no help.
- **Second: the person holding the salt scoop**, a school custodian, store manager or small snow contractor, outdoors in winter, possibly in gloves and glare, deciding how much salt to put down.
- Not a user: pedestrians.

## Product Purpose

Pinch tells the person salting a walkway, from one photo, whether they put down too much salt, and shows the nearest storm drain and which creek's watershed they are standing in. Success: they see a grams-per-m² number, a verdict against the Ontario storm rate (58 g/m²), and one clear piece of advice, then understand where the salt goes.

## Positioning

We searched and could not find an app or paper that estimates salt amount from a photo (pitch only, never on screen). Pinch measures on the phone, against a reference square, and ties the result to real Town of Oakville storm drains and Conservation Halton watersheds.

## Operating Context

- Demo: a dark tray, a kitchen scale and road salt at the fair; judges compare the app's estimate with the scale.
- Real use: bare, dry, dark pavement before a storm. Not snow, wet ground or light concrete.
- Buyer: the property manager or contractor who pays for the salt; they save on salt.

## Capabilities and Constraints

- Mobile web app (Next.js on Vercel), opened in a phone browser.
- Measurement runs in the browser; a reduced copy (location data removed) goes to Claude only to check the photo is usable and write a one-line verdict. Nothing is stored.
- Verdicts: no salt found, within the storm rate (up to 58), too much (over 58 to 90), far too much (over 90). Thresholds live in code.
- Map data is bundled: Town of Oakville catch basins and Conservation Halton watershed areas.
- A sample photo and a sample spot exist so the demo works without a camera or location.

## Brand Commitments

- Name: Pinch. Tagline: "Salt smarter for greener communities."
- Theme: City Sustainability, "a greener future for our communities".
- Must feel **credible** (fit for a Town or a contractor), not techy, sciencey or toy-like, and never like a generic AI app template.
- Plain, specific copy. No em dashes, no hype words. Never blame the user.

## Evidence on Hand

- LSRCA, Friction and Parking Lots (2020): 58 g/m² for a moderate event; real lots near 90 g/m²; the 15 hectare worked saving example.
- Conservation Halton, Watershed-Based Resource Management Strategy (draft), page 35, chloride wording.
- Town of Oakville catch basins (26,071 in service) and watershed areas.
- No testimonials, customers or custodian quote yet. Do not invent them.

## Product Principles

1. One job per screen, with the least text that still explains it.
2. The result reveal is the moment that has to land: number, verdict, advice.
3. Honest numbers: show ranges and close calls, label samples as samples.
4. Every fact on screen has a source the user can open.
5. Work for a first-time judge with no help, then for a custodian outdoors.

## Accessibility & Inclusion

WCAG 2.2 AA: 4.5:1 text contrast, 44px targets, a non-drag way to place corners, reduced motion and reduced transparency respected, screen reader labels for the result.
