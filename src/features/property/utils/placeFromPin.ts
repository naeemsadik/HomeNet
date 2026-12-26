import type { GeocodedPlace } from "@/services/geocodeApi";
import { inferAreaCity, normalizeCityName, resolveAreaMatch } from "@/lib/areaMatcher";
import type { AreaAtPoint } from "@/services/areaApi";
import type { Area } from "@/types/api";
import { knownAreaCenter, ownAreaCenter, type MapPoint } from "../constants/areaCenters";
import { resolveArea } from "./aiSearchFilters";

/** Administrative words that name a district around an area, not the area ("Gulshan Thana"). */
const NOISE = /\b(thana|upazila|upazilla|subdistrict|ward|union|division|district|metropolitan|city corporation)\b/gi;

/**
 * Which of HomeNet's areas the geocoder's neighbourhood names mean, or null.
 *
 * A numbered sub-area ("Sector 6") counts only when its parent ("Uttara") is
 * also named, because "Sector 6" alone appears in more than one part of Dhaka.
 */
export function areaFromPlace(place: GeocodedPlace, areas: Area[], cityHint?: string | null): Area | null {
  const matches = place.areaNames
    .map((name) => {
      const cleaned = name.replace(NOISE, " ").replace(/\s+/g, " ").trim();
      const direct = resolveArea(cleaned, areas);
      if (direct) return direct;
      const matched = resolveAreaMatch({
        query: cleaned,
        city: cityHint ?? null,
        areas,
      }).matchedArea;
      return matched;
    })
    .filter((area): area is Area => area !== null);

  for (const area of matches) {
    if (!area.parent_area_id) return area;
    // A sub-area is accepted only alongside its parent.
    if (matches.some((other) => other.id === area.parent_area_id)) return area;
  }
  return null;
}

const EARTH_RADIUS_KM = 6371;

export function distanceKm(a: MapPoint, b: MapPoint): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** How far a pin in an area can be from that area's centre. Mirpur and Uttara are this big. */
const NEIGHBOURHOOD_REACH_KM = 6;
const UPAZILA_REACH_KM = 45;

/**
 * The areas a name could mean at this pin. Bangladesh has a Kaliganj in several
 * districts, and a name that matches one across the country is a wrong answer.
 */
export function areasAround(point: MapPoint, areas: Area[], district?: string | null): Area[] {
  const here = normalizeCityName(district)?.toLowerCase();
  const inDistrict = (area: Area) => {
    const theirs = normalizeCityName(area.city)?.toLowerCase();
    return !here || !theirs || here === theirs;
  };
  return areas.filter((area) => {
    const centre = ownAreaCenter(area) ?? knownAreaCenter(area.id, area.name, areas);
    if (!centre) return inDistrict(area);
    const whole = area.level === "thana" || area.level === "upazila";
    // Google puts some edges of Dhaka in the next district, so a near neighbourhood counts whichever it is in.
    return distanceKm(point, centre) <= (whole ? UPAZILA_REACH_KM : NEIGHBOURHOOD_REACH_KM) && (!whole || inDistrict(area));
  });
}

/** A pin closer than this to a listed neighbourhood's centre is taken to be in it. */
export const NEAREST_AREA_LIMIT_KM = 2;

/** The listed neighbourhoods closest to a pin, nearest first. */
export function nearbyAreas(point: MapPoint, areas: Area[], limitKm = NEAREST_AREA_LIMIT_KM): Area[] {
  return areas
    // Neighbourhoods, not their numbered parts, and not a whole upazila, whose centre says little.
    .filter((area) => !area.parent_area_id && area.level !== "thana" && area.level !== "upazila")
    .map((area) => ({ area, centre: knownAreaCenter(area.id, area.name, areas) }))
    .flatMap(({ area, centre }) => (centre ? [{ area, km: distanceKm(point, centre) }] : []))
    .filter(({ km }) => km <= limitKm)
    .sort((a, b) => a.km - b.km)
    .map(({ area }) => area);
}

