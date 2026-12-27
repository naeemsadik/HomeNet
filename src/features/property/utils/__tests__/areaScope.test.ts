import type { Area } from "@/types/api";
import {
  areaCentre,
  areaOptions,
  areaOptionsForCity,
  districtIdForCity,
  findArea,
  isCityName,
  resolveScope,
} from "../areaScope";
import { withScope } from "../../hooks/useBrowseFeed";

const area = (id: string, name: string, extra: Partial<Area> = {}): Area => ({
  id,
  name,
  city: "Dhaka",
  parent_area_id: null,
  center_lat: null,
  center_lng: null,
  ...extra,
});

const areas: Area[] = [
  area("g", "Gulshan", { center_lat: 23.7922, center_lng: 90.4156 }),
  area("g1", "Gulshan-1", { parent_area_id: "g" }),
  area("g2", "Gulshan-2", { parent_area_id: "g" }),
  area("b", "Banani", { center_lat: 23.7903, center_lng: 90.4077 }),
  area("bd", "Bashundhara", { center_lat: 23.8189, center_lng: 90.4368 }),
  area("m", "Mirpur"), // no centre known
  area("c", "Agrabad", { city: "Chattogram" }),
];

describe("isCityName", () => {
  it.each(["Dhaka", "dhaka", "Chattogram", "Sylhet", "Cox's Bazar", "coxs-bazar"])("knows %s is a city", (name) => {
    expect(isCityName(name)).toBe(true);
  });
  it.each(["Gulshan", "Dhaka Cantonment", ""])("knows %p is not a city", (name) => {
    expect(isCityName(name)).toBe(false);
  });
});

describe("findArea", () => {
  it("matches a name however it is spaced or punctuated", () => {
    expect(findArea("Gulshan 1", areas)?.id).toBe("g1");
    expect(findArea("gulshan-1", areas)?.id).toBe("g1");
    expect(findArea("GULSHAN", areas)?.id).toBe("g");
  });

  it("matches the longest area name a longer name starts with", () => {
    expect(findArea("Bashundhara R/A", areas)?.id).toBe("bd");
    expect(findArea("Gulshan 2 Circle", areas)?.id).toBe("g2");
  });

  it("does not guess from a short or unrelated name", () => {
    expect(findArea("Dhanmondi", areas)).toBeNull();
    expect(findArea("Ban", areas)).toBeNull();
    expect(findArea("", areas)).toBeNull();
  });
});

describe("areaCentre", () => {
  it("uses the area's own centre", () => {
    expect(areaCentre(areas[3], areas)).toEqual({ lat: 23.7903, lng: 90.4077 });
  });
  it("borrows the parent's centre for a sub-area", () => {
    expect(areaCentre(areas[1], areas)).toEqual({ lat: 23.7922, lng: 90.4156 });
  });
  it("is null when neither is known", () => {
    expect(areaCentre(areas[5], areas)).toBeNull();
  });
  it("ignores a half-set or invalid centre", () => {
    expect(areaCentre(area("x", "Odd", { center_lat: 23.1, center_lng: null }), areas)).toBeNull();
    expect(areaCentre(area("y", "Odd2", { center_lat: Number.NaN, center_lng: 90 }), areas)).toBeNull();
  });
});

describe("resolveScope", () => {
  const scope = (name: string, radiusKm = 0) => resolveScope({ name, radiusKm, areas });

  it("is everything when no place is chosen", () => {
    expect(scope("")).toEqual({ scope: { kind: "none" }, radiusAvailable: false });
    expect(scope("   ").scope.kind).toBe("none");
  });

  it("uses the city filter for a whole city, and cannot do distance there", () => {
    expect(scope("Dhaka", 5)).toEqual({ scope: { kind: "city", city: "Dhaka" }, radiusAvailable: false });
  });

  // Uttara has 14 sub-areas: an id for each made one search 15 requests. The API includes them.
  it("asks for an area by its own id only, not one id per sub-area", () => {
    expect(scope("Gulshan")).toEqual({ scope: { kind: "areas", ids: ["g"], name: "Gulshan" }, radiusAvailable: true });
  });

  it.each([1, 3, 5, 10, 20])("measures + %i km from the area's centre", (km) => {
    expect(scope("Banani", km)).toEqual({
      scope: { kind: "radius", lat: 23.7903, lng: 90.4077, radius: km },
      radiusAvailable: true,
    });
  });

  it("measures a sub-area from its parent's centre", () => {
    expect(scope("Gulshan-2", 3).scope).toEqual({ kind: "radius", lat: 23.7922, lng: 90.4156, radius: 3 });
  });

  it("keeps the area filter, and says distance is unavailable, when the area has no centre", () => {
    expect(scope("Mirpur", 5)).toEqual({ scope: { kind: "areas", ids: ["m"], name: "Mirpur" }, radiusAvailable: false });
  });

  it("falls back to a text search for a place the list does not know", () => {
    expect(scope("Dhanmondi", 5)).toEqual({ scope: { kind: "text", text: "Dhanmondi" }, radiusAvailable: false });
  });

  it("never sends a distance the API would refuse", () => {
    expect(scope("Banani", 500).scope).toMatchObject({ kind: "radius", radius: 50 });
    expect(scope("Banani", 0.4).scope.kind).toBe("areas");
  });
});

