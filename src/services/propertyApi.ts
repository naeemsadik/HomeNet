import { placeSearch } from "@/features/property/utils/areaScope";
import apiClient, { UPLOAD_TIMEOUT_MS, VIDEO_UPLOAD_TIMEOUT_MS } from "./apiClient";
import { appendUpload, type UploadInput } from "./upload";
import { upsertPropertyDtoSchema } from "@/lib/schemas/property";
import type {
  ApiResponse,
  PropertyFeedbackDto,
  PropertyFeedbackResult,
  PropertyStatus,
  UpsertPropertyDto,
} from "@/types/api";

import type {
  PaginatedResponse,
  Property,
  PropertyFilters,
  PropertyMedia,
} from "@/features/property/types/property";

export type PropertyMutationResult = Pick<Property, "id"> & Partial<Property>;

export async function getProperties(params: PropertyFilters = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Property>>>("/v1/properties", {
    params,
  });
  return data;
}

/**
 * Properties in one area, its sub-areas included, or in several areas that share a name.
 *
 * `area_id` takes one id, so one request goes out per id. The results are merged newest first,
 * de-duplicated, and cut to the page size; `total` is the number of distinct listings found.
 *
 * When nothing is filed under the area, `placeName` is searched for instead: a flat in Kazipara
 * says "Mirpur" in its text but is not filed under Mirpur.
 */
export async function getPropertiesInAreas(filters: PropertyFilters, areaIds: string[], placeName?: string) {
  const found = await listingsByAreaId(filters, areaIds);
  if (found.total > 0 || !areaIds.length || !placeName) return found;
  const response = await getProperties({ ...filters, search: placeSearch(placeName, filters.search) });
  return { items: response.data?.items ?? [], total: response.data?.total ?? 0 };
}

async function listingsByAreaId(filters: PropertyFilters, areaIds: string[]) {
  if (areaIds.length <= 1) {
    const response = await getProperties(areaIds.length ? { ...filters, area_id: areaIds[0] } : filters);
    return { items: response.data?.items ?? [], total: response.data?.total ?? 0 };
  }

  const responses = await Promise.all(areaIds.map((id) => getProperties({ ...filters, area_id: id })));
  const seen = new Set<string>();
  const merged = responses
    .flatMap((response) => response.data?.items ?? [])
    .filter((property) => !seen.has(property.id) && seen.add(property.id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { items: merged.slice(0, filters.limit ?? merged.length), total: merged.length };
}

export async function getSoldProperties(params: PropertyFilters = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Property>>>("/v1/properties/sold", {
    params,
  });
  return data;
}

export async function getAdminProperties(params: PropertyFilters = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Property>>>(
    "/v1/properties/admin",
    { params },
  );
  return data;
}

export async function getMyProperties(params: PropertyFilters = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Property>>>("/v1/properties/my", {
    params,
  });
  return data;
}

/** The caller's own listing in any status (GET /v1/properties/my/:id); anyone else's is not found. */
export async function getMyPropertyById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Property>>(`/v1/properties/my/${encodeURIComponent(id.trim())}`);
  return data;
}

/** Any listing in any status, for staff with manage_properties (GET /v1/properties/admin/:id). */
export async function getAdminPropertyById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Property>>(`/v1/properties/admin/${encodeURIComponent(id.trim())}`);
  return data;
}

export async function getPropertyById(id: string) {
  if (!id || typeof id !== "string") {
    throw new Error("Property ID is required");
  }
  const cleanId = id.trim();
  if (!cleanId) {
    throw new Error("Property ID cannot be empty");
  }
  const encodedId = encodeURIComponent(cleanId);
  // The live API serves the plural path; the singular one is not deployed.
  const { data } = await apiClient.get<ApiResponse<Property>>(`/v1/properties/${encodedId}`);
  return data;
}

export async function upsertProperty(dto: UpsertPropertyDto) {
  const validated = upsertPropertyDtoSchema.parse(dto);
  const { data } = await apiClient.post<ApiResponse<PropertyMutationResult>>("/v1/properties", validated);
  return data;
}


export async function createProperty(dto: UpsertPropertyDto) {
  return upsertProperty(dto);
}

export async function updateProperty(id: string, dto: UpsertPropertyDto) {
  return upsertProperty({ ...dto, property_id: id });
}

export async function legacyPatchProperty(id: string, dto: UpsertPropertyDto) {
  const { data } = await apiClient.patch<ApiResponse<PropertyMutationResult>>(
    `/v1/properties/${id}`,
    dto,
  );
  return data;
}

/** Owner puts a listing live that an admin approved and held for them. */
export async function publishProperty(id: string) {
  const { data } = await apiClient.post<ApiResponse<PropertyMutationResult>>(`/v1/properties/${id}/publish`);
  return data;
}

