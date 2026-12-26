import { formatLocalizedNumber, type SupportedLanguage, type TranslationKey } from "@/i18n";
import { formatDate, todayIso } from "@/features/mess/utils/format";
import { isBillboardSubtype, readBillboard, type BillboardFacts } from "./billboard";

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;
type BoardListing = { subtype?: string | null; area_size?: number | null; amenities?: Record<string, unknown> | null };

const count = (value: number, language: SupportedLanguage) => formatLocalizedNumber(value.toLocaleString("en-BD"), language);

/** "40 × 20 ft", or null unless both sides are stated. */
function sizeText(facts: BillboardFacts, t: Translate, language: SupportedLanguage): string | null {
  if (facts.widthFt === null || facts.heightFt === null) return null;
  return t("billboard.size", { width: count(facts.widthFt, language), height: count(facts.heightFt, language) });
}

/** What a result card says about a board; null for any other listing. */
export function billboardCardText(listing: BoardListing, t: Translate, language: SupportedLanguage) {
  if (!isBillboardSubtype(listing.subtype)) return null;
  const facts = readBillboard(listing);
  return {
    size: sizeText(facts, t, language),
    lighting: facts.lighting ? t(`billboard.lighting.${facts.lighting}`) : null,
  };
}

export interface BillboardFactRow {
  key: string;
  label: string;
  value: string;
}

/** The detail page's table. A fact the owner did not state has no row. */
export function billboardFactRows(
  listing: BoardListing,
  t: Translate,
  language: SupportedLanguage,
  today: string = todayIso(),
): BillboardFactRow[] {
  const facts = readBillboard(listing);
  const rows: [string, TranslationKey, string | null][] = [
    ["size", "billboard.facts.size", sizeText(facts, t, language)],
    [
      "area",
      "billboard.facts.area",
      listing.area_size ? t("billboard.facts.areaValue", { count: count(listing.area_size, language) }) : null,
    ],
    ["boardType", "billboard.facts.boardType", facts.boardType && t(`billboard.boardType.${facts.boardType}`)],
    ["lighting", "billboard.facts.lighting", facts.lighting && t(`billboard.lighting.${facts.lighting}`)],
    ["facing", "billboard.facts.facing", facts.facing],
    [
      "minMonths",
      "billboard.facts.minMonths",
      facts.minMonths === null
        ? null
        : t(facts.minMonths === 1 ? "billboard.facts.month" : "billboard.facts.months", { count: count(facts.minMonths, language) }),
    ],
    [
      "available",
      "billboard.facts.available",
      facts.availableFrom &&
        (facts.availableFrom <= today
          ? t("billboard.facts.availableNow")
          : t("billboard.facts.availableFrom", { date: formatDate(facts.availableFrom, language) })),
    ],
    ["negotiable", "billboard.facts.rent", facts.negotiable ? t("billboard.facts.negotiable") : null],
  ];
  return rows.flatMap(([key, label, value]) => (value ? [{ key, label: t(label), value }] : []));
}
