import { useAllAreas } from "@/hooks/useAllAreas";

/** The shared area catalog (see useAllAreas), in the shape the browse page reads. */
export function useAreas() {
  const query = useAllAreas();
  const items = query.data?.items ?? [];
  return {
    areas: items,
    ready: query.isSuccess || query.isError,
    /**
     * Whether every area arrived. A partial list must not be used: it would
     * offer some areas and treat all the others as unknown.
     */
    complete: items.length > 0 && Boolean(query.data?.complete),
  };
}