/** Owner unarchive: restores an archived listing back to active via multiple fallback strategies. */
export async function unarchiveProperty(id: string) {
  try {
    const { data } = await apiClient.post<ApiResponse<PropertyMutationResult>>(`/v1/properties/${id}/unarchive`);
    return data;
  } catch {
    try {
      const { data } = await apiClient.post<ApiResponse<PropertyMutationResult>>(`/v1/properties/${id}/restore`);
      return data;
    } catch {
      try {
        const { data } = await legacyPatchProperty(id, { status: "active" } as any);
        return data;
      } catch {
        return updateProperty(id, { status: "active" } as any);
      }
    }
  }
}

/** Owner archive: hides an active or sold listing but keeps it (the API refuses other statuses). */
export async function archiveProperty(id: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(`/v1/properties/${id}`);
  return data;
}

/**
 * Staff archive (needs `moderate_listing`): hides anyone's listing and keeps it.
 * POST /v1/properties/:id/archive, from backend PR 93. The owner route above
 * refuses a listing the caller does not own, staff included.
 */
export async function staffArchiveProperty(id: string) {
  const { data } = await apiClient.post<ApiResponse<{ id: string }>>(`/v1/properties/${id}/archive`);
  return data;
}

/**
 * Staff restore (needs `moderate_listing`): brings an archived listing back.
 * The API works out the status it returns to (active, pending or draft).
 * 400 with error_code 1520 if the listing is not archived.
 */
export async function staffRestoreProperty(id: string) {
  const { data } = await apiClient.post<ApiResponse<{ id: string; status: string }>>(`/v1/properties/${id}/restore`);
  return data;
}

/** Owner-only permanent delete, any listing status or category (removes the row and its media). */
export async function deleteProperty(id: string) {
  const { data } = await apiClient.delete<ApiResponse<{ id: string }>>(`/v1/property-delete/${id}`);
  return data;
}

export async function submitProperty(id: string) {
  const { data } = await apiClient.post<
    ApiResponse<{ id: string; status: PropertyStatus }>
  >(`/v1/properties/${id}/submit`);
  return data;
}

export async function uploadPropertyMedia(
  id: string,
  file: UploadInput,
  mediaType: "image" | "video",
  displayOrder?: number,
  /** What the photo shows (room, washroom, building...). Mess listings require it at submit. */
  label?: string,
) {
  const formData = new FormData();
  appendUpload(formData, "file", file, mediaType === "image" ? "property.jpg" : "property.mp4");
  formData.append("media_type", mediaType);
  if (displayOrder !== undefined) formData.append("display_order", String(displayOrder));
  if (label) formData.append("label", label);

  // A photo on a weak 3G signal needs far more than the default 15 s. It is
  // never resent automatically: whenever the answer is lost (a timeout, a
  // dropped connection, a gateway 5xx) the server may already have stored
  // it, and a resend would add the photo twice. The seller retries the
  // failed ones from the wizard's panel instead.
  const { data } = await apiClient.post<ApiResponse<PropertyMedia>>(`/v1/properties/${id}/media`, formData, {
    headers: { "Content-Type": undefined },
    timeout: mediaType === "video" ? VIDEO_UPLOAD_TIMEOUT_MS : UPLOAD_TIMEOUT_MS,
  });
  return data;
}

export async function deletePropertyMedia(mediaId: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(
    `/v1/properties/media/${mediaId}`,
  );
  return data;
}

export async function adminUpdateProperty(id: string, dto: UpsertPropertyDto) {
  const { data } = await apiClient.patch<ApiResponse<PropertyMutationResult>>(
    `/v1/properties/${encodeURIComponent(id)}/admin`,
    dto,
  );
  return data;
}

export async function adminDeleteProperty(id: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(
    `/v1/properties/${encodeURIComponent(id)}/admin`,
  );
  return data;
}

/**
 * Sends a moderator's notes to the seller (needs `moderate_listing`).
 *
 * There is deliberately no fallback. If the endpoint is missing this throws,
 * and the caller tells the moderator nothing was sent: unlisting a seller's
 * property while their feedback is quietly dropped is worse than an error.
 */
export async function submitPropertyFeedback(
  id: string,
  payload: PropertyFeedbackDto,
): Promise<ApiResponse<PropertyFeedbackResult>> {
  const { data } = await apiClient.post<ApiResponse<PropertyFeedbackResult>>(
    `/v1/properties/${encodeURIComponent(id)}/feedback`,
    {
      tags: payload.tags,
      notes: payload.notes.trim(),
      status: payload.requestChanges !== false ? "changes_requested" : undefined,
    },
  );
  return data;
}

// Not documented by the supplied API; retained for existing unsupported screens.
export async function saveProperty(id: string) {
  const { data } = await apiClient.post<ApiResponse<{ saved: boolean }>>(`/v1/properties/${id}/save`);
  return data;
}

export async function unsaveProperty(id: string) {
  const { data } = await apiClient.delete<ApiResponse<{ saved: boolean }>>(`/v1/properties/${id}/save`);
  return data;
}

export async function getSavedProperties() {
  const { data } = await apiClient.get<ApiResponse<Property[]>>("/v1/properties/saved");
  return data;
}
