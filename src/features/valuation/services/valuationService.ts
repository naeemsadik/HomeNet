import apiClient from "@/services/apiClient";
import { getProperties } from "@/services/propertyApi";
import { isBillboardSubtype } from "@/features/billboard/billboard";
import { cdnImage } from "@/lib/cloudinaryImage";
import { isMessSubtype } from "@/lib/listingPath";
import areaBenchmarkData from "../data/areaBenchmarks.json";
import { translate } from "@/i18n";
import { confidenceReasonText } from "../utils/confidenceText";
import { canonicalArea } from "../pipeline/areaKey";
import type { Property, PropertyFilters } from "@/features/property/types/property";
import type { PropertyType } from "@/types/api";
import type {
  AreaMarketMetric,
  ConfidenceBasis,
  ComparableProperty,
  PriceBreakdownFactors,
  ValuationRequestPayload,
  ValuationResponseData,
  ValueDriverImpact,
} from "../types/valuationTypes";

// ============================================================================
// BACKEND INTEGRATION CONFIGURATION
// ============================================================================
/**
 * BACKEND DEVELOPER INSTRUCTIONS:
 * 
 * 1. When the backend endpoint is deployed, set `USE_MOCK_VALUATION_API = false`.
 * 2. Configure `VALUATION_API_ENDPOINT` below to your live backend endpoint.
 *    By default, apiClient already handles base URL, timeout, and JWT tokens.
 * 3. Ensure your backend returns data matching `ValuationResponseData` or add an
 *    adapter function to map your API response shape.
 */
export const USE_MOCK_VALUATION_API = true;
export const VALUATION_API_ENDPOINT = "/v1/properties/instant-valuation";

// ============================================================================
// DHAKA REAL ESTATE BENCHMARK DATA BOOK
// ============================================================================

interface AreaBenchmark {
  salePerSqft: number;
  rentPerSqft: number;
  subzones: string[];
}

const DHAKA_AREA_BENCHMARKS: Record<string, AreaBenchmark> = {
  gulshan: {
    salePerSqft: 18500,
    rentPerSqft: 72,
    subzones: ["Gulshan-1", "Gulshan-2", "South Avenue", "Gushan Lake Park"],
  },
  banani: {
    salePerSqft: 16200,
    rentPerSqft: 64,
    subzones: ["Block C", "Block D", "Block F", "Road 11"],
  },
  baridhara: {
    salePerSqft: 22000,
    rentPerSqft: 88,
    subzones: ["Diplomatic Zone", "Baridhara DOHS", "Parkway"],
  },
  dhanmondi: {
    salePerSqft: 13500,
    rentPerSqft: 52,
    subzones: ["Road 27", "Road 8A", "Satmasjid Road", "Lakeside"],
  },
  uttara: {
    salePerSqft: 9400,
    rentPerSqft: 36,
    subzones: ["Sector 3", "Sector 7", "Sector 11", "Sector 13", "Uttara Model Town"],
  },
  bashundhara: {
    salePerSqft: 8800,
    rentPerSqft: 34,
    subzones: ["Block C", "Block D", "Block I", "Near Evercare", "North South Univ"],
  },
  mirpur: {
    salePerSqft: 6200,
    rentPerSqft: 25,
    subzones: ["Mirpur-1", "Mirpur-2", "Mirpur-10", "Mirpur DOHS"],
  },
  mohammadpur: {
    salePerSqft: 7600,
    rentPerSqft: 30,
    subzones: ["Kaderabad Housing", "Japan Garden City", "Salimullah Road"],
  },
  banasree: {
    salePerSqft: 7200,
    rentPerSqft: 28,
    subzones: ["Block B", "Block C", "Block E", "Rampura Road"],
  },
  motijheel: {
    salePerSqft: 11000,
    rentPerSqft: 45,
    subzones: ["Dilkusha", "Arambagh", "Purana Paltan"],
  },
};

const DEFAULT_BENCHMARK: AreaBenchmark = {
  salePerSqft: 7800,
  rentPerSqft: 30,
  subzones: ["Central", "North Zone", "South Zone"],
};

