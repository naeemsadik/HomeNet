import {
  countActiveFilters,
  filtersFromParams,
  filtersToParams,
  resetSearchFilters,
  toApiFilters,
} from "@/features/property/utils/searchFilters";

const browse = (params: Record<string, string> = {}) => filtersFromParams(params, { mode: "billboard" });

describe("the /billboards search", () => {
  it("asks the property API for billboards for rent, and nothing else", () => {
    expect(toApiFilters(browse())).toMatchObject({
      type: "commercial",
      subtype: "billboard",
      listing_type: "rent",
      status: "active",
    });
  });

  it("sends rent and size, which the API can filter by", () => {
    expect(toApiFilters(browse({ min_price: "50000", max_price: "200000", min_area: "400" }))).toMatchObject({
      min_price: 50000,
      max_price: 200000,
      min_area: 400,
    });
  });

  it("stays on billboards whatever else the link says", () => {
    const filters = browse({ type: "land", listing_type: "sale", subtype: "short-let", bedrooms: "3", amenities: "lift" });
    expect(toApiFilters(filters)).toMatchObject({ type: "commercial", subtype: "billboard", listing_type: "rent" });
    expect(toApiFilters(filters).bedrooms).toBeUndefined();
    expect(countActiveFilters(filters)).toBe(0);
  });

  it("keeps the link short: the path already says billboards", () => {
    expect(filtersToParams(browse({ city: "Dhaka", min_price: "50000" }))).toEqual({ city: "Dhaka", min_price: "50000" });
  });

  it("calls a closed one rented, and stays on billboards after a reset", () => {
    const closed = browse({ status: "rented" });
    expect(filtersToParams(closed)).toEqual({ status: "rented" });
    expect(toApiFilters(resetSearchFilters(closed)).subtype).toBe("billboard");
  });

  it("does not put a subtype on any other search", () => {
    expect(toApiFilters(filtersFromParams({}, { mode: "rent" })).subtype).toBeUndefined();
  });
});
