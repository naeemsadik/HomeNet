/**
 * One filter model for the hero, the inline filter bar and the filters modal.
 *
 * Before this there were two: `FilterState` (hero + modal) and
 * `RightmoveFilters` (Browse). Nothing converted between them, so a search
 * crossed the gap half-translated, bathrooms were written to the URL and never
 * read back, and the hero's badge counted amenities it never sent.
 *
 * The URL is the only durable state. These helpers are the conversions in and
 * out of it, plus the two passes that actually filter: `toApiFilters` for what
 * the API can do, and `applyClientFilters` for what it cannot.
 */
import { filterAddedSince } from "./addedToSite";
import { inferAreaCity, isKnownBangladeshCity, isNationwideValue, normalizeCityName } from "@/lib/areaMatcher";

// Re-exported so the filter model stays the one import point for callers.
export { filterAddedSince } from "./addedToSite";
import type { Property, PropertyFilters } from "../types/property";
import type { Area, PropertyType } from "@/types/api";
import { BILLBOARD_SUBTYPE } from "@/features/billboard/billboard";
import { parseSearchQuery, textWithoutArea } from "./searchQuery";

export type SearchPurpose = "all" | "sale" | "rent" | "short-let" | "billboard";

/** Purposes whose closed listings were let, not sold. */
export const isRentLikePurpose = (purpose: SearchPurpose): boolean =>
  purpose === "rent" || purpose === "short-let" || purpose === "billboard";

/**
 * Whether a search wants listings that are still open, ones that have closed,
 * or both.
 *
 * This is a separate axis from `purpose`, and deliberately so. "Sold" used to
 * be a fifth purpose, which meant choosing it threw away the listing type: a
 * sold search sent no `listing_type` at all, so /buy would have returned
 * closed rentals. Availability now sits alongside the listing type rather
 * than replacing it.
 *
 * "any" is the old "include sold" checkbox: an otherwise active list widened
 * to carry closed listings too.
 */
export type Availability = "available" | "closed" | "any";

export interface SearchFilters {
  purpose: SearchPurpose;
  query: string;
  /** Step 1 nationwide filter: city/district (e.g. "Dhaka", "Bogura"); "" means all of Bangladesh. */
  city: string;
  /**
   * Step 2 sub-area/neighbourhood within `city` (e.g. "Gulshan", "Adabar");
   * "" means all areas in the selected city (or all of Bangladesh when city is "").
   */
  area: string;
  /** Optional Google Place coordinates used as proximity fallback when no exact DB area matches. */
  lat: string;
  lng: string;
  radius: string;
  /** "all" or an API PropertyType: residential, commercial, land, parking. */
  propertyType: string;
  /** "", "24h", "3d", "7d", "14d", applied client-side. */
  addedToSite: string;
  availability: Availability;
  verifiedOnly: boolean;
  minPrice: string;
  maxPrice: string;
  minBedrooms: string;
  maxBedrooms: string;
  minBathrooms: string;
  maxBathrooms: string;
  /** Square feet, the API's min_area / max_area. */
  minSize: string;
  maxSize: string;
  /** Amenity keys, as listings store them: lift, parking, generator, … */
  amenities: string[];
}

export const defaultSearchFilters: SearchFilters = {
  purpose: "all",
  query: "",
  city: "",
  area: "",
  lat: "",
  lng: "",
  radius: "",
  propertyType: "all",
  addedToSite: "",
  availability: "available",
  verifiedOnly: false,
  minPrice: "",
  maxPrice: "",
  minBedrooms: "",
  maxBedrooms: "",
  minBathrooms: "",
  maxBathrooms: "",
  minSize: "",
  maxSize: "",
  amenities: [],
};

/**
 * Maps a `?type=` URL value onto a property type choice: the API's PropertyType
 * enum, or "apartment" or "house", which toApiFilters sends as a subtype.
 */
