import type { SupportedLanguage } from "./types";

const BENGALI_DIGITS: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

/**
 * Converts Western digits (0-9) to Bengali digits (০-৯) if lang === 'bn'.
 */
export function formatLocalizedNumber(num: number | string | null | undefined, lang: SupportedLanguage): string {
  if (num === null || num === undefined) return "";
  const str = String(num);
  if (lang !== "bn") return str;
  return str.replace(/[0-9]/g, (d) => BENGALI_DIGITS[d] || d);
}

/**
 * The price the API stores for "Contact for price". The backend team chose 1:
 * its submit check refuses a price of 0, and no real listing costs ৳1.
 */
export const PRICE_ON_REQUEST = 1;

/** Whether a listing's price means "ask the owner": 1, or 0 on listings saved before that. */
export function isPriceOnRequest(amount: number | null | undefined): boolean {
  return amount === PRICE_ON_REQUEST || amount === 0;
}

/** What a listing priced "Contact for price" shows instead of a number. */
export function priceOnRequestLabel(lang: SupportedLanguage = "en"): string {
  return lang === "bn" ? "মূল্য জানতে যোগাযোগ করুন" : "Contact for price";
}

/**
 * Formats property price into crore/lakh notation in English or Bengali.
 * "Contact for price" (see isPriceOnRequest) shows as words, not "৳ 1".
 */
