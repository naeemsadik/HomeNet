/**
 * A typed latitude or longitude: a finite number within ±limit, or null.
 * Empty or partly numeric text ("12abc") is rejected rather than half-read.
 */
export function parseCoordinate(text: string, limit: number): number | null {
  const trimmed = text.trim();
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Math.abs(value) <= limit ? value : null;
}

/** True when `lat` ∈ [-90, 90] and `lng` ∈ [-180, 180] are finite numbers. */
export function isValidCoordinatePair(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Quantizes a coordinate to 4 decimal places (~11m) for `/v1/areas/resolve`
 * query params and cache keys, normalizing `-0` to `0`.
 */
export function roundResolveCoord(value: number): number {
  const rounded = Number(value.toFixed(4));
  return rounded === 0 ? 0 : rounded;
}
