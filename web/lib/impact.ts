// What a reading adds up to, in grams on the sheet, litres of water and dollars.
// Pure arithmetic from sourced numbers. Every source is listed on the Sources screen.

/** Share of sodium chloride that is chloride, by weight (35.45 / 58.44). */
export const CHLORIDE_SHARE = 0.607;
/** Canadian long-term guideline for chloride in fresh water, mg per litre (CCME, 2011). */
export const CHLORIDE_GUIDELINE_MG_PER_L = 120;
/** Litres of fresh water that 1 g of rock salt brings to that guideline: about 5. */
export const LITRES_PER_GRAM = (CHLORIDE_SHARE * 1000) / CHLORIDE_GUIDELINE_MG_PER_L;

/** Applications in a winter, as assumed in the LSRCA bulletin's worked example (Table 2). */
export const SEASON_APPLICATIONS = 70;
/** Price of salt per tonne: roughly $100, and as much as $400 (Landscape Ontario, February 2026). */
export const PRICE_LOW_PER_TONNE = 100;
export const PRICE_HIGH_PER_TONNE = 400;
/** Example lot for the season figures: one hectare. */
export const EXAMPLE_LOT_M2 = 10_000;

export type Impact = {
  /** Grams the storm rate would put on the reference sheet. */
  stormGramsOnSheet: number;
  /** Grams per square metre above the storm rate. 0 at or under it. */
  overGramsPerM2: number;
  /** Grams above the storm rate on the reference sheet. */
  overGramsOnSheet: number;
  /** Litres of fresh water those extra grams bring to the chloride guideline, if it is all rock salt. */
  litresOnSheet: number;
  /** Extra tonnes over a winter on the example lot, compared with the storm rate. */
  seasonExtraTonnes: number;
  seasonCostLow: number;
  seasonCostHigh: number;
};

export function impactFor(gramsPerM2: number, sheetM2: number, stormRate: number): Impact {
  const over = Math.max(0, gramsPerM2 - stormRate);
  const overOnSheet = over * sheetM2;
  const seasonExtraTonnes = (over * EXAMPLE_LOT_M2 * SEASON_APPLICATIONS) / 1_000_000;
  return {
    stormGramsOnSheet: stormRate * sheetM2,
    overGramsPerM2: over,
    overGramsOnSheet: overOnSheet,
    litresOnSheet: overOnSheet * LITRES_PER_GRAM,
    seasonExtraTonnes,
    seasonCostLow: seasonExtraTonnes * PRICE_LOW_PER_TONNE,
    seasonCostHigh: seasonExtraTonnes * PRICE_HIGH_PER_TONNE,
  };
}

/** How much salt the storm rate allows for an area, in grams. */
export function stormAmountGrams(areaM2: number, stormRate: number): number {
  return Math.max(0, areaM2) * stormRate;
}

/** 1,234.5 -> "1,235". Whole numbers with thousands separators. */
export function whole(n: number): string {
  return Math.round(n).toLocaleString("en-CA");
}

/** Rounded to two significant figures, for dollar amounts that are only estimates: 3,046 -> "3,000". */
export function roughly(n: number): string {
  return n > 0 ? Number(n.toPrecision(2)).toLocaleString("en-CA") : "0";
}

/** One decimal under 10, whole numbers above: 7.7, 31. */
export function short(n: number): string {
  return n < 10 ? (Math.round(n * 10) / 10).toLocaleString("en-CA") : whole(n);
}
