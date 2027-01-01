import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { getSearchLinks } from "@/constants/navigation";
import { useLanguageStore } from "@/i18n";
import { isPrivatePath } from "@/lib/seo";
import { SitemapScreen } from "@/screens/SitemapScreen";

// The Content Portal's guides are not what these tests check; keep them offline.
jest.mock("@/features/news/hooks/usePropertyGuides", () => ({ usePropertyGuides: () => ({ data: undefined }) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// `var`: the navigation constants read the flag while the imports above are still loading.
// eslint-disable-next-line no-var
var mockOn = true;
jest.mock("@/lib/features", () => ({
  ...jest.requireActual("@/lib/features"),
  get BILLBOARDS_ENABLED() { return mockOn; },
}));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
jest.mock("@/components/AppChrome", () => ({ AppChrome: ({ children }: { children: React.ReactNode }) => children }));

async function sitemapLinks() {
  const container = document.createElement("div");
  const root = createRoot(container);
  await act(async () => root.render(<SitemapScreen />));
  const links = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  await act(async () => root.unmount());
  return links;
}

describe.each([[true], [false]])("the ways in to /billboards with the feature %s", (on) => {
  beforeEach(() => {
    mockOn = on;
    useLanguageStore.getState().setLanguage("en");
  });

  it("are in the footer and the site map only when it is on", async () => {
    expect(getSearchLinks().some((link) => link.href === "/billboards")).toBe(on);
    expect((await sitemapLinks()).includes("/billboards")).toBe(on);
  });
});

it("lets search engines index the page", () => {
  expect(isPrivatePath("/billboards")).toBe(false);
});