export function formatLocalizedPrice(
  amount: number,
  currency: string = "BDT",
  lang: SupportedLanguage = "en"
): string {
  if (typeof amount !== "number" || isNaN(amount)) return "";
  if (isPriceOnRequest(amount)) return priceOnRequestLabel(lang);
  const unit = currency === "BDT" ? "৳" : currency;

  if (lang === "bn") {
    if (amount >= 10_000_000) {
      const formattedNum = (amount / 10_000_000).toFixed(2).replace(/\.00$/, "");
      return `${unit} ${formatLocalizedNumber(formattedNum, "bn")} কোটি`;
    }
    if (amount >= 100_000) {
      const formattedNum = (amount / 100_000).toFixed(2).replace(/\.00$/, "");
      return `${unit} ${formatLocalizedNumber(formattedNum, "bn")} লাখ`;
    }
    const standard = amount.toLocaleString("en-BD");
    return `${unit} ${formatLocalizedNumber(standard, "bn")}`;
  }

  // English fallback / default
  if (amount >= 10_000_000) {
    return `${unit} ${(amount / 10_000_000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (amount >= 100_000) {
    return `${unit} ${(amount / 100_000).toFixed(2).replace(/\.00$/, "")} Lac`;
  }
  return `${unit} ${amount.toLocaleString("en-BD")}`;
}

const PROPERTY_TYPE_MAP_BN: Record<string, string> = {
  apartment: "অ্যাপার্টমেন্ট",
  flat: "ফ্ল্যাট",
  duplex: "ডুপ্লেক্স",
  house: "বাড়ি",
  building: "বিল্ডিং",
  billboard: "বিলবোর্ড",
  commercial: "বাণিজ্যিক",
  office: "অফিস",
  land: "জমি",
  plot: "প্লট",
  shop: "দোকান",
  penthouse: "পেন্টহাউস",
  studio: "স্টুডিও",
  villa: "ভিলা",
  warehouse: "গুদাম",
  garage: "গ্যারেজ",
  residential: "আবাসিক",
  space: "স্পেস",
};

/**
 * Safely translates backend property types without modifying underlying raw values.
 */
export function translatePropertyType(type: string, lang: SupportedLanguage): string {
  if (!type || typeof type !== "string") return "";
  if (lang !== "bn") return type;

  const normalized = type.trim().toLowerCase().replace(/[-_]/g, " ");
  return PROPERTY_TYPE_MAP_BN[normalized] || PROPERTY_TYPE_MAP_BN[type.trim().toLowerCase()] || type;
}

const LISTING_STATUS_MAP_BN: Record<string, string> = {
  active: "সক্রিয়",
  available: "পাওয়া যাচ্ছে",
  pending: "অপেক্ষমান",
  sold: "বিক্রি হয়েছে",
  rented: "ভাড়া হয়েছে",
  draft: "খসড়া",
  rejected: "প্রত্যাখ্যাত",
  verified: "যাচাইকৃত",
  inactive: "নিষ্ক্রিয়",
  archived: "আর্কাইভকৃত",
  changes_requested: "সংশোধন প্রয়োজন",
  under_review: "পর্যালোচনাধীন",
};

/**
 * The status a reader should see, which is not always the status the backend
 * stores.
 *
 * The API has one closed status, `sold`, and uses it for closed rentals too —
 * it rejects `rented` outright. So a let that has gone comes back as "sold",
 * and saying so on a rental would tell the tenant the flat was bought. The
 * listing type decides the word.
 *
 * Everything downstream already understands "rented": the Bangla map has it,
 * and so does the badge config. Normalising here means each of those has one
 * fewer special case rather than one more.
 */
export function effectiveListingStatus(
  status: string | null | undefined,
  listingType: string | null | undefined,
): string {
  const raw = (status ?? "").trim().toLowerCase();
  if (raw !== "sold") return raw;
  const type = (listingType ?? "").trim().toLowerCase();
  return type === "rent" || type === "short_let" ? "rented" : "sold";
}

/**
 * Safely translates backend listing status without modifying underlying raw values.
 */
export function translateListingStatus(status: string, lang: SupportedLanguage): string {
  if (!status || typeof status !== "string") return "";
  if (lang !== "bn") return status;

  const normalized = status.trim().toLowerCase().replace(/[-_]/g, "_");
  return LISTING_STATUS_MAP_BN[normalized] || LISTING_STATUS_MAP_BN[status.trim().toLowerCase()] || status;
}

const AMENITY_MAP_BN: Record<string, string> = {
  lift: "লিফট",
  elevator: "লিফট",
  parking: "পার্কিং",
  generator: "জেনারেটর",
  "backup generator": "জেনারেটর",
  "standby generator": "জেনারেটর",
  gym: "জিম",
  "fitness center": "জিম",
  pool: "সুইমিং পুল",
  "swimming pool": "সুইমিং পুল",
  security: "নিরাপত্তা",
  "24/7 security": "২৪/৭ নিরাপত্তা",
  cctv: "সিসিটিভি",
  garden: "বাগান",
  lawn: "বাগান",
  "smart home": "স্মার্ট হোম",
  gas: "গ্যাস লাইন",
  "gas line": "গ্যাস লাইন",
  "servant quarter": "সার্ভেন্ট কোয়ার্টার",
  "servant room": "সার্ভেন্ট রুম",
  balcony: "ব্যালকনি",
  terrace: "টেরেস",
  rooftop: "ছাদ",
  intercom: "ইন্টারকম",
  mosque: "মসজিদ",
  "prayer room": "নামাজের ঘর",
  "fire exit": "জরুরি বহির্গমন",
  "fire safety": "অগ্নি নিরাপত্তা",
  playground: "খেলার মাঠ",
  furnished: "সুসজ্জিত",
  "semi furnished": "আধা-সুসজ্জিত",
  "central ac": "সেন্ট্রাল এসি",
  ac: "এসি",
  wifi: "ওয়াইফাই",
  internet: "ইন্টারনেট",
  laundry: "লন্ড্রি",
  "cc camera": "সিসি ক্যামেরা",
  kitchen: "রান্নাঘর",
  kitchens: "রান্নাঘর",
  balconies: "ব্যালকনি",
  water: "পানি",
  electricity: "বিদ্যুৎ",
  "tiled floor": "টাইলস করা মেঝে",
  "drawing dining": "ড্রয়িং ও ডাইনিং",
  "security guard": "নিরাপত্তা প্রহরী",
};

/** Amenity keys the API stores in snake_case whose plain form needs more than spaces. */
const AMENITY_LABEL_EN: Record<string, string> = {
  cc_camera: "CC camera",
  cctv: "CCTV",
  ac: "AC",
  "central ac": "Central AC",
  wifi: "Wi-Fi",
  drawing_dining: "Drawing & dining",
};

/** "tiled_floor" → "Tiled floor". Text that already reads as words is left as it is. */
function humanizeAmenity(amenity: string): string {
  const trimmed = amenity.trim();
  if (!/[_-]/.test(trimmed) && trimmed !== trimmed.toLowerCase()) return trimmed;
  const words = trimmed.replace(/[_-]+/g, " ").replace(/\s+/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Safely translates amenity names without modifying underlying raw values.
 */
export function translateAmenity(amenity: string, lang: SupportedLanguage): string {
  if (!amenity || typeof amenity !== "string") return "";
  const normalized = amenity.trim().toLowerCase();
  const spaced = normalized.replace(/[_-]+/g, " ");
  if (lang === "bn") return AMENITY_MAP_BN[normalized] || AMENITY_MAP_BN[spaced] || humanizeAmenity(amenity);
  return AMENITY_LABEL_EN[normalized] || AMENITY_LABEL_EN[spaced] || humanizeAmenity(amenity);
}

const FACING_MAP_BN: Record<string, string> = {
  south: "দক্ষিণমুখী",
  "south facing": "দক্ষিণমুখী",
  "south-facing": "দক্ষিণমুখী",
  north: "উত্তরমুখী",
  "north facing": "উত্তরমুখী",
  "north-facing": "উত্তরমুখী",
  east: "পূর্বমুখী",
  "east facing": "পূর্বমুখী",
  "east-facing": "পূর্বমুখী",
  west: "পশ্চিমমুখী",
  "west facing": "পশ্চিমমুখী",
  "west-facing": "পশ্চিমমুখী",
  "north-east": "উত্তর-পূর্বমুখী",
  "north east": "উত্তর-পূর্বমুখী",
  "south-east": "দক্ষিণ-পূর্বমুখী",
  "south east": "দক্ষিণ-পূর্বমুখী",
  "north-west": "উত্তর-পশ্চিমমুখী",
  "north west": "উত্তর-পশ্চিমমুখী",
  "south-west": "দক্ষিণ-পশ্চিমমুখী",
  "south west": "দক্ষিণ-পশ্চিমমুখী",
};

/**
 * Translates property facing orientation to authentic Bengali.
 */
export function translateFacing(facing: string, lang: SupportedLanguage): string {
  if (!facing || typeof facing !== "string") return "";
  if (lang !== "bn") return facing;

  const normalized = facing.trim().toLowerCase();
  return FACING_MAP_BN[normalized] || facing;
}

const COMPLETION_STATUS_MAP_BN: Record<string, string> = {
  ready: "রেডি ফ্ল্যাট",
  "ready flat": "রেডি ফ্ল্যাট",
  under_construction: "নির্মাণাধীন",
  "under construction": "নির্মাণাধীন",
  ongoing: "চলমান",
  upcoming: "আসন্ন",
};

/**
 * Translates handover / completion status to authentic Bengali standard.
 */
export function translateCompletionStatus(status: string, lang: SupportedLanguage): string {
  if (!status || typeof status !== "string") return "";
  if (lang !== "bn") return status;

  const normalized = status.trim().toLowerCase().replace(/-/g, "_");
  return COMPLETION_STATUS_MAP_BN[normalized] || COMPLETION_STATUS_MAP_BN[status.trim().toLowerCase()] || status;
}

const AREA_UNIT_MAP_BN: Record<string, string> = {
  sqft: "বর্গফুট",
  katha: "কাঠা",
  bigha: "বিঘা",
  sqm: "বর্গমিটার",
  shotok: "শতক",
  decimal: "শতাংশ",
};

/**
 * Translates land / property area measurement units to Bengali.
 */
export function translateAreaUnit(unit: string | null | undefined, lang: SupportedLanguage): string {
  if (!unit || typeof unit !== "string") return lang === "bn" ? "বর্গফুট" : "sqft";
  if (lang !== "bn") return unit;

  const normalized = unit.trim().toLowerCase();
  return AREA_UNIT_MAP_BN[normalized] || unit;
}
