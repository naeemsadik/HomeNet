import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import { en } from "@/i18n/locales/en";
import { listingCrumbs, listingSchema } from "@/lib/schema";
import { listingMetaTitle } from "@/lib/listingMeta";
// jest.mock calls below are hoisted above this import.
import { PropertyDetailScreen } from "@/features/property/screens/PropertyDetailScreen";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const mockGoBack = jest.fn();
let mockDetail: Record<string, unknown>;
jest.mock("@/lib/features", () => ({ ...jest.requireActual("@/lib/features"), BILLBOARDS_ENABLED: true }));
jest.mock("@/lib/navigation", () => ({ ...jest.requireActual("@/lib/navigation"), safeGoBack: (o: unknown) => mockGoBack(o) }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: "b1" }),
  usePathname: () => "/property/b1",
  useIsFocused: () => true,
}));
let mockActive: string | undefined;
jest.mock("@/components/AppChrome", () => ({
  AppChrome: ({ children, active }: { children: React.ReactNode; active?: string }) => {
    mockActive = active;
    return children;
  },
}));
jest.mock("@/components/PageMeta", () => ({ PageMeta: () => null }));
jest.mock("@/components/JsonLd", () => ({ JsonLd: () => null }));
jest.mock("expo-router/head", () => () => null);
const mockSimilar = jest.fn((..._args: unknown[]) => ({ data: [], error: null, isLoading: false, refetch: jest.fn() }));
jest.mock("@/features/property/hooks/usePropertyDetail", () => ({
  usePropertyDetail: () => ({ data: mockDetail, error: null, isLoading: false, refetch: jest.fn() }),
  useSimilarProperties: (...args: unknown[]) => mockSimilar(...args),
}));

const board = {
  id: "b1", title: "Board at Mohakhali", description: "On the flyover ramp.", type: "commercial", subtype: "billboard",
  listing_type: "rent", status: "active", price: 80000, price_currency: "BDT", is_verified: false, address: "Mohakhali",
  location_lat: null, location_lng: null, area_size: 800, area_unit: "sqft",
  area: { id: "a1", name: "Mohakhali", city: "Dhaka", parent: null },
  amenities: {
    facing: "Traffic towards Banani",
    billboard: { width_ft: 40, height_ft: 20, lighting: "back_lit", board_type: "rooftop", min_months: 3, available_from: "2020-01-01", negotiable: true },
  },
  phone: ["01711000000"], whatsapp_number: null, view_count: 0, media: [], _count: { media: 0 }, virtual_tour_url: null,
  user: { id: "u1", full_name: "Owner", avatar_url: null, auth_identities: [] },
  published_at: null, created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-01T00:00:00Z",
};

let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
async function show(detail: Record<string, unknown>) {
  mockDetail = detail;
  await act(async () => root.render(<PropertyDetailScreen />));
  return container.textContent ?? "";
}
beforeEach(() => {
  jest.clearAllMocks();
  useLanguageStore.getState().setLanguage("en");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe("a billboard's own page", () => {
  it("states what an advertiser needs to know", async () => {
    const text = await show(board);
    expect(text).toContain("Billboard details");
    for (const fact of ["40 × 20 ft", "800 sqft", "Back lit", "Rooftop", "Traffic towards Banani", "3 months", "Now", "Negotiable"]) {
      expect(text).toContain(fact);
    }
    expect(text).toContain("About this billboard");
    expect(mockActive).toBe("billboards");
    // The size in square feet is in the key facts at the top; once is enough.
    expect(text.split("800 sqft")).toHaveLength(2);
  });

  it("does not list the stored details as a ticked amenity", async () => {
    await show({ ...board, amenities: { ...board.amenities, billboard: { width_ft: 40, height_ft: 20 } } });
    const leaves = [...container.querySelectorAll("*")].filter((el) => !el.children.length).map((el) => el.textContent);
    // The kind badge and the kind in the key facts, and nothing else.
    expect(leaves.filter((text) => text === "Billboard")).toHaveLength(2);
  });

  it("leaves out facts the owner did not state", async () => {
    const text = await show({ ...board, amenities: null, area_size: null });
    expect(text).not.toContain("Billboard details");
    expect(text).not.toContain("null");
  });

  it("goes back to the billboards, and looks for other billboards nearby", async () => {
    await show(board);
    const back = [...container.querySelectorAll("*")].find((el) => !el.children.length && el.textContent === en.propertyDetail.back) as HTMLElement;
    await act(async () => back.click());
    expect(mockGoBack).toHaveBeenCalledWith(expect.objectContaining({ fallback: "/billboards" }));
    expect(mockSimilar).toHaveBeenCalledWith("commercial", "a1", "b1", "billboard");
  });

  // Approval sets is_verified, but nobody has checked who owns a board.
  it("never calls a billboard a verified property, though an approved office is", async () => {
    expect(await show({ ...board, is_verified: true, media: [{ id: "m1", url: "https://res.cloudinary.com/demo/image/upload/v1/a.jpg", media_type: "image", display_order: 0 }] })).not.toContain(en.propertyDetail.verifiedBadge);
    expect(await show({ ...board, subtype: "office", is_verified: true, media: [{ id: "m1", url: "https://res.cloudinary.com/demo/image/upload/v1/a.jpg", media_type: "image", display_order: 0 }] })).toContain(en.propertyDetail.verifiedBadge);
  });

  it("changes nothing on another commercial listing", async () => {
    const text = await show({ ...board, subtype: "office", amenities: { lift: true } });
    expect(text).not.toContain("Billboard details");
    expect(text).toContain("About this property");
  });
});

it("shows a board for sale as an ordinary listing, not as a monthly rent", async () => {
  const sale = { ...board, listing_type: "sale", price: 2000000 };
  const text = await show(sale);
  expect(text).not.toContain("Monthly rent");
  expect(text).not.toContain("About this billboard");
  expect(listingCrumbs(sale as never).map((crumb) => crumb.name)).not.toContain("Billboards for Rent");
});

describe("a billboard in search engines and shared links", () => {
  it("is named a billboard, under the billboards page", () => {
    expect(listingMetaTitle(board as never)).toContain("Billboard for Rent in Mohakhali");
    expect(listingCrumbs(board as never).map((crumb) => crumb.name)).toEqual(["Home", "Billboards for Rent", "Board at Mohakhali"]);
  });

  it("does not claim a feature called billboard", () => {
    expect(JSON.stringify(listingSchema(board as never))).not.toContain('"name":"billboard"');
  });
});
