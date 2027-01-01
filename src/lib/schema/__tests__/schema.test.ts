import type { PropertyDetail } from "@/features/property/hooks/usePropertyDetail";
import {
  browsePageSchema,
  areaCrumbs,
  articleSchema,
  breadcrumbSchema,
  datasetSchema,
  faqPageSchema,
  guideCrumbs,
  itemListSchema,
  jsonLdDocument,
  listingCrumbs,
  listingSchema,
  listingSubjectType,
  organizationSchema,
  serializeJsonLd,
  VALUATION_FAQ,
  webPageSchema,
  websiteSchema,
} from "..";
import { seoAreaBySlug } from "@/content/areas";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";

// Schema nodes are free-form JSON; these tests read whatever fields they check.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LooseNode = Record<string, any>;

const detail = (overrides: Partial<PropertyDetail> = {}): PropertyDetail => ({
  id: "abc-123",
  title: "3 bed flat, south facing",
  description: "Lake view, lift and full generator backup.",
  type: "residential",
  subtype: "apartment",
  listing_type: "rent",
  price: 85000,
  price_currency: "BDT",
  area_size: 1800,
  area_unit: "sqft",
  location_lat: 23.7925,
  location_lng: 90.4078,
  address: "Road 11, Gulshan",
  amenities: { bedrooms: 3, bathrooms: 3, facing: "South", lift: true, generator: true, gym: false },
  status: "active",
  is_verified: true,
  virtual_tour_url: null,
  view_count: 4,
  published_at: "2026-10-01T00:00:00Z",
  created_at: "2026-09-30T00:00:00Z",
  updated_at: "2026-10-02T00:00:00Z",
  area: { id: "a1", name: "Gulshan-2", city: "Dhaka", parent: { id: "a0", name: "Gulshan" } },
  user: { id: "u1", full_name: "Owner", avatar_url: null, auth_identities: [{ email: "o@x.bd", phone: "+8801700000000" }] },
  media: [{ id: "m1", media_type: "image", url: "https://res.cloudinary.com/x/1.jpg", thumbnail_url: null, display_order: 0 }],
  _count: { media: 1 },
  ...overrides,
});

describe("jsonLdDocument", () => {
  it("drops empty optional fields and wraps nodes in one graph", () => {
    const doc = jsonLdDocument(organizationSchema(), websiteSchema());
    expect(doc["@context"]).toBe("https://schema.org");
    expect(doc["@graph"]).toHaveLength(2);
    expect(JSON.stringify(doc)).not.toContain("null");
    // Unset brand fields are left out rather than shipped as placeholders.
    expect(doc["@graph"][0]).not.toHaveProperty("telephone");
    expect(doc["@graph"][0]).not.toHaveProperty("geo");
    expect(doc["@graph"][0].sameAs).toContain("https://www.facebook.com/profile.php?id=61595520292301");
  });

  it("cannot be broken out of its script tag", () => {
    const text = serializeJsonLd(jsonLdDocument(listingSchema(detail({ title: "</script><script>alert(1)" }))));
    expect(text).not.toContain("<");
    expect(JSON.parse(text)["@graph"][0].name).toBe("</script><script>alert(1)");
  });
});

describe("websiteSchema", () => {
  it("offers a search box that the browse page reads", () => {
    const action = websiteSchema().potentialAction as LooseNode;
    expect(action.target.urlTemplate).toBe("https://www.homenetbd.com/buy?query={search_term_string}");
    expect(action["query-input"]).toBe("required name=search_term_string");
  });
});

