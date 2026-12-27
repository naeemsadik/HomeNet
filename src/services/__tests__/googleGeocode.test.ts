import { GOOGLE_ANSWERS } from "./googleAnswers.fixture";
import { parseGoogleGeocode, type GoogleGeocodeResult } from "../googleGeocode";

jest.mock("@/lib/googleMapsLoader", () => ({ loadGoogleMaps: jest.fn() }));

const result = (components: [string, string[]][]): GoogleGeocodeResult => ({
  address_components: components.map(([long_name, types]) => ({ long_name, types })),
});

describe("parseGoogleGeocode", () => {
  it("reads a Dhaka street address", () => {
    const place = parseGoogleGeocode([
      result([
        ["12", ["street_number"]],
        ["Road 103", ["route"]],
        ["Gulshan 2", ["sublocality_level_1", "sublocality", "political"]],
        ["Dhaka", ["locality", "political"]],
        ["Bangladesh", ["country", "political"]],
      ]),
    ]);
    expect(place).toMatchObject({
      address: "12, Road 103, Gulshan 2, Dhaka",
      areaNames: ["Gulshan 2", "Dhaka"],
    });
  });

  it("names the town for a place outside Dhaka, so the form can say no listed area matched", () => {
    const place = parseGoogleGeocode([
      result([
        ["Dhaka-Mymensingh Highway", ["route"]],
        ["Tongi", ["locality", "political"]],
        ["Gazipur District", ["administrative_area_level_2", "political"]],
      ]),
    ]);
    expect(place?.address).toBe("Dhaka-Mymensingh Highway, Tongi");
    expect(place?.areaNames).toEqual(["Tongi"]);
  });

  it("does not repeat a name in the address", () => {
    const place = parseGoogleGeocode([
      result([
        ["Banani", ["neighborhood", "political"]],
        ["Banani", ["sublocality_level_1", "sublocality", "political"]],
      ]),
    ]);
    expect(place?.address).toBe("Banani");
  });

  it("reads past a first answer that is a shop with no road and a Bangla area name", () => {
    const place = parseGoogleGeocode(GOOGLE_ANSWERS.uttara);
    expect(place?.address).toBe("Road-6, Sector 7, Uttara, Dhaka");
    expect(place?.areaNames.slice(0, 3)).toEqual(["Sector 7", "Uttara", "Dhaka"]);
  });

  it("gives the upazila and district, which are all Google knows of a village", () => {
    const place = parseGoogleGeocode(GOOGLE_ANSWERS.village);
    expect(place).toMatchObject({ upazila: "Kapasia Upazila", district: "Gazipur District" });
    expect(place?.address).toBe("Sarkar Bari Road, Arabari");
  });

  it("takes the building from the closest answer only, and never a road code", () => {
    expect(parseGoogleGeocode(GOOGLE_ANSWERS.agrabad)?.address).toMatch(/^C & F Tower, Sheikh Mujib Road, /);
    expect(parseGoogleGeocode(GOOGLE_ANSWERS.keraniganj)?.address).not.toContain("R820");
  });

  it("returns null when there is nothing usable", () => {
    expect(parseGoogleGeocode([])).toBeNull();
    expect(parseGoogleGeocode(null)).toBeNull();
    expect(parseGoogleGeocode([result([["Bangladesh", ["country"]]])])).toBeNull();
  });
});
