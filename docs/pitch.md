# Pinch: pitch plan

Project Fair, after 5:30. 3.5 minutes to present, 1.5 minutes of questions. Judges only score what we show them.

Square brackets are blanks to fill in. Never invent a quote or a number to fill one.

## Timeline

| By | What | Who |
| --- | --- | --- |
| 3:00 | Text a parent for the quote. Run the mini test on five to ten people with the live site on a phone. Film one take of it. | All three |
| 3:15 | Feature freeze. Blanks in the script filled. Slides drafted. | Moeen |
| 3:30 to 4:30 | EMKAL workshop. Write down one thing it taught that matches what we built. | All three |
| 4:45 | First full rehearsal with a timer, at a table, with the salt. | All three |
| 5:00 | Second rehearsal. Fix only what broke. | All three |
| 5:15 | Submitted. Video saved on a laptop and a phone. | Bilal |
| Fair | Set up, test one photo at our spot under the gym lights, then present. | All three |

## Roles at the table

- **Speaker:** says the script. Touches nothing.
- **Demo:** hands the judge the shaker and the phone, points at the result.
- **Monitor and reset:** advances the slides, brushes the sheet clean, has the next cup ready.

## The script (about 3 minutes 20)

**0:00 Opening**

Pinch is a tool that tells the person salting a walkway, from one photo, whether they put down too much. Less salt on the ground means a greener future for our community's creeks and everything growing beside them.

**0:15 The problem**

This jug came from [first name]'s garage. We asked [their parent] how they decide how much to use. They said: "[their words]."

Today we asked [N] people at this hackathon to salt this sheet for a storm. [X] of them used more than a storm needs, about [Y] times too much on average.

Nobody can measure salt by eye. An Ontario study found parking lots get around 90 grams per square metre when 58 is enough for a storm, and the company that makes this salt doesn't publish a spreading rate at all.

It doesn't disappear. This school sits in the Sixteen Mile Creek watershed, where Conservation Halton has recorded chloride above the provincial guideline.

**0:45 Live demo**

This cup holds [N] grams. Go ahead and shake it over the sheet. Now take a photo.

The app finds the sheet and places the corners itself. One tap.

[Reading] grams per square metre: [verdict]. It says about [N] grams on the sheet, and the cup says [N].

Here is every grain it counted, in red, and the AI's note on what it saw.

This card is what the extra adds up to: litres of water brought to the chloride guideline, and what it costs a parking lot over a winter.

And the map: the nearest storm drain is 94 metres from here, in the Sixteen Mile Creek watershed.

**2:15 How it works**

The measuring happens on the phone. We count the salt's share of the surface and convert it to grams with a calibration we made today: four weighed amounts, worst miss 11 percent. That table is in the app.

Claude checks the photo's conditions, wet or dry, light or dark, but never guesses a number. Every figure comes from our own code.

The map uses the Town of Oakville's 26,071 storm drains. From the EMKAL workshop we took [what it taught]: the photo is measured on your phone and we store nothing.

**2:45 Who pays**

Property managers and snow contractors, because salt is a bill they can cut. It has gone from about 100 dollars a tonne to as much as 400. In the study's own example, one large lot saves over 30,000 dollars a winter at the lower price.

[Our price.] The first people we'd ask to try it: [who].

**3:15 Close**

Today it works on dark, dry pavement, with the one salt we calibrated. Next is sidewalks and more salts. Pinch: salt smarter for greener communities.

## Slides (five, on the monitor)

Big type, one idea each. The monitor is a poster. The phone is the demo.

1. **Pinch.** The one-sentence pitch and a QR code to https://htr2026.vercel.app
2. **The problem.** "58 is enough. Lots get 90." The parent's quote. The mini test result.
3. **Try it.** Three steps: shake, photo, result. Judges watch the phone during this slide.
4. **How it works.** One diagram (photo, measure on the phone, Claude checks conditions, Town drain data), and the accuracy table.
5. **Who pays, and what's next.** Salt price, the study's saving, our limits.

## The demo, step by step

**Before the judges arrive**

- Sheet taped flat. Nothing dark touching it.
- Four cups pre-weighed, with the grams written on each. Put one on the scale so its number shows.
- Live site open on the demo phone, on the Start screen. Hotspot ready.
- One test photo at our spot under the gym lights.

**With the judge**

1. Point at the scale: "This cup is [N] grams."
2. Judge shakes it over the sheet. If it lands in a pile, say "spread it out a little", since the app asks for that too.
3. Judge takes the photo and taps Check this photo.
4. Point at: the number, the grams on the sheet against the cup, the red picture.
5. Scroll to the water and cost card, then tap See where it goes.

**Reset:** brush the sheet clean, next cup on the scale. Twenty seconds.

**If something fails**

- Photo won't measure: tap Try it with a sample photo on the Start screen, and say it is a sample.
- No internet: the number still appears, because measuring runs on the phone. Only the AI note and the map need a connection.
- Phone dies: play the 40-second recording.

## Questions to rehearse

| Question | Answer |
| --- | --- |
| Who exactly is this for? | Anyone holding a salt scoop. The people who pay are property managers and contractors with a salt bill. |
| Which part did you build today? | All of it: the measuring code, the calibration from our own weighed photos, the site and the map. The commit history shows it. |
| Why not just use ChatGPT? | A chatbot can't weigh salt from a photo, and it would guess. We measure with our own code and use the AI only to judge whether the photo can be trusted. |
| How did you use AI tools? | We built with Claude Code. In the app, Claude looks at each photo and says if it is wet, too light or blurred. It never produces a number. |
| How accurate is it? | Four weighed amounts, worst miss 11 percent. One salt, one sheet, indoor light. The table is on the Sources screen. |
| Does it work on snow, or on a sidewalk? | Not yet. Dark, dry pavement only, which is when salt goes down ahead of a storm. Light concrete is next: a before and after photo, so the app measures only what changed. |
| What breaks first at scale? | Calibration. Every salt and surface needs its own weighed test. That is why the app has salt profiles and only offers a salt once it has been tested. |
| Who pays? | Property managers and contractors. Salt has gone from about $100 to as much as $400 a tonne. |
| Where does your data come from, and is it private? | Town of Oakville storm drains and Conservation Halton watershed areas, both credited on screen. The photo is measured on the phone. A reduced copy with no location goes to Claude for the check. We store nothing. |
| Isn't salt already tracked? | Fleet tools can track what a plow truck spreads. Nothing measures what is thrown by hand on walkways and small lots. |
| What is in this salt? | Rock salt with additives. The maker's data sheet lists sodium chloride, an organic blend and calcium magnesium acetate, with no percentages. |

## Say it this way

These wordings match what we checked. Stay with them.

- "At least one sample in five years was above the provincial guideline." Not "the creek is over the limit".
- "We couldn't find another app that does this." Not "nobody has built this".
- "Damages vegetation." Not "kills trees".
- "In the study's example." Not "you will save".
- "About 5 litres of water per gram, by our arithmetic from the Canadian guideline."
- "A retailer lists coverage that works out to about 21 grams per square metre." The maker itself gives no rate.
- Do not say how much salt the Town of Oakville uses. We could not confirm a figure.

## Checklist to bring

- Both halves of the black paper, flat and dry, and tape
- The ICESHIELD jug, scale, four cups, shaker, brush, paper towel
- A tray or cloth under the sheet
- Monitor, its cable, a power bar
- Demo phone and charger, a second phone with the recording
- The laptop with the slides and the recording saved offline
