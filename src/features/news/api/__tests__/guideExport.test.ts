import { BuildApiError } from "@/lib/buildTimeApi";
import { fetchGuideExport, guideCard } from "../guideExport";

afterEach(() => {
  delete process.env.GUIDES_EXPORT_OPTIONAL;
});

const item = (slug: string) => ({
  id: slug,
  slug,
  category: "buyer",
  template_type: "article",
  title_en: `Guide ${slug}`,
  content_md_en: "Body",
  content_md_bn: "বডি",
  risk_note: { type: "tip", text_en: "a", text_bn: "b" },
  published_at: "2026-10-01T00:00:00.000Z",
  updated_at: "2026-10-02T00:00:00.000Z",
});
const page = (items: unknown[], pageNo: number, totalPages: number) => ({
  success: true,
  data: { items, page: pageNo, limit: 50, total: 0, total_pages: totalPages },
});

describe("fetchGuideExport", () => {
  it("reads every page, 50 at a time, up to total_pages", async () => {
    const get = jest.fn(async (path: string) => {
      const n = Number(new URL(path, "https://x").searchParams.get("page"));
      return page([item(`g${n}`)], n, 3);
    });
    const log = jest.fn();
    const { guides, skipped } = await fetchGuideExport(get as never, log);
    expect(get.mock.calls.map(([p]) => p)).toEqual([
      "/v1/guides/export?limit=50&page=1",
      "/v1/guides/export?limit=50&page=2",
      "/v1/guides/export?limit=50&page=3",
    ]);
    expect(guides.map((g) => g.slug)).toEqual(["g1", "g2", "g3"]);
    expect(skipped).toBeUndefined();
    expect(log).toHaveBeenCalledWith(expect.stringContaining("3 published guides"));
  });

  it("asks once when there is nothing published", async () => {
    const get = jest.fn(async () => page([], 1, 0));
    const { guides } = await fetchGuideExport(get as never, jest.fn());
    expect(get).toHaveBeenCalledTimes(1);
    expect(guides).toEqual([]);
  });

  it("falls back to the bundled guides and says why when the route is missing", async () => {
    const get = jest.fn(async () => {
      throw new BuildApiError(404, "/v1/guides/export?limit=50&page=1");
    });
    const log = jest.fn();
    const result = await fetchGuideExport(get as never, log);
    expect(result.guides).toEqual([]);
    expect(result.skipped).toMatch(/404/);
    expect(log).toHaveBeenCalledWith(expect.stringMatching(/export skipped .*404.*bundled guides only/));
  });

  it.each([
    ["a broken server", new BuildApiError(503, "/x")],
    ["no connection", new Error("fetch failed")],
  ])("stops the build on %s, so the published guides stay live", async (_name, failure) => {
    const get = (async () => { throw failure; }) as never;
    await expect(fetchGuideExport(get, jest.fn())).rejects.toThrow(/build stops here/);
    process.env.GUIDES_EXPORT_OPTIONAL = "1";
    await expect(fetchGuideExport(get, jest.fn())).resolves.toMatchObject({ guides: [] });
  });

  it("stops the build when the answer has no items", async () => {
    await expect(fetchGuideExport((async () => ({ success: true, data: {} })) as never, jest.fn())).rejects.toThrow(/no items/);
  });

  it("stops the build when a later page fails, never half an export", async () => {
    let calls = 0;
    const get = jest.fn(async () => {
      calls += 1;
      if (calls === 2) throw new BuildApiError(404, "/x");
      return page([item("g1")], 1, 2);
    });
    // Half an export would publish a sitemap and archive that disagree with the next build.
    await expect(fetchGuideExport(get as never, jest.fn())).rejects.toThrow(/build stops here/);
  });

  it("skips a record it cannot use and keeps the rest", async () => {
    const get = jest.fn(async () => page([item("good"), { slug: "bad" }], 1, 1));
    const { guides } = await fetchGuideExport(get as never, jest.fn());
    expect(guides.map((g) => g.slug)).toEqual(["good"]);
  });
});

describe("guideCard", () => {
  it("leaves the article text out of the archive's card list", async () => {
    const { guides } = await fetchGuideExport((async () => page([item("g1")], 1, 1)) as never, jest.fn());
    const card = guideCard(guides[0]);
    expect(card).not.toHaveProperty("contentMarkdown");
    expect(card).not.toHaveProperty("contentMarkdownBn");
    expect(card).toMatchObject({ slug: "g1", title: "Guide g1", origin: "api" });
  });
});
