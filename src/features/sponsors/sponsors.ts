/**
 * The sponsors shown on the website. Each one is a logo, a few words and a link
 * that we add here after the company agreed in writing. No advertiser's code
 * runs on HomeNet, and every picture is our own copy in public/sponsors/.
 *
 * To take one down: set `on` to false. To add one: put its pictures in
 * public/sponsors/ and add an entry. Say only what the company's own website
 * says, and leave prices out: they change there without us knowing. When nobody
 * is left for a place, the home page and the results column offer the space.
 */
export type SponsorPlacement = "home" | "resultsSide" | "resultsInline" | "partners";

interface Words {
  en: string;
  bn: string;
}

export interface Sponsor {
  /** Short and permanent: clicks are counted under it. */
  id: string;
  on: boolean;
  name: string;
  headline: Words;
  text: Words;
  button: Words;
  /** What the ad must say about who runs the service. */
  note?: Words;
  /** Paths on this site. The logo always sits on white: most are black. */
  logo: string;
  /** 1200 by 630, for the cards with the picture on top. The logo stands in when there is none. */
  banner?: string;
  /** The sponsor's website, https only, without the utm words. */
  href: string;
  placements: SponsorPlacement[];
  /** First and last day shown, as YYYY-MM-DD in Bangladesh. Left out: no limit. */
  from?: string;
  until?: string;
}

/** Businesses for people in Bangladesh. */
const MAIN: SponsorPlacement[] = ["home", "resultsSide", "resultsInline"];
/** Services in the UK: a small row low on the home page, away from the listings. */
const UK: SponsorPlacement[] = ["partners"];

export const SPONSORS: Sponsor[] = [
  {
    id: "ideal-muslim-shop",
    on: true,
    name: "Ideal Muslim Shop",
    headline: { en: "Modest wear and attar, delivered nationwide", bn: "শালীন পোশাক আর আতর, সারা দেশে ডেলিভারি" },
    text: { en: "Thobes, panjabis, caps and attar with cash on delivery.", bn: "থোব, পাঞ্জাবি, টুপি আর আতর। ক্যাশ অন ডেলিভারি।" },
    button: { en: "Shop now", bn: "কেনাকাটা করুন" },
    logo: "/sponsors/ideal-muslim-shop.svg",
    banner: "/sponsors/ideal-muslim-shop-banner.webp",
    href: "https://www.idealmuslimshopbd.com/",
    placements: MAIN,
  },
  {
    id: "samanid",
    on: true,
    name: "Samanid",
    headline: { en: "Find the attar you like", bn: "আপনার পছন্দের আতর খুঁজে নিন" },
    text: { en: "Attar in 6, 10 and 15 ml. Cash on delivery.", bn: "৬, ১০ ও ১৫ মিলি আতর। ক্যাশ অন ডেলিভারি।" },
    button: { en: "See the attars", bn: "আতর দেখুন" },
    logo: "/sponsors/samanid.png",
    banner: "/sponsors/samanid-banner.webp",
    href: "https://samanid.vercel.app/",
    placements: MAIN,
  },
  {
    id: "reputely",
    on: true,
    name: "Reputely",
    headline: { en: "Know what your customers really think", bn: "আপনার কাস্টমার আসলে কী ভাবেন, জেনে নিন" },
    text: {
      en: "Independent customer experience evaluation for businesses in Bangladesh.",
      bn: "বাংলাদেশের ব্যবসার জন্য কাস্টমারের অভিজ্ঞতার স্বাধীন মূল্যায়ন।",
    },
    button: { en: "Request an evaluation", bn: "মূল্যায়নের অনুরোধ করুন" },
    logo: "/sponsors/reputely.svg",
    banner: "/sponsors/reputely-banner.webp",
    href: "https://reputely.org/",
    placements: MAIN,
  },
  {
    id: "neoscape",
    on: true,
    name: "NeoScape Properties",
    headline: { en: "Looking for a room in the UK?", bn: "যুক্তরাজ্যে রুম খুঁজছেন?" },
    text: { en: "Visit NeoScape Properties for rooms and tenancy management.", bn: "রুম আর ভাড়ার ব্যবস্থাপনার জন্য NeoScape Properties দেখুন।" },
    button: { en: "Visit NeoScape", bn: "NeoScape দেখুন" },
    logo: "/sponsors/neoscape.svg",
    href: "https://neoscapeproperties.co.uk/",
    placements: UK,
  },
  {
    id: "passtid",
    on: true,
    name: "Passtid",
    headline: { en: "Need a Swedish embassy appointment in London?", bn: "লন্ডনে সুইডিশ দূতাবাসের অ্যাপয়েন্টমেন্ট দরকার?" },
    text: {
      en: "Get an alert when a suitable time opens, or have it booked for you.",
      bn: "সুবিধামতো সময় খালি হলে জানতে পারবেন, বা তারাই বুক করে দেবে।",
    },
    button: { en: "See how it works", bn: "কীভাবে কাজ করে দেখুন" },
    note: {
      en: "Independent service. Not connected to the embassy or the Swedish government.",
      bn: "স্বাধীন সেবা। দূতাবাস বা সুইডেন সরকারের সঙ্গে সম্পর্ক নেই।",
    },
    logo: "/sponsors/passtid.svg",
    href: "https://www.passtid.nu/",
    placements: UK,
  },
  {
    id: "slotsnap",
    on: true,
    name: "SlotSnap",
    headline: { en: "Find an earlier UK driving test", bn: "যুক্তরাজ্যে আরও আগে ড্রাইভিং টেস্ট খুঁজুন" },
    text: {
      en: "Get a Telegram message when a slot opens at your chosen test centres.",
      bn: "আপনার বাছাই করা টেস্ট সেন্টারে স্লট খালি হলে টেলিগ্রামে মেসেজ পাবেন।",
    },
    button: { en: "Start watching", bn: "নজর রাখা শুরু করুন" },
    note: { en: "Independent service. Not connected to the DVSA.", bn: "স্বাধীন সেবা। DVSA-এর সঙ্গে সম্পর্ক নেই।" },
    logo: "/sponsors/slotsnap.svg",
    href: "https://slotsnap.co.uk/",
    placements: UK,
  },
];

/** The sponsor's link, telling their own statistics that the visitor came from here. */
export function sponsorLink(sponsor: Sponsor): string {
  const url = new URL(sponsor.href);
  url.searchParams.set("utm_source", "homenetbd");
  url.searchParams.set("utm_medium", "ad");
  return url.toString();
}

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const dhakaDay = (now: number) => new Date(now + DHAKA_OFFSET_MS).toISOString().slice(0, 10);

/** The sponsors to show in one place today. A link that is not https is left out. */
export function sponsorsFor(placement: SponsorPlacement, now: number, all: Sponsor[] = SPONSORS): Sponsor[] {
  const today = dhakaDay(now);
  return all.filter(
    (sponsor) =>
      sponsor.on &&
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
