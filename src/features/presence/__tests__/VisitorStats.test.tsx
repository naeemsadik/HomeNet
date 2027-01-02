import React from "react";
import renderer, { act } from "react-test-renderer";
import { useLanguageStore } from "@/i18n";
import { useVisitorNumbers } from "../useLiveVisitors";
import { AdminVisitorNumbers, VisitorStats } from "../VisitorStats";
import { readVisitorNumbers, SEARCH_REACH } from "../visitorNumbers";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("../useLiveVisitors", () => ({ useVisitorNumbers: jest.fn() }));

const numbers = useVisitorNumbers as jest.Mock;
const show = (node: React.ReactElement) => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(node);
  });
  return JSON.stringify(tree.toJSON());
};
afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

it("shows each public number only once it is large enough", () => {
  numbers.mockReturnValue({ active: 3, today: 499, total: 9_999, since: "2027-01-02" });
  expect(show(<VisitorStats />)).toBe("null");
  numbers.mockReturnValue({ active: 3, today: 500, total: 12_345, since: "2027-01-02" });
  const page = show(<VisitorStats />);
  expect(page).toContain("visits today");
  expect(page).toContain("12,345");
  expect(page).toContain("visits since 2 Jan 2027");
  expect(page).not.toContain("online now");
});

it("gives admins the real numbers at any size, and says so when nothing is counted", () => {
  numbers.mockReturnValue({ active: 3, today: 8, total: 20, since: "2027-01-02" });
  expect(show(<AdminVisitorNumbers />)).toMatch(/"3".*"8".*"20"/);
  numbers.mockReturnValue(null);
  expect(show(<AdminVisitorNumbers />)).toContain("aren't being counted");
});

it("has a place for Google's numbers, empty until they are checked", () => {
  numbers.mockReturnValue(null);
  expect(SEARCH_REACH).toBeNull();
  expect(show(<VisitorStats />)).toBe("null");
  act(() => useLanguageStore.getState().setLanguage("bn"));
  expect(show(<VisitorStats reach={{ clicks: 300, impressions: 9_000, months: 6 }} />)).toMatch(/৯,০০০.*৩০০/);
});

it("takes only whole positive counts from the server", () => {
  expect(readVisitorNumbers({ active: "9" })).toBeNull();
  expect(readVisitorNumbers(null)).toBeNull();
  expect(readVisitorNumbers({ active: 2, today: -1, total: 5, since: "soon" })).toEqual({ active: 2, today: null, total: null, since: null });
});
