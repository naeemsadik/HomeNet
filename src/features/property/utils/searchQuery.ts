import { SEO_AREAS } from "@/content/areas";

/**
 * Reads a search the way people in Bangladesh type it, in English, Bangla or
 * Banglish ("basa vara badda", "বাড্ডায় বাসা ভাড়া", "dhanmondi flat chai"),
 * and splits it into what the API can filter on.
 *
 * The API's text search matches listing titles and addresses, so "basa" or
 * "vara" found nothing at all. Here those words become the listing type and
 * intent, an area name becomes the area, words like "chai" are dropped, and
 * only what is left is sent as text.
 */
export type ParsedSearchQuery = {
  /** From words like vara, bhara, ভাড়া (rent) or bikri, kina, বিক্রি (sale). */
  purpose?: "rent" | "sale";
  /** A value the browse filter accepts: residential, apartment, house, commercial, land or parking. */
  propertyType?: string;
  /** The English name of an area from src/content/areas.ts. */
  areaName?: string;
  /** Mess, sublet or bachelor: shared living, which lives on /mess. */
  shared: boolean;
  /** A kind of space few or no owners list yet, so an empty result can point to its guide. */
  unlisted?: "billboard" | "garage" | "warehouse";
  /** Whatever was not understood, in the visitor's own words, without the area. */
  text: string;
  /**
   * The same words with the area in its place, to send to the API. It matches the whole text in
   * order, so "House 12 Road 5 Banani" has to stay in the order an address is written.
   */
  search: string;
};

// Bangla letters with a nukta (ড়, য়) come in two encodings. Comparing in NFD
// makes both the same.
const fold = (value: string) => value.normalize("NFD").toLowerCase();

const words = (list: string) => new Set(list.split(" ").map(fold));

const RENT = words("vara bhara bhada bara rent to-let tolet ভাড়া টু-লেট টুলেট");
const SALE = words("buy sell sale kina kinbo kinte kinun bikri bikroy কিনুন কিনতে কিনবো কেনা বিক্রি বিক্রয়");
const RESIDENTIAL = words("basa basha ghor home homes residential বাসা ঘর");
const APARTMENT = words("flat flats apartment apartments ফ্ল্যাট অ্যাপার্টমেন্ট");
const HOUSE = words("bari barhi house villa বাড়ি");
const LAND = words("jomi jomin land plot plots জমি প্লট");
const COMMERCIAL = words("dokan shop office commercial দোকান অফিস");
// Not "park": it is part of many building and area names ("Lake Park Residence").
const PARKING = words("parking পার্কিং");
const GARAGE = words("garage গ্যারেজ");
const WAREHOUSE = words("warehouse godown gudam গুদাম ওয়্যারহাউস");
const BILLBOARD = words("billboard bilboard billboards বিলবোর্ড");
const SHARED = words("mess sublet bachelor seat মেস সাবলেট ব্যাচেলর সিট");
const FILLER = words(
  "chai chae lagbe lagbo koi kothay pabo pawa dorkar need want looking in at for near e te the a and space jayga jaiga car gari " +
    "চাই কই কোথায় লাগবে পাবো দরকার জায়গা গাড়ি এ তে ও",
);

// Words that number a place in an address. "House 12" and "Block E" are where it is, not what it is.
const UNIT = words("house bari barhi flat flats apartment plot shop dokan office বাড়ি ফ্ল্যাট অ্যাপার্টমেন্ট প্লট দোকান অফিস");
const PLACE_PART = words("block road sector lane avenue section ব্লক রোড সেক্টর লেন সেকশন");
const NUMBER_SIGN = words("no number # নং নম্বর");
// "flat 3 bed", "plot 5 katha": a size, not an address.
const MEASURE = words(
  "bed beds bedroom bedrooms bhk room rooms bath baths sqft sft sq katha kata decimal shotok shotangsho bigha acre " +
    "k lac lakh lakhs crore tk taka বেড রুম কাঠা শতক শতাংশ বিঘা একর হাজার লাখ লাখে কোটি টাকা",
);
/** 12, #12, 12/A, 4B, B-3 or ১২, but not a price or a size such as 20000, 50k or 1200sqft. */
const isUnitNumber = (word = "") => /^#?(?:[a-z][-/]?)?[0-9০-৯]{1,4}(?:[-/]?[a-jl-z])?(?:[-/][0-9০-৯]{1,3})?$/.test(word);
const isLetter = (word = "") => /^[a-z]$/.test(word);

/** The word at `i` names a numbered place: "House 12", "Flat B3", "house no 7", "বাড়ি নং ১২". */
function isAddressUnit(tokens: string[], i: number): boolean {
  if (!UNIT.has(tokens[i])) return false;
  const at = NUMBER_SIGN.has(tokens[i + 1]) ? i + 2 : i + 1;
  if (isLetter(tokens[at])) return true;
  return isUnitNumber(tokens[at]) && !MEASURE.has(tokens[at + 1]);
}

