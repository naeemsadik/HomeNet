import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import apiClient from "@/services/apiClient";
import { clearGeocodeCache } from "@/services/geocodeApi";
import { usePropertyWizardStore } from "../../../stores/propertyWizardStore";
import type { LocationPickerProps } from "../LocationPicker.types";
import { WizardLocationStep } from "../WizardLocationStep";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/services/apiClient", () => ({ __esModule: true, default: { get: jest.fn() }, toApiError: (e: unknown) => e }));
const mockPicker: { props?: LocationPickerProps } = {};
jest.mock("../LocationPicker", () => ({
  LocationPicker: (props: LocationPickerProps) => {
    mockPicker.props = props;
    return null;
  },
}));

const district = (name: string) => ({ id: name, name: `${name} District`, division_id: "v" });
const gulshan = { id: "gulshan", name: "Gulshan", parent_area_id: null, center_lat: 23.7925, center_lng: 90.4078, district: district("Dhaka") };
const banani = { id: "banani", name: "Banani", parent_area_id: null, center_lat: 23.7937, center_lng: 90.4043, district: district("Dhaka") };
const kapasia = { id: "kapasia", name: "Kapasia", parent_area_id: null, level: "upazila", center_lat: 24.1, center_lng: 90.57, district: district("Gazipur") };

let atPoint: () => Promise<unknown>;
let osm: Record<string, string> | null;
let container: HTMLElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
let client: QueryClient;

const ok = (data: unknown) => ({ data: { success: true, message: "OK", data } });
const settle = () => act(async () => void (await jest.advanceTimersByTimeAsync(900)));
const pin = async (lat: number, lng: number) => {
  await act(async () => mockPicker.props!.onChange({ lat, lng }));
  await settle();
};
const form = () => usePropertyWizardStore.getState();
const press = async (label: string) => {
  const button = [...container.querySelectorAll<HTMLElement>('[role="button"]')].find((el) => (el.getAttribute("aria-label") ?? el.textContent ?? "").includes(label));
  expect(button).toBeDefined();
  await act(async () => button!.click());
};

beforeEach(async () => {
  jest.useFakeTimers();
  clearGeocodeCache();
  useLanguageStore.getState().setLanguage("en");
  usePropertyWizardStore.setState({ areaId: "", areaName: "", district: "", address: "", locationLat: null, locationLng: null });
  atPoint = async () => Promise.reject(new Error("404"));
  osm = { road: "Road 103", suburb: "Gulshan", city: "Dhaka", state_district: "Dhaka District" };
  (apiClient.get as jest.Mock).mockImplementation((url: string) =>
    url.endsWith("/resolve") ? atPoint() : Promise.resolve(ok({ items: [gulshan, banani, kapasia], total: 3 })),
  );
  global.fetch = jest.fn(async () => ({ ok: osm !== null, status: 503, json: async () => ({ address: osm }) })) as never;
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        <WizardLocationStep onOpenAreaPicker={jest.fn()} />
      </QueryClientProvider>,
    ),
  );
  await settle();
});
afterEach(async () => {
  await act(async () => root.unmount());
  client.clear();
  container.remove();
  jest.useRealTimers();
});

it("fills the area and address from one tap, with an API that has no lookup", async () => {
  await pin(23.7926, 90.4079);
  expect(form()).toMatchObject({ areaId: "gulshan", areaName: "Gulshan", district: "Dhaka", address: "Road 103, Gulshan, Dhaka" });
  expect(container.textContent).toContain("Set from your pin");
});

it("lets the owner correct the area with one tap, and follows the pin when it moves again", async () => {
  await pin(23.7926, 90.4079);
  await press("Banani");
  expect(form()).toMatchObject({ areaId: "banani", areaName: "Banani", district: "Dhaka" });
  await pin(23.7921, 90.4085);
  expect(form().areaId).toBe("gulshan");
});

it("finds an area far from any listed neighbourhood through the API", async () => {
  osm = { road: "Sarkar Bari Road", village: "Arabari", state_district: "Gazipur District" };
  atPoint = async () => ok({ inside_bangladesh: true, area: kapasia, match: "boundary", alternatives: [] });
  await pin(24.2, 90.65);
  expect(form()).toMatchObject({ areaId: "kapasia", district: "Gazipur", address: "Sarkar Bari Road, Arabari" });
});

