import { filtersFromParams, toApiFilters, typedPurposeElsewhere } from "../searchFilters";
import { parseSearchQuery, textWithoutArea } from "../searchQuery";

const typed = (query: string, mode: "buy" | "rent" = "rent", params: Record<string, string> = {}) =>
  toApiFilters({ ...filtersFromParams(params, { mode }), query });

describe("parseSearchQuery", () => {
  it("reads a Banglish rent search with an area", () => {
    expect(parseSearchQuery("basa vara badda")).toEqual({
      purpose: "rent",
      propertyType: "residential",
      areaName: "Badda",
      text: "",
      search: "Badda",
      shared: false,
    });
  });

  it("drops filler words and maps flat to an apartment", () => {
    expect(parseSearchQuery("dhanmondi flat chai").purpose).toBeUndefined();
    expect(parseSearchQuery("dhanmondi flat chai")).toMatchObject({
      propertyType: "apartment",
      areaName: "Dhanmondi",
      text: "",
    });
  });

  it("reads Bangla, including an area name with a locative ending", () => {
    expect(parseSearchQuery("বাড্ডায় বাসা ভাড়া")).toMatchObject({
      purpose: "rent",
      propertyType: "residential",
      areaName: "Badda",
      text: "",
    });
  });

  it("accepts ভাড়া written with a separate nukta", () => {
    expect(parseSearchQuery("ভাড\u09BCা").purpose).toBe("rent");
  });

  it("turns a lone Bangla word into a filter instead of text the API cannot match", () => {
    expect(parseSearchQuery("বাসা")).toMatchObject({ propertyType: "residential", text: "" });
  });

  it.each([
    ["jomi bikri", "sale", "land"],
    ["plot kinbo", "sale", "land"],
    ["জমি বিক্রি", "sale", "land"],
    ["dokan vara", "rent", "commercial"],
    ["office space rent", "rent", "commercial"],
    ["দোকান ভাড়া", "rent", "commercial"],
    ["garage vara", "rent", "parking"],
    ["car parking lagbe", undefined, "parking"],
    ["বাড়ি কিনুন", "sale", "house"],
  ])("%s → %s, %s", (query, purpose, propertyType) => {
    const parsed = parseSearchQuery(query);
    expect(parsed.purpose).toBe(purpose);
    expect(parsed.propertyType).toBe(propertyType);
  });

  it("marks shared living searches", () => {
    expect(parseSearchQuery("mirpur mess")).toMatchObject({ shared: true, areaName: "Mirpur", text: "" });
    expect(parseSearchQuery("সাবলেট")).toMatchObject({ shared: true });
  });

  it("names the kinds of space nobody lists yet, so the empty page can help", () => {
    expect(parseSearchQuery("billboard rent gulshan")).toMatchObject({ purpose: "rent", unlisted: "billboard", areaName: "Gulshan" });
    expect(parseSearchQuery("বিলবোর্ড ভাড়া")).toMatchObject({ unlisted: "billboard" });
    expect(parseSearchQuery("warehouse")).toMatchObject({ propertyType: "commercial", unlisted: "warehouse" });
    expect(parseSearchQuery("garage")).toMatchObject({ propertyType: "parking", unlisted: "garage" });
  });

  it("matches multi-word areas and prefers the longest name", () => {
    expect(parseSearchQuery("flat gulshan 2").areaName).toBe("Gulshan 2");
    expect(parseSearchQuery("mirpur dohs basa").areaName).toBe("Mirpur DOHS");
  });

  it("keeps words it does not know as text, so a place it has no page for still searches", () => {
    expect(parseSearchQuery("shyamoli basa vara")).toMatchObject({ purpose: "rent", propertyType: "residential", text: "shyamoli" });
    expect(parseSearchQuery("Lake view duplex")).toMatchObject({ text: "Lake view duplex" });
  });

  it("does not eat parts of longer words", () => {
    expect(parseSearchQuery("rentals").purpose).toBeUndefined();
    expect(parseSearchQuery("Baridhara").areaName).toBe("Baridhara");
  });

  it("returns an empty result for blank input", () => {
    expect(parseSearchQuery("   ")).toEqual({ text: "", search: "", shared: false });
  });
});

describe("toApiFilters with a typed search", () => {
it("sends the area as the text and the type as a filter", () => {
    expect(typed("basa vara badda")).toMatchObject({ search: "Badda", type: "residential", listing_type: "rent" });
  });

  it("sends nothing as text when every word was understood", () => {
    expect(typed("বাসা").search).toBeUndefined();
    expect(typed("flat chai", "buy")).toMatchObject({ search: undefined, type: "residential", subtype: "apartment" });
  });

  it("leaves a type the visitor picked in the filters alone", () => {
    expect(typed("jomi badda", "buy", { type: "commercial" }).type).toBe("commercial");
  });

  it("keeps words it does not know", () => {
    expect(typed("shyamoli basa").search).toBe("shyamoli");
  });
});