const API_PROPERTY_TYPES = ["residential", "commercial", "land", "parking"];
const RESIDENTIAL_SUBTYPES: Record<string, string> = { apartment: "apartment", flat: "apartment", house: "house", villa: "house" };

export function toPropertyTypeFilter(raw?: string): string {
  const value = raw?.toLowerCase();
  if (!value) return "all";
  if (API_PROPERTY_TYPES.includes(value)) return value;
  return RESIDENTIAL_SUBTYPES[value] ?? "all";
}

/**
 * Reads a price the way a person writes one. Links and hand-typed values carry
 * "50 lakh", "1.5cr" and "৳25,00,000"; the dropdowns carry plain numbers.
 */
export function parsePriceToNumber(val: string): number | undefined {
  if (!val || !val.trim()) return undefined;
  const clean = val.toLowerCase().replace(/[,৳\s]/g, "");
  if (clean.endsWith("cr") || clean.endsWith("crore")) {
    const num = parseFloat(clean.replace(/cr|crore/, ""));
    return !isNaN(num) ? num * 10000000 : undefined;
  }
  if (clean.endsWith("lakh") || clean.endsWith("lac") || clean.endsWith("l")) {
    const num = parseFloat(clean.replace(/lakh|lac|l/, ""));
    return !isNaN(num) ? num * 100000 : undefined;
  }
  const parsed = parseFloat(clean);
  return !isNaN(parsed) ? parsed : undefined;
}

/** Prices become plain number strings so a dropdown can match them. */
function normalizePrice(raw?: string): string {
  const parsed = parsePriceToNumber(raw ?? "");
  return parsed === undefined ? "" : String(parsed);
}

/** A whole, positive count, or "", guards against `?bedrooms=abc`. */
function normalizeCount(raw?: string): string {
  if (!raw) return "";
  const parsed = parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? String(parsed) : "";
}

/** expo-router hands back `string | string[] | undefined`. */
type ParamValue = string | string[] | undefined;
export type SearchParams = Record<string, ParamValue>;

function one(value: ParamValue): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export interface ParamContext {
  /** The route's own intent: /buy, /rent or /billboards. */
  mode?: "buy" | "rent" | "billboard";
  /** Pins the area, for the /buy/<area> and /rent/<area> landing pages. */
  fixedLocation?: string;
  /**
   * The known areas. With them, words typed into the search box that are exactly
   * an area's name are read as that area, so the filter bar shows it.
   */
  areas?: Area[];
}

/**
 * A search typed as a place ("Dhaka", "Gulshan") is a place, not words to look for
 * in listing text. Left as text it found nothing and the filter bar still read
 * "All cities", so the page and the bar disagreed about where we were searching.
 * Only an exact city name, or an exact and unambiguous area name, is promoted.
 */
export function placeFromQuery(
  query: string,
  areas: Area[] = [],
): { city: string; area: string } | null {
  const text = query.trim();
  if (!text) return null;
  if (isKnownBangladeshCity(text)) return { city: normalizeCityName(text) || text, area: "" };
  const matches = areas.filter((a) => a.name.trim().toLowerCase() === text.toLowerCase());
  if (matches.length !== 1) return null;
  const [match] = matches;
  return { city: inferAreaCity(match) ?? match.city ?? "", area: match.name };
}

/** True when the URL asks for the filters modal to be open. */
export function isFiltersModalRequested(params: SearchParams): boolean {
  const filters = one(params.filters);
  return filters === "open" || filters === "true" || one(params.modal) === "filters";
}

