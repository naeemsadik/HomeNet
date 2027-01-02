/**
 * The sponsors shown on the website. Each one is a logo, a line of text and a
 * link that we add here after the company agreed in writing. No advertiser's
 * code runs on HomeNet, and nothing here is fetched from anywhere.
 *
 * To add one: put the picture in public/sponsors/ and add an entry below. An
 * empty list is fine: the home page and the results column then offer the space.
 */
export type SponsorPlacement = "home" | "resultsSide" | "resultsInline";

export interface Sponsor {
  /** Short and permanent: clicks are counted under it. */
  id: string;
  name: string;
  line: { en: string; bn: string };
  /** A path on this site, such as "/sponsors/acme.png". The name stands in when there is none. */
  image?: string;
  /** The sponsor's website, https only. */
  href: string;
  placements: SponsorPlacement[];
  /** First and last day shown, as YYYY-MM-DD in Bangladesh. Left out: no limit. */
  from?: string;
  until?: string;
}

export const SPONSORS: Sponsor[] = [];

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const dhakaDay = (now: number) => new Date(now + DHAKA_OFFSET_MS).toISOString().slice(0, 10);

/** The sponsors to show in one place today. A link that is not https is left out. */
export function sponsorsFor(placement: SponsorPlacement, now: number, all: Sponsor[] = SPONSORS): Sponsor[] {
  const today = dhakaDay(now);
  return all.filter(
    (sponsor) =>
      sponsor.placements.includes(placement) &&
      sponsor.href.startsWith("https://") &&
      (!sponsor.from || sponsor.from <= today) &&
      (!sponsor.until || today <= sponsor.until),
  );
}

/** One sponsor after the third listing, then one after every eight more. Never as the last thing in a list. */
export function inlineSponsorIndex(listingIndex: number, listingCount: number): number | null {
  const place = listingIndex + 1;
  if (place >= listingCount || place < 3 || (place - 3) % 8 !== 0) return null;
  return (place - 3) / 8;
}
