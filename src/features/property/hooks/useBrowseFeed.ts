import { useQuery } from "@tanstack/react-query";
import { getProperties, getPropertiesInAreas } from "@/services/propertyApi";
import { toApiError } from "@/services/apiClient";
import { placeSearch, type AreaScope } from "../utils/areaScope";
import type { PropertyFilters } from "../types/property";
import { usePropertyFeed } from "./usePropertyFeed";

/** A neighbourhood and its sub-areas come back in one go: there are few listings per area. */
const AREA_PAGE_SIZE = 100;

/**
 * The request for one place that the API can answer in one go: a city (by
 * name), a distance around a centre, or free text. Area scopes go through
 * getPropertiesInAreas instead, one request per area id.
 */
export function withScope(filters: PropertyFilters, scope: AreaScope): PropertyFilters {
  return {
    ...filters,
    // `city` is not a filter the API accepts, it answers any value with
    // 400 "property city should not exist". A city is a district, which it does
    // filter on; when the area list has not said which district, search the name.
    ...(scope.kind === "city" && scope.districtId ? { district_id: scope.districtId } : {}),
    ...((scope.kind === "city" && !scope.districtId) || scope.kind === "text"
      ? {
          search: placeSearch(scope.kind === "city" ? scope.city : scope.text, filters.search),
        }
      : {}),
    ...(scope.kind === "radius" ? { lat: scope.lat, lng: scope.lng, radius: scope.radius } : {}),
  };
}

/**
 * How many listings a search would return, asked the same way the feed asks
 * for them, so the filter sheet's "Show all N results" matches the page that
 * opens behind it.
 */
export async function fetchBrowseTotal(filters: PropertyFilters, scope: AreaScope): Promise<number> {
  if (scope.kind === "areas") {
    return (await getPropertiesInAreas({ ...filters, limit: AREA_PAGE_SIZE }, scope.ids, scope.name)).total;
  }
  const response = await getProperties({ ...withScope(filters, scope), limit: 1 });
  return response.data?.total ?? 0;
}

/**
 * The browse screen's results. One place can mean one request (a city, or a
 * distance around a centre, both of which the API paginates) or several (an area
 * and its sub-areas, one request per area id, merged). `ready` holds the request
 * back until the area list has arrived, so the page never shows results for the
 * wrong place first.
 */
export function useBrowseFeed(filters: PropertyFilters, scope: AreaScope, ready: boolean) {
  const multiArea = scope.kind === "areas";

  const single = usePropertyFeed(withScope(filters, scope), { enabled: ready && !multiArea });

  const areaIds = scope.kind === "areas" ? scope.ids : [];
  const placeName = scope.kind === "areas" ? scope.name : undefined;
  const multi = useQuery({
    queryKey: ["properties", "areas", areaIds, placeName, filters],
    enabled: ready && multiArea,
    queryFn: () => getPropertiesInAreas({ ...filters, limit: AREA_PAGE_SIZE }, areaIds, placeName),
  });

  if (!multiArea) return single;

  return {
    total: multi.data?.total,
    properties: multi.data?.items ?? [],
    loading: multi.isPending,
    refreshing: multi.isRefetching,
    fetchingNextPage: false,
    isError: multi.isError,
    error: multi.error ? toApiError(multi.error).message : null,
    hasMore: false,
    loadMore: async () => undefined,
    refresh: multi.refetch,
  };
}
