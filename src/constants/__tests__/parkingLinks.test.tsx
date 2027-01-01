import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { HomeParkingLink } from "@/components/landing/HomeParkingLink";
import { getSearchLinks, PARKING_HREF } from "@/constants/navigation";
import { filtersFromParams, toApiFilters } from "@/features/property/utils/searchFilters";
import { useLanguageStore } from "@/i18n";
import { SitemapScreen } from "@/screens/SitemapScreen";

// The Content Portal's guides are not what these tests check; keep them offline.
jest.mock("@/features/news/hooks/usePropertyGuides", () => ({ usePropertyGuides: () => ({ data: undefined }) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
jest.mock("@/components/AppChrome", () => ({ AppChrome: ({ children }: { children: React.ReactNode }) => children }));

async function linksOf(node: React.ReactNode) {
  const container = document.createElement("div");
  const root = createRoot(container);
  await act(async () => root.render(node));
  const links = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  await act(async () => root.unmount());
  return links;
}

beforeEach(() => useLanguageStore.getState().setLanguage("en"));

it("links to parking from the homepage, the footer and the site map", async () => {
  expect(await linksOf(<HomeParkingLink />)).toEqual([PARKING_HREF]);
  expect(getSearchLinks().filter((link) => link.href === PARKING_HREF)).toHaveLength(1);
  expect(await linksOf(<SitemapScreen />)).toContain(PARKING_HREF);
});

it("asks the API for parking spaces for rent", () => {
  const params = Object.fromEntries(new URL(PARKING_HREF, "https://x.test").searchParams);
  expect(toApiFilters(filtersFromParams(params, { mode: "rent", areas: [] }))).toMatchObject({ type: "parking", listing_type: "rent" });
});
