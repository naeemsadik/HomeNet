import { listingStaticParams } from "@/lib/listingStaticParams";
import { buildTimeGet } from "@/lib/buildTimeApi";

const mockFlags = { on: true };
jest.mock("@/lib/features", () => ({
  ...jest.requireActual("@/lib/features"),
  get BILLBOARDS_ENABLED() {
    return mockFlags.on;
  },
}));
jest.mock("@/lib/buildTimeApi", () => ({ buildTimeGet: jest.fn() }));
const get = buildTimeGet as jest.Mock;

type Item = { id: string; status: string; subtype: string };
const items = (prefix: string, count: number, subtype: string): Item[] =>
  Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}`, status: "active", subtype }));

/** The API as backend PR 166 leaves it: billboards come only when asked for. */
const serve = (general: Item[], billboards: Item[]) =>
  get.mockImplementation(async (path: string) => {
    const query = new URLSearchParams(path.split("?")[1]);
    const all = query.get("subtype") === "billboard" ? billboards : general;
    const [page, limit] = [Number(query.get("page")), Number(query.get("limit"))];
    return { data: { items: all.slice((page - 1) * limit, page * limit), total: all.length } };
  });
const ids = async () => (await listingStaticParams()).map((p) => p.listingId);

beforeEach(() => {
  get.mockReset();
  mockFlags.on = true;
});

describe("the listing pages the build exports", () => {
  it("includes every billboard, over several pages, as well as the other listings", async () => {
    serve(items("flat", 150, "apartment"), items("board", 120, "billboard"));
    const found = await ids();
    expect(found).toHaveLength(270);
    expect(found).toEqual(expect.arrayContaining(["flat149", "board0", "board119"]));
    const asked = get.mock.calls.map(([path]) => path as string).filter((path) => path.includes("subtype"));
    expect(asked[0]).toContain("type=commercial&subtype=billboard&listing_type=rent");
  });

  it("exports a billboard once when the general list has it too", async () => {
    const boards = items("board", 2, "billboard");
    serve([...items("flat", 1, "apartment"), ...boards], boards);
    expect(await ids()).toEqual(["flat0", "board0", "board1"]);
  });

  it("asks only for the general list while billboards are off", async () => {
    mockFlags.on = false;
    serve(items("flat", 2, "apartment"), items("board", 2, "billboard"));
    expect(await ids()).toEqual(["flat0", "flat1"]);
    expect(get.mock.calls).toEqual([["/v1/properties?page=1&limit=100"]]);
  });

  it("still exports the other listings when the billboard request fails", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    serve(items("flat", 2, "apartment"), []);
    const answer = get.getMockImplementation()!;
    get.mockImplementation(async (path: string) => {
      if (path.includes("subtype")) throw new Error("API returned HTTP 500");
      return answer(path);
    });
    expect(await ids()).toEqual(["flat0", "flat1"]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