describe("parseSearchQuery: words that are also building names", () => {
  it("does not read 'park' in a building name as a parking search", () => {
    // "Lake Park Residence" used to filter to parking and find nothing.
    const parsed = parseSearchQuery("Lake Park Residence");
    expect(parsed.propertyType).toBeUndefined();
    expect(parsed.unlisted).toBeUndefined();
    expect(parsed.text).toBe("Lake Park Residence");
    expect(parseSearchQuery("car parking mirpur").propertyType).toBe("parking");
  });

  it("sends leftover Bangla text in the composed form the listings are stored in", () => {
    // A lone comma makes the tokens and the typed words differ in count.
    const parsed = parseSearchQuery("flat , মোহাম্মদপুর রোড়");
    expect(parsed.text).toBe(parsed.text.normalize("NFC"));
    expect(parsed.text).toContain("রোড়".normalize("NFC"));
  });
});

describe("parseSearchQuery: addresses", () => {
  it.each([
    ["House 12 Road 5 Banani", "House 12 Road 5 Banani"],
    ["House 12, Road 5, Banani", "House 12, Road 5, Banani"],
    ["Banani, Road 5", "Banani, Road 5"],
    ["house no 7 dhanmondi", "house no 7 Dhanmondi"],
    ["Flat 4B Road 11 Banani", "Flat 4B Road 11 Banani"],
    ["বাড়ি ১২ রোড ৫", "বাড়ি ১২ রোড ৫"],
    ["Block E Banasree", "Block E Banasree"],
    ["Block A Bashundhara", "Block A Bashundhara"],
    ["A block mirpur", "A block Mirpur"],
  ])("sends %s to the API as it is written", (query, search) => {
    const parsed = parseSearchQuery(query);
    expect(parsed.search.normalize("NFC")).toBe(search.normalize("NFC"));
    expect(parsed.propertyType).toBeUndefined();
  });

  it("still takes the purpose out of an address", () => {
    expect(parseSearchQuery("House 12 Road 5 Banani vara")).toMatchObject({ purpose: "rent", search: "House 12 Road 5 Banani" });
  });

  it.each([
    ["flat 3 bed badda", "apartment"],
    ["plot 5 katha", "land"],
    ["flat 20000", "apartment"],
    ["flat 50k mirpur", "apartment"],
    ["house in gulshan 2", "house"],
    ["bari vara", "house"],
  ])("reads %s as a type, not an address", (query, type) => {
    expect(parseSearchQuery(query).propertyType).toBe(type);
  });

  it("drops a letter that is only a filler word", () => {
    expect(parseSearchQuery("need a flat in banani")).toMatchObject({ propertyType: "apartment", search: "Banani" });
  });

  it("leaves the area where it stands when it is in the middle of an address", () => {
    expect(textWithoutArea(parseSearchQuery("House 12 Road 5 Banani"))).toBe("House 12 Road 5");
    expect(textWithoutArea(parseSearchQuery("House 12 Banani Road 5"))).toBeNull();
    expect(typed("House 12 Banani Road 5", "buy", { location: "Banani" }).search).toBe("House 12 Banani Road 5");
    expect(typed("House 12 Road 5 Banani", "buy", { location: "Banani" }).search).toBe("House 12 Road 5");
  });
});

describe("a typed purpose that disagrees with the page", () => {
  it("is found, except for billboards, which are only rented", () => {
    expect(typedPurposeElsewhere({ query: "flat vara", purpose: "sale" })).toBe("rent");
    expect(typedPurposeElsewhere({ query: "jomi bikri", purpose: "rent" })).toBe("sale");
    expect(typedPurposeElsewhere({ query: "flat vara", purpose: "rent" })).toBeNull();
    expect(typedPurposeElsewhere({ query: "flat chai", purpose: "sale" })).toBeNull();
    expect(typedPurposeElsewhere({ query: "billboard vara", purpose: "sale" })).toBeNull();
  });

  it("stays in the text on a shared link, so the page never answers with the wrong kind", () => {
    expect(typed("flat vara", "buy")).toMatchObject({ listing_type: "sale", search: "flat vara" });
    expect(typed("jomi bikri", "rent")).toMatchObject({ listing_type: "rent", search: "jomi bikri", type: undefined });
  });
});