describe("areaOptions", () => {
  const options = areaOptions(areas, "All areas");

  it("starts with everything, then the cities", () => {
    expect(options[0]).toEqual({ label: "All areas", value: "" });
    expect(options.slice(1, 3).map((o) => o.value)).toEqual(["Chattogram", "Dhaka"]);
  });

  it("lists sub-areas, indented, directly under their area", () => {
    const values = options.map((o) => o.value);
    const g = values.indexOf("Gulshan");
    expect(values.slice(g, g + 3)).toEqual(["Gulshan", "Gulshan-1", "Gulshan-2"]);
    expect(options[g + 1].label.trim()).toBe("Gulshan-1");
    expect(options[g + 1].label).not.toBe("Gulshan-1");
  });

  it("still offers a sub-area whose parent is missing", () => {
    const orphan = areaOptions([area("o", "Orphan Block", { parent_area_id: "gone" })], "All");
    expect(orphan.map((o) => o.value)).toContain("Orphan Block");
  });
});

describe("fallbackAreaOptions", () => {
  const { fallbackAreaOptions } = require("../areaScope") as typeof import("../areaScope");
  const options = fallbackAreaOptions("All areas");

  it("offers everything, then the cities, then the neighbourhoods the site has pages for", () => {
    expect(options[0]).toEqual({ label: "All areas", value: "" });
    expect(options.slice(1, 5).map((o) => o.value)).toEqual(["Dhaka", "Chattogram", "Sylhet", "Cox's Bazar"]);
    expect(options.map((o) => o.value)).toEqual(expect.arrayContaining(["Gulshan", "Banani", "Uttara"]));
  });

  it("has no repeats", () => {
    const values = options.map((o) => o.value);
    expect(new Set(values).size).toBe(values.length);
  });

  it("only names places the resolver can handle: cities by city filter, the rest by text", () => {
    for (const option of options.slice(1)) {
      const { scope } = resolveScope({ name: option.value, radiusKm: 5, areas: [] });
      expect(["city", "text"]).toContain(scope.kind);
    }
  });
});

describe("nationwide hierarchy & transliteration resolution", () => {
  const { cityOptions } = require("../areaScope") as typeof import("../areaScope");

  it("scopes sub-areas strictly to the chosen city and resolves transliteration spellings", () => {
    const richAreas: Area[] = [
      ...areas,
      area("adabar", "Adabar", { city: "Dhaka", center_lat: 23.7712, center_lng: 90.3586 }),
      area("dhk-shaj", "Shajahanpur", { city: "Dhaka" }),
      area("bgr-shaj", "Shajahanpur", { city: "Bogura" }),
    ];

    expect(cityOptions(richAreas, "All Cities (Bangladesh)")[0]).toEqual({
      label: "All Cities (Bangladesh)",
      value: "",
    });
    expect(areaOptionsForCity(richAreas, "", "All areas")).toEqual([{ label: "All areas", value: "" }]);
    expect(areaOptionsForCity(richAreas, "Chattogram", "All areas").map((o) => o.value)).toEqual([
      "",
      "Agrabad",
    ]);

    expect(resolveScope({ name: "Adabor", city: "Dhaka", radiusKm: 0, areas: richAreas }).scope).toEqual({
      kind: "areas",
      ids: ["adabar"],
      name: "Adabor",
    });
    expect(resolveScope({ name: "Shahjahanpur", city: "Bogura", radiusKm: 0, areas: richAreas }).scope).toEqual({
      kind: "areas",
      ids: ["bgr-shaj"],
      name: "Shahjahanpur",
    });
    // Coordinate fallback when unmapped area name is supplied with lat/lng
    expect(
      resolveScope({
        name: "Unmapped Road",
        city: "Dhaka",
        lat: 23.7715,
        lng: 90.359,
        radiusKm: 0,
        areas: richAreas,
      }).scope,
    ).toEqual({
      kind: "areas",
      ids: ["adabar"],
      name: "Unmapped Road",
    });
    // Beyond 3km from mapped DB areas: gracefully falls back to radius search around lat/lng
    expect(
      resolveScope({
        name: "Far Outskirts",
        city: "Dhaka",
        lat: 23.92,
        lng: 90.26,
        radiusKm: 0,
        areas: richAreas,
      }).scope,
    ).toEqual({
      kind: "radius",
      lat: 23.92,
      lng: 90.26,
      radius: 3,
    });
  });
});

