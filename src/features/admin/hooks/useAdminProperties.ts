import { keepPreviousData, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminDeleteProperty,
  adminUpdateProperty,
  getAdminProperties,
} from "@/services/propertyApi";
import { getMessModeration, moderateMess } from "@/features/mess/api/messApi";
import type { MessModerationRow } from "@/features/mess/types/mess";
import { isMessSubtype } from "@/lib/listingPath";
import type {
  PropertyAdminItem,
  PropertyAdminListResponse,
  PropertyAdminFilters,
} from "../types/admin";

/**
 * A mess queue row in the shape the admin list draws. The price is the
 * cheapest open seat's monthly rent (bills not included), and the cover is
 * the only photo sent.
 */
function messRowToAdminItem(row: MessModerationRow): PropertyAdminItem {
  return {
    id: row.id,
    title: row.title,
    subtype: row.subtype,
    status: row.status,
    is_verified: row.is_verified,
    ready_to_publish: row.ready_to_publish,
    price: row.rent_from,
    price_currency: "BDT",
    created_at: row.created_at,
    updated_at: row.updated_at,
    area: row.area,
    user: row.lister ?? undefined,
    media: row.cover ? [{ id: `${row.id}-cover`, url: row.cover.url }] : [],
  };
}

export const ADMIN_PROPERTIES_PAGE_SIZE = 20;

/**
 * One page of the admin listing table. The mess filter reads the mess queue
 * (GET /v1/mess/admin): mess listings are a separate category the property
 * list does not return.
 */
export async function fetchAdminListingsPage(
  filters: Omit<PropertyAdminFilters, "page">,
  page: number,
): Promise<PropertyAdminListResponse> {
  const limit = filters.limit ?? ADMIN_PROPERTIES_PAGE_SIZE;
  if (filters.subtype && filters.subtype.split(",").every(isMessSubtype)) {
    const result = await getMessModeration({
      page,
      limit,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search ? { search: filters.search } : {}),
    });
    return { ...result, items: result.items.map(messRowToAdminItem) };
  }
  const params: Record<string, string | number> = { page, limit };
  if (filters.status) params.status = filters.status;
  if (filters.search) params.search = filters.search;
  if (filters.subtype) params.subtype = filters.subtype;
  const response = await getAdminProperties(params);
  return (response.data ?? { items: [], total: 0, page, limit }) as PropertyAdminListResponse;
}

/** Pages accumulate in the cache, so invalidating after a mutation keeps every loaded page. */
export function useAdminProperties(filters: Omit<PropertyAdminFilters, "page">) {
  return useInfiniteQuery({
    queryKey: ["admin", "properties", filters],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchAdminListingsPage(filters, pageParam),
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.limit < lastPage.total ? lastPage.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

export function useAdminPropertyMutations() {
  const queryClient = useQueryClient();

  const approveProperty = useMutation({
    mutationFn: async (id: string) => {
      await adminUpdateProperty(id, { status: "active" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
    },
  });

  const rejectProperty = useMutation({
    mutationFn: async (id: string) => {
      await adminUpdateProperty(id, { status: "draft" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
    },
  });

  const deleteProperty = useMutation({
    mutationFn: async (id: string) => {
      await adminDeleteProperty(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
    },
  });

  /** Approve ("active") or send back ("draft") a mess listing in review. */
  const moderateMessListing = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "draft" }) => {
      await moderateMess(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
    },
  });

  return { approveProperty, rejectProperty, deleteProperty, moderateMessListing };
}
