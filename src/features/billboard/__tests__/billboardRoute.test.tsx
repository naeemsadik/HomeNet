import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import BillboardsRoute from "../../../../app/billboards";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const mockMeta = jest.fn();
let mockOn = true;
let mockTotal = 1;
jest.mock("@/lib/features", () => ({
  ...jest.requireActual("@/lib/features"),
  get BILLBOARDS_ENABLED() { return mockOn; },
}));
jest.mock("@/components/JsonLd", () => ({ JsonLd: () => null }));
jest.mock("@/components/PageMeta", () => ({ PageMeta: (props: unknown) => { mockMeta(props); return null; } }));
jest.mock("@/screens/NotFoundScreen", () => ({ NotFoundScreen: () => <div>Page not found</div> }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/screens/BrowseScreen", () => ({
  BrowseScreen: ({ mode, onTotalChange, footer }: { mode: string; onTotalChange: (n: number) => void; footer: React.ReactNode }) => {
    const { useEffect } = jest.requireActual("react");
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => onTotalChange(mockTotal), []);
    return <div>browse:{mode}{footer}</div>;
  },
}));

async function show() {
  const container = document.createElement("div");
  const root = createRoot(container);
  await act(async () => root.render(<BillboardsRoute />));
  const text = container.textContent ?? "";
  await act(async () => root.unmount());
  return text;
}

describe("/billboards", () => {
  beforeEach(() => { mockMeta.mockClear(); mockOn = true; mockTotal = 1; });

  it("is the not-found page while the feature is off", async () => {
    mockOn = false;
    expect(await show()).toBe("Page not found");
  });

  it("lists billboards and invites owners below them", async () => {
    const text = await show();
    expect(text).toContain("browse:billboard");
    expect(text).toContain("List your billboard");
    expect(mockMeta).toHaveBeenLastCalledWith(expect.objectContaining({ robots: undefined }));
  });

  it("stays out of search engines while it is empty, and does not repeat the empty page's own invitation", async () => {
    mockTotal = 0;
    expect(await show()).not.toContain("List your billboard");
    expect(mockMeta).toHaveBeenLastCalledWith(expect.objectContaining({ robots: "noindex, follow" }));
  });
});