// ============================================================================
// PRICES FROM LISTINGS
// ============================================================================

type RatePurpose = "sale" | "rent" | "land";

/**
 * What areaBenchmarks.json holds for one area and purpose. The file is built
 * offline from listing sites (see pipeline/benchmarkPipeline.ts) and holds only
 * counts and quartiles of asking prices.
 */
interface ListingRate {
  n: number;
  median: number;
  p25: number;
  p75: number;
  /** The biggest single site's share of n, 0 to 1. */
  largestSourceShare: number;
  /** The middle size of those listings, which the median price goes with. */
  medianSizeSqft: number | null;
  /** Fewer than 15 listings: good enough to price from, not to be sure of. */
  few: boolean;
}

interface BenchmarkFile {
  asOf: string;
  areas: Record<
    string,
    Partial<Record<RatePurpose, Omit<ListingRate, "few"> & { status: "ok" | "thin" | "insufficient" }>>
  >;
  /** The middle of the area medians, for an area with no sample of its own. */
  typical?: { sale?: number; rent?: number };
  /** How the sale price per sqft moves with size inside an area (see sizeEffect in the pipeline). */
  saleSizeEffect?: number;
}

const BENCHMARK_DATA = areaBenchmarkData as unknown as BenchmarkFile;

/**
 * An area's price from listings: 5 or more of them. A thin sample (5 to 14) is used
 * and marked as a rough guide, because it beats the built-in rate: on listings held
 * back from the sample, the usual miss was about half as big (see data/README.md).
 */
function listingRate(areaKey: string, purpose: RatePurpose): ListingRate | null {
  const stats = BENCHMARK_DATA.areas[areaKey]?.[purpose];
  if (!stats || stats.status === "insufficient") return null;
  return {
    n: stats.n,
    median: stats.median,
    p25: stats.p25,
    p75: stats.p75,
    largestSourceShare: stats.largestSourceShare ?? 0,
    medianSizeSqft: stats.medianSizeSqft ?? null,
    few: stats.status === "thin",
  };
}

/** Above this share from one site, a figure is capped at medium confidence. */
const MAX_SINGLE_SOURCE_SHARE = 0.75;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * The range around the estimate. From listings it follows the spread of the
 * area's asking prices (the middle half), kept between a tenth and 30% either
 * way so one odd listing cannot make the range useless. Without listings it is
 * the flat -6% / +6% the estimate always used.
 */
function estimateSpread(rate: ListingRate | null): { low: number; high: number } {
  if (!rate) return { low: 0.94, high: 1.06 };
  return {
    low: clamp(rate.p25 / rate.median, 0.7, 0.94),
    high: clamp(rate.p75 / rate.median, 1.06, 1.3),
  };
}

/** True when the area has its own benchmark; otherwise the estimate uses the Dhaka-wide average. */
export function hasAreaBenchmark(areaName: string): boolean {
  return normalizeAreaKey(areaName) !== "default";
}

/**
 * The area's key when we have any price for it, else "default". It reads the name the
 * same way the price data was sorted, so "Baridhara DOHS" is not priced as Baridhara.
 */
function normalizeAreaKey(areaName: string): string {
  const key = canonicalArea(areaName);
  if (!key) return "default";
  const priced = key in DHAKA_AREA_BENCHMARKS || (["sale", "rent", "land"] as const).some((p) => listingRate(key, p));
  return priced ? key : "default";
}

/** Beyond this (in log terms, about 1.8 times) a size difference stops counting. The pipeline uses the same limit. */
const MAX_LOG_SIZE_GAP = 0.6;

/** How far a flat's size moves its price per sqft from the area's middle one: 0.05 is 5% more. */
function sizeAdjustment(rate: ListingRate | null, sizeSqft: number): number {
  const effect = BENCHMARK_DATA.saleSizeEffect ?? 0;
  if (!rate?.medianSizeSqft || !(sizeSqft > 0) || effect === 0) return 0;
  const gap = clamp(Math.log(sizeSqft / rate.medianSizeSqft), -MAX_LOG_SIZE_GAP, MAX_LOG_SIZE_GAP);
  return Math.exp(effect * gap) - 1;
}