export function filtersFromParams(
  params: SearchParams,
  { mode, fixedLocation, areas }: ParamContext = {},
): SearchFilters {
  const status = one(params.status);
  const listingType = one(params.listing_type);
  const subtype = one(params.subtype);

  // /billboards is one kind of listing, so nothing in the link changes it.
  const isBillboard = mode === "billboard";
  const purpose: SearchPurpose = isBillboard
    ? "billboard"
    : subtype === "short-let" || listingType === "short_let"
      ? "short-let"
      : listingType === "rent" || mode === "rent"
      ? "rent"
      : listingType === "sale" || mode === "buy"
      ? "sale"
      : "all";

  const amenities = (isBillboard ? "" : one(params.amenities) ?? "")
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean);

  const rawCity = one(params.city) || "";
  const rawLocation = one(params.location) || "";
  const parsedCity = rawCity && !isNationwideValue(rawCity) ? normalizeCityName(rawCity) || rawCity.trim() : "";

  let city = parsedCity;
  let area = fixedLocation || "";

  if (!fixedLocation) {
    if (rawLocation && !isNationwideValue(rawLocation)) {
      if (!city && isKnownBangladeshCity(rawLocation)) {
        // Legacy city links (e.g. ?location=Dhaka) promote cleanly into Step 1 city
        city = normalizeCityName(rawLocation) || rawLocation.trim();
        area = "";
      } else {
        area = rawLocation.trim();
        if (!city) {
          const inferred = inferAreaCity({ id: "", name: area, city: null, parent_area_id: null });
          if (inferred) city = inferred;
        }
      }
    }
  }

  let query = one(params.query) || one(params.search) || "";
  if (!query && one(params.condition) === "new") {
    query = "new";
  }
  if (!query && one(params.subtype) === "student") {
    query = "student";
  }
  if (!fixedLocation && !city && !area) {
    const place = placeFromQuery(query, areas);
    if (place) {
      city = place.city;
      area = place.area;
      query = "";
    }
  }

  // `/rent` writes `status=rented` because that is the word a tenant reads.
  // The backend has no such status — it answers 400 — so the word stops here
  // and `toApiFilters` is the only place that decides what the API is sent.
  const availability: Availability =
    status === "sold" || status === "rented"
      ? "closed"
      : one(params.include_sold) === "true"
      ? "any"
      : "available";

  return {
    purpose,
    query,
    city,
    area,
    lat: one(params.lat) || "",
    lng: one(params.lng) || "",
    radius: one(params.radius) || "",
    propertyType: isBillboard ? "all" : toPropertyTypeFilter(one(params.type) || one(params.category)),
    addedToSite: one(params.added) || "",
    availability,
    verifiedOnly: one(params.is_verified) === "true",
    minPrice: normalizePrice(one(params.min_price)),
    maxPrice: normalizePrice(one(params.max_price)),
    // The hero sends `bedrooms=4` meaning "4 or more".
    minBedrooms: isBillboard ? "" : normalizeCount(one(params.bedrooms)),
    maxBedrooms: isBillboard ? "" : normalizeCount(one(params.max_bedrooms)),
    minBathrooms: isBillboard ? "" : normalizeCount(one(params.bathrooms)),
    maxBathrooms: isBillboard ? "" : normalizeCount(one(params.max_bathrooms)),
    minSize: normalizeCount(one(params.min_area)),
    maxSize: normalizeCount(one(params.max_area)),
    amenities,
  };
}

export interface ToParamsContext {
  /** On a pinned-area page the area lives in the path, never the query. */
  fixedLocation?: string;
}

/**
 * The inverse of `filtersFromParams`, so a filter change can be written to the
 * URL and read back identically. Empty values are left out rather than written
 * as blanks.
 */
