import { filtersFromParams } from "../searchFilters";
import { spaceGuideFor } from "../spaceGuide";

const search = (query: string, params: Record<string, string> = {}) =>
  spaceGuideFor({ ...filtersFromParams(params, { mode: "rent" }), query });

describe("spaceGuideFor", () => {
  it("points a billboard search to the billboard guide", () => {
    expect(search("billboard rent gulshan")?.href).toBe("/guides/billboard-advertising-space-rent-dhaka");
  });

  it("points garage and parking searches to the parking guide, typed or picked", () => {
    expect(search("garage vara")?.href).toBe("/guides/garage-car-parking-rent-dhaka");
    expect(search("", { type: "parking" })?.href).toBe("/guides/garage-car-parking-rent-dhaka");
  });

  it("points shop, office and warehouse searches to the commercial guide", () => {
    expect(search("dokan vara")?.href).toBe("/guides/shop-office-space-rent-dhaka");
    expect(search("warehouse")?.href).toBe("/guides/shop-office-space-rent-dhaka");
  });

  it("points land searches to the plot guide", () => {
    expect(search("jomi bikri")?.href).toBe("/guides/buy-plot-land-bangladesh-checklist");
  });

  it("has nothing to add for a flat search", () => {
    expect(search("basa vara badda")).toBeNull();
    expect(search("")).toBeNull();
  });
});
