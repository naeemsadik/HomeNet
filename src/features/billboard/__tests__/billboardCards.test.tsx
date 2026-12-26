import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { PropertyCard } from "@/components/PropertyCard";
import { ResultListingCard } from "@/components/ResultListingCard";
import type { Property } from "@/features/property/types/property";
import { useLanguageStore } from "@/i18n";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/hooks/useResponsive", () => ({ useResponsive: () => ({ isPhone: true, width: 375, height: 812 }) }));

const board = (amenities: Record<string, unknown> | null) =>
  ({
    id: "b1",
    title: "Board at Mohakhali",
    listing_type: "rent",
    type: "commercial",
    subtype: "billboard",
    status: "active",
    price: 80000,
    price_currency: "BDT",
    area_size: 800,
    area_unit: "sqft",
    amenities,
    media: [],
    created_at: "2026-12-01T00:00:00Z",
  }) as unknown as Property;

const full = { billboard: { width_ft: 40, height_ft: 20, lighting: "front_lit" } };

async function textOf(node: React.ReactNode) {
  const container = document.createElement("div");
  const root = createRoot(container);
  await act(async () => root.render(node));
  const text = container.textContent ?? "";
  await act(async () => root.unmount());
  return text;
}

const cards = {
  wide: (p: Property) => <ResultListingCard property={p} saved={false} onSave={() => undefined} />,
  phone: (p: Property) => <PropertyCard property={p} />,
};

describe.each(Object.entries(cards))("a billboard on the %s card", (_name, card) => {
  afterEach(() => useLanguageStore.getState().setLanguage("en"));

  it("says how wide and tall it is, and how it is lit", async () => {
    const text = await textOf(card(board(full)));
    expect(text).toContain("Billboard");
    expect(text).toContain("40 × 20 ft");
    expect(text).toContain("Front lit");
  });

  it("falls back to its area when the sides are not stated, and claims no lighting", async () => {
    const text = await textOf(card(board(null)));
    expect(text).toContain("800");
    expect(text).not.toMatch(/lit|lighting/i);
  });

  it("reads in Bangla", async () => {
    useLanguageStore.getState().setLanguage("bn");
    const text = await textOf(card(board(full)));
    expect(text).toContain("বিলবোর্ড");
    expect(text).toContain("৪০ × ২০ ফুট");
    expect(text).toContain("সামনে আলো");
  });
});
