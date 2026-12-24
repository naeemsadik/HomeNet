/**
 * Strongly-typed domain definitions for HomeNet's Instant Valuation Pipeline.
 *
 * Modeled on the OnTheMarket valuation experience and tuned for the Dhaka real
 * estate market (pricing dynamics, units in sqft/katha, BDT crore/lakh representations).
 */

import type { TranslationKey } from "@/i18n";

export type ValuationPurpose = "sale" | "rent";

export type ValuationPropertyType =
  | "apartment"
  | "house"
  | "commercial"
  | "land";

export type PropertyFacing = "south" | "north" | "east" | "west";

export type PropertyCondition =
  | "brand_new"
  | "under_construction"
  | "resale";

/** How wide the road at the property's gate is. In Dhaka a narrow lane can take a tenth off. */
export type RoadAccess = "main_road" | "wide_road" | "narrow_lane";

/** Whether the papers a buyer's bank and lawyer ask for are in order (RAJUK approval, mutation). */
export type LegalPapers = "complete" | "unsure";

/** Whether water stands on the road or in the building in the monsoon. */
export type Waterlogging = "never" | "sometimes";

export interface ValuationAmenities {
  lift: boolean;
  generator: boolean;
  parking: boolean;
  gas: boolean;
  cctv: boolean;
  rooftop: boolean;
  lakeParkView: boolean;
}

export interface ValuationRequestPayload {
  purpose: ValuationPurpose;
  propertyType: ValuationPropertyType;
  areaId: string;
  areaName: string;
  roadOrBlock?: string;
  buildingName?: string;
  address?: string;
  locationLat?: number | null;
  locationLng?: number | null;
  sizeSqft: number;
  sizeUnit: "sqft" | "katha";
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  /** Left out when the owner does not say: no floor adjustment is then made. */
  floorLevel?: number | string; // e.g. 4 or "Mid Floor (4-8)"
  /** Left out when the owner does not say: no facing adjustment is then made. */
  facing?: PropertyFacing;
  /** Left out when the owner does not say: no age adjustment is then made. */
  propertyAge?: PropertyCondition;
  amenities: ValuationAmenities;
  /** Optional so an older client or a backend without them still works; treated as the neutral choice. */
  roadAccess?: RoadAccess;
  legalPapers?: LegalPapers;
  waterlogging?: Waterlogging;
}

export interface ComparableProperty {
  id: string;
  title: string;
  areaName: string;
  address: string;
  price: number;
  priceFormatted: string;
  pricePerSqft: number;
  sizeSqft: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  listingType: "sale" | "rent";
  isVerified: boolean;
}

/**
 * What the confidence badge rests on, so the sentence under it can be written in
 * either language. confidenceReason is the same thing in English.
 */
export interface ConfidenceBasis {
  kind: "listings" | "apartmentsOnly" | "builtInRate" | "noData" | "land";
  /** kind "listings" or "land": how many asking prices (or rents) the area's figure rests on. */
  listings?: number;
  /** kind "listings" or "land": the date the listings were collected, YYYY-MM-DD. */
  asOf?: string;
  /** Fewer than 15 listings: used, but only as a rough guide. */
  fewListings?: boolean;
  /** One site supplied most of those listings. */
  mostlyOneSite?: boolean;
  /** The other figure on the page (the rent for a sale, the sale price for a rent) is an estimate, not from listings. */
  estimatedYieldInput?: "rent" | "sale";
}

export interface AreaMarketMetric {
  areaName: string;
  avgPriceSqftSale: number;
  avgPriceSqftRent: number;
  verifiedListingCount: number;
  popularSubzones: string[];
}

export interface ValueDriverImpact {
  id: string;
  /** In English. Show nameKey instead when there is one. */
  name: string;
  nameKey?: TranslationKey;
  deltaBdtPerSqft: number;
  formattedDelta: string;
  description: string;
  category: "location" | "size" | "facing" | "amenity" | "floor" | "condition" | "access" | "legal";
}

export interface PriceBreakdownFactors {
  baseRatePerSqft: number;
  floorAdjustmentPct: number;
  facingAdjustmentPct: number;
  amenitiesAdjustmentPct: number;
  conditionAdjustmentPct: number;
  /** Road access, papers and monsoon waterlogging together. */
  siteAdjustmentPct: number;
  /** Bigger flats ask more per sqft than smaller ones in the same area, and the other way round. */
  sizeAdjustmentPct: number;
  calculatedRatePerSqft: number;
}

export interface ValuationResponseData {
  valuationId: string;
  purpose: ValuationPurpose;
  propertyType: ValuationPropertyType;
  areaName: string;
  addressFormatted: string;
  sizeSqft: number;

  /** Estimated central market value in BDT */
  estimatedValue: number;
  estimatedValueFormatted: string;

  /** Low boundary of estimated valuation */
  lowEstimate: number;
  lowEstimateFormatted: string;

  /** High boundary of estimated valuation */
  highEstimate: number;
  highEstimateFormatted: string;

  /** Estimated Monthly Rental Yield */
  estimatedMonthlyRent: number;
  /** The range around the monthly rent, from the rent listings' spread (-6% / +6% without them). */
  lowMonthlyRent: number;
  highMonthlyRent: number;
  lowMonthlyRentFormatted: string;
  highMonthlyRentFormatted: string;
  estimatedMonthlyRentFormatted: string;
  grossRentalYieldPct: number;

  /** Price per sqft */
  pricePerSqft: number;
  pricePerSqftFormatted: string;
  areaAveragePricePerSqft: number;
  areaAveragePricePerSqftFormatted: string;
  pricePerSqftDeltaPct: number; // e.g. +6.5% vs area average

  /** Confidence assessment */
  confidenceScore: "high" | "medium" | "low";
  confidencePct: number;
  confidenceReason: string;
  confidenceBasis?: ConfidenceBasis;

  /** Dhaka Value Drivers Breakdown */
  valueDrivers: ValueDriverImpact[];
  breakdownFactors: PriceBreakdownFactors;

  /** 2-3 verified comparable listings */
  comparables: ComparableProperty[];

  /** Neighborhood market intelligence */
  marketMetric: AreaMarketMetric;

  /** Timestamp of calculation */
  generatedAt: string;
}

export interface ValuationApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}

export type ValuationStep = 1 | 2 | 3 | 4;
