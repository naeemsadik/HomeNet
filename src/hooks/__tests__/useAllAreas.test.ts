import { allAreasQuery, filterAreas, pageAreas } from "@/hooks/useAllAreas";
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
