import { hubAreas, recordAreaTotal, resetHubAreas } from "../browseHub";

describe("browseHub", () => {
  beforeEach(resetHubAreas);

  it("keeps only area pages that have listings, most listings first", () => {
    recordAreaTotal("rent", "badda", 1);
    recordAreaTotal("buy", "badda", 3);
    recordAreaTotal("buy", "gulshan", 0);
    recordAreaTotal("buy", "uttara", null);
    recordAreaTotal("buy", "mohammadpur", 2);
    expect(hubAreas()).toEqual([
      { intent: "buy", slug: "badda", href: "/buy/badda", count: 3 },
      { intent: "buy", slug: "mohammadpur", href: "/buy/mohammadpur", count: 2 },
      { intent: "rent", slug: "badda", href: "/rent/badda", count: 1 },
    ]);
  });

  it("drops an area that a later build step found empty", () => {
    recordAreaTotal("buy", "badda", 3);
    recordAreaTotal("buy", "badda", 0);
    expect(hubAreas()).toEqual([]);
  });

  it("ignores a slug that is not an area page", () => {
    recordAreaTotal("buy", "not-an-area", 5);
    expect(hubAreas()).toEqual([]);
  });
});
