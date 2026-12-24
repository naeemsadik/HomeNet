import { calculateDhakaValuation, NoLandPricesError } from "../services/valuationService";
import type { ValuationRequestPayload } from "../types/valuationTypes";

// A small benchmark file with every case the estimate has to handle. The real
// one is regenerated from scraped listings, so its numbers must not decide these tests.
jest.mock("../data/areaBenchmarks.json", () => ({
  __esModule: true,
  default: {
    asOf: "2026-10-30",
    areas: {
      // Enough listings for both a sale and a rent figure.
      gulshan: {
        sale: { n: 40, median: 20000, p25: 18000, p75: 24000, largestSourceShare: 0.5, status: "ok" },
        rent: { n: 30, median: 50, p25: 40, p75: 60, largestSourceShare: 0.5, status: "ok" },
      },
      // Rent is solid, sale is not: a few asking prices only.
      banani: {
        sale: { n: 3, median: 5000, p25: 4000, p75: 6000, largestSourceShare: 1, status: "insufficient" },
        rent: { n: 20, median: 45, p25: 38, p75: 55, largestSourceShare: 0.5, status: "ok" },
      },
      // A thin sample is used, as a rough guide.
      dhanmondi: {
        sale: { n: 9, median: 5000, p25: 4000, p75: 6000, largestSourceShare: 0.5, status: "thin" },
      },
      // One site's odd listings stretch the top of the range.
      mirpur: {
        sale: { n: 20, median: 6000, p25: 3000, p75: 12000, largestSourceShare: 0.5, status: "ok" },
      },
      // Enough listings, but one site supplied nearly all of them.
      uttara: {
        sale: { n: 30, median: 9000, p25: 8000, p75: 10000, largestSourceShare: 0.9, status: "ok" },
      },
      // Priced from listings although the engine has no built-in rate for it.
      badda: {
        sale: { n: 25, median: 6500, p25: 5800, p75: 7400, largestSourceShare: 0.5, medianSizeSqft: 1200, status: "ok" },
      },
      // Plots only.
      purbachal: {
        land: { n: 28, median: 6000, p25: 5000, p75: 7200, largestSourceShare: 1, status: "ok" },
      },
      // A DOHS estate is its own market, apart from the area it is named after.
      "mirpur-dohs": {
        sale: { n: 16, median: 12000, p25: 11000, p75: 13000, largestSourceShare: 0.5, status: "ok" },
      },
    },
    typical: { sale: 7000, rent: 21 },
    saleSizeEffect: 0.3,
  },
}));

const payload: ValuationRequestPayload = {
  purpose: "sale",
  propertyType: "apartment",
  areaId: "x",
  areaName: "Gulshan",
  roadOrBlock: "Road 92",
  buildingName: "",
  address: "",
  sizeSqft: 1000,
  sizeUnit: "sqft",
  bedrooms: 3,
  bathrooms: 3,
  balconies: 1,
  floorLevel: "2",
  facing: "west",
  propertyAge: "resale",
  amenities: { lift: false, generator: false, parking: false, gas: false, cctv: false, rooftop: false, lakeParkView: false },
};
const estimate = (over: Partial<ValuationRequestPayload>) => calculateDhakaValuation({ ...payload, ...over });

