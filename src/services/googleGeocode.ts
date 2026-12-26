import type { MapPoint } from "@/features/property/constants/areaCenters";
import type { GeocodedPlace } from "@/services/geocodeApi";
import { loadGoogleMaps } from "@/lib/googleMapsLoader";

/** The part of a Google Geocoder result this file reads. */
export interface GoogleGeocodeResult {
  /** What the result itself is: a shop, a road, a neighbourhood, a district... */
  types?: string[];
  address_components: { long_name: string; types: string[] }[];
}

const MAX_ADDRESS_LENGTH = 300; // the form's limit

// Neighbourhood-level components, narrowest first. Streets, shops and buildings do not name an area.
const AREA_TYPES = ["neighborhood", "sublocality_level_3", "sublocality_level_2", "sublocality_level_1", "sublocality", "locality"];

// Google mixes Bangla names into English answers. HomeNet's areas are listed in English.
const isBangla = (name: string) => /[\u0980-\u09ff]/.test(name);
/** "Unnamed Road" and road codes such as "N514" are no help in an address. */
const isUsefulRoad = (name: string) => !/^unnamed/i.test(name) && !/^[A-Z]{1,2}\d+$/.test(name);

function component(result: GoogleGeocodeResult | undefined, type: string): string | null {
  return result?.address_components?.find((c) => c.types.includes(type))?.long_name.trim() || null;
}

/**
 * The names the results give for one kind of place, best first. A result that is
 * itself that place ("Sector 7") contains the pin, so it goes before the shops and
 * buildings near the pin, which can lie across a boundary. English goes before Bangla.
 */
function namesOf(results: GoogleGeocodeResult[], type: string): string[] {
  const rank = (result: GoogleGeocodeResult, name: string) => (isBangla(name) ? 2 : 0) + (result.types?.includes(type) ? 0 : 1);
  const found = results
    .map((result) => ({ result, name: component(result, type) }))
    .filter((entry): entry is { result: GoogleGeocodeResult; name: string } => entry.name !== null)
    .sort((a, b) => rank(a.result, a.name) - rank(b.result, b.name));
  return [...new Set(found.map((entry) => entry.name))];
}

/** The building, house number and road. */
function streetOf(results: GoogleGeocodeResult[]): string[] {
  const roads = results.filter((result) => isUsefulRoad(component(result, "route") ?? "unnamed"));
  const source = roads.find((result) => !isBangla(component(result, "route") as string)) ?? roads[0];
  // The first result is the closest one. A building or number further down is somebody else's.
  const nearest = results[0];
  return [component(nearest, "premise"), source === nearest ? component(nearest, "street_number") : null, component(source, "route")].filter(
    (part): part is string => part !== null,
  );
}

/**
 * Reads a reverse geocode. null when it has nothing usable.
 *
 * Google answers with a list. The first entry is often a shop with no road and a
 * code such as "V99X+HJG", while the road, the sector and the upazila are in the
 * entries after it. So every entry is read, not only the first.
 */
export function parseGoogleGeocode(results: GoogleGeocodeResult[] | null | undefined): GeocodedPlace | null {
  if (!results?.length) return null;

  const byType = AREA_TYPES.map((type) => namesOf(results, type)).filter((names) => names.length > 0);
  const best = [...new Set(byType.map((names) => names[0]))];
  // A second name for the same kind of place is a spare, for when HomeNet does not list the first.
  const spare = byType.flatMap((names) => names.slice(1, 2));
  const areaNames = [...new Set([...best, ...spare])];

  // The street first, then the neighbourhood names narrowest to widest, without repeats.
  const seen = new Set<string>();
  const address = [...streetOf(results), ...best]
    .filter((part) => !seen.has(part.toLowerCase()) && seen.add(part.toLowerCase()))
    .join(", ")
    .slice(0, MAX_ADDRESS_LENGTH);

  const upazila = namesOf(results, "administrative_area_level_3")[0] ?? null;
  const district = namesOf(results, "administrative_area_level_2")[0] ?? null;
  return address || areaNames.length || upazila ? { address, areaNames, upazila, district } : null;
}

const cache = new Map<string, GeocodedPlace | null>();

/**
 * Looks up what is at a pin with Google's Geocoder. Throws when Google cannot be
 * reached or refuses (the caller falls back to OpenStreetMap); resolves null when
 * it has no answer for the spot.
 */
export async function googleReverseGeocode(point: MapPoint): Promise<GeocodedPlace | null> {
  // About 10 m: dragging a pin around one spot asks only once.
  const key = `${point.lat.toFixed(4)},${point.lng.toFixed(4)}`;
  if (cache.has(key)) return cache.get(key) ?? null;

  await loadGoogleMaps();
  const { Geocoder } = (await google.maps.importLibrary("geocoding")) as google.maps.GeocodingLibrary;
  try {
    const { results } = await new Geocoder().geocode({ location: point });
    const place = parseGoogleGeocode(results as unknown as GoogleGeocodeResult[]);
    cache.set(key, place);
    return place;
  } catch (error) {
    // Google answers ZERO_RESULTS by rejecting; that is "no answer", not a failure.
    if ((error as { code?: string }).code === "ZERO_RESULTS") {
      cache.set(key, null);
      return null;
    }
    throw error;
  }
}

/** For tests. */
export function clearGoogleGeocodeCache() {
  cache.clear();
}