it("ignores a slow answer for a pin that has since moved", async () => {
  let answer: (value: unknown) => void = () => undefined;
  atPoint = () => new Promise((resolve) => (answer = resolve));
  await pin(24.2, 90.65);
  atPoint = async () => Promise.reject(new Error("404"));
  await act(async () => mockPicker.props!.onChange({ lat: 23.7926, lng: 90.4079 }));
  await act(async () => answer(ok({ inside_bangladesh: true, area: kapasia, match: "boundary", alternatives: [] })));
  expect(form().areaId).toBe("");
  await settle();
  expect(form().areaId).toBe("gulshan");
});

it("still finds the area when the map service is down", async () => {
  osm = null;
  await pin(23.7926, 90.4079);
  expect(form()).toMatchObject({ areaId: "gulshan", address: "" });
  expect(container.textContent).toContain("nearest your pin");
  expect(container.textContent).toContain("Please type it");
});

it("keeps an address the owner typed, and offers the map's beside it", async () => {
  await act(async () => form().setLocation({ address: "My own words" }));
  await pin(23.7926, 90.4079);
  expect(form().address).toBe("My own words");
  await press("Use the address from the map");
  expect(form().address).toBe("Road 103, Gulshan, Dhaka");
  await act(async () => form().setLocation({ address: "House 9, Road 103, Gulshan, Dhaka" }));
  expect(container.textContent).not.toContain("Use the address from the map");
});

it("uses the address of a place picked in the search box, without its map code", async () => {
  await act(async () => {
    mockPicker.props!.onPlaceSelected!({ city: "Dhaka", subArea: "Gulshan", coordinates: { lat: 23.7926, lng: 90.4079 }, formattedAddress: "QCV5+2X, Gulshan Avenue, Dhaka 1212, Bangladesh" });
  });
  await pin(23.7926, 90.4079);
  expect(form()).toMatchObject({ areaId: "gulshan", address: "Gulshan Avenue, Dhaka 1212" });
});

it("empties the old area until a moved pin is looked up, even when the step is closed first", async () => {
  await act(async () => form().setLocation({ areaId: "banani", areaName: "Banani", district: "Dhaka", address: "House 9" }));
  await act(async () => mockPicker.props!.onChange({ lat: 23.7926, lng: 90.4079 }));
  expect(form()).toMatchObject({ areaId: "", areaName: "", district: "", address: "House 9" });
  const step = (shown: boolean) => root.render(<QueryClientProvider client={client}>{shown ? <WizardLocationStep onOpenAreaPicker={jest.fn()} /> : null}</QueryClientProvider>);
  await act(async () => step(false));
  await settle();
  expect(form().areaId).toBe("");
  await act(async () => step(true));
  await settle();
  expect(form()).toMatchObject({ areaId: "gulshan", address: "House 9" });
});

it("keeps an area the owner picks while the lookup is still running", async () => {
  let answer: (value: unknown) => void = () => undefined;
  atPoint = () => new Promise((resolve) => (answer = resolve));
  await pin(23.7926, 90.4079);
  await act(async () => form().setLocation({ areaId: "banani", areaName: "Banani", district: "Dhaka" }));
  await act(async () => answer(ok({ inside_bangladesh: true, area: gulshan, match: "boundary", alternatives: [] })));
  expect(form()).toMatchObject({ areaId: "banani", address: "Road 103, Gulshan, Dhaka" });
});

it("keeps the area when the same spot is set again", async () => {
  await pin(23.7926, 90.4079);
  await pin(23.7926, 90.4079);
  expect(form().areaId).toBe("gulshan");
});

it("leaves the area of a saved draft alone when the step opens", async () => {
  await act(async () => form().setLocation({ areaId: "banani", areaName: "Banani", district: "Dhaka", locationLat: 23.7926, locationLng: 90.4079 }));
  await settle();
  expect(form().areaId).toBe("banani");
});
