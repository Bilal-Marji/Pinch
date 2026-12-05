import type { Metadata } from "next";
import { AccuracyCard } from "@/components/accuracy-card";
import { PrivacyCard } from "@/components/privacy-card";
import { Screen, TYPE } from "@/components/screen";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sources · Pinch" };

// Only facts from "Checked facts" in docs/idea.md, in their checked wording, plus the two
// about the salt used in our demo (read from the maker's data sheet and a retailer's listing).
const SOURCES: { fact: string; source: string; href: string }[] = [
  {
    fact: "58 g/m² is the rate suggested for a moderate winter event. Real parking-lot rates were closer to 90 g/m², and often much higher. Pinch uses 58 as a ceiling, not a target.",
    source: "LSRCA, Friction and Parking Lots, Technical Bulletin Vol. 3 (2020)",
    href: "https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf",
  },
  {
    fact: "The study's example: a 15 hectare lot over 70 applications uses 913 tonnes of salt a season at 87 g/m² and 609 tonnes at 58 g/m², saving $30,400 at $100 a tonne.",
    source: "LSRCA, Friction and Parking Lots, Table 2",
    href: "https://lsrca.on.ca/wp-content/uploads/2023/07/Friction-and-Parking-Lots.pdf",
  },
  {
    fact: "At Fourteen Mile Creek at Lakeshore Rd and Sixteen Mile Creek Main Branch at Speers Rd, at least one sample in a recent five-year period exceeded the provincial chloride guideline.",
    source: "Conservation Halton, Watershed-Based Resource Management Strategy (draft), page 35",
    href: "https://www.conservationhalton.ca/wp-content/uploads/2024/07/Watershed-Based-Resource-Management-Strategy-Web.pdf",
  },
  {
    fact: "The Canadian guideline for chloride to protect freshwater life is 120 mg/L over the long term. Salt is 60.7% chloride by weight, so by our own arithmetic 1 g of salt brings about 5 litres of fresh water to that level.",
    source: "Canadian Council of Ministers of the Environment, chloride guideline (2011)",
    href: "https://ccme.ca/en/chemical/28",
  },
  {
    fact: "ICESHIELD Premium ice melter, the salt in our demo, is sodium chloride (rock salt) with calcium magnesium acetate and an organic blend added. The maker does not publish the amounts of each.",
    source: "Tillsonbrands, ICE SHIELD safety data sheet (2017)",
    href: "https://tillsonbrands.com/wp-content/uploads/2018/08/IceShield_SDS_2017_FINAL.pdf",
  },
  {
    fact: "The maker's product page, data sheet and sell sheet give no spreading rate. One retailer lists coverage of 10,000 sq ft per 44 lb bag, which works out to about 21 g/m².",
    source: "SiteOne Canada, Ice Shield Premium Ice Melter w/ CMA 20 kg",
    href: "https://www.siteone.ca/en/iceshield-ice-shield-premium-ice-melter-w-cma-20-kg/p/463134",
  },
  {
    fact: "The Town says salt is less effective below -10°C, and that the use of salt has adverse environmental impacts.",
    source: "Town of Oakville, Snow clearing",
    href: "https://www.oakville.ca/transportation-roads/roads-sidewalks/snow-clearing/",
  },
  {
    fact: "The Town's advice to residents: after a snowfall, salt should only be used once snow has been removed, and only on areas needed to ensure safety.",
    source: "Town of Oakville, Snow clearing",
    href: "https://www.oakville.ca/transportation-roads/roads-sidewalks/snow-clearing/",
  },
  {
    fact: "Heavy use of road salt can damage vegetation.",
    source: "Environment and Climate Change Canada, Road salts FAQ",
    href: "https://www.canada.ca/en/environment-climate-change/services/pollutants/road-salts/frequently-asked-questions.html",
  },
  {
    fact: "Salt has gone from roughly $100 a tonne to as much as $400 a tonne (February 2026).",
    source: "Landscape Ontario",
    href: "https://landscapeontario.com/industry-calls-for-structural-reforms-to-address-ontarios-road-salt-supply-crisis/",
  },
  {
    fact: "Storm drains: the Town's 26,071 catch basins in service. Watersheds: Conservation Halton's watershed areas.",
    source: "Town of Oakville map server",
    href: "https://maps.oakville.ca/oakgis/rest/services",
  },
  {
    fact: "The street map on the Map screen.",
    source: "© OpenStreetMap contributors",
    href: "https://www.openstreetmap.org/copyright",
  },
  {
    fact: "The 12-hour forecast on the Result screen.",
    source: "Weather data by Open-Meteo.com (CC BY 4.0)",
    href: "https://open-meteo.com/",
  },
];

// Screen 5: Sources (DESIGN.md, Screens).
export default function SourcesPage() {
  return (
    <Screen back="/">
      <h1 className={TYPE.title}>Sources</h1>
      <p className={cn(TYPE.body, "text-muted-foreground")}>
        Every fact in the app comes from one of these. We measure on your phone
        and store nothing.
      </p>
      <AccuracyCard />
      <PrivacyCard />
      <ul className="surface mb-8 flex flex-col divide-y divide-border px-4">
        {SOURCES.map((s) => (
          <li key={s.fact} className="flex flex-col gap-1 py-3.5">
            <p className="text-base leading-[22px]">{s.fact}</p>
            <a href={s.href} target="_blank" rel="noreferrer" className={cn(TYPE.caption, "text-link underline underline-offset-2")}>
              {s.source}
            </a>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
