import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
// jest.mock calls below are hoisted above this import.
import { PropertyDetailScreen } from "../PropertyDetailScreen";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});
let mockFocused = true;
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: "p1" }),
  usePathname: () => "/property/p1",
  useIsFocused: () => mockFocused,
}));
jest.mock("@/components/AppChrome", () => ({ AppChrome: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/components/PageMeta", () => ({ PageMeta: () => null }));
jest.mock("@/components/JsonLd", () => ({ JsonLd: () => null }));
jest.mock("expo-router/head", () => () => null);
jest.mock("../../hooks/usePropertyDetail", () => ({
  usePropertyDetail: () => ({ data: mockDetail, error: null, isLoading: false, refetch: jest.fn() }),
  useSimilarProperties: () => ({ data: [], error: null, isLoading: false, refetch: jest.fn() }),
}));

const VIDEO = "https://res.cloudinary.com/demo/video/upload/v1/tour.mp4";
/** The live API's shape: the video holds display_order 0, ahead of the photos. */
const mockDetail = {
  id: "p1", title: "Lake view flat", description: null, type: "residential", subtype: "apartment", listing_type: "rent",
  status: "active", price: 6050, price_currency: "BDT", is_verified: false, address: "Banani", location_lat: null, location_lng: null,
  area: null, amenities: {}, phone: ["01711000000"], whatsapp_number: null,
  user: { id: "u1", full_name: "Lister", avatar_url: null, auth_identities: [] },
  created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-01T00:00:00Z",
  media: [
    { id: "v1", media_type: "video", url: VIDEO, thumbnail_url: VIDEO, display_order: 0 },
    { id: "i1", media_type: "image", url: "https://res.cloudinary.com/demo/image/upload/v1/a.jpg", thumbnail_url: null, display_order: 1 },
  ],
};

it("plays the listing's video on its public page and stops it when the visitor moves on", async () => {
  const pause = jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
  jest.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
  useLanguageStore.getState().setLanguage("en");
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => root.render(<PropertyDetailScreen />));
  expect(container.querySelector("video source")?.getAttribute("src")).toBe(VIDEO);
  for (const img of Array.from(container.querySelectorAll("img"))) expect(img.src).not.toContain("/video/");

  mockFocused = false;
  await act(async () => root.render(<PropertyDetailScreen />));
  expect(pause).toHaveBeenCalled();
  await act(async () => root.unmount());
  container.remove();
});