export function filtersToParams(
  filters: SearchFilters,
  { fixedLocation }: ToParamsContext = {},
): Record<string, string> {
  const params: Record<string, string> = {};

  if (filters.query.trim()) params.query = filters.query.trim();

  if (filters.purpose === "short-let") {
    params.subtype = "short-let";
    params.listing_type = "short_let";
  } else if (filters.purpose === "rent" || filters.purpose === "sale") {
    params.listing_type = filters.purpose;
  }

  if (!fixedLocation && filters.city.trim()) params.city = filters.city.trim();
  if (!fixedLocation && filters.area.trim()) params.location = filters.area.trim();
  if (filters.lat.trim() && filters.lng.trim()) {
    params.lat = filters.lat.trim();
    params.lng = filters.lng.trim();
  }
  if (filters.propertyType && filters.propertyType !== "all") params.type = filters.propertyType;
  if (filters.radius) params.radius = filters.radius;
  if (filters.addedToSite) params.added = filters.addedToSite;
  // "Rented" on a rental route, "Sold" on a sale route: the URL says what the
  // reader sees on the page. Both mean status=sold to the API.
  if (filters.availability === "closed") {
    params.status =
      isRentLikePurpose(filters.purpose) ? "rented" : "sold";
  } else if (filters.availability === "any") {
    params.include_sold = "true";
  }
  if (filters.verifiedOnly) params.is_verified = "true";
  if (filters.minPrice) params.min_price = filters.minPrice;
  if (filters.maxPrice) params.max_price = filters.maxPrice;
  if (filters.minBedrooms) params.bedrooms = filters.minBedrooms;
  if (filters.maxBedrooms) params.max_bedrooms = filters.maxBedrooms;
  if (filters.minBathrooms) params.bathrooms = filters.minBathrooms;
  if (filters.maxBathrooms) params.max_bathrooms = filters.maxBathrooms;
  if (filters.minSize) params.min_area = filters.minSize;
  if (filters.maxSize) params.max_area = filters.maxSize;
  if (filters.amenities.length) params.amenities = filters.amenities.join(",");

  return params;
}

/**
 * Every query param these helpers own. `router.setParams` merges rather than
 * replaces, so clearing a filter has to write an empty value for its param,
 * otherwise the old one survives in the URL and comes straight back.
 */
export const FILTER_PARAM_KEYS = [
  "query",
  "search",
  "status",
  "listing_type",
  "subtype",
  "city",
  "location",
  "lat",
  "lng",
  "type",
  "category",
  "condition",
  "radius",
  "added",
  "include_sold",
  "is_verified",
  "min_price",
  "max_price",
  "bedrooms",
  "max_bedrooms",
  "bathrooms",
  "max_bathrooms",
  "min_area",
  "max_area",
  "amenities",
] as const;

/**
 * `filtersToParams`, plus an empty value for each param that is in the URL now
 * and should not be after. Blanking only those keeps a shared link to the
 * tidy handful a search actually uses, rather than every param this file owns.
 */
export function filtersToParamPatch(
  filters: SearchFilters,
  { current, ...context }: ToParamsContext & { current?: SearchParams } = {},
): Record<string, string> {
  const written = filtersToParams(filters, context);
  const patch: Record<string, string> = { ...written };
  for (const key of FILTER_PARAM_KEYS) {
    if (written[key] !== undefined) continue;
    const existing = current ? one(current[key]) : undefined;
    // No `current` given: blank everything, since nothing says what is there.
    if (!current || (existing !== undefined && existing !== "")) patch[key] = "";
  }
  return patch;
}