/** A single letter that belongs to the word beside it: "Block E", "Flat A", "A Block". */
const isPlaceLetter = (tokens: string[], i: number) =>
  isLetter(tokens[i]) && (PLACE_PART.has(tokens[i - 1]) || UNIT.has(tokens[i - 1]) || tokens[i + 1] === "block");

// Endings that attach to a place name: বাড্ডায়, মিরপুরে, উত্তরাতে, mirpure.
const AREA_ENDINGS = ["য়", "তে", "ের", "ে", "র", "e"].map(fold);

type AreaPhrase = { tokens: string[]; name: string };
const AREA_PHRASES: AreaPhrase[] = SEO_AREAS.flatMap((area) =>
  [area.name, area.nameBn].map((label) => ({ tokens: tokenize(label), name: area.name })),
).sort((a, b) => b.tokens.length - a.tokens.length);

function tokenize(text: string): string[] {
  return fold(text)
    .replace(/\bto[\s-]+let\b/g, "to-let")
    .split(/[\s,.;:!?()"'|]+/)
    .filter(Boolean);
}

/** The area whose name starts at `start`, trying the bare word and then without a place ending. */
function areaAt(tokens: string[], start: number): { name: string; length: number } | null {
  for (const phrase of AREA_PHRASES) {
    const length = phrase.tokens.length;
    if (start + length > tokens.length) continue;
    const matches = phrase.tokens.every((token, i) => {
      const word = tokens[start + i];
      if (word === token) return true;
      // Only the last word of a name takes an ending.
      return i === length - 1 && AREA_ENDINGS.some((ending) => word.endsWith(ending) && word.slice(0, -ending.length) === token);
    });
    if (matches) return { name: phrase.name, length };
  }
  return null;
}

export function parseSearchQuery(query: string): ParsedSearchQuery {
  const result: ParsedSearchQuery = { text: "", search: "", shared: false };
  const raw = query.trim().split(/\s+/).filter(Boolean);
  const tokens = tokenize(query);
  // Unknown words keep the visitor's spelling, so they are taken from `raw` where the two line up.
  // Tokens are folded to NFD; listings are stored composed, so fold back before sending.
  const original = raw.length === tokens.length ? raw : tokens.map((token) => token.normalize("NFC"));
  const left: string[] = [];
  const inOrder: string[] = [];
  // A specific type ("flat") beats a general one ("basa") whatever the order.
  const setType = (type: string, specific: boolean) => {
    if (specific || !result.propertyType) result.propertyType = type;
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const area = result.areaName ? null : areaAt(tokens, i);
    if (area) {
      result.areaName = area.name;
      i += area.length - 1;
      inOrder.push(area.name + (/[,;]$/.exec(original[i])?.[0] ?? ""));
      continue;
    }
    const word = tokens[i];
    if (isAddressUnit(tokens, i) || isPlaceLetter(tokens, i)) {
      left.push(original[i]);
      inOrder.push(original[i]);
    } else if (RENT.has(word)) result.purpose = "rent";
    else if (SALE.has(word)) result.purpose = "sale";
    else if (APARTMENT.has(word)) setType("apartment", true);
    else if (HOUSE.has(word)) setType("house", true);
    else if (RESIDENTIAL.has(word)) setType("residential", false);
    else if (LAND.has(word)) setType("land", true);
    else if (COMMERCIAL.has(word)) setType("commercial", true);
    else if (GARAGE.has(word) || PARKING.has(word)) {
      setType("parking", true);
      result.unlisted = "garage";
    } else if (WAREHOUSE.has(word)) {
      setType("commercial", true);
      result.unlisted = "warehouse";
    } else if (BILLBOARD.has(word)) result.unlisted = "billboard";
    else if (SHARED.has(word)) result.shared = true;
    else if (!FILLER.has(word)) {
      left.push(original[i]);
      inOrder.push(original[i]);
    }
  }

  result.text = joined(left);
  result.search = joined(inOrder);
  return result;
}

/** One string, without a comma left at either end by a word that was taken out. */
const joined = (list: string[]) => list.join(" ").replace(/^[\s,;]+|[\s,;]+$/g, "");

/**
 * What to search for as text when the area goes in the area filter instead, or null when the area
 * stands in the middle of an address and taking it out would leave words that are never written together.
 */
export function textWithoutArea(typed: ParsedSearchQuery): string | null {
  if (!typed.areaName || typed.search === typed.areaName) return typed.text;
  return typed.search.startsWith(typed.areaName) || typed.search.endsWith(typed.areaName) ? typed.text : null;
}
