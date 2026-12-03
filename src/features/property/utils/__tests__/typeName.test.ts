import { listingAddress, listingTypeName, localizedListingTypeName } from "../typeName";

describe("listingTypeName", () => {
  it("shows the kind of property as words, not the stored code", () => {
    expect(listingTypeName({ subtype: "apartment_project", type: "residential" })).toBe("Apartment Project");
    expect(listingTypeName({ subtype: "apartment" })).toBe("Apartment");
    expect(listingTypeName({ subtype: null, type: "commercial" })).toBe("Commercial");
    expect(listingTypeName({ subtype: "short-let" })).toBe("Holiday Stay");
    expect(listingTypeName({})).toBeNull();
  });
});

describe("listingAddress", () => {
  it("puts the street address first and leaves out what it already names", () => {
    expect(listingAddress({ address: "Bijoy Path, North Badda", area: { name: "Badda", city: "Dhaka" } })).toBe(
      "Bijoy Path, North Badda, Dhaka",
    );
    expect(listingAddress({ area: { name: "Mirpur", city: "Dhaka" } })).toBe("Mirpur, Dhaka");
    expect(listingAddress({ address: " ", area: null })).toBeNull();
  });
});

describe("localizedListingTypeName", () => {
  it("names the kind in Bangla on a Bangla page, and leaves English alone", () => {
    expect(localizedListingTypeName({ subtype: "apartment" }, "bn")).toBe("অ্যাপার্টমেন্ট");
    expect(localizedListingTypeName({ subtype: null, type: "commercial" }, "bn")).toBe("বাণিজ্যিক");
    expect(localizedListingTypeName({ subtype: "apartment" }, "en")).toBe("Apartment");
  });

  it("keeps a kind that has no Bangla name yet, rather than showing nothing", () => {
    expect(localizedListingTypeName({ subtype: "apartment_project" }, "bn")).toBe("Apartment Project");
    expect(localizedListingTypeName({}, "bn")).toBeNull();
  });
});