/** Numeric value of a range end, or undefined when unset or unreadable. */
function num(value: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * A min above its max matches nothing, which reads as "broken" rather than
 * "empty". A hand-edited URL is the only way to get here, so the pair is
 * swapped into the search the person plainly meant.
 */
function orderedPair(minRaw: string, maxRaw: string): [number | undefined, number | undefined] {
  const min = num(minRaw);
  const max = num(maxRaw);
  if (min !== undefined && max !== undefined && min > max) return [max, min];
  return [min, max];
}

/** Filters the API cannot apply, so the fetch has to be widened for them. */
export function hasClientFilters(filters: SearchFilters): boolean {
  return (
    Boolean(filters.addedToSite) ||
    filters.amenities.length > 0 ||
    // The API takes `bedrooms`/`bathrooms` as minimums only.
    Boolean(filters.maxBathrooms) ||
    Boolean(filters.maxBedrooms)
  );
}

/**
 * The other kind of search the typed words ask for: "flat vara" on a page of homes for sale is
 * a search for rent. null when the words agree with the page or say nothing about it.
 */
export function typedPurposeElsewhere(filters: Pick<SearchFilters, "query" | "purpose">): "rent" | "sale" | null {
  const typed = parseSearchQuery(filters.query);
  // Billboards are only rented, and are searched for from any page.
  if (!typed.purpose || typed.unlisted === "billboard") return null;
  if (filters.purpose === "sale" && typed.purpose === "rent") return "rent";
  if ((filters.purpose === "rent" || filters.purpose === "short-let") && typed.purpose === "sale") return "sale";
  return null;
}

export function toApiFilters(filters: SearchFilters): PropertyFilters {
  const [minPrice, maxPrice] = orderedPair(filters.minPrice, filters.maxPrice);
  const [minBedrooms] = orderedPair(filters.minBedrooms, filters.maxBedrooms);
  const [minBathrooms] = orderedPair(filters.minBathrooms, filters.maxBathrooms);
  const [minSize, maxSize] = orderedPair(filters.minSize, filters.maxSize);

  const isShortLet = filters.purpose === "short-let";
  const isBillboard = filters.purpose === "billboard";

  // "basa vara badda" is a type and an area, not text the API can match:
  // see searchQuery.ts. A type picked in the filters wins over one typed.
  // Words that ask for the other kind of search stay as text: without them the page would show
  // homes for sale to someone who typed "vara". The search box itself opens the right page.
  const text = filters.query.trim();
  const typed = typedPurposeElsewhere(filters)
    ? { ...parseSearchQuery(""), text, search: text }
    : parseSearchQuery(filters.query);
  const isBillboardSearch = isBillboard || typed.unlisted === "billboard";
  const propertyType =
    !filters.propertyType || filters.propertyType === "all" ? (typed.propertyType ?? filters.propertyType) : filters.propertyType;
  const areaMatchesFilter = Boolean(
    typed.areaName && filters.area && typed.areaName.toLowerCase() === filters.area.trim().toLowerCase(),
  );
  const search = (areaMatchesFilter ? textWithoutArea(typed) : null) ?? typed.search;

  const residentialSubtype = isBillboardSearch ? undefined : RESIDENTIAL_SUBTYPES[propertyType?.toLowerCase()];
  // A holiday stay is stored without "apartment" or "house", so asking for one would match none.
  const subtypeParam = isBillboardSearch ? BILLBOARD_SUBTYPE : isShortLet ? undefined : residentialSubtype;

  return {
    listing_type:
      filters.purpose === "sale" && !isBillboardSearch
        ? ("sale" as const)
        : isShortLet
        ? ("short_let" as const)
        : filters.purpose === "rent" || isBillboardSearch
        ? ("rent" as const)
        : undefined,
    search: search || undefined,
    ...(subtypeParam ? { subtype: subtypeParam } : {}),
    type: isBillboardSearch
      ? ("commercial" as const)
      : propertyType === "all" || !propertyType
        ? undefined
        : residentialSubtype
        ? ("residential" as const)
        : (propertyType.toLowerCase() as PropertyType),
    bedrooms: minBedrooms,
    bathrooms: minBathrooms,
    min_price: minPrice,
    max_price: maxPrice,
    min_area: minSize,
    max_area: maxSize,
    // The one place a status reaches the API. `closed` is sent as "sold" for
    // every listing type, because that is the only closed status the backend
    // accepts — it answers 400 to "rented". The label the reader sees comes
    // from the listing type instead (see `closedStatusLabelKey`).
    status:
      filters.availability === "closed"
        ? ("sold" as const)
        : filters.availability === "any"
        ? undefined
        : ("active" as const),
    is_verified: filters.verifiedOnly ? true : undefined,
    // A client-side pass can only narrow what it was given, so it needs a
    // wider page to work from or the first screen comes back nearly empty.
    limit: hasClientFilters(filters) ? 100 : 20,
  };
}

/** A room count a listing reports, wherever it keeps it. */
function roomCountOf(property: Property, key: "bedrooms" | "bathrooms"): number | undefined {
  const direct = property[key];
  if (typeof direct === "number") return direct;
  const fromAmenities = property.amenities?.[key];
  return typeof fromAmenities === "number" ? fromAmenities : undefined;
}

/**
 * The pass that runs after the fetch, for everything the API cannot filter.
 * Like `filterAddedSince`, a listing that cannot answer an active filter is
 * left out rather than let through.
 */
export function applyClientFilters(items: Property[], filters: SearchFilters): Property[] {
  let results = items;

  // Belt and braces on the closed view. A check against production on
  // 2026-11-26 showed `status=sold` honoured alongside `listing_type`
  // (sale -> 0 results, rent -> 3), so this no longer filters anything out —
  // but presenting an active listing as a completed deal is the one mistake
  // worth paying a cheap pass to avoid.
  if (filters.availability === "closed") {
    results = results.filter((property) => property.status === "sold");
  }

  results = filterAddedSince(results, filters.addedToSite);

  if (filters.amenities.length) {
    results = results.filter((property) => {
      const amenities = property.amenities;
      if (!amenities) return false;
      return filters.amenities.every((key) => Boolean(amenities[key]));
    });
  }

  // The API's `bedrooms` / `bathrooms` are minimums, so both ceilings are ours.
  for (const key of ["bedrooms", "bathrooms"] as const) {
    const ceiling = num(key === "bedrooms" ? filters.maxBedrooms : filters.maxBathrooms);
    if (ceiling === undefined) continue;
    results = results.filter((property) => {
      const count = roomCountOf(property, key);
      return count !== undefined && count <= ceiling;
    });
  }

  return results;
}

/**
 * The one count every filter badge uses. One per active group, so ticking three
 * amenities reads as one filter, which is what it is. Purpose, query and area
 * are the search itself, not filters on it.
 */
export function countActiveFilters(filters: SearchFilters): number {
  let count = 0;
  if (filters.minPrice || filters.maxPrice) count++;
  if (filters.minBedrooms || filters.maxBedrooms) count++;
  if (filters.minBathrooms || filters.maxBathrooms) count++;
  if (filters.minSize || filters.maxSize) count++;
  if (filters.propertyType && filters.propertyType !== "all") count++;
  if (filters.addedToSite) count++;
  if (filters.amenities.length) count++;
  if (filters.verifiedOnly) count++;
  // Availability is not a filter the person added: it is which of the two
  // views they are on, and it has its own control. Counting it made simply
  // switching to Sold read as "1 filter applied", with a Reset button
  // offering to clear something they had not set.
  if (filters.radius) count++;
  return count;
}

/**
 * Keeps a range pair valid. Changing one end past the other clears the other
 * end rather than silently producing a search that matches nothing.
 */
export function clampRange(
  min: string,
  max: string,
  changed: "min" | "max",
): { min: string; max: string } {
  const minNum = num(min);
  const maxNum = num(max);
  if (minNum === undefined || maxNum === undefined || minNum <= maxNum) {
    return { min, max };
  }
  return changed === "min" ? { min, max: "" } : { min: "", max };
}

/**
 * Reset keeps the page's own intent: the purpose a /buy or /rent route implies,
 * and the area pinned by a /buy/<area> page. Clearing those would navigate the
 * person off the page they are on.
 */
export function resetSearchFilters(
  filters: SearchFilters,
  { fixedLocation }: ToParamsContext = {},
): SearchFilters {
  return {
    ...defaultSearchFilters,
    purpose: filters.purpose,
    city: "",
    area: fixedLocation || "",
  };
}