describe("estimate from listing benchmarks", () => {
  it("prices an area from its listing median once it has enough listings", () => {
    const result = estimate({});
    expect(result.areaAveragePricePerSqft).toBe(20000);
    expect(result.marketMetric.avgPriceSqftSale).toBe(20000);
  });

  it("does not use an insufficient sale sample; it keeps the built-in rate", () => {
    expect(estimate({ areaName: "Banani" }).areaAveragePricePerSqft).toBe(16200);
  });

  it("uses a thin sample, but only as a rough guide, and says how few there are", () => {
    const dhanmondi = estimate({ areaName: "Dhanmondi" });
    expect(dhanmondi.areaAveragePricePerSqft).toBe(5000);
    expect(dhanmondi.confidenceScore).toBe("low");
    expect(dhanmondi.confidenceReason).toMatch(/Based on 9 asking prices .* only a few/);
  });

  it("does not price a DOHS estate as the area it is named after", () => {
    expect(estimate({ areaName: "Mirpur DOHS" }).areaAveragePricePerSqft).toBe(12000);
    expect(estimate({ areaName: "Mirpur 10" }).areaAveragePricePerSqft).toBe(6000);
  });

  it("uses the typical area, not a guess, where it knows nothing", () => {
    const unknown = estimate({ areaName: "Barishal" });
    expect(unknown.areaAveragePricePerSqft).toBe(7000);
    expect(unknown.confidenceBasis?.kind).toBe("noData");
  });

  it("prices a rent from the rent median when that is the one with enough listings", () => {
    const banani = estimate({ areaName: "Banani", purpose: "rent" });
    expect(banani.marketMetric.avgPriceSqftRent).toBe(45);
    // The built-in rent rate for Gulshan would be 72, not the 50 the listings say.
    expect(estimate({ purpose: "rent" }).marketMetric.avgPriceSqftRent).toBe(50);
  });

  it("can price an area the engine had no built-in rate for", () => {
    const badda = estimate({ areaName: "Badda" });
    expect(badda.areaAveragePricePerSqft).toBe(6500);
    expect(badda.confidenceScore).not.toBe("low");
  });
});

describe("the size of the flat", () => {
  const badda = (sizeSqft: number) =>
    estimate({ areaName: "Badda", sizeSqft, floorLevel: undefined, facing: undefined, propertyAge: undefined });

  it("changes nothing at the size most listings have", () => {
    expect(badda(1200).breakdownFactors.sizeAdjustmentPct).toBe(0);
    expect(badda(1200).pricePerSqft).toBe(6500);
  });

  it("asks more per sqft for a bigger flat and less for a smaller one, and says so", () => {
    expect(badda(1800).pricePerSqft).toBeGreaterThan(6500);
    expect(badda(800).pricePerSqft).toBeLessThan(6500);
    expect(badda(1800).valueDrivers.map((d) => d.nameKey)).toContain("valuation.driver.bigger");
    expect(badda(800).valueDrivers.map((d) => d.nameKey)).toContain("valuation.driver.smaller");
  });

  it("stops growing past the sizes the listings show", () => {
    expect(badda(9000).pricePerSqft).toBe(badda(5000).pricePerSqft);
  });

  it("is not applied to a house, or where the typical size is unknown", () => {
    expect(estimate({ areaName: "Badda", propertyType: "house", sizeSqft: 4000 }).breakdownFactors.sizeAdjustmentPct).toBe(0);
    expect(estimate({ sizeSqft: 5000 }).breakdownFactors.sizeAdjustmentPct).toBe(0);
  });
});

describe("amenities", () => {
  it("adds nothing for what most listed flats already have: the area price includes it", () => {
    const all = { lift: true, generator: true, parking: true, gas: true, cctv: true, rooftop: true, lakeParkView: false };
    expect(estimate({ amenities: all }).estimatedValue).toBe(estimate({}).estimatedValue);
  });

  it("adds for a lake or park view", () => {
    const view = { ...payload.amenities, lakeParkView: true };
    expect(estimate({ amenities: view }).estimatedValue).toBeGreaterThan(estimate({}).estimatedValue);
  });
});

