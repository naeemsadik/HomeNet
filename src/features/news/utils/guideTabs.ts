import type { TranslationKey } from "@/i18n";
import type { GuideCategory, GuideTopic, PropertyGuide } from "../types/news";

export type GuideTab = "all" | GuideTopic;

/** The tabs over the guides, on the homepage section and on /guides alike. */
export const GUIDE_TABS: { key: GuideTab; label: TranslationKey }[] = [
  { key: "all", label: "guides.tabs.all" },
  { key: "news", label: "guides.tabs.marketNews" },
  { key: "rent", label: "guides.tabs.renting" },
  { key: "buysell", label: "guides.tabs.buyerSeller" },
  { key: "legal", label: "guides.tabs.legalDocs" },
  { key: "tax", label: "guides.tabs.tax" },
];

/** The tab a guide's category puts it in. `topics` adds others. */
const CATEGORY_TOPIC: Record<GuideCategory, GuideTopic> = {
  Market: "news",
  Developments: "news",
  Investment: "news",
  Renting: "rent",
  Buying: "buysell",
  Selling: "buysell",
  Legal: "legal",
  Ownership: "legal",
};

export function guidesInTab(guides: PropertyGuide[], tab: GuideTab): PropertyGuide[] {
  if (tab === "all") return guides;
  return guides.filter(
    (guide) =>
      CATEGORY_TOPIC[guide.category] === tab ||
      guide.topics?.includes(tab) ||
      (tab === "news" && guide.sourceType === "rss"),
  );
}
