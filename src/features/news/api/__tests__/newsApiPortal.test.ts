import { ApiError } from "@/services/apiClient";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { getPublicGuide, listPublicGuides } from "@/services/contentApi";
import { fetchPropertyGuideBySlug, fetchPropertyGuides, resetGuidesRouteCheck, seededGuideList } from "../newsApi";
import { guideFromContent } from "../../utils/contentGuide";

jest.mock("@/services/contentApi", () => ({
  MAX_PAGE_SIZE: 50,
  listPublicGuides: jest.fn(),
  getPublicGuide: jest.fn(),
}));

const list = listPublicGuides as jest.Mock;
const one = getPublicGuide as jest.Mock;
const portal = {
  id: "p1",
  slug: "portal-only-guide",
  category: "legal",
  template_type: "article",
  title_en: "From the portal",
  published_at: "2027-01-01T00:00:00.000Z",
};
const routeMissing = () => new ApiError("Cannot GET /v1/guides", 404, 1002);

beforeEach(() => {
  list.mockReset();
  one.mockReset();
  resetGuidesRouteCheck();
});

describe("fetchPropertyGuides with the Content Portal", () => {
  it("merges the Portal's guides into the bundled list", async () => {
    list.mockResolvedValue({ items: [portal], page: 1, limit: 50, total: 1, total_pages: 1 });
    const { items, total } = await fetchPropertyGuides({ limit: 500 });
    expect(items.map((g) => g.slug)).toContain("portal-only-guide");
    expect(total).toBe(CURATED_PROPERTY_GUIDES.length + 1);
  });

  it("lets the Portal's copy replace a bundled guide with the same slug", async () => {
    const slug = CURATED_PROPERTY_GUIDES[0].slug;
    list.mockResolvedValue({ items: [{ ...portal, slug, title_en: "Portal copy" }], page: 1, limit: 50, total: 1, total_pages: 1 });
    const { items } = await fetchPropertyGuides({ limit: 500 });
    const same = items.filter((g) => g.slug === slug);
    expect(same).toHaveLength(1);
    expect(same[0].title).toBe("Portal copy");
  });

  it("shows the bundled guides when the route is missing, and stops asking", async () => {
    list.mockRejectedValue(routeMissing());
    const first = await fetchPropertyGuides({ limit: 500 });
    await fetchPropertyGuides({ limit: 500 });
    await fetchPropertyGuideBySlug("anything");
    expect(first.total).toBe(CURATED_PROPERTY_GUIDES.length);
    expect(list).toHaveBeenCalledTimes(1);
    expect(one).not.toHaveBeenCalled();
  });

  it("rejects on an ordinary failure, so a shorter list never replaces the one on screen", async () => {
    list.mockRejectedValue(new ApiError("Server error", 500, 1));
    await expect(fetchPropertyGuides({ limit: 500 })).rejects.toThrow();
    await expect(fetchPropertyGuides({ limit: 500 })).rejects.toThrow();
    expect(list).toHaveBeenCalledTimes(2);
  });

  it("reads every page, not only the newest 50", async () => {
    list.mockImplementation(async ({ page }: { page: number }) => ({ items: [{ ...portal, id: `p${page}`, slug: `portal-${page}` }], page, limit: 50, total: 2, total_pages: 2 }));
    const { items } = await fetchPropertyGuides({ limit: 500 });
    expect(items.map((g) => g.slug)).toEqual(expect.arrayContaining(["portal-1", "portal-2"]));
  });
});

describe("fetchPropertyGuideBySlug with the Content Portal", () => {
  it("returns the Portal's guide", async () => {
    one.mockResolvedValue(portal);
    expect((await fetchPropertyGuideBySlug("portal-only-guide"))?.origin).toBe("api");
  });

  it("falls back to the bundled guide when the Portal has no such slug (1900)", async () => {
    const slug = CURATED_PROPERTY_GUIDES[0].slug;
    one.mockRejectedValue(new ApiError("Not found", 404, 1900));
    const guide = await fetchPropertyGuideBySlug(slug);
    expect(guide?.slug).toBe(slug);
    expect(guide?.origin).toBeUndefined();
  });

  it("rejects when the API could not say, instead of answering that the guide does not exist", async () => {
    one.mockRejectedValue(new ApiError("timeout of 5000ms exceeded", null, null));
    await expect(fetchPropertyGuideBySlug("portal-only-guide")).rejects.toThrow();
    // A bundled guide still opens.
    expect((await fetchPropertyGuideBySlug(CURATED_PROPERTY_GUIDES[0].slug))?.slug).toBe(CURATED_PROPERTY_GUIDES[0].slug);
  });

  it("is null for a slug neither side knows", async () => {
    one.mockRejectedValue(new ApiError("Not found", 404, 1900));
    expect(await fetchPropertyGuideBySlug("no-such-guide")).toBeNull();
  });
});

describe("seededGuideList", () => {
  it("is the bundled list when the build exported nothing", () => {
    expect(seededGuideList({ limit: 500 }, undefined).total).toBe(CURATED_PROPERTY_GUIDES.length);
  });

  it("includes what the build exported, so the HTML and the first render agree", () => {
    const seeded = seededGuideList({ limit: 500 }, [guideFromContent(portal)!]);
    expect(seeded.items.map((g) => g.slug)).toContain("portal-only-guide");
  });
});