/**
 * Thrown when there is nothing honest to say. Land in an area without plot listings is the
 * one case: a plot's price does not follow from flat prices (a Gulshan katha asks several
 * times what the flats there would suggest), so there is no rough guide to fall back on.
 */
export class NoLandPricesError extends Error {
  constructor(areaName: string) {
    super(translate("en", "valuation.result.noLandBody", { area: areaName }));
    this.name = "NoLandPricesError";
  }
}

// ============================================================================
// CURRENCY & FORMATTING UTILITIES (Crore / Lakh)
// ============================================================================

export function formatBdtPrice(amount: number): string {
  if (amount >= 10000000) {
    const crore = amount / 10000000;
    return `BDT ${crore.toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `BDT ${lakh.toFixed(2)} Lakh`;
  }
  return `BDT ${amount.toLocaleString("en-IN")}`;
}

export function formatBdtPerSqft(amount: number): string {
  return `BDT ${Math.round(amount).toLocaleString("en-IN")}/sqft`;
}

export function formatMonthlyRent(amount: number): string {
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `BDT ${lakh.toFixed(2)} Lakh/mo`;
  }
  return `BDT ${Math.round(amount).toLocaleString("en-IN")}/mo`;
}

// ============================================================================
// REALISTIC DHAKA PRICING ENGINE (MOCK IMPLEMENTATION)
// ============================================================================

type DriverName =
  | "lake"
  | "south"
  | "north"
  | "higherFloor"
  | "groundFloor"
  | "livedIn"
  | "mainRoad"
  | "narrowLane"
  | "papers"
  | "water"
  | "bigger"
  | "smaller";

const driverName = (name: DriverName) => translate("en", `valuation.driver.${name}`);

export function calculateDhakaValuation(
  payload: ValuationRequestPayload
): ValuationResponseData {
  const areaKey = normalizeAreaKey(payload.areaName);
  const isLand = payload.propertyType === "land";
  const landListings = isLand ? listingRate(areaKey, "land") : null;
  // Plots are priced to buy. We have no plot rents, and none can be worked out.
  if (isLand && (!landListings || payload.purpose === "rent")) throw new NoLandPricesError(payload.areaName);
  // Convert size if katha was selected (1 katha = 720 sqft)
  const effectiveSqft = payload.sizeUnit === "katha" ? payload.sizeSqft * 720 : payload.sizeSqft;
  const baseBenchmark = DHAKA_AREA_BENCHMARKS[areaKey] || {
    ...DEFAULT_BENCHMARK,
    salePerSqft: BENCHMARK_DATA.typical?.sale ?? DEFAULT_BENCHMARK.salePerSqft,
    rentPerSqft: BENCHMARK_DATA.typical?.rent ?? DEFAULT_BENCHMARK.rentPerSqft,
  };
  // The listings are apartments, so they speak for an apartment and for nothing else.
  const isApartment = payload.propertyType === "apartment";
  // Where there are listings, their median replaces the built-in rate.
  const saleListings = listingRate(areaKey, "sale");
  const rentListings = listingRate(areaKey, "rent");
  const benchmark: AreaBenchmark = {
    ...baseBenchmark,
    salePerSqft: landListings?.median ?? saleListings?.median ?? baseBenchmark.salePerSqft,
    rentPerSqft: rentListings?.median ?? baseBenchmark.rentPerSqft,
  };

  // 1. Property Type Multiplier
  let propertyTypeMultiplier = 1.0;
  if (payload.propertyType === "commercial") propertyTypeMultiplier = 1.35;
  else if (payload.propertyType === "house") propertyTypeMultiplier = 1.25;

  const baseRatePerSqft = benchmark.salePerSqft * propertyTypeMultiplier;

  // 2. Floor, facing and age are kept to a few percent. On about 300 flats whose adverts state them, none moved the
  // asking price by more than the noise, and the larger figures used before made the estimate worse (README.md).
  // None of the building's features apply to a plot, even if they were filled in before the type was changed.
  let floorAdjustmentPct = 0;
  // Without a floor there is nothing to adjust: assuming one would add or take off a few percent unseen.
  const floorGiven = !isLand && payload.floorLevel !== undefined && String(payload.floorLevel).trim() !== "";
  const numericFloor = !floorGiven
    ? NaN
    : typeof payload.floorLevel === "number"
      ? payload.floorLevel
      : parseInt(String(payload.floorLevel).replace(/\D/g, ""), 10);

  if (Number.isNaN(numericFloor)) {
    floorAdjustmentPct = 0;
  } else if (numericFloor === 1 || numericFloor === 0) {
    floorAdjustmentPct = -0.03;
  } else if (numericFloor >= 4) {
    floorAdjustmentPct = 0.02;
  }

  // 3. Facing Adjustment
  let facingAdjustmentPct = 0;
  const facing = isLand ? undefined : payload.facing;
  if (facing === "south") facingAdjustmentPct = 0.02;
  else if (facing === "north") facingAdjustmentPct = -0.02;

  // 4. Amenities
  // Lift, generator, parking and CCTV add nothing: more than four in five flats listed have them, so the
  // area's middle price already includes them, and flats with them ask no more than that price. Adding a
  // percentage for each, as this did, counted them twice. Only a view, which most flats do not have, adds.
  let amenitiesAdjustmentPct = 0;
  const valueDrivers: ValueDriverImpact[] = [];
  const amenities: Partial<ValuationRequestPayload["amenities"]> = isLand ? {} : payload.amenities;

  if (amenities.lakeParkView) {
    amenitiesAdjustmentPct += 0.06;
    valueDrivers.push({
      id: "vd-lake",
      name: driverName("lake"),
      nameKey: "valuation.driver.lake",
      deltaBdtPerSqft: Math.round(baseRatePerSqft * 0.06),
      formattedDelta: `+BDT ${Math.round(baseRatePerSqft * 0.06).toLocaleString("en-IN")}/sqft`,
      description: "Premium scenic view in densely built metropolitan Dhaka.",
      category: "location",
    });
  }

  // 5. Age / Condition Adjustment
  let conditionAdjustmentPct = 0;
  const propertyAge = isLand ? undefined : payload.propertyAge;
  if (propertyAge === "resale") conditionAdjustmentPct = -0.03;

  // 6. The site: road access, papers and monsoon waterlogging. After the area, these move a Dhaka
  // price the most: buyers and banks discount a narrow lane, unclear papers and standing water.
  let siteAdjustmentPct = 0;
  const siteDriver = (id: string, name: DriverName, pct: number, description: string, category: ValueDriverImpact["category"]) => {
    const delta = Math.round(baseRatePerSqft * pct);
    valueDrivers.push({
      id,
      name: driverName(name),
      nameKey: `valuation.driver.${name}`,
      deltaBdtPerSqft: delta,
      formattedDelta: `${delta >= 0 ? "+" : "-"}BDT ${Math.abs(delta).toLocaleString("en-IN")}/sqft`,
      description,
      category,
    });
  };
  // Inside one area a bigger flat asks more per sqft than a small one. Measured, unlike the other adjustments.
  const sizeAdjustmentPct = isApartment ? sizeAdjustment(saleListings, effectiveSqft) : 0;
  if (Math.abs(sizeAdjustmentPct) >= 0.01) {
    siteDriver(
      "vd-size",
      sizeAdjustmentPct > 0 ? "bigger" : "smaller",
      sizeAdjustmentPct,
      "",
      "size",
    );
  }
  if (floorAdjustmentPct !== 0) {
    siteDriver("vd-floor", floorAdjustmentPct > 0 ? "higherFloor" : "groundFloor", floorAdjustmentPct, "", "floor");
  }
  if (facingAdjustmentPct !== 0) {
    siteDriver("vd-facing", facingAdjustmentPct > 0 ? "south" : "north", facingAdjustmentPct, "", "facing");
  }
  if (conditionAdjustmentPct !== 0) {
    siteDriver("vd-condition", "livedIn", conditionAdjustmentPct, "", "condition");
  }
  const road = payload.roadAccess ?? "wide_road";
  if (road === "main_road") {
    siteAdjustmentPct += 0.08;
    siteDriver("vd-road", "mainRoad", 0.08, "Easy car access and frontage, which buyers and shops pay for.", "access");
  } else if (road === "narrow_lane") {
    siteAdjustmentPct -= 0.1;
    siteDriver("vd-road", "narrowLane", -0.1, "Hard for cars, ambulances and fire service to reach; buyers discount it.", "access");
  }
  if ((payload.legalPapers ?? "complete") === "unsure") {
    siteAdjustmentPct -= 0.06;
    siteDriver("vd-papers", "papers", -0.06, "Banks lend less and buyers ask a discount until RAJUK approval and mutation are confirmed.", "legal");
  }
  if ((payload.waterlogging ?? "never") === "sometimes") {
    siteAdjustmentPct -= 0.07;
    siteDriver("vd-water", "water", -0.07, "Standing water on the road or in the building lowers what buyers and tenants pay.", "location");
  }

  // 7. Net Rate per Sqft Calculation
  const totalMultiplier =
    1 +
    floorAdjustmentPct +
    facingAdjustmentPct +
    amenitiesAdjustmentPct +
    conditionAdjustmentPct +
    sizeAdjustmentPct +
    siteAdjustmentPct;

  const calculatedRatePerSqft = Math.round(baseRatePerSqft * totalMultiplier);

  const estimatedValue = Math.round(calculatedRatePerSqft * effectiveSqft);

  // Plots in one area differ many times over, so their range is the full middle half, however wide.
  const spread = landListings
    ? { low: landListings.p25 / landListings.median, high: landListings.p75 / landListings.median }
    : estimateSpread(isApartment ? saleListings : null);
  const lowEstimate = Math.round(estimatedValue * spread.low);
  const highEstimate = Math.round(estimatedValue * spread.high);

  // Estimated Monthly Rent & Gross Yield
  // Typical Dhaka gross yield ranges between 4.2% - 5.6%
  const annualRentalRate = benchmark.rentPerSqft * 12 * (1 + amenitiesAdjustmentPct * 0.5);
  const estimatedAnnualRent = isLand ? 0 : annualRentalRate * effectiveSqft;
  const estimatedMonthlyRent = Math.round(estimatedAnnualRent / 12);
  const rentSpread = estimateSpread(isApartment ? rentListings : null);
  const lowMonthlyRent = Math.round(estimatedMonthlyRent * rentSpread.low);
  const highMonthlyRent = Math.round(estimatedMonthlyRent * rentSpread.high);
  const grossRentalYieldPct = Number(
    ((estimatedAnnualRent / estimatedValue) * 100).toFixed(2)
  );

  // Delta vs Area Average
  const areaAveragePricePerSqft = benchmark.salePerSqft;
  const pricePerSqftDeltaPct = Number(
    (
      ((calculatedRatePerSqft - areaAveragePricePerSqft) /
        areaAveragePricePerSqft) *
      100
    ).toFixed(1)
  );

  // How much to trust it. The area matters most: only an area with enough listings behind its
  // price can be medium or high, and only for an apartment, which is all the listings cover. An
  // area we only have a built-in rate for, or none, is a rough guide. Asking prices are not sale records.
  const knownArea = areaKey !== "default";
  const primary = isLand ? landListings : payload.purpose === "rent" ? rentListings : saleListings;
  const otherRate = payload.purpose === "rent" ? saleListings : rentListings;
  const basis = isApartment || isLand ? primary : null;
  // One site deciding most of the figure, or a rent whose yield rests on an estimated sale price,
  // keeps it from being high.
  const mostlyOneSite = Boolean(basis && basis.largestSourceShare > MAX_SINGLE_SOURCE_SHARE);
  const capped = mostlyOneSite || (payload.purpose === "rent" && !saleListings);
  // Plots differ from each other far more than flats do (the road, the sector, the papers), so a
  // plot is never more than a rough guide.
  const confidenceScore: ValuationResponseData["confidenceScore"] = !basis || basis.few || isLand
    ? "low"
    : !capped
      ? "high"
      : "medium";
  const confidencePct = confidenceScore === "high" ? 85 : confidenceScore === "medium" ? 70 : 50;
  const confidenceBasis: ConfidenceBasis = basis
    ? {
        kind: isLand ? "land" : "listings",
        listings: basis.n,
        asOf: BENCHMARK_DATA.asOf,
        fewListings: basis.few,
        mostlyOneSite,
        estimatedYieldInput: isLand || (otherRate && !otherRate.few) ? undefined : payload.purpose === "rent" ? "sale" : "rent",
      }
    : primary
      ? { kind: "apartmentsOnly" }
      : knownArea
        ? { kind: "builtInRate" }
        : { kind: "noData" };
  const confidenceReason = confidenceReasonText(
    confidenceBasis,
    { areaName: payload.areaName, purpose: payload.purpose, language: "en" },
    (key, params) => translate("en", key, params),
  );

  const breakdownFactors: PriceBreakdownFactors = {
    baseRatePerSqft,
    floorAdjustmentPct: Number((floorAdjustmentPct * 100).toFixed(1)),
    facingAdjustmentPct: Number((facingAdjustmentPct * 100).toFixed(1)),
    amenitiesAdjustmentPct: Number((amenitiesAdjustmentPct * 100).toFixed(1)),
    conditionAdjustmentPct: Number((conditionAdjustmentPct * 100).toFixed(1)),
    siteAdjustmentPct: Number((siteAdjustmentPct * 100).toFixed(1)),
    sizeAdjustmentPct: Number((sizeAdjustmentPct * 100).toFixed(1)),
    calculatedRatePerSqft,
  };

  const marketMetric: AreaMarketMetric = {
    areaName: payload.areaName,
    avgPriceSqftSale: benchmark.salePerSqft,
    avgPriceSqftRent: benchmark.rentPerSqft,
    // Not measured yet: no listing count is claimed.
    verifiedListingCount: 0,
    popularSubzones: benchmark.subzones,
  };

  const formattedAddress = [
    payload.buildingName,
    payload.roadOrBlock,
    payload.areaName,
    "Dhaka",
  ]
    .filter(Boolean)
    .join(", ");

  return {
    valuationId: `VAL-${Date.now().toString(36).toUpperCase()}`,
    purpose: payload.purpose,
    propertyType: payload.propertyType,
    areaName: payload.areaName,
    addressFormatted: formattedAddress,
    sizeSqft: effectiveSqft,
    estimatedValue,
    estimatedValueFormatted: formatBdtPrice(estimatedValue),
    lowEstimate,
    lowEstimateFormatted: formatBdtPrice(lowEstimate),
    highEstimate,
    highEstimateFormatted: formatBdtPrice(highEstimate),
    estimatedMonthlyRent,
    estimatedMonthlyRentFormatted: formatMonthlyRent(estimatedMonthlyRent),
    lowMonthlyRent,
    highMonthlyRent,
    lowMonthlyRentFormatted: formatMonthlyRent(lowMonthlyRent),
    highMonthlyRentFormatted: formatMonthlyRent(highMonthlyRent),
    grossRentalYieldPct,
    pricePerSqft: calculatedRatePerSqft,
    pricePerSqftFormatted: formatBdtPerSqft(calculatedRatePerSqft),
    areaAveragePricePerSqft,
    areaAveragePricePerSqftFormatted: formatBdtPerSqft(areaAveragePricePerSqft),
    pricePerSqftDeltaPct,
    confidenceScore,
    confidencePct,
    confidenceReason,
    confidenceBasis,
    valueDrivers,
    breakdownFactors,
    // Filled from live listings by getInstantValuation (findComparables); the calculation itself invents none.
    comparables: [],
    marketMetric,
    generatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// COMPARABLE LISTINGS (LIVE, FROM HOMENET)
// ============================================================================

const SQFT_PER_KATHA = 720;
const COMPARABLES_SHOWN = 3;

/** An area id from the picker is a real one; the quick chips and old links make up "gulshan-dhaka". */
const isRealAreaId = (id: string | undefined) =>
  Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

const LISTING_TYPE: Record<ValuationRequestPayload["propertyType"], PropertyType> = {
  apartment: "residential",
  house: "residential",
  commercial: "commercial",
  land: "land",
};

/** A listing's size in square feet, or null when it has none or uses a unit we can't convert. */
function listingSqft(p: Property): number | null {
  if (typeof p.sqft === "number" && p.sqft > 0) return p.sqft;
  if (typeof p.area_size !== "number" || p.area_size <= 0) return null;
  const unit = (p.area_unit ?? "sqft").toLowerCase();
  if (unit === "sqft") return p.area_size;
  if (unit === "katha") return p.area_size * SQFT_PER_KATHA;
  return null;
}

/**
 * Live HomeNet listings like the one being valued: the same area, sale or rent and kind of
 * property, closest in size first. They are asking prices on the site, not sale records, and
 * nothing is made up: when the request fails or finds none, there are none to show.
 */
export async function findComparables(payload: ValuationRequestPayload): Promise<ComparableProperty[]> {
  const filters: PropertyFilters = {
    listing_type: payload.purpose,
    type: LISTING_TYPE[payload.propertyType],
    status: "active",
    limit: 20,
    ...(isRealAreaId(payload.areaId) ? { area_id: payload.areaId } : { search: payload.areaName }),
  };
  let items: Property[];
  try {
    items = (await getProperties(filters)).data?.items ?? [];
  } catch {
    return [];
  }

  const targetSqft = payload.sizeUnit === "katha" ? payload.sizeSqft * SQFT_PER_KATHA : payload.sizeSqft;
  return items
    // A mess seat's rent is per seat, not for the home: it would drag a rent valuation down.
    // A billboard's rent is for the audience, not the floor space.
    .filter((p) => p.listing_type === payload.purpose && p.price > 0 && !isMessSubtype(p.subtype) && !isBillboardSubtype(p.subtype))
    .map((p) => ({ p, sqft: listingSqft(p) }))
    // Closest in size first; a listing without a size goes last.
    .sort((x, y) => (x.sqft === null ? Infinity : Math.abs(x.sqft - targetSqft)) - (y.sqft === null ? Infinity : Math.abs(y.sqft - targetSqft)))
    .slice(0, COMPARABLES_SHOWN)
    .map(({ p, sqft }) => {
      const photo = p.media?.find((m) => m.media_type === "image")?.url ?? null;
      return {
        id: p.id,
        title: p.title,
        areaName: p.area?.name ?? payload.areaName,
        address: p.address ?? p.area?.name ?? payload.areaName,
        price: p.price,
        priceFormatted: p.listing_type === "rent" ? formatMonthlyRent(p.price) : formatBdtPrice(p.price),
        pricePerSqft: sqft ? Math.round(p.price / sqft) : 0,
        sizeSqft: sqft ?? 0,
        bedrooms: p.bedrooms ?? 0,
        bathrooms: p.bathrooms ?? 0,
        imageUrl: (photo ? cdnImage(photo, 480, 320) : null) ?? "",
        listingType: p.listing_type === "rent" ? "rent" : "sale",
        isVerified: p.is_verified,
      };
    });
}

// ============================================================================
// SERVICE ADAPTER (PLUG-AND-PLAY)
// ============================================================================

/**
 * Request an instant property valuation.
 *
 * If `USE_MOCK_VALUATION_API` is true, executes the simulated Dhaka calculation
 * engine with a realistic 1.2s delay for seamless UX animation.
 * When false, delegates directly to the backend endpoint `VALUATION_API_ENDPOINT`.
 */
export async function getInstantValuation(
  payload: ValuationRequestPayload
): Promise<ValuationResponseData> {
  if (USE_MOCK_VALUATION_API) {
    // Simulate real-world network latency and server computation
    await new Promise((resolve) => setTimeout(resolve, 1400));
    const result = calculateDhakaValuation(payload);
    return { ...result, comparables: await findComparables(payload) };
  }

  // Real backend call:
  const response = await apiClient.post<{
    data: ValuationResponseData;
  }>(VALUATION_API_ENDPOINT, payload);

  return response.data.data;
}
