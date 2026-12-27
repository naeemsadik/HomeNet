import { allAreasQuery, filterAreas, pageAreas } from "@/hooks/useAllAreas";
import { areaDisplayLabel, areaDisplayName, AREAS_MAX_CONCURRENCY, collectAreas } from "@/lib/allAreas";
import { fetchAreas } from "@/services/areaApi";
import type { Area } from "@/types/api";

jest.mock("@/services/areaApi", () => ({ fetchAreas: jest.fn() }));
const mockFetchAreas = fetchAreas as jest.MockedFunction<typeof fetchAreas>;

const area = (id: string, name: string, city: string | null, parent: string | null = null): Area => ({
  id,
  name,
  city,
  parent_area_id: parent,
});

const areas = [
  area("gulshan", "Gulshan", "Dhaka"),
  area("gulshan-2", "Gulshan-2", "Dhaka", "gulshan"),
  area("banani", "Banani", "Dhaka"),
  area("agrabad", "Agrabad", "Chattogram"),
];

describe("filterAreas", () => {
  it("matches names case-insensitively, like the API's search", () => {
    expect(filterAreas(areas, { search: "gulSHAN" }).map((a) => a.id)).toEqual(["gulshan", "gulshan-2"]);
  });

  it("filters by exact city and to top-level areas", () => {
    expect(filterAreas(areas, { city: "Dhaka", topLevelOnly: true }).map((a) => a.id)).toEqual([
      "gulshan",
      "banani",
    ]);
  });

  it("infers city when area.city is null and matches transliteration variants", () => {
    const legacyNullCity = [
      area("adabar", "Adabar", null),
      area("aftabnagar", "Aftabnagar", null),
      area("agrabad", "Agrabad", null),
      area("shajahanpur", "Shajahanpur", "Dhaka"),
    ];
    expect(filterAreas(legacyNullCity, { city: "Dhaka" }).map((a) => a.id)).toEqual([
      "adabar",
      "aftabnagar",
      "shajahanpur",
    ]);
    expect(filterAreas(legacyNullCity, { city: "Chattogram" }).map((a) => a.id)).toEqual(["agrabad"]);
    expect(filterAreas(legacyNullCity, { city: "Dhaka", search: "Adabor" }).map((a) => a.id)).toEqual(["adabar"]);
    expect(filterAreas(legacyNullCity, { city: "Dhaka", search: "Shahjahanpur" }).map((a) => a.id)).toEqual([
      "shajahanpur",
    ]);
  });
});

describe("pageAreas", () => {
  it("pages locally and reports totals", () => {
    expect(pageAreas(areas, 2, 3)).toEqual({ items: [areas[3]], total: 4, total_pages: 2 });
    expect(pageAreas([], 1, 20)).toEqual({ items: [], total: 0, total_pages: 1 });
  });
});

describe("allAreasQuery", () => {
  beforeEach(() => mockFetchAreas.mockReset());

  const run = () => (allAreasQuery.queryFn as () => Promise<{ items: Area[]; total: number; complete: boolean }>)();

  it("asks once when every area fits on one page", async () => {
    mockFetchAreas.mockResolvedValue({ success: true, message: "", data: { items: areas, total: 4, page: 1, limit: 100, total_pages: 1 } } as never);
    await expect(run()).resolves.toMatchObject({ total: 4, complete: true });
    expect(mockFetchAreas.mock.calls).toEqual([[{ limit: 100 }]]);
  });

  /** The API's answer for one page of `count` areas. */
  const servePages = (count: number) => {
    const all = Array.from({ length: count }, (_, i) => area(`a${i}`, `Area ${i}`, "Dhaka"));
    mockFetchAreas.mockImplementation((async ({ page = 1 }: { page?: number } = {}) => ({
      success: true,
      message: "",
      data: { items: all.slice((page - 1) * 100, page * 100), total: count, page, limit: 100, total_pages: Math.ceil(count / 100) },
    })) as never);
  };

  // Production has 204 areas: with one request, Rampura and everything after it could not be picked.
  it("reads every page, so areas past the first 100 can be found", async () => {
    servePages(204);
    const result = await run();
    expect(result).toMatchObject({ total: 204, complete: true });
    expect(result.items).toHaveLength(204);
    expect(result.items.at(-1)?.id).toBe("a203");
    expect(mockFetchAreas).toHaveBeenCalledTimes(3);
  });

  it("does not ask for an empty second page at exactly 100 areas", async () => {
    servePages(100);
    await expect(run()).resolves.toMatchObject({ total: 100, complete: true });
    expect(mockFetchAreas).toHaveBeenCalledTimes(1);
  });

  it("does not list an area twice, and says the list is short", async () => {
    mockFetchAreas.mockImplementation((async ({ page = 1 }: { page?: number } = {}) => ({
      success: true,
      message: "",
      data: { items: page === 1 ? areas : [areas[3]], total: 105, page, limit: 100, total_pages: 2 },
    })) as never);
    const result = await run();
    expect(result.items).toHaveLength(4);
    expect(result.complete).toBe(false);
  });

  it("fails when a page fails, instead of passing off a short list as the whole", async () => {
    servePages(204);
    const serve = mockFetchAreas.getMockImplementation()!;
    mockFetchAreas.mockImplementation((async (params: { page?: number }) => {
      if (params.page === 3) throw new Error("offline");
      return serve(params);
    }) as never);
    await expect(run()).rejects.toThrow("offline");
  });

  it("flags an answer the API cached for a different query", async () => {
    mockFetchAreas.mockResolvedValue({ success: true, message: "", data: { items: [areas[0]], total: 33, page: 1, limit: 1, total_pages: 33 } } as never);
    await expect(run()).resolves.toMatchObject({ complete: false });
  });
});

