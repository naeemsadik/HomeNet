import React, { act } from "react";
import renderer from "react-test-renderer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError } from "@/services/apiClient";
import { getPublicGuide, listPublicGuides } from "@/services/contentApi";
import { resetGuidesRouteCheck } from "../../api/newsApi";
import { guideFromContent } from "../../utils/contentGuide";
import { usePropertyGuide, usePropertyGuides } from "../usePropertyGuides";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/services/contentApi", () => ({ MAX_PAGE_SIZE: 50, listPublicGuides: jest.fn(), getPublicGuide: jest.fn() }));

const list = listPublicGuides as jest.Mock;
const one = getPublicGuide as jest.Mock;
const portal = { id: "p1", slug: "portal-only-guide", category: "legal", template_type: "article", title_en: "From the portal", published_at: "2027-01-01T00:00:00.000Z" };
const exported = [guideFromContent(portal)!];
/** Its article text is not in the list, only in its own file. */
const LAW_GUIDE = "house-rent-control-act-1991-bangladesh";

let client: QueryClient;
let tree: renderer.ReactTestRenderer | undefined;
beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  list.mockReset();
  one.mockReset();
  resetGuidesRouteCheck();
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  client.clear();
});

async function read<T>(hook: () => T): Promise<() => T> {
  let latest!: T;
  function Probe() {
    const value = hook();
    React.useEffect(() => {
      latest = value;
    });
    return null;
  }
  await act(async () => {
    tree = renderer.create(<QueryClientProvider client={client}><Probe /></QueryClientProvider>);
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
  return () => latest;
}
const slugs = (data: { items: { slug: string }[] } | undefined) => data?.items.map((g) => g.slug);

describe("usePropertyGuides", () => {
  it("keeps the exported guides on screen when the API fails", async () => {
    list.mockRejectedValue(new ApiError("Server error", 500, 1));
    const result = await read(() => usePropertyGuides({ limit: 200 }, exported));
    expect(list).toHaveBeenCalled();
    expect(result().isError).toBe(true);
    expect(slugs(result().data)).toContain("portal-only-guide");
  });

  it("lists the exported guides even when another page cached the plain list first", async () => {
    list.mockReturnValue(new Promise(() => {}));
    await read(() => usePropertyGuides({ limit: 200 }));
    await act(async () => tree?.unmount());
    const archive = await read(() => usePropertyGuides({ limit: 200 }, exported));
    expect(slugs(archive().data)).toContain("portal-only-guide");
  });
});

describe("usePropertyGuide", () => {
  it("shows a bundled guide's text without waiting for a slow API", async () => {
    one.mockReturnValue(new Promise(() => {}));
    const result = await read(() => usePropertyGuide(LAW_GUIDE));
    expect(result().data?.contentMarkdown).toBeTruthy();
  });

  it("shows the API's own copy once it arrives, without the bundled text mixed in", async () => {
    one.mockResolvedValue({ ...portal, slug: LAW_GUIDE, title_en: "Portal copy" });
    const result = await read(() => usePropertyGuide(LAW_GUIDE));
    expect(result().data).toMatchObject({ title: "Portal copy", origin: "api" });
    expect(result().data?.contentMarkdown).toBeFalsy();
  });

  it("reports a portal guide the API could not answer for as an error, not as missing", async () => {
    one.mockRejectedValue(new ApiError("timeout of 5000ms exceeded", null, null));
    const result = await read(() => usePropertyGuide("portal-only-guide"));
    expect(result()).toMatchObject({ isError: true, data: undefined });
  });
});
