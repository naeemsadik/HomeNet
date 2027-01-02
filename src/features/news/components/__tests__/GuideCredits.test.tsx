import React from "react";
import renderer, { act, type ReactTestInstance } from "react-test-renderer";
import { curatedGuideBySlug, fetchPropertyGuideBySlug } from "../../api/newsApi";
import type { PropertyGuide } from "../../types/news";
import { useLanguageStore } from "@/i18n";
import { AppLink } from "@/components/ui";
import { GuideCaution, GuideNotice, GuideSources } from "../GuideCredits";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("expo-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => children, router: { push: jest.fn() } }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
// The guide list asks the Content Portal too; keep the test offline.
jest.mock("@/services/contentApi", () => ({
  MAX_PAGE_SIZE: 50,
  listPublicGuides: async () => ({ items: [], page: 1, limit: 50, total: 0, total_pages: 0 }),
  getPublicGuide: async () => {
    throw new Error("offline");
  },
}));

const textOf = (node: ReactTestInstance | string): string =>
  typeof node === "string" ? node : node.children.map((child) => textOf(child)).join(" ");

const page = (guide: PropertyGuide) => {
  let tree: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <>
        <GuideNotice guide={guide} />
        <GuideSources guide={guide} />
        <GuideCaution guide={guide} />
      </>,
    );
  });
  return { text: textOf(tree!.root), hrefs: tree!.root.findAllByType(AppLink).map((link) => link.props.href as string) };
};

afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

it("credits the sources, dates the check and names the office", async () => {
  const guide = (await fetchPropertyGuideBySlug("house-rent-control-act-1991-bangladesh"))!;
  const { text, hrefs } = page(guide);
  expect(text).toContain("HomeNet did not create these rules");
  expect(text).toContain("House Rent Control Act, 1991");
  expect(text).toContain("Dec 24, 2026");
  expect(text).toContain("Rent Controller");
  expect(text).toContain("not legal advice");
  expect(hrefs).toContain("http://bdlaws.minlaw.gov.bd/act-748.html");
});

it("names the writer and publisher of someone else's article", async () => {
  const { text } = page((await fetchPropertyGuideBySlug("rental-agreement-bangladesh-what-to-include"))!);
  expect(text).toContain("Ariful Islam, The Business Standard");
});

it("says all of it in Bangla for a Bangla reader", async () => {
  const guide = (await fetchPropertyGuideBySlug("house-rent-control-act-1991-bangladesh"))!;
  act(() => useLanguageStore.getState().setLanguage("bn"));
  const { text } = page(guide);
  expect(text).toContain("এসব নিয়ম হোমনেট বানায়নি");
  expect(text).toContain("সিদ্ধান্ত নেওয়ার আগে");
  expect(text).not.toMatch(/Before you|Sources/);
});

it("does not point to a list of sources a guide does not have", () => {
  const { text, hrefs } = page(curatedGuideBySlug("understanding-katha-bigha-decimal-sqft")!);
  expect(text).not.toMatch(/listed below|Sources last checked/);
  expect(text).toContain("Before you decide");
  expect(hrefs).toEqual(["https://land.gov.bd"]);
});
