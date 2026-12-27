import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { en, bn } from "@/i18n";

// Google cuts titles at roughly 60 characters and descriptions at roughly 160.
const SUFFIX = " - HomeNet BD";

describe("search result copy", () => {
  it.each(CURATED_PROPERTY_GUIDES.map((g) => [g.slug, g] as const))(
    "guide %s has a search title of at most 60 characters",
    (_slug, guide) => {
      const title = `${guide.seoTitle ?? guide.title}${SUFFIX}`;
      expect(title.length).toBeLessThanOrEqual(60);
    },
  );

  it.each(CURATED_PROPERTY_GUIDES.map((g) => [g.slug, g] as const))(
    "guide %s has a search description of at most 160 characters",
    (_slug, guide) => {
      expect((guide.seoDescription ?? guide.excerpt).length).toBeLessThanOrEqual(160);
    },
  );

  it("ends the mess and valuation guide titles with the brand, like every other page", () => {
    for (const title of [en.mess.meta.browseTitle, bn.mess.meta.browseTitle, en.propertyValuationGuide.metaTitle, bn.propertyValuationGuide.metaTitle]) {
      expect(title.endsWith(SUFFIX)).toBe(true);
    }
  });

  it("gives Help and the site map descriptions long enough to show in full (120-160)", () => {
    for (const d of [en.helpCenter.metaDescription, en.sitemap.metaDescription]) {
      expect(d.length).toBeGreaterThanOrEqual(120);
      expect(d.length).toBeLessThanOrEqual(160);
    }
  });
});

describe("page titles", () => {
  const titlesOf = (node: unknown, key = ""): string[] =>
    typeof node === "string"
      ? /title$/i.test(key) && node.includes("HomeNet") ? [node] : []
      : Object.entries(node as object).flatMap(([name, child]) => titlesOf(child, name));

  it.each([["English", en], ["Bangla", bn]])("separate the site name with a hyphen in %s", (_name, locale) => {
    const titles = titlesOf(locale);
    expect(titles.length).toBeGreaterThan(20);
    expect(titles.filter((title) => title.includes("|"))).toEqual([]);
  });
});