describe("a whole city is filtered by its district", () => {
  const withDistricts: Area[] = [
    area("g", "Gulshan", { district_id: "d-dhaka" }),
    area("m", "Mirpur", { district_id: "d-dhaka" }),
    area("c", "Agrabad", { city: "Chattogram", district_id: "d-ctg" }),
  ];

  it("names the district when the area list says which one the city is", () => {
    const { scope } = resolveScope({ name: "", city: "Dhaka", radiusKm: 0, areas: withDistricts });
    expect(scope).toEqual({ kind: "city", city: "Dhaka", districtId: "d-dhaka" });
  });

  it("matches the API's district name, which carries the word District", () => {
    const real: Area[] = [area("g", "Adabar", { city: "Dhaka District", district_id: "d-dhaka" })];
    expect(districtIdForCity(real, "Dhaka")).toBe("d-dhaka");
  });

  it("has no district when the list has not loaded, so the caller searches the name", () => {
    const { scope } = resolveScope({ name: "", city: "Dhaka", radiusKm: 0, areas: [] });
    expect(scope).toEqual({ kind: "city", city: "Dhaka", districtId: undefined });
  });

  it("has no district when two districts share the city's name", () => {
    const twin: Area[] = [...withDistricts, area("x", "Elsewhere", { district_id: "d-other" })];
    expect(districtIdForCity(twin, "Dhaka")).toBeUndefined();
  });

  it("sends district_id to the API and not a text search", () => {
    const filters = withScope({}, { kind: "city", city: "Dhaka", districtId: "d-dhaka" });
    expect(filters.district_id).toBe("d-dhaka");
    expect(filters.search).toBeUndefined();
  });

  it("searches the city's name when there is no district to name", () => {
    const filters = withScope({}, { kind: "city", city: "Dhaka" });
    expect(filters.district_id).toBeUndefined();
    expect(filters.search).toBe("Dhaka");
  });
});

describe("upazilas that sound like a city", () => {
  const areas: Area[] = [
    area("savar", "Savar", { city: "Dhaka District", district_id: "d-dhaka" }),
    area("sadar", "Sylhet Sadar", { city: "Sylhet District", district_id: "d-sylhet" }),
    area("beani", "Beanibazar", { city: "Sylhet District", district_id: "d-sylhet" }),
  ];

  it("searches Savar as the area it is, not as a district that does not exist", () => {
    const savar = { kind: "areas", ids: ["savar"], name: "Savar" };
    expect(resolveScope({ name: "Savar", radiusKm: 0, areas }).scope).toEqual(savar);
    expect(resolveScope({ name: "", city: "Savar", radiusKm: 0, areas }).scope).toEqual(savar);
  });

  it("keeps Sylhet Sadar apart from Sylhet", () => {
    expect(resolveScope({ name: "Sylhet Sadar", city: "Sylhet", radiusKm: 0, areas }).scope).toMatchObject({ kind: "areas", ids: ["sadar"] });
    expect(resolveScope({ name: "Sylhet", radiusKm: 0, areas }).scope).toEqual({ kind: "city", city: "Sylhet", districtId: "d-sylhet" });
    expect(areaOptionsForCity(areas, "Sylhet", "All").map((option) => option.value)).toEqual(["", "Beanibazar", "Sylhet Sadar"]);
  });
});
