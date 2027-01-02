import React from "react";
import renderer, { act } from "react-test-renderer";
import { useLanguageStore } from "@/i18n";
import { existsSync } from "fs";
import { join } from "path";
import { SponsorPartners, SponsorSlot } from "../SponsorSlot";
import { inlineSponsorIndex, SPONSORS, sponsorsFor, type Sponsor } from "../sponsors";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const acme: Sponsor = {
  id: "acme",
  on: true,
  name: "Acme Movers",
  headline: { en: "Moving house in a day", bn: "এক দিনে বাসা বদল" },
  text: { en: "We pack and carry", bn: "আমরা গুছিয়ে দিই" },
  button: { en: "Book", bn: "বুক করুন" },
  logo: "/sponsors/acme.svg",
  href: "https://acme.example",
  placements: ["home", "resultsInline"],
};
const other: Sponsor = { ...acme, id: "other", name: "Other Bank" };
const show = (node: React.ReactElement) => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(node);
  });
  return JSON.stringify(tree.toJSON());
};
const at = (day: string) => Date.parse(`${day}T12:00:00+06:00`);

it("marks a sponsor as sponsored, for people and for Google", () => {
  const page = show(<SponsorSlot placement="home" sponsors={[acme]} wide />);
  expect(page).toContain("Sponsored");
  expect(page).toContain("Moving house in a day");
  expect(page).toContain('"href":"https://acme.example/?utm_source=homenetbd&utm_medium=ad"');
  expect(page).toMatch(/"rel":"sponsored noopener noreferrer"/);
  act(() => useLanguageStore.getState().setLanguage("bn"));
  expect(show(<SponsorSlot placement="home" sponsors={[acme]} wide />)).toContain("এক দিনে বাসা বদল");
  act(() => useLanguageStore.getState().setLanguage("en"));
});

it("offers an empty space on the home page, but shows nothing between listings", () => {
  expect(show(<SponsorSlot placement="home" sponsors={[]} wide />)).toContain("/professionals/advertise");
  expect(show(<SponsorSlot placement="resultsInline" sponsors={[]} />)).toBe("null");
});

it("gives two places on one page different sponsors", () => {
  const first = show(<SponsorSlot index={0} placement="resultsInline" sponsors={[acme, other]} />);
  const second = show(<SponsorSlot index={1} placement="resultsInline" sponsors={[acme, other]} />);
  expect(first.includes("Acme")).not.toBe(second.includes("Acme"));
});

it("shows a sponsor from its first day to its last, in Bangladesh, and only with an https link", () => {
  const booked = { ...acme, from: "2027-01-10", until: "2027-02-09" };
  const shown = (day: string) => sponsorsFor("home", at(day), [booked]).length;
  expect([shown("2027-01-09"), shown("2027-01-10"), shown("2027-02-09"), shown("2027-02-10")]).toEqual([0, 1, 1, 0]);
  expect(sponsorsFor("home", Date.parse("2027-02-09T18:30:00Z"), [booked])).toHaveLength(0);
  expect(sponsorsFor("resultsSide", at("2027-01-10"), [booked])).toHaveLength(0);
  expect(sponsorsFor("home", at("2027-01-10"), [{ ...acme, href: "javascript:alert(1)" }])).toHaveLength(0);
});

it("puts one after the third listing and every eight after that, never last", () => {
  const places = (count: number) => Array.from({ length: count }, (_, i) => i + 1).filter((_, i) => inlineSponsorIndex(i, count) !== null);
  expect(places(20)).toEqual([3, 11, 19]);
  expect(places(3)).toEqual([]);
  expect(places(0)).toEqual([]);
});

it("keeps every booked sponsor complete", () => {
  for (const sponsor of SPONSORS) {
    expect(sponsor.href).toMatch(/^https:\/\/[^?]+$/);
    for (const words of [sponsor.headline, sponsor.text, sponsor.button, ...(sponsor.note ? [sponsor.note] : [])]) {
      expect(words.en && words.bn).toBeTruthy();
    }
    expect(sponsor.placements.length).toBeGreaterThan(0);
    for (const picture of [sponsor.logo, ...(sponsor.banner ? [sponsor.banner] : [])]) {
      expect([picture, existsSync(join(process.cwd(), "public", picture))]).toEqual([picture, true]);
    }
  }
  expect(new Set(SPONSORS.map((s) => s.id)).size).toBe(SPONSORS.length);
});

it("takes a sponsor down everywhere when it is switched off", () => {
  const off = { ...acme, on: false, placements: ["home" as const, "partners" as const] };
  expect(show(<SponsorSlot placement="home" sponsors={[off]} wide />)).not.toContain("Acme");
  expect(show(<SponsorPartners sponsors={[off]} />)).toBe("null");
});

it("says on the UK services that they are independent, in both languages", () => {
  const english = show(<SponsorPartners />);
  expect(english).toContain("Not connected to the DVSA");
  expect(english).toContain("Not connected to the embassy or the Swedish government");
  expect(english).toContain("Looking for a room in the UK?");
  act(() => useLanguageStore.getState().setLanguage("bn"));
  expect(show(<SponsorPartners />)).toContain("DVSA-এর সঙ্গে সম্পর্ক নেই");
  act(() => useLanguageStore.getState().setLanguage("en"));
});
