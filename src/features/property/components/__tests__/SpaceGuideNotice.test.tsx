import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { SpaceGuideNotice } from "../SpaceGuideNotice";
import { filtersFromParams } from "@/features/property/utils/searchFilters";

jest.mock("@/components/icons", () => ({ ArrowRight: () => null, Check: () => null, ChevronDown: () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function render(query: string) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<SpaceGuideNotice filters={{ ...filtersFromParams({}, { mode: "rent" }), query }} />);
  });
  const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
  await act(async () => root.unmount());
  container.remove();
  return hrefs;
}

describe("SpaceGuideNotice", () => {
  it("links an empty billboard search to its guide and to the listing form", async () => {
    expect(await render("billboard")).toEqual(["/guides/billboard-advertising-space-rent-dhaka", "/property/create"]);
  });

  it("shows nothing for a search it has no guide for", async () => {
    expect(await render("basa vara badda")).toEqual([]);
  });
});
