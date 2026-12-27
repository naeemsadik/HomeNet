import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { BrowseHubSection } from "../BrowseHubSection";
import { useLanguageStore } from "@/i18n";

jest.mock("@/components/icons", () =>
  new Proxy({}, { get: (_target, name) => (name === "__esModule" ? false : () => null) }),
);

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function render(areas?: Parameters<typeof BrowseHubSection>[0]["areas"]) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<BrowseHubSection areas={areas} />);
  });
  const links = Array.from(container.querySelectorAll("a")).map((a) => [a.getAttribute("href"), a.textContent]);
  const text = container.textContent ?? "";
  await act(async () => root.unmount());
  container.remove();
  return { links, text };
}

const TYPE_HREFS = [
  "/buy",
  "/rent",
  "/guides/shop-office-space-rent-dhaka",
  "/guides/garage-car-parking-rent-dhaka",
  "/guides/buy-plot-land-bangladesh-checklist",
  "/guides/billboard-advertising-space-rent-dhaka",
];

describe("BrowseHubSection", () => {
  beforeEach(() => useLanguageStore.setState({ language: "en" }));

  it("links every type, each area the build found listings in, and all areas", async () => {
    const { links } = await render([
      { intent: "buy", slug: "badda", href: "/buy/badda", count: 3 },
      { intent: "rent", slug: "badda", href: "/rent/badda", count: 1 },
    ]);
    expect(links.map(([href]) => href)).toEqual([...TYPE_HREFS, "/buy/badda", "/rent/badda", "/areas"]);
    expect(links).toContainEqual(["/rent/badda", "Badda1"]);
  });

  it("titles itself below the page's one h1", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(<BrowseHubSection />);
    });
    expect(container.querySelector("h1")).toBeNull();
    expect(container.querySelector('[aria-level="2"]')?.textContent).toBe("Browse by type and area");
    await act(async () => root.unmount());
    container.remove();
  });

  it("without build data, links the types and the area index only", async () => {
    const { links } = await render(undefined);
    expect(links.map(([href]) => href)).toEqual([...TYPE_HREFS, "/areas"]);
  });

  it("speaks Bangla, with Bangla area names and digits", async () => {
    useLanguageStore.setState({ language: "bn" });
    const { text, links } = await render([{ intent: "rent", slug: "badda", href: "/rent/badda", count: 12 }]);
    expect(text).toContain("ধরন ও এলাকা অনুযায়ী খুঁজুন");
    expect(links).toContainEqual(["/rent/badda", "বাড্ডা১২"]);
    expect(text).not.toMatch(/[A-Za-z]/);
  });
});