describe("collectAreas bounded concurrency & atomicity", () => {
  it("loads ~720 rows across 8 pages with concurrency <= 4 and deduplicates by id", async () => {
    let active = 0;
    let peakActive = 0;
    const result = await collectAreas(async (page) => {
      active += 1;
      peakActive = Math.max(peakActive, active);
      await new Promise((r) => setTimeout(r, 5));
      active -= 1;
      const start = (page - 1) * 100;
      const count = page === 8 ? 20 : 100;
      return {
        total: 720,
        items: Array.from({ length: count }, (_, i) => area(`a-${start + i}`, `Area ${start + i}`, "Dhaka")),
      };
    });

    expect(peakActive).toBeLessThanOrEqual(AREAS_MAX_CONCURRENCY);
    expect(result.items).toHaveLength(720);
    expect(result.complete).toBe(true);
  });

  it("rejects atomically when a middle page fails (never caches partial results)", async () => {
    await expect(
      collectAreas(async (page) => {
        if (page === 3) throw new Error("Network failure on page 3");
        return {
          total: 400,
          items: Array.from({ length: 100 }, (_, i) => area(`a-${page}-${i}`, `Area ${page}-${i}`, "Dhaka")),
        };
      }),
    ).rejects.toThrow("Network failure on page 3");
  });
});

describe("areaDisplayName & areaDisplayLabel", () => {
  it("returns name_bn when Bangla is active and falls back to name when null", () => {
    const gulshan: Area = { id: "g", name: "Gulshan", name_bn: "গুলশান", city: "Dhaka", parent_area_id: null };
    const banani: Area = { id: "b", name: "Banani", name_bn: null, city: "Dhaka", parent_area_id: null };
    expect(areaDisplayName(gulshan, "bn")).toBe("গুলশান");
    expect(areaDisplayName(gulshan, "en")).toBe("Gulshan");
    expect(areaDisplayName(banani, "bn")).toBe("Banani");
  });

  it("appends parent area name via O(1) Map lookup without duplicating identical names and keeps XSS strings as plain text", () => {
    const uttara: Area = { id: "u", name: "Uttara", name_bn: "উত্তরা", city: "Dhaka", parent_area_id: null };
    const sector6: Area = { id: "s6", name: "Sector-6", name_bn: "সেক্টর-৬", city: "Dhaka", parent_area_id: "u" };
    const xssArea: Area = { id: "xss", name: "<img src=x onerror=alert(1)>", name_bn: null, city: "Dhaka", parent_area_id: "u" };
    const byId = new Map<string, Area>([
      [uttara.id, uttara],
      [sector6.id, sector6],
      [xssArea.id, xssArea],
    ]);

    expect(areaDisplayLabel(sector6, byId, "en")).toBe("Sector-6, Uttara");
    expect(areaDisplayLabel(sector6, byId, "bn")).toBe("সেক্টর-৬, উত্তরা");
    expect(areaDisplayLabel(xssArea, byId, "en")).toBe("<img src=x onerror=alert(1)>, Uttara");
  });
});
