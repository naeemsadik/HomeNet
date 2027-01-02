import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAdminContent, listAdminContents } from "@/services/contentApi";
import type { ContentListQuery } from "../types/content";

export const CONTENT_PAGE_SIZE = 20;

export const contentKeys = {
  list: (query: ContentListQuery) => ["admin-contents", query] as const,
  post: (id: string) => ["admin-content", id] as const,
};

/** One page of the Studio's post list. The previous page stays on screen while the next one loads. */
export function useContentList(query: ContentListQuery) {
  const params = { limit: CONTENT_PAGE_SIZE, ...query };
  return useQuery({
    queryKey: contentKeys.list(params),
    queryFn: () => listAdminContents(params),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });
}

/**
 * One post, for opening the editor: always asked of the server, never taken
 * from the cache, or the editor would work on a version someone has since
 * changed. The screen takes the answer once and passes `enabled: false` from
 * then on, because a refetch behind the editor's back would swap the version
 * the form was opened from and a save would overwrite that change.
 */
export function useContentPost(id: string | null, enabled: boolean) {
  return useQuery({
    queryKey: contentKeys.post(id ?? ""),
    queryFn: () => getAdminContent(id as string),
    enabled: Boolean(id) && enabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
}