describe("listingSchema", () => {
  it("describes a rental flat with monthly BDT pricing, size and features", () => {
    const node = listingSchema(detail()) as LooseNode;
    expect(node["@type"]).toBe("RealEstateListing");
    expect(node.url).toBe("https://www.homenetbd.com/property/abc-123");
    expect(node.about["@type"]).toBe("Apartment");
    expect(node.about.numberOfBedrooms).toBe(3);
    expect(node.about.floorSize).toMatchObject({ value: 1800, unitCode: "FTK" });
    expect(node.about.geo).toMatchObject({ latitude: 23.7925, longitude: 90.4078 });
    expect(node.offers).toMatchObject({ price: 85000, priceCurrency: "BDT" });
    expect(node.offers.priceSpecification.unitCode).toBe("MON");
    const features = node.about.amenityFeature.map((f: LooseNode) => f.name);
    expect(features).toEqual(expect.arrayContaining(["lift", "generator", "Facing"]));
    expect(features).not.toContain("gym");
  });

  it("never publishes the owner's phone or email", () => {
    const text = JSON.stringify(listingSchema(detail()));
    expect(text).not.toContain("+8801700000000");
    expect(text).not.toContain("o@x.bd");
  });

  it("prices a sale once, without a monthly unit, and marks sold listings", () => {
    const node = listingSchema(detail({ listing_type: "sale", status: "sold", price: 25000000 })) as LooseNode;
    expect(node.offers.priceSpecification).toBeUndefined();
    expect(node.offers.availability).toBe("https://schema.org/SoldOut");
    expect(node.offers.businessFunction).toContain("#Sell");
  });

  it("never claims a price for a 'Contact for price' listing (stored as 1)", () => {
    for (const listing_type of ["sale", "rent"] as const) {
      const node = listingSchema(detail({ listing_type, price: 1 })) as LooseNode;
      expect(node.offers).toBeDefined();
      expect(node.offers.price).toBeUndefined();
      expect(node.offers.priceSpecification).toBeUndefined();
      expect(JSON.stringify(node)).not.toMatch(/"price":1/);
    }
  });

  it("leaves out image and description when the listing has none, instead of inventing them", () => {
    const text = serializeJsonLd(jsonLdDocument(listingSchema(detail({ description: "", media: [] } as Partial<PropertyDetail>))));
    const node = JSON.parse(text)["@graph"][0];
    expect(node).not.toHaveProperty("image");
    expect(node).not.toHaveProperty("description");
  });

  it("escapes a hostile description as well as a hostile title", () => {
    const text = serializeJsonLd(
      jsonLdDocument(listingSchema(detail({ description: "</script><script>alert(1)</script>" }))),
    );
    expect(text).not.toContain("<");
    expect(text).not.toMatch(/<\/script/i);
  });

  it("falls back to published_at or created_at for dateModified when updated_at is absent", () => {
    const node = listingSchema(detail({ updated_at: undefined, published_at: "2026-10-01T00:00:00Z" })) as LooseNode;
    expect(node.dateModified).toBe("2026-10-01T00:00:00Z");
  });

  it.each([
    ["residential", "duplex", "SingleFamilyResidence"],
    ["residential", "apartment", "Apartment"],
    ["land", "residential-plot", "Place"],
    ["commercial", "office", "Place"],
    ["parking", "garage", "ParkingFacility"],
  ] as const)("maps %s/%s to %s", (type, subtype, expected) => {
    expect(listingSubjectType(type, subtype)).toBe(expected);
  });
});

describe("breadcrumbs", () => {
  it("place a listing under its city and area pages", () => {
    const crumbs = listingCrumbs(detail());
    expect(crumbs.map((c) => c.name)).toEqual(["Home", "Property to Rent", "Dhaka", "Gulshan 2", "3 bed flat, south facing"]);
    expect(crumbs[3].url).toBe("https://www.homenetbd.com/rent/gulshan-2");
  });

  it("stop at the city when the area has no page", () => {
    const crumbs = listingCrumbs(detail({ area: { id: "x", name: "Somewhere New", city: "Dhaka", parent: null } }));
    expect(crumbs.map((c) => c.name)).toEqual(["Home", "Property to Rent", "Dhaka", "3 bed flat, south facing"]);
  });

  it("number positions from 1", () => {
    const node = breadcrumbSchema(areaCrumbs(seoAreaBySlug("banani")!, "buy")) as LooseNode;
    expect(node.itemListElement.map((i: LooseNode) => [i.position, i.name])).toEqual([
      [1, "Home"],
      [2, "Property for Sale"],
      [3, "Dhaka"],
      [4, "Banani"],
    ]);
  });
});

describe("faqPageSchema", () => {
  it("turns entries into questions with accepted answers", () => {
    const node = faqPageSchema(VALUATION_FAQ, "https://www.homenetbd.com/instant-valuation") as LooseNode;
    expect(node.mainEntity).toHaveLength(VALUATION_FAQ.length);
    expect(node.mainEntity[1].acceptedAnswer.text).toContain("720 square feet");
  });
});

