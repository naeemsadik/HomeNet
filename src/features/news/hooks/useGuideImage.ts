import { useCallback, useState } from "react";
import type { PropertyGuide } from "../types/news";
import { GUIDE_FALLBACK_IMAGE, resolveGuideImage } from "../utils/guideImageStrategy";

/** A guide's cover photo, swapped for the stock fallback if that photo fails to load. */
export function useGuideImage(guide: PropertyGuide | null | undefined): { uri: string; onError: () => void } {
  const url = guide?.imageUrl || resolveGuideImage(guide);
  // Remembers which photo failed, so another guide's photo gets its own try.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const onError = useCallback(() => setFailedUrl(url), [url]);
  return { uri: failedUrl === url ? GUIDE_FALLBACK_IMAGE : url, onError };
}