describe("land", () => {
  const plot = (over: Partial<ValuationRequestPayload> = {}) =>
    estimate({ propertyType: "land", areaName: "Purbachal", sizeSqft: 5, sizeUnit: "katha", ...over });

  it("is priced from plot listings, not from flats, and is only a rough guide", () => {
    const result = plot();
    expect(result.estimatedValue).toBe(6000 * 5 * 720);
    expect(result.confidenceScore).toBe("low");
    expect(result.confidenceReason).toMatch(/28 plots in Purbachal/);
    expect(result.estimatedMonthlyRent).toBe(0);
  });

  it("ignores a floor, facing, age or view left over from another kind of property", () => {
    const result = plot({
      floorLevel: "6",
      facing: "south",
      propertyAge: "brand_new",
      amenities: { ...payload.amenities, lift: true, lakeParkView: true },
    });
    expect(result.estimatedValue).toBe(plot().estimatedValue);
    expect(result.valueDrivers).toEqual([]);
  });

  it("still counts the road and the papers", () => {
    expect(plot({ roadAccess: "narrow_lane" }).estimatedValue).toBeLessThan(plot().estimatedValue);
  });

  it("gives no number at all where there are no plot listings, or for a rent", () => {
    expect(() => plot({ areaName: "Gulshan" })).toThrow(NoLandPricesError);
    expect(() => plot({ areaName: "Nowhere" })).toThrow(NoLandPricesError);
    expect(() => plot({ purpose: "rent" })).toThrow(NoLandPricesError);
  });
});

describe("what the owner did not say", () => {
  const bare = (over: Partial<ValuationRequestPayload> = {}) =>
    estimate({ floorLevel: undefined, facing: undefined, propertyAge: undefined, ...over });

  it("makes no floor, facing or age adjustment", () => {
    const result = bare();
    expect(result.breakdownFactors.floorAdjustmentPct).toBe(0);
    expect(result.breakdownFactors.facingAdjustmentPct).toBe(0);
    expect(result.breakdownFactors.conditionAdjustmentPct).toBe(0);
    expect(result.valueDrivers).toEqual([]);
  });

  it("treats a blank floor the same as no floor", () => {
    expect(bare({ floorLevel: "" }).estimatedValue).toBe(bare().estimatedValue);
  });

  it("lists the floor and the age among what moved the price once they are given", () => {
    const result = bare({ floorLevel: "6", propertyAge: "resale" });
    const ids = result.valueDrivers.map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining(["vd-floor", "vd-condition"]));
    expect(result.valueDrivers.find((d) => d.id === "vd-floor")!.deltaBdtPerSqft).toBeGreaterThan(0);
    expect(result.valueDrivers.find((d) => d.id === "vd-condition")!.deltaBdtPerSqft).toBeLessThan(0);
  });

  it("lists a ground floor as a reduction", () => {
    const driver = bare({ floorLevel: "1" }).valueDrivers.find((d) => d.id === "vd-floor")!;
    expect(driver.name).toBe("Ground floor");
    expect(driver.deltaBdtPerSqft).toBeLessThan(0);
  });
});

describe("a rent valuation", () => {
  it("has its own range, from the rent listings' spread", () => {
    const result = estimate({ purpose: "rent" });
    // Gulshan rent: median 50, p25 40, p75 60, so 0.8 and 1.2 of the monthly rent.
    expect(result.lowMonthlyRent / result.estimatedMonthlyRent).toBeCloseTo(0.8, 2);
    expect(result.highMonthlyRent / result.estimatedMonthlyRent).toBeCloseTo(1.2, 2);
    expect(result.lowMonthlyRentFormatted).toMatch(/\/mo$/);
  });

  it("keeps -6% / +6% for an area with no rent listings", () => {
    const result = estimate({ areaName: "Mirpur", purpose: "rent" });
    expect(result.lowMonthlyRent / result.estimatedMonthlyRent).toBeCloseTo(0.94, 2);
    expect(result.highMonthlyRent / result.estimatedMonthlyRent).toBeCloseTo(1.06, 2);
  });
});

describe("the range around the estimate", () => {
  it("follows the area's spread of asking prices, not a flat 6%", () => {
    const result = estimate({});
    expect(result.lowEstimate / result.estimatedValue).toBeCloseTo(0.9, 2);
    expect(result.highEstimate / result.estimatedValue).toBeCloseTo(1.2, 2);
  });

  it("never narrows below -6% / +6%, and never widens past 30%", () => {
    const wide = estimate({ areaName: "Mirpur" });
    expect(wide.lowEstimate / wide.estimatedValue).toBeCloseTo(0.7, 2);
    expect(wide.highEstimate / wide.estimatedValue).toBeCloseTo(1.3, 2);
  });

  it("keeps the flat -6% / +6% when the area has no listing data", () => {
    const result = estimate({ areaName: "Banani" });
    expect(result.lowEstimate / result.estimatedValue).toBeCloseTo(0.94, 2);
    expect(result.highEstimate / result.estimatedValue).toBeCloseTo(1.06, 2);
  });
});

