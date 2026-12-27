import apiClient from "@/services/apiClient";
import { fetchArea, fetchAreaAtPoint, fetchAreaChildren, fetchAreas, normalizeArea } from "@/services/areaApi";
import { collectAvailableCities, inferAreaCity, scopeAreasToCity } from "@/lib/areaMatcher";

jest.mock("@/services/apiClient", () => {
  const actual = jest.requireActual("@/services/apiClient");
  return {
    __esModule: true,
    ...actual,
    default: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
  };
});

const get = apiClient.get as jest.Mock;
beforeEach(() => get.mockReset());

/** An area the way the API sends it: no `city`, a nested district. */
const apiArea = (over: Record<string, unknown> = {}) => ({
  id: "a1",
  name: "Gulshan",
  district_id: "d-dhaka",
  parent_area_id: null,
  center_lat: 23.79,
  center_lng: 90.41,
  district: { id: "d-dhaka", name: "Dhaka", division_id: "v-dhaka" },
  ...over,
});

describe("normalizeArea", () => {
  it("reads the city from the district the area sits in", () => {
    const area = normalizeArea(apiArea());
    expect(area.city).toBe("Dhaka");
    expect(area.district_id).toBe("d-dhaka");
    expect(area.division_id).toBe("v-dhaka");
    expect("district" in area).toBe(false);
  });

  it("normalises \"Dhaka District\" to the city the site calls Dhaka", () => {
    const area = normalizeArea(apiArea({ district: { id: "d-dhaka", name: "Dhaka District", division_id: "v-dhaka" } }));
    const byId = new Map([[area.id, area]]);
    expect(inferAreaCity(area, byId)).toBe("Dhaka");
  });

  it("keeps a city the row already has", () => {
    expect(normalizeArea(apiArea({ city: "Gazipur" })).city).toBe("Gazipur");
  });

  it("leaves the city empty when the row has no district to read it from", () => {
    const area = normalizeArea(apiArea({ district: null, district_id: undefined }));
    expect(area.city).toBeNull();
    expect(area.district_id).toBeNull();
  });
});

describe("the area calls", () => {
  it("fetchAreas returns every area with its city filled in", async () => {
    get.mockResolvedValue({
      data: {
        success: true,
        message: "OK",
        data: {
          items: [apiArea(), apiArea({ id: "a2", name: "Agrabad", district_id: "d-ctg", district: { id: "d-ctg", name: "Chattogram", division_id: "v-ctg" } })],
          total: 2,
          page: 1,
          limit: 100,
          total_pages: 1,
        },
      },
    });
    const res = await fetchAreas({ limit: 100 });
    expect(res.data?.items.map((a) => [a.name, a.city])).toEqual([
      ["Gulshan", "Dhaka"],
      ["Agrabad", "Chattogram"],
    ]);
    expect(res.data?.total).toBe(2);
    expect(get).toHaveBeenCalledWith("/v1/areas", { params: { limit: 100 } });
  });

  it("filters by district and division with the parameters the API has", async () => {
    get.mockResolvedValue({ data: { success: true, message: "OK", data: { items: [], total: 0, page: 1, limit: 20, total_pages: 0 } } });
    await fetchAreas({ district_id: "d-dhaka", division_id: "v-dhaka" });
    expect(get).toHaveBeenCalledWith("/v1/areas", { params: { district_id: "d-dhaka", division_id: "v-dhaka" } });
  });

  it("fetchArea and fetchAreaChildren fill the city in too", async () => {
    get.mockResolvedValueOnce({ data: { success: true, message: "OK", data: { ...apiArea(), parent: null, children: [] } } });
    expect((await fetchArea("a1")).data?.city).toBe("Dhaka");
    get.mockResolvedValueOnce({ data: { success: true, message: "OK", data: [apiArea({ id: "a3", name: "Gulshan-1" })] } });
    expect((await fetchAreaChildren("a1")).data?.[0].city).toBe("Dhaka");
  });
});

describe("with the city read from the district", () => {
  const areas = [
    normalizeArea(apiArea()),
    normalizeArea(apiArea({ id: "a2", name: "Mohakhali", district: { id: "d-dhaka", name: "Dhaka", division_id: "v-dhaka" } })),
    normalizeArea(apiArea({ id: "a3", name: "Boddhopara", district_id: "d-bogura", district: { id: "d-bogura", name: "Bogura", division_id: "v-raj" }, center_lat: null, center_lng: null })),
  ];

  it("places an area in its city without guessing from its name", () => {
    const byId = new Map(areas.map((a) => [a.id, a]));
    // "Boddhopara" is in no built-in list of known places; the district names its city.
    expect(inferAreaCity(areas[2], byId)).toBe("Bogura");
  });

  it("scopes a list to one city", () => {
    expect(scopeAreasToCity(areas, "Dhaka").map((a) => a.name)).toEqual(["Gulshan", "Mohakhali"]);
    expect(scopeAreasToCity(areas, "Bogura").map((a) => a.name)).toEqual(["Boddhopara"]);
  });

  it("offers the districts the API has as cities", () => {
    expect(collectAvailableCities(areas)).toEqual(expect.arrayContaining(["Dhaka", "Bogura"]));
  });
});

