/** What api/presence.js counts. Null where it cannot say. */
export interface VisitorNumbers {
  active: number | null;
  today: number | null;
  total: number | null;
  /** The day `total` started counting, YYYY-MM-DD. */
  since: string | null;
}

/**
 * The public sees a number only from here up: "3 people online" puts
 * advertisers off. Below it nothing is shown, never a rounded-up number.
 * Admins see the real numbers at any size on the Properties tab.
 */
export const SHOW_FROM = { active: 20, today: 500, total: 10_000 } as const;

/**
 * Google Search Console's totals, typed in from its Export file. Null until
 * they are checked: the clicks and impressions must add up to the daily rows.
 */
export interface SearchReach {
  clicks: number;
  impressions: number;
  months: number;
}
export const SEARCH_REACH: SearchReach | null = null;

const count = (value: unknown): number | null => (typeof value === "number" && Number.isInteger(value) && value > 0 ? value : null);

/** Only whole, positive counts pass: anything else is "cannot say". */
export function readVisitorNumbers(body: unknown): VisitorNumbers | null {
  const data = (body ?? {}) as Record<string, unknown>;
  const active = count(data.active);
  if (active === null) return null;
  const since = typeof data.since === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.since) ? data.since : null;
  return { active, today: count(data.today), total: since ? count(data.total) : null, since };
}

export const largeEnough = (kind: keyof typeof SHOW_FROM, value: number | null | undefined): value is number =>
  value != null && value >= SHOW_FROM[kind];
