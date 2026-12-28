/**
 * A soft check for photos too small to look sharp on a listing page:
 * screenshots and photos forwarded through chat apps are usually under
 * 800px on their longest side. It only adds a note to the thumbnail and
 * never stops an upload, since it may be the only photo a seller has.
 *
 * It looks at pixel size alone. A blur detector was ruled out: plain white
 * walls and smooth tiles read as blurry and would be flagged for nothing.
 */
export const LOW_RES_EDGE = 800;

/** True only when both sides are known and the longest is under LOW_RES_EDGE. */
export function isLowResolution(width?: number | null, height?: number | null): boolean {
  if (!width || !height || !Number.isFinite(width) || !Number.isFinite(height)) return false;
  return Math.max(width, height) < LOW_RES_EDGE;
}