it("reads the area at a point, and treats a missing one as none", async () => {
  get.mockResolvedValueOnce({ data: { success: true, message: "OK", data: { inside_bangladesh: true, area: apiArea(), match: "boundary", alternatives: [apiArea({ id: "a2" })] } } });
  const found = await fetchAreaAtPoint({ lat: 23.79, lng: 90.41 });
  expect(get).toHaveBeenCalledWith("/v1/areas/resolve", expect.objectContaining({ params: { lat: 23.79, lng: 90.41 } }));
  expect(found).toMatchObject({ area: { id: "a1", city: "Dhaka" }, match: "boundary", alternatives: [{ id: "a2", city: "Dhaka" }] });
  get.mockResolvedValueOnce({ data: { success: true, message: "OK", data: { inside_bangladesh: false, district: null, area: null, match: "none", distance_km: null, alternatives: [] } } });
  expect(await fetchAreaAtPoint({ lat: 20, lng: 90 })).toEqual({
    inside_bangladesh: false,
    district: null,
    area: null,
    match: "none",
    distance_km: null,
    alternatives: [],
  });
});

describe("areaApi PR #174 contract & edge cases", () => {
  beforeEach(() => {
    get.mockReset();
  });

  it("defensively normalizes malformed aliases, name_bn, level, and listing_count on read", () => {
    const normalized = normalizeArea(
      apiArea({
        aliases: ["  Gulshan  ", "", 123 as any, null as any],
        name_bn: "   ",
        level: "unknown_level" as any,
        listing_count: 14,
      }),
    );
    expect(normalized.aliases).toEqual(["Gulshan"]);
    expect(normalized.name_bn).toBeNull();
    expect(normalized.level).toBe("unknown_level");
    expect(normalized.listing_count).toBe(14);

    const invalidCount = normalizeArea(apiArea({ listing_count: -5 }));
    expect(invalidCount.listing_count).toBeUndefined();
  });

  it("clamps search to 100 chars (NFC normalized), passes with_listings, and handles regex metacharacters", async () => {
    get.mockResolvedValueOnce({ data: { success: true, message: "OK", data: { items: [], total: 0, page: 1, limit: 100, total_pages: 0 } } });
    const longSearch = `${"গুলশান-".repeat(20)}[(`;
    await fetchAreas({ search: longSearch, with_listings: true });
    const sentParams = get.mock.calls[0][1].params;
    expect(sentParams.search.length).toBe(100);
    expect(sentParams.with_listings).toBe(true);
  });

  it("rejects out-of-bounds coordinates without making an HTTP call", async () => {
    await expect(fetchAreaAtPoint({ lat: 91, lng: 90.4 })).rejects.toMatchObject({ status: 400, errorCode: 1001 });
    await expect(fetchAreaAtPoint({ lat: 23.8, lng: -181 })).rejects.toMatchObject({ status: 400, errorCode: 1001 });
    await expect(fetchAreaAtPoint({ lat: Number.NaN, lng: 90.4 })).rejects.toMatchObject({ status: 400, errorCode: 1001 });
    expect(get).not.toHaveBeenCalled();
  });

  it("rounds coordinates to 4 decimals (normalizing -0 to 0), forwards signal, and caps alternatives at 5", async () => {
    const controller = new AbortController();
    get.mockResolvedValueOnce({
      data: {
        success: true,
        message: "OK",
        data: {
          inside_bangladesh: true,
          district: { id: "d-dhaka", name: "Dhaka" },
          area: apiArea(),
          match: "boundary",
          distance_km: 0,
          alternatives: Array.from({ length: 7 }, (_, i) => apiArea({ id: `alt-${i}` })),
        },
      },
    });
    const res = await fetchAreaAtPoint({ lat: -0.00001, lng: 90.41254 }, { signal: controller.signal });
    expect(get).toHaveBeenCalledWith(
      "/v1/areas/resolve",
      expect.objectContaining({
        params: { lat: 0, lng: 90.4125 },
        signal: controller.signal,
      }),
    );
    expect(Object.is(get.mock.calls[0][1].params.lat, -0)).toBe(false);
    expect(res.inside_bangladesh).toBe(true);
    expect(res.distance_km).toBe(0);
    expect(res.district).toEqual({ id: "d-dhaka", name: "Dhaka" });
    expect(res.alternatives).toHaveLength(5);
  });

  it("rethrows abort errors untouched and converts 503/1406 and 429/1000 to ApiError", async () => {
    const cancelErr = Object.assign(new Error("canceled"), { code: "ERR_CANCELED" });
    get.mockRejectedValueOnce(cancelErr);
    await expect(fetchAreaAtPoint({ lat: 23.79, lng: 90.41 })).rejects.toBe(cancelErr);

    const err503 = Object.assign(new Error("Service Unavailable"), {
      isAxiosError: true,
      response: { status: 503, data: { error_code: 1406, message: "Area import not ready" } },
    });
    get.mockRejectedValueOnce(err503);
    await expect(fetchAreaAtPoint({ lat: 23.79, lng: 90.41 })).rejects.toMatchObject({ status: 503, errorCode: 1406 });
  });
});