describe("how much to trust it", () => {
  it("is high with enough listings behind the area", () => {
    expect(estimate({}).confidenceScore).toBe("high");
  });

  it("does not depend on how many optional boxes were filled in", () => {
    // The road, the building name and the rooms do not change the price, so they cannot change the trust.
    const bare = estimate({ roadOrBlock: "", buildingName: "", bedrooms: 0, bathrooms: 0 });
    expect(bare.confidenceScore).toBe("high");
    expect(bare.confidenceReason).not.toMatch(/road or block/i);
    expect(bare.estimatedValue).toBe(estimate({}).estimatedValue);
  });

  it("says how many asking prices it rests on and when they were collected", () => {
    const reason = estimate({}).confidenceReason;
    expect(reason).toMatch(/Based on 40 asking prices for Gulshan flats on listing sites \(October 2026\)/);
    expect(estimate({ purpose: "rent" }).confidenceReason).toMatch(/30 asking rents/);
  });

  it("is a rough guide for an area we only have a built-in rate for, whatever else is filled in", () => {
    const result = estimate({ areaName: "Motijheel" });
    expect(result.confidenceScore).toBe("low");
    expect(result.confidenceReason).toMatch(/enough listings for Motijheel/);
  });

  it("is a rough guide for an area it knows nothing about", () => {
    const result = estimate({ areaName: "Keraniganj" });
    expect(result.confidenceScore).toBe("low");
    expect(result.confidenceReason).toMatch(/Dhaka-wide average/);
  });

  it("judges a rent by the rent listings and a sale by the sale listings", () => {
    expect(estimate({ areaName: "Gulshan", purpose: "rent" }).confidenceScore).toBe("high");
    expect(estimate({ areaName: "Banani", purpose: "sale" }).confidenceScore).toBe("low");
  });

  it("is only medium for a rent whose yield rests on an estimated sale price, and says so", () => {
    // Banani: the rent is from listings, the sale price is the built-in rate.
    const result = estimate({ areaName: "Banani", purpose: "rent" });
    expect(result.confidenceScore).toBe("medium");
    expect(result.confidenceReason).toMatch(/The sale price used for the yield is an estimate/);
    expect(result.confidenceBasis).toMatchObject({ kind: "listings", estimatedYieldInput: "sale" });
  });

  it("says when the rent shown next to a sale price is an estimate", () => {
    const result = estimate({ areaName: "Mirpur" });
    expect(result.confidenceReason).toMatch(/The rent shown for the yield is an estimate/);
    expect(result.confidenceBasis).toMatchObject({ estimatedYieldInput: "rent" });
  });

  it("caps at medium when one site supplied most of the listings, and says so", () => {
    const result = estimate({ areaName: "Uttara" });
    expect(result.confidenceScore).toBe("medium");
    expect(result.confidenceReason).toMatch(/Most of them come from one site/);
    expect(result.confidenceBasis?.mostlyOneSite).toBe(true);
  });

  it("is a rough guide for a house or commercial property: the listings are apartments", () => {
    for (const propertyType of ["house", "commercial"] as const) {
      const result = estimate({ propertyType });
      expect(result.confidenceScore).toBe("low");
      expect(result.confidenceReason).toMatch(/apartments only/);
      expect(result.confidenceReason).not.toMatch(/flats on listing sites/);
      // Nor does the listing spread widen its range.
      expect(result.lowEstimate / result.estimatedValue).toBeCloseTo(0.94, 2);
    }
  });

  it("keeps the collection month the same whatever the timezone", () => {
    const previous = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(estimate({}).confidenceReason).toMatch(/\(October 2026\)/);
    } finally {
      process.env.TZ = previous;
    }
  });
});