/**
 * The listed neighbourhood nearest to a pin, when one is close enough. A
 * suggestion for when the geocoder's names match nothing: the form says so and
 * lets the owner change it.
 */
export function nearestArea(point: MapPoint, areas: Area[]): Area | null {
  return nearbyAreas(point, areas)[0] ?? null;
}

const MAX_SUGGESTIONS = 4;

export interface AreaForPin {
  area: Area | null;
  /** "place": named by the map or inside its boundary. "nearest": only the closest one we list. */
  from: "place" | "nearest" | null;
  /** Other areas around the pin, for the owner to choose with one tap. */
  suggestions: Area[];
}

/**
 * The area to file a pin under, from everything known about it, best first:
 * 1. a neighbourhood the map names at the pin,
 * 2. the area the API finds from the official boundaries,
 * 3. the nearest neighbourhood we list,
 * 4. the upazila the map names.
 *
 * Any of them may be missing: the map service can fail, and an API without the
 * boundary lookup answers nothing.
 */
export function areaForPin(point: MapPoint, place: GeocodedPlace | null, atPoint: AreaAtPoint | null, areas: Area[]): AreaForPin {
  const around = areasAround(point, areas, place?.district);
  const named = place ? areaFromPlace(place, around) : null;
  const nearby = nearbyAreas(point, areas, NEAREST_AREA_LIMIT_KM * 2);
  const nearest = nearestArea(point, areas);
  const upazila = place?.upazila ? areaFromPlace({ address: "", areaNames: [place.upazila] }, around) : null;

  const area = named ?? atPoint?.area ?? nearest ?? upazila;
  const isNearest = !named && (atPoint?.area ? atPoint.match === "nearest" : area !== null && area === nearest);

  const suggestions = new Map<string, Area>();
  for (const other of [atPoint?.area, ...(atPoint?.alternatives ?? []), ...nearby, upazila]) {
    if (other && other.id !== area?.id) suggestions.set(other.id, other);
  }
  return {
    area,
    from: area ? (isNearest ? "nearest" : "place") : null,
    suggestions: [...suggestions.values()].slice(0, MAX_SUGGESTIONS),
  };
}

/** What this step has written into the form itself, as opposed to what the owner typed. */
export interface WrittenByPin {
  areaId: string | null;
  address: string | null;
}

export interface PinFillPatch {
  areaId?: string;
  areaName?: string;
  district?: string;
  address?: string;
}

/**
 * What to change in the form after a pin has been looked up.
 *
 * A box is filled only when it is empty or still holds what the pin put there,
 * so an owner's own entry is never replaced. When the new pin gives no area (or
 * no address), whatever an earlier pin put in that box is cleared rather than
 * left to describe a place the pin is no longer at.
 *
 * `areaFollowsPin` is set once the owner has moved the pin: the area then always
 * describes where the pin is, even if it was picked by hand or came from a draft.
 * The address the owner typed is still kept, since it holds the house and road.
 */
export function pinFillPatch(
  current: { areaId: string; address: string },
  written: WrittenByPin,
  area: Area | null,
  address: string | null,
  areaFollowsPin = false,
): { patch: PinFillPatch; written: WrittenByPin } {
  const patch: PinFillPatch = {};
  const next = { ...written };

  const areaIsOurs = areaFollowsPin || current.areaId === "" || current.areaId === written.areaId;
  if (area && areaIsOurs) {
    patch.areaId = area.id;
    patch.areaName = area.name;
    patch.district = inferAreaCity(area) ?? area.city ?? "";
    next.areaId = area.id;
  } else if (!area && current.areaId !== "" && areaIsOurs) {
    patch.areaId = "";
    patch.areaName = "";
    patch.district = "";
    next.areaId = null;
  }

  const addressIsOurs = current.address.trim() === "" || current.address === written.address;
  if (address && addressIsOurs) {
    patch.address = address;
    next.address = address;
  } else if (!address && current.address !== "" && current.address === written.address) {
    patch.address = "";
    next.address = null;
  }

  return { patch, written: next };
}
