import axios from "axios";
import apiClient, { ApiError, toApiError } from "./apiClient";
import { isValidCoordinatePair, roundResolveCoord } from "@/lib/coordinates";
import type {
  ApiResponse,
  Area,
  AreaDetail,
  AreaListResponse,
  CreateAreaDto,
  UpdateAreaDto,
} from "@/types/api";

export { isValidCoordinatePair, roundResolveCoord };

export const AREA_SEARCH_MAX_LENGTH = 100;
const MAX_RESOLVE_ALTERNATIVES = 5;

export interface FetchAreasParams {
  /** Only the areas of one district (what the site calls a city). */
  district_id?: string;
  /** Only the areas of one division. */
  division_id?: string;
  parent_area_id?: string;
  search?: string;
  page?: number;
  limit?: number;
  /** Ask the backend to include `listing_count` on each area. */
  with_listings?: boolean;
}

/** An area as the API sends it: it belongs to a district, which carries the name the site shows as the city. */
export type ApiArea = Omit<Area, "city"> & {
  city?: string | null;
  district?: { id: string; name: string; division_id?: string | null } | null;
};

/**
 * The API has no `city` on an area. The district it sits in is the city: Dhaka,
 * Gazipur, Bogura. Reading that here means everything downstream (the city picker,
 * scoping an area list to a city, the city's listings) works from what the API says
 * and not from a guess at the area's name.
 *
 * Also defensively normalizes `aliases`, `name_bn`, `level`, and `listing_count`
 * on read responses without crashing on unexpected backend payloads.
 */
export function normalizeArea<T extends ApiArea>(raw: T): Omit<T, "district"> & Area {
  const { district, listing_count: rawListingCount, ...rest } = raw;
  const aliases = Array.isArray(raw.aliases)
    ? raw.aliases.filter((a): a is string => typeof a === "string" && a.trim().length > 0).map((a) => a.trim())
    : [];
  const nameBn =
    typeof raw.name_bn === "string" && raw.name_bn.trim().length > 0
      ? raw.name_bn.trim()
      : null;
  const rawLevel: unknown = raw.level;
  const level =
    rawLevel === "neighbourhood" || rawLevel === "thana" || rawLevel === "upazila"
      ? rawLevel
      : typeof rawLevel === "string" && rawLevel.trim().length > 0
        ? (rawLevel.trim() as Area["level"])
        : null;
  const listingCount =
    typeof rawListingCount === "number" && Number.isFinite(rawListingCount) && rawListingCount >= 0
      ? rawListingCount
      : undefined;

  return {
    ...rest,
    aliases,
    name_bn: nameBn,
    level,
    ...(listingCount !== undefined ? { listing_count: listingCount } : {}),
    city: raw.city ?? district?.name ?? null,
    district_id: raw.district_id ?? district?.id ?? null,
    division_id: raw.division_id ?? district?.division_id ?? null,
  } as Omit<T, "district"> & Area;
}

function sanitizeAreaSearchParam(raw: string | undefined): string | undefined {
  if (typeof raw !== "string") return undefined;
  const normalized = raw.normalize("NFC").trim().slice(0, AREA_SEARCH_MAX_LENGTH);
  return normalized.length > 0 ? normalized : undefined;
}

export async function fetchAreas(params: FetchAreasParams = {}) {
  const sanitizedSearch = sanitizeAreaSearchParam(params.search);
  const cleanParams: FetchAreasParams = {
    ...params,
    ...(sanitizedSearch !== undefined ? { search: sanitizedSearch } : {}),
  };
  if (sanitizedSearch === undefined) delete cleanParams.search;

  const { data } = await apiClient.get<ApiResponse<Omit<AreaListResponse, "items"> & { items: ApiArea[] }>>(
    "/v1/areas",
    { params: cleanParams },
  );
  return { ...data, data: data.data ? { ...data.data, items: data.data.items.map(normalizeArea) } : data.data } as ApiResponse<AreaListResponse>;
}

export async function fetchArea(id: string) {
  const { data } = await apiClient.get<ApiResponse<ApiArea & Omit<AreaDetail, keyof Area>>>(`/v1/areas/${id}`);
  return { ...data, data: data.data ? normalizeArea(data.data) : data.data } as ApiResponse<AreaDetail>;
}

export async function fetchAreaChildren(id: string) {
  const { data } = await apiClient.get<ApiResponse<ApiArea[]>>(`/v1/areas/${id}/children`);
  return { ...data, data: data.data ? data.data.map(normalizeArea) : data.data } as ApiResponse<Area[]>;
}

/** What the API says is at a point. */
export interface AreaAtPoint {
  /** False when the coordinates fall outside Bangladesh. */
  inside_bangladesh?: boolean;
  /** Top-level district returned by `/v1/areas/resolve`, or null outside Bangladesh. */
  district?: { id: string; name: string; division_id?: string | null } | null;
  /** The area to file a listing under, or null outside Bangladesh. */
  area: Area | null;
  /** Whether the point is inside that area's boundary, nearest to its centre, or outside Bangladesh. */
  match: "boundary" | "nearest" | "none";
  /** Distance in km from the point to the matched area (`0` when `match === "boundary"`, `null` when `"none"`). */
  distance_km?: number | null;
  /** Up to 5 other areas around the point in the same district, nearest first. */
  alternatives: Area[];
}

function isAbortError(error: unknown): boolean {
  if (axios.isCancel(error)) return true;
  const e = error as { code?: string; name?: string } | null;
  return e?.code === "ERR_CANCELED" || e?.name === "AbortError";
}

/** The area at a point, worked out by the API from the official boundaries. */
export async function fetchAreaAtPoint(
  point: { lat: number; lng: number },
  options?: { signal?: AbortSignal },
): Promise<AreaAtPoint> {
  if (!point || !isValidCoordinatePair(point.lat, point.lng)) {
    throw new ApiError("Invalid coordinates", 400, 1001);
  }

  const lat = roundResolveCoord(point.lat);
  const lng = roundResolveCoord(point.lng);

  try {
    const { data } = await apiClient.get<
      ApiResponse<{
        inside_bangladesh?: boolean;
        district?: { id: string; name: string; division_id?: string | null } | null;
        area: ApiArea | null;
        match: AreaAtPoint["match"];
        distance_km?: number | null;
        alternatives?: ApiArea[];
      }>
    >("/v1/areas/resolve", {
      params: { lat, lng },
      signal: options?.signal,
      timeout: 8_000,
    });
    const found = data.data;
    const match = found?.match ?? "none";
    const insideBangladesh = found?.inside_bangladesh ?? (match !== "none");
    const rawAlts = Array.isArray(found?.alternatives) ? found.alternatives : [];

    return {
      inside_bangladesh: insideBangladesh,
      district: found?.district ?? null,
      area: found?.area ? normalizeArea(found.area) : null,
      match,
      distance_km: typeof found?.distance_km === "number" && Number.isFinite(found.distance_km) ? found.distance_km : null,
      alternatives: rawAlts.slice(0, MAX_RESOLVE_ALTERNATIVES).map(normalizeArea),
    };
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw toApiError(error);
  }
}

export async function createArea(dto: CreateAreaDto) {
  const { data } = await apiClient.post<ApiResponse<Pick<Area, "id" | "name">>>(
    "/v1/areas",
    dto,
  );
  return data;
}

export async function updateArea(id: string, dto: UpdateAreaDto) {
  const { data } = await apiClient.patch<ApiResponse<Pick<Area, "id">>>(
    `/v1/areas/${id}`,
    dto,
  );
  return data;
}

export async function deleteArea(id: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(`/v1/areas/${id}`);
  return data;
}