describe("articleSchema", () => {
  const guide = CURATED_PROPERTY_GUIDES.find((g) => g.updatedAt)!;

  it("states the guide's headline, dates and publisher", () => {
    const node = articleSchema(guide) as LooseNode;
    expect(node["@type"]).toBe("Article");
    expect(node.url).toBe(`https://www.homenetbd.com/guides/${guide.slug}`);
    expect(node.headline).toBe(guide.title);
    expect(node.datePublished).toBe(guide.publishedAt);
    expect(node.dateModified).toBe(guide.updatedAt);
    expect(node.author).toEqual({ "@type": "Organization", name: "HomeNet Team", url: "https://www.homenetbd.com" });
    expect(node.publisher["@id"]).toBe("https://www.homenetbd.com/#organization");
  });

  it("leaves out dates the guide does not have", () => {
    const doc = jsonLdDocument(articleSchema({ ...guide, publishedAt: null, updatedAt: null }));
    expect(doc["@graph"][0]).not.toHaveProperty("datePublished");
    expect(doc["@graph"][0]).not.toHaveProperty("dateModified");
  });

  it("every curated guide fits Google's 110-character headline limit", () => {
    for (const g of CURATED_PROPERTY_GUIDES) expect(g.title.length).toBeLessThanOrEqual(110);
  });

  it("sits under Home › Guides in the breadcrumb", () => {
    expect(guideCrumbs(guide).map((crumb) => crumb.name)).toEqual(["Home", "Guides", guide.title]);
  });
});

describe("itemListSchema", () => {
  it("lists the page's listings in order, each at its own URL", () => {
    const node = itemListSchema(
      [
        { id: "a1", title: "3 bed flat" },
        { id: "b2", title: "Office floor" },
      ],
      "https://www.homenetbd.com/rent/gulshan",
    ) as LooseNode;
    expect(node["@type"]).toBe("ItemList");
    expect(node.numberOfItems).toBe(2);
    expect(node.itemListElement[1]).toEqual({
      "@type": "ListItem",
      position: 2,
      url: "https://www.homenetbd.com/property/b2",
      name: "Office floor",
    });
  });
});

describe("webPageSchema", () => {
  it("describes an area landing page with title, description, and freshness timestamp", () => {
    const node = webPageSchema({
      url: "https://www.homenetbd.com/buy/gulshan",
      name: "Flats for Sale in Gulshan",
      description: "Find verified flats in Gulshan directly from owners.",
      dateModified: "2026-11-20T12:00:00Z",
    }) as LooseNode;

    expect(node["@type"]).toEqual(["WebPage", "CollectionPage"]);
    expect(node.url).toBe("https://www.homenetbd.com/buy/gulshan");
    expect(node.name).toBe("Flats for Sale in Gulshan");
    expect(node.dateModified).toBe("2026-11-20T12:00:00Z");
    expect(node.isPartOf).toMatchObject({ "@type": "WebSite" });
  });
});

describe("datasetSchema", () => {
  it("includes a valid license URL pointing to the Terms of Use page", () => {
    const node = datasetSchema({
      url: "https://www.homenetbd.com/resources/property-price-index",
      name: "Dhaka Property Price Index",
      description: "Live average asking prices per square foot across Dhaka neighbourhoods.",
    }) as LooseNode;

    expect(node["@type"]).toBe("Dataset");
    expect(node.url).toBe("https://www.homenetbd.com/resources/property-price-index");
    expect(node.license).toBe("https://www.homenetbd.com/terms");
    expect(node.creator).toMatchObject({ "@type": "Organization", name: "HomeNet BD" });
    expect(node.publisher).toMatchObject({ "@type": "Organization", "@id": "https://www.homenetbd.com/#organization" });
  });
});

describe("browse page schema", () => {
  it.each([
    ["/buy", "Property to Buy"],
    ["/rent", "Property to Rent"],
  ])("describes %s as a CollectionPage under Home, with no ItemList", (path) => {
    const nodes = browsePageSchema({ path, name: "Browse", description: "d" });
    const types = nodes.map((n) => n["@type"]);
    expect(types).toContainEqual(["WebPage", "CollectionPage"]);
    expect(types).toContain("BreadcrumbList");
    expect(JSON.stringify(nodes)).not.toContain("ItemList");
    const crumbs = nodes.find((n) => n["@type"] === "BreadcrumbList") as LooseNode;
    expect(crumbs.itemListElement.at(-1).item).toBe(`https://www.homenetbd.com${path}`);
  });
});
