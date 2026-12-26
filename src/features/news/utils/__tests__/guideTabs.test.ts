import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { GUIDE_TABS, guidesInTab } from "../guideTabs";

const slugsIn = (tab: Parameters<typeof guidesInTab>[1]) => guidesInTab(CURATED_PROPERTY_GUIDES, tab).map((guide) => guide.slug);

describe("guide tabs", () => {
  it("leave no tab empty and no guide without a tab", () => {
    const found = new Set<string>();
    for (const { key } of GUIDE_TABS.filter((tab) => tab.key !== "all")) {
      expect(slugsIn(key).length).toBeGreaterThanOrEqual(3);
      slugsIn(key).forEach((slug) => found.add(slug));
    }
    expect(found.size).toBe(CURATED_PROPERTY_GUIDES.length);
    expect(slugsIn("all")).toHaveLength(CURATED_PROPERTY_GUIDES.length);
  });

  it("put a new law under news and under its own subject", () => {
    expect(slugsIn("news")[0]).toBe("new-property-laws-bangladesh-2026");
    expect(slugsIn("news")).toContain("property-registration-tax-finance-act-2026");
    expect(slugsIn("tax")).toContain("property-registration-tax-finance-act-2026");
    expect(slugsIn("rent")).not.toContain("rajuk-act-2026-what-changed");
  });
});
