import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import { fetchAreaAtPoint } from "@/services/areaApi";
import { PropertyForm } from "../PropertyForm";
import type { LocationPickerProps } from "../wizard/LocationPicker.types";

// A saved listing has four photos: Save is refused with fewer (photoRule.ts).
const PHOTO = Array.from({ length: 4 }, () => ({ uri: "https://x/photo.jpg" }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const mockPicker: { props?: LocationPickerProps } = {};
const mockAreaPicker: { onSelect?: (area: any, path: any[]) => void; clearable?: boolean } = {};
const mockAreas = [
  { id: "banani", name: "Banani", city: "Dhaka District", parent_area_id: null, center_lat: 23.7937, center_lng: 90.4043 },
  { id: "badda", name: "Badda", city: "Dhaka District", parent_area_id: null, center_lat: 23.7805, center_lng: 90.4267 },
];
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/components/AreaPicker", () => ({
  AreaPicker: (props: { onSelect: (area: any, path: any[]) => void; clearable?: boolean }) => {
    mockAreaPicker.onSelect = props.onSelect;
    mockAreaPicker.clearable = props.clearable;
    return null;
  },
}));
jest.mock("../ImageUploader", () => ({ ImageUploader: () => null }));
jest.mock("../VideoUploader", () => ({ VideoUploader: () => null }));
jest.mock("../wizard/LocationPicker", () => ({
  LocationPicker: (props: LocationPickerProps) => {
    mockPicker.props = props;
    return null;
  },
}));
jest.mock("@/hooks/useAllAreas", () => ({ useAllAreas: () => ({ data: { items: mockAreas } }) }));
jest.mock("@/services/areaApi", () => ({ fetchAreaAtPoint: jest.fn(async () => Promise.reject(new Error("404"))) }));
jest.mock("@/services/geocodeApi", () => ({
  reverseGeocode: jest.fn(async () => ({ address: "Road 3, Badda, Dhaka", areaNames: ["Badda"], district: "Dhaka District" })),
}));

const saved = {
  title: "Flat for sale", description: "A flat", type: "residential" as const, listing_type: "sale" as const, price: 5000000,
  area_id: "banani", address: "House 9, Road 11", location_lat: 23.7937, location_lng: 90.4043,
};
let container: HTMLElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
const onSubmit = jest.fn();
const press = async (label: string) => {
  const target = Array.from(container.querySelectorAll<HTMLElement>("*")).find((el) => !el.children.length && el.textContent?.startsWith(label));
  expect(target).toBeDefined();
  await act(async () => target!.click());
};

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  useLanguageStore.getState().setLanguage("en");
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <PropertyForm mode="edit" initialImages={PHOTO} initialData={saved} initialArea={mockAreas[0]} onSubmit={onSubmit} />
      </QueryClientProvider>,
    ),
  );
  await press("Next");
  await act(async () => void (await jest.advanceTimersByTimeAsync(900)));
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  jest.useRealTimers();
});
const save = async () => {
  await press("Next");
  await press("Next");
  await press("Save Changes");
  return onSubmit.mock.calls[0][0];
};

it("opens on the saved pin and changes nothing by itself", async () => {
  expect(mockPicker.props?.value).toEqual({ lat: 23.7937, lng: 90.4043 });
  expect(fetchAreaAtPoint).not.toHaveBeenCalled();
  expect(await save()).toMatchObject({ area_id: "banani", address: "House 9, Road 11", location_lat: 23.7937, location_lng: 90.4043 });
});

it("saves a moved pin with the area it is in, and the map's address when the owner takes it", async () => {
  await act(async () => mockPicker.props!.onChange({ lat: 23.781, lng: 90.427 }));
  await act(async () => void (await jest.advanceTimersByTimeAsync(900)));
  expect(container.textContent).toContain("Badda");
  await press("Use the address from the map");
  expect(await save()).toMatchObject({ area_id: "badda", address: "Road 3, Badda, Dhaka", location_lat: 23.781, location_lng: 90.427 });
});

it("does not go on with a moved pin until its area is known", async () => {
  await act(async () => mockPicker.props!.onChange({ lat: 23.781, lng: 90.427 }));
  await press("Next");
  expect(container.textContent).toContain("Area is required");
  await act(async () => void (await jest.advanceTimersByTimeAsync(900)));
  expect(await save()).toMatchObject({ area_id: "badda", location_lat: 23.781 });
});

it("lets the saved pin be moved but not cleared, as the API would keep the old spot", () => {
  expect(mockPicker.props?.clearable).toBe(false);
});

it("offers no Clear button for the area, as a listing keeps its area until another is picked", () => {
  expect(mockAreaPicker.clearable).toBe(false);
});

it("keeps the existing area_id and stays submittable when Clear selected passes null on Edit", async () => {
  expect(mockAreaPicker.onSelect).toBeDefined();
  await act(async () => mockAreaPicker.onSelect!(null, []));
  expect(container.textContent).not.toContain("Area is required");
  expect(await save()).toMatchObject({ area_id: "banani", location_lat: 23.7937, location_lng: 90.4043 });
});
